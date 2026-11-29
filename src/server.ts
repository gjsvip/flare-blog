import { WorkerEntrypoint } from "cloudflare:workers";
import { eq, sql } from "drizzle-orm";
import { marked } from "marked";
import handler from "@tanstack/react-start/server-entry";
import { applyWorkersCachePurge } from "@/features/cache/workers-cache";
import {
  applyWorkersCachePolicy,
  workersCacheKey,
  workersCachePolicy,
  type WorkersCachePurgeTarget,
} from "@/features/cache/workers-cache-policy";
import { postPopularityService } from "@/features/post-popularity/service/post-popularity.service";
import { getDb } from "@/lib/db";
import { handleQueueBatch } from "@/lib/queue/queue.handler";
import { extractLocaleFromRequest } from "@/paraglide/runtime";
import { paraglideMiddleware } from "@/paraglide/server";

export { PostPublisher } from "@/lib/do/post-publisher";
export { RateLimiter } from "@/lib/do/rate-limiter";

declare module "@tanstack/react-start" {
  interface Register {
    server: {
      requestContext: {
        env: Env;
        executionCtx: ExecutionContext<unknown>;
      };
    };
  }
}

type AppProps = {
  locale: string;
};

/** 统一浏览器 UA，让爬虫请求走 TanStack Start 的流式 SSR 分支。 */
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** 搜索引擎、社交预览、以及命令行抓取工具。 */
const CRAWLER_UA =
  /bot|crawler|spider|crawl|slurp|bingpreview|googlebot|bingbot|baiduspider|yandex|duckduckbot|facebookexternalhit|telegrambot|whatsapp|curl|wget|python-requests|python-urllib|headless|axios|node-fetch|go-http-client|java\//i;

const POST_PATH = /^\/post\/(\d+)\.html$/;

/**
 * 读到 `</body>` 就停：shell 之后的 Suspense chunk 在这里永远等不到，
 * 继续读只会把请求拖到超时。
 */
async function readHtmlShell(
  response: Response,
  budgetMs: number,
): Promise<string> {
  const body = response.body;
  if (!body) return "";
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const deadline = Date.now() + budgetMs;
  let html = "";
  let finished = false;
  try {
    while (Date.now() < deadline) {
      const remaining = Math.max(0, deadline - Date.now());
      const chunk = await Promise.race([
        reader.read(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), remaining)),
      ]);
      if (chunk === null) break;
      if (chunk.done) {
        finished = true;
        break;
      }
      html += decoder.decode(chunk.value, { stream: true });
      if (html.includes("</body>")) break;
    }
  } catch {
    // 读多少算多少，后面按已有内容处理
  } finally {
    if (!finished) void reader.cancel().catch(() => {});
  }
  return html + decoder.decode();
}

/** 转义文本，避免标题/摘要里的特殊字符破坏注入的 HTML 结构。 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * 爬虫拿到的服务端 HTML 只有骨架（正文由客户端渲染），这里补一份
 * `<noscript>` 正文：不跑 JS 的抓取器能读到全文，浏览器里不会显示。
 * 文章页补全文；首页/文章列表页补文章标题+链接（既是内容也是内链）。
 */
async function appendCrawlerContent(
  env: Env,
  pathname: string,
  html: string,
): Promise<string> {
  if (html.includes('id="crawler-fallback"')) return html;

  const match = POST_PATH.exec(pathname);
  const isListing =
    pathname === "/" ||
    pathname === "/posts" ||
    pathname === "/posts/";
  if (!match && !isListing) return html;

  try {
    let body: string;
    if (match) {
      const row = await env.DB.prepare(
        "select content_markdown from posts where id = ? limit 1",
      )
        .bind(Number(match[1]))
        .first<{ content_markdown: string | null }>();
      const markdown = row?.content_markdown?.trim();
      if (!markdown) return html;
      body = marked.parse(markdown, { async: false }) as string;
    } else {
      // 列表页对爬虫是空的，补一份"最新文章"标题+链接，让抓取器有内容可读、并顺链接发现文章。
      const rows = await env.DB.prepare(
        "select id, title, summary from posts where status = ? order by published_at desc limit 30",
      )
        .bind("published")
        .all<{ id: number; title: string; summary: string | null }>();
      const items = (rows.results ?? [])
        .map((post) => {
          const summary = post.summary
            ? `<p>${escapeHtml(post.summary)}</p>`
            : "";
          return `<li><a href="/post/${post.id}.html">${escapeHtml(post.title)}</a>${summary}</li>`;
        })
        .join("");
      if (!items) return html;
      body = `<h1>渡劫博客 - 最新文章</h1><ul>${items}</ul>`;
    }
    return html.replace(
      /<body([^>]*)>/,
      `<body$1><noscript id="crawler-fallback">${body}</noscript>`,
    );
  } catch (error) {
    console.error("[crawler-fallback] render failed", error);
    return html;
  }
}

export class App extends WorkerEntrypoint<Env, AppProps> {
  async fetch(request: Request) {
    const url = new URL(request.url);
    const policy = workersCachePolicy(url.pathname);
    const cookie = request.headers.get("cookie") ?? "";
    // 有登录态就绕过页面缓存，保证导航/评论区的用户信息不会串
    const hasSession = /session_token/i.test(cookie);
    const originalUserAgent = request.headers.get("user-agent") ?? "";
    const isCrawler = CRAWLER_UA.test(originalUserAgent);
    const canUsePageCache =
      request.method === "GET" &&
      !hasSession &&
      // 爬虫拿到的是补过正文的版本，不写进普通访客的页面缓存
      !isCrawler &&
      policy.cache === "public" &&
      !url.pathname.startsWith("/api") &&
      !url.pathname.startsWith("/admin");

    const cache = await caches.open("default");
    // 按「构建版本 + 分钟」分桶：部署即失效，且每分钟最多一次 SSR
    const bucket = Math.floor(Date.now() / 60_000);
    const keyUrl = new URL(workersCacheKey(url), url.origin);
    keyUrl.searchParams.set("__b", `${__BUILD_ID__}.${bucket}`);
    const cacheKey = new Request(keyUrl.href, { method: "GET" });

    if (canUsePageCache) {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const headers = new Headers(hit.headers);
        headers.set("X-Worker-Cache", "HIT");
        return new Response(hit.body, {
          status: hit.status,
          statusText: hit.statusText,
          headers,
        });
      }
    }

    // TanStack Start 对爬虫 UA 会走 renderRouterToStream 的 allReady 分支，
    // 在 workerd 里这个 promise 等不到，超时后只吐 shell —— 爬虫拿到的 HTML
    // 没有正文，Bing 因此判定页面无内容。这里把爬虫请求按普通浏览器处理，
    // 让它走流式分支，再把流读完整后返回。
    const ssrRequest = isCrawler
      ? (() => {
          const headers = new Headers(request.headers);
          headers.set("x-original-user-agent", originalUserAgent.slice(0, 300));
          headers.set("user-agent", BROWSER_UA);
          return new Request(request, { headers });
        })()
      : request;

    const response = await paraglideMiddleware(ssrRequest, () =>
      handler.fetch(ssrRequest, {
        context: {
          env: this.env,
          executionCtx: this.ctx,
        },
      }),
    );
    let finalResponse = applyWorkersCachePolicy(request, response);

    // 服务端只吐出 <head> + body 骨架，正文由客户端 JS 渲染。爬虫不跑 JS，
    // 于是把 shell 读出来（读到 </body> 就停，不等后面挂住的 Suspense 流），
    // 再补一段 <noscript> 正文。浏览器里这段不显示，抓取器能读到全文。
    const contentType = finalResponse.headers.get("content-type") ?? "";
    if (isCrawler && request.method === "GET" && contentType.includes("text/html")) {
      const shell = await readHtmlShell(finalResponse, 6000);
      if (shell.includes("<body")) {
        const withFallback = await appendCrawlerContent(
          this.env,
          url.pathname,
          shell,
        );
        const headers = new Headers(finalResponse.headers);
        headers.delete("content-length");
        finalResponse = new Response(withFallback, {
          status: finalResponse.status,
          statusText: finalResponse.statusText,
          headers,
        });
      }
    }

    if (
      canUsePageCache &&
      finalResponse.ok &&
      !finalResponse.headers.has("set-cookie")
    ) {
      // 必须 clone：直接拿 body 会把返回给浏览器的响应体掏空
      const snapshot = finalResponse.clone();
      const headers = new Headers(snapshot.headers);
      // 60 秒边缘缓存 + 5 分钟兜底，发布文章后最多 1 分钟看到新内容
      // 缓存副本给足 TTL，真实有效期由 key 的分钟桶控制
      headers.set("Cache-Control", "public, max-age=300");
      headers.set("X-Worker-Cache", "MISS");
      const toCache = new Response(snapshot.body, {
        status: snapshot.status,
        headers,
      });
      this.ctx.waitUntil(cache.put(cacheKey, toCache));
    }

    return finalResponse;
  }

  async purgeCache(target: WorkersCachePurgeTarget) {
    const { cache } = await import("cloudflare:workers");
    await applyWorkersCachePurge(this.ctx.cache ?? cache, target);
  }
}

export default {
  async fetch(request, _env, ctx) {
    const locale = extractLocaleFromRequest(request);
    return ctx.exports.App({ props: { locale } }).fetch(request, {
      // Cached pages name the hashed assets of the build that rendered them,
      // and a deploy removes those assets, so each build gets its own keys.
      cf: {
        cacheKey: `/_build/${__BUILD_ID__}${workersCacheKey(request.url)}`,
      },
    });
  },
  async queue(batch, env, ctx) {
    await handleQueueBatch(batch, env, ctx);
  },
  async scheduled(_controller, env, ctx) {
    const db = getDb(env);
    // 1) 文章热度同步
    const result = await postPopularityService.sync({
      env,
      db,
      executionCtx: ctx,
    });

    // 2) 友链抓取：只入队，由 Queue 消费者逐个抓。
    //    单站点超时/失败会按队列策略重试，不会拖垮整轮 cron。
    try {
      const { FriendLinksTable } = await import("@/lib/db/schema");
      const rows = await db
        .select({ id: FriendLinksTable.id })
        .from(FriendLinksTable)
        .where(eq(FriendLinksTable.status, "approved"))
        .orderBy(sql`coalesce(${FriendLinksTable.lastFetchedAt}, 0) asc`)
        .limit(20);

      if (rows.length) {
        await env.QUEUE.sendBatch(
          rows.map((row) => ({
            body: {
              type: "CIRCLE_FETCH" as const,
              data: { friendLinkId: row.id },
            },
          })),
        );
      }
    } catch (error) {
      console.error("[circle] enqueue friend feed failed", error);
    }

    if (result.error) throw new Error("Post popularity sync failed");
  },
} satisfies ExportedHandler<Env>;

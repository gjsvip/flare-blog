/**
 * 多引擎收录自动推送。
 *
 * 发布/更新文章后由 waitUntil 触发，失败不影响发布主流程。
 * 每个引擎独立 try/catch，一个挂了不拖累其他。
 *
 * 支持的引擎与所需凭证（均为可选，没配就自动跳过）：
 *  - IndexNow（Bing / Yandex / Naver / Seznam / Yep 一次同步）：INDEXNOW_KEY，已内置默认值
 *  - 百度普通收录 API：BAIDU_PUSH_TOKEN（在百度搜索资源平台「普通收录-API提交」获取）
 *
 * 未在服务端自动推送的引擎及原因（在页面 head 或站长平台处理，见交付文档）：
 *  - 360：官方只提供「自动收录 JS」+ sitemap，无公开 API token 推送
 *  - 搜狗：无公开 API，只能后台手动提交 / sitemap（第三方推送工具靠模拟账号，有风控风险）
 *  - 百度自动推送 JS：已内置在 __root.tsx head，访客访问即自动提交（无需 token）
 *  - Google：不参与 IndexNow，已废弃 sitemap ping、Indexing API 只对
 *    JobPosting/BroadcastEvent 有效，普通文章只能靠 Search Console 提交 sitemap
 */
import { serverEnv } from "@/lib/env/server.env";

type SubmitContext = BaseContext & { executionCtx: ExecutionContext };

export type SubmitResult = {
  engine: string;
  ok: boolean;
  status?: number;
  detail?: string;
};

const INDEXNOW_ENDPOINTS = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
];

const DEFAULT_INDEXNOW_KEY = "d8ed44603b137fbe6aa63844b1c7758c";

/** KV 去重键：同一 url 7 天内不重复推送 */
const DEDUPE_PREFIX = "seo:submitted:";
const DEDUPE_TTL = 60 * 60 * 24 * 7;

function readOptional(env: Env, key: string): string | undefined {
  const value = (env as unknown as Record<string, unknown>)[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/** 从 env 读取 IndexNow key，博客默认用内置 key */
function indexnowKeyFor(env: Env): string {
  return readOptional(env, "INDEXNOW_KEY") ?? DEFAULT_INDEXNOW_KEY;
}

/**
 * 去重：返回 true 表示此前 7 天推过（应跳过）。
 * KV 不可用时降级为「不去重」（宁可多推，不可漏推）。
 */
async function alreadySubmitted(
  context: SubmitContext,
  url: string,
): Promise<boolean> {
  try {
    const key = `${DEDUPE_PREFIX}${url}`;
    const prev = await context.env.KV.get(key);
    if (prev) return true;
    await context.env.KV.put(key, String(Date.now()), {
      expirationTtl: DEDUPE_TTL,
    });
    return false;
  } catch {
    return false;
  }
}

async function postJson(url: string, body: unknown): Promise<{ status: number; text: string }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  const text = await res.text().catch(() => "");
  return { status: res.status, text };
}

async function postText(url: string, body: string): Promise<{ status: number; text: string }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "text/plain; charset=utf-8" },
    body,
  });
  const text = await res.text().catch(() => "");
  return { status: res.status, text };
}

/** IndexNow：一次提交，参与引擎间自动同步 */
async function submitIndexNow(
  context: SubmitContext,
  url: string,
): Promise<SubmitResult[]> {
  const { DOMAIN } = serverEnv(context.env);
  const key = indexnowKeyFor(context.env);
  const payload = {
    host: DOMAIN,
    key,
    keyLocation: `https://${DOMAIN}/${key}.txt`,
    urlList: [url],
  };
  const out: SubmitResult[] = [];
  for (const endpoint of INDEXNOW_ENDPOINTS) {
    try {
      const { status, text } = await postJson(endpoint, payload);
      out.push({
        engine: `indexnow:${new URL(endpoint).hostname}`,
        ok: status === 200 || status === 202,
        status,
        detail: text.slice(0, 120),
      });
    } catch (err) {
      out.push({
        engine: `indexnow:${new URL(endpoint).hostname}`,
        ok: false,
        detail: String(err),
      });
    }
  }
  return out;
}

/** 百度普通收录 API：http://data.zz.baidu.com/urls?site=&token= */
async function submitBaidu(
  context: SubmitContext,
  url: string,
): Promise<SubmitResult | null> {
  const token = readOptional(context.env, "BAIDU_PUSH_TOKEN");
  if (!token) return null;
  const { DOMAIN } = serverEnv(context.env);
  try {
    const api = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(DOMAIN)}&token=${encodeURIComponent(token)}`;
    const { status, text } = await postText(api, url);
    let ok = status === 200;
    try {
      const json = JSON.parse(text) as { success?: number; error?: number };
      ok = ok && (json.success ?? 0) > 0;
    } catch {
      // 百度返回非 JSON 时按状态码判断
    }
    return { engine: "baidu", ok, status, detail: text.slice(0, 120) };
  } catch (err) {
    return { engine: "baidu", ok: false, detail: String(err) };
  }
}

/**
 * 发布后推送入口。通过 waitUntil 调用，失败不影响发布。
 * skipDedupe=true 时强制推送（用于手动/全量补推）。
 */
export async function submitOnPublish(
  context: SubmitContext,
  postUrl: string,
  options: { skipDedupe?: boolean } = {},
): Promise<SubmitResult[]> {
  if (!options.skipDedupe && (await alreadySubmitted(context, postUrl))) {
    return [{ engine: "dedupe", ok: true, detail: "7 天内已推送，跳过" }];
  }

  const results: SubmitResult[] = [];
  const tasks = [
    submitIndexNow(context, postUrl),
    submitBaidu(context, postUrl),
  ];

  const settled = await Promise.allSettled(tasks);
  for (const item of settled) {
    if (item.status === "fulfilled") {
      if (Array.isArray(item.value)) results.push(...item.value);
      else if (item.value) results.push(item.value);
    }
  }

  console.info("[seo-submit]", postUrl, JSON.stringify(results));
  return results;
}

/** 供手动全量补推脚本调用时打印摘要 */
export function summarize(results: SubmitResult[]): string {
  return results
    .map((r) => `${r.engine}=${r.ok ? "OK" : "FAIL"}${r.status ? `(${r.status})` : ""}`)
    .join(" ");
}

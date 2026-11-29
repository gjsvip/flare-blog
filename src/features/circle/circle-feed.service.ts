import { eq, sql } from "drizzle-orm";
import { FriendLinksTable } from "@/lib/db/schema";
import { isPublicHttpUrl } from "@/lib/validation/safe-url";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const FEED_PATHS = [
  "/rss.xml",
  "/atom.xml",
  "/feed",
  "/feed.xml",
  "/index.xml",
  "/rss",
  "/atom",
  "/feed/",
  "/rss/",
];

/** 每轮最多抓多少个友链，避免一次跑太久 */
const MAX_SITES_PER_RUN = 12;
/** 每个站点首轮最多导入几条历史文章 */
const FIRST_RUN_ITEMS = 2;
/** 稳定后每轮每个站点最多新增几条 */
const RUN_ITEMS = 3;

export interface FeedItem {
  title: string;
  url: string;
  summary: string;
  publishedAt: Date;
}

function decodeEntities(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCharCode(Number.parseInt(code, 16)),
    )
    .replace(/&amp;/g, "&");
}

function stripTags(value: string) {
  return decodeEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function pickTag(block: string, tags: Array<string>) {
  for (const tag of tags) {
    const match = block.match(
      new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "i"),
    );
    if (match?.[1]) return match[1];
  }
  return "";
}

function pickAtomLink(block: string) {
  const alternate = block.match(
    /<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i,
  );
  if (alternate?.[1]) return alternate[1];
  const plain = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (plain?.[1]) return plain[1];
  return "";
}

function safeDate(value: string) {
  const trimmed = stripTags(value);
  if (!trimmed) return new Date();
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return new Date();
  const now = Date.now();
  // 明显是未来时间（时区写错）就拉回现在，避免置顶整页
  return parsed.getTime() > now + 86_400_000 ? new Date() : parsed;
}

/** 聚合站的日报/推荐条目不是好友原创，抓进来只会刷屏 */
function isAggregated(itemUrl: string) {
  try {
    const path = new URL(itemUrl).pathname;
    return /^\/(daily|read|digest)\//i.test(path) || /\/rss\/?$/i.test(path);
  } catch {
    return false;
  }
}

export function parseFeed(xml: string, baseUrl: string): Array<FeedItem> {
  const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(
    (match) => match[0],
  );

  const items: Array<FeedItem> = [];
  for (const block of blocks.slice(0, 12)) {
    const title = stripTags(pickTag(block, ["title"]));
    const rawLink = stripTags(pickTag(block, ["link"])) || pickAtomLink(block);
    if (!title || !rawLink) continue;

    let url: string;
    try {
      url = new URL(decodeEntities(rawLink.trim()), baseUrl).href;
    } catch {
      continue;
    }

    const summary = stripTags(
      pickTag(block, [
        "content:encoded",
        "description",
        "summary",
        "content",
      ]),
    ).slice(0, 150);

    if (isAggregated(url)) continue;

    items.push({
      title: title.slice(0, 200),
      url,
      summary,
      publishedAt: safeDate(
        pickTag(block, ["pubDate", "published", "updated", "dc:date"]),
      ),
    });
  }
  return items;
}

function looksLikeFeed(text: string) {
  return /<rss\b|<feed\b|<rdf:RDF/i.test(text.slice(0, 2000));
}

async function fetchText(url: string, timeout = 7000) {
  const response = await fetch(url, {
    headers: {
      "user-agent": UA,
      accept:
        "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, text/html;q=0.7, */*;q=0.5",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return { body: await response.text(), finalUrl: response.url || url };
}

function discoverFromHtml(html: string, baseUrl: string) {
  const match = html.match(
    /<link\b[^>]*type=["']application\/(?:rss|atom)\+xml["'][^>]*>/i,
  );
  if (!match) return null;
  const href = match[0].match(/href=["']([^"']+)["']/i)?.[1];
  if (!href) return null;
  try {
    return new URL(decodeEntities(href), baseUrl).href;
  } catch {
    return null;
  }
}

/** 没有 RSS 的站点，从首页里挑几条像文章的链接兜底 */
function fallbackFromHomepage(html: string, baseUrl: string) {
  const origin = new URL(baseUrl).origin;
  const anchors = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const seen = new Set<string>();
  const items: Array<FeedItem> = [];

  for (const [, href, label] of anchors) {
    let url: string;
    try {
      url = new URL(decodeEntities(href), baseUrl).href;
    } catch {
      continue;
    }
    if (!url.startsWith(origin)) continue;
    if (/\.(png|jpe?g|webp|svg|css|js|zip|pdf)$/i.test(url)) continue;
    if (seen.has(url)) continue;

    const title = stripTags(label);
    if (title.length < 8 || title.length > 90) continue;
    const path = new URL(url).pathname;
    if (!/\/(post|posts|p|archives?|blog|article|notes?)\//i.test(path)) {
      continue;
    }

    seen.add(url);
    items.push({ title, url, summary: "", publishedAt: new Date() });
    if (items.length >= 3) break;
  }
  return items;
}

async function discoverFeed(siteUrl: string, stored: string | null) {
  if (!isPublicHttpUrl(siteUrl)) {
    throw new Error("站点地址不合法（只抓公网 http/https）");
  }
  if (stored) {
    try {
      const { body, finalUrl } = await fetchText(stored);
      if (looksLikeFeed(body)) {
        return { feedUrl: finalUrl, items: parseFeed(body, finalUrl) };
      }
    } catch {
      // 存的地址失效了，继续探测
    }
  }

  // 抓取首页时用跟随重定向后的最终地址作 base：
  // 有的站点 www 首页会跳裸域（如 www.owo.cab），RSS 里的相对链接若拿
  // 带 www 的地址拼，就会得到一条「点开跳回首页、看不到正文」的坏链。
  let html = "";
  let baseUrl = siteUrl;
  try {
    const home = await fetchText(siteUrl);
    html = home.body;
    baseUrl = home.finalUrl || siteUrl;
  } catch {
    // 首页都打不开，直接返回
  }

  const declared = html ? discoverFromHtml(html, baseUrl) : null;
  if (declared) {
    try {
      const { body, finalUrl } = await fetchText(declared);
      if (looksLikeFeed(body)) {
        return { feedUrl: finalUrl, items: parseFeed(body, finalUrl) };
      }
    } catch {
      // 继续试常见路径
    }
  }

  for (const path of FEED_PATHS) {
    let candidate: string;
    try {
      candidate = new URL(path, baseUrl).href;
    } catch {
      continue;
    }
    try {
      const { body, finalUrl } = await fetchText(candidate, 6000);
      if (looksLikeFeed(body)) {
        return { feedUrl: finalUrl, items: parseFeed(body, finalUrl) };
      }
    } catch {
      // 换下一个
    }
  }

  if (html) {
    const items = fallbackFromHomepage(html, baseUrl);
    if (items.length) return { feedUrl: null, items };
  }

  return { feedUrl: null, items: [] as Array<FeedItem> };
}

export interface CircleFeedResult {
  scanned: number;
  imported: number;
  failed: number;
  details: Array<{
    site: string;
    feedUrl: string | null;
    imported: number;
    error: string | null;
  }>;
}

type FeedLink = typeof FriendLinksTable.$inferSelect;

/** 单个站点：探测 feed → 取条目 → 去重写入 → 回写抓取状态 */
async function syncOneSite(env: Env, db: DB, link: FeedLink) {
  const firstRun = !link.lastFetchedAt;
  try {
    const { feedUrl, items } = await discoverFeed(
      link.siteUrl,
      link.feedUrl ?? null,
    );
    if (!items.length) {
      throw new Error("没抓到文章：站点没有 RSS，或 RSS 里只有聚合内容");
    }

    const take = items.slice(0, firstRun ? FIRST_RUN_ITEMS : RUN_ITEMS);
    let imported = 0;

    for (const item of take) {
      const sourceKey = `friend:${link.id}:${item.url}`;
      const content = item.summary || `${link.siteName} 发布了新文章，点开看看。`;
      const inserted = await env.DB.prepare(
        `INSERT OR IGNORE INTO circle_posts
          (kind, friend_link_id, author_name, author_avatar, author_url, content, link_url, link_title, source_key, published_at)
         VALUES ('friend', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          link.id,
          link.ownerName || link.siteName,
          link.logoUrl ?? null,
          link.siteUrl,
          content,
          item.url,
          item.title,
          sourceKey,
          Math.floor(item.publishedAt.getTime() / 1000),
        )
        .run();
      if ((inserted.meta.changes ?? 0) > 0) imported += 1;
    }

    await db
      .update(FriendLinksTable)
      .set({
        feedUrl: feedUrl ?? link.feedUrl,
        lastFetchedAt: new Date(),
        fetchError: null,
      })
      .where(eq(FriendLinksTable.id, link.id));

    return { site: link.siteName, feedUrl, imported, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await db
      .update(FriendLinksTable)
      .set({
        lastFetchedAt: new Date(),
        fetchError: message.slice(0, 160),
      })
      .where(eq(FriendLinksTable.id, link.id));
    return {
      site: link.siteName,
      feedUrl: link.feedUrl ?? null,
      imported: 0,
      error: message.slice(0, 160),
    };
  }
}

/** 队列消费者用：按 id 抓单个站点 */
export async function syncOneSiteById(env: Env, db: DB, friendLinkId: number) {
  const [link] = await db
    .select()
    .from(FriendLinksTable)
    .where(eq(FriendLinksTable.id, friendLinkId));
  if (!link || link.status !== "approved") return null;
  return await syncOneSite(env, db, link);
}

const CONCURRENCY = 3;

/**
 * 抓一轮友链文章写入朋友圈。
 * - 只处理已通过审核的友链，按「最久没抓」优先轮转
 * - source_key 去重，重复抓不会刷屏
 * - 3 个站点并发，控制单轮总时长
 */
export async function syncFriendFeeds(
  env: Env,
  db: DB,
  options: { forceAll?: boolean } = {},
): Promise<CircleFeedResult> {
  const links = await db
    .select()
    .from(FriendLinksTable)
    .where(eq(FriendLinksTable.status, "approved"))
    .orderBy(sql`coalesce(${FriendLinksTable.lastFetchedAt}, 0) asc`)
    .limit(options.forceAll ? 50 : MAX_SITES_PER_RUN);

  const details: CircleFeedResult["details"] = [];

  for (let index = 0; index < links.length; index += CONCURRENCY) {
    const batch = links.slice(index, index + CONCURRENCY);
    const settled = await Promise.all(
      batch.map((link) => syncOneSite(env, db, link)),
    );
    details.push(...settled);
  }

  return {
    scanned: links.length,
    imported: details.reduce((sum, item) => sum + item.imported, 0),
    failed: details.filter((item) => item.error).length,
    details,
  };
}

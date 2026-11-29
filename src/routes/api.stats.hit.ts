import { createFileRoute } from "@tanstack/react-router";

const BOT_RE =
  /bot|spider|crawler|slurp|bingpreview|googlebot|baiduspider|yandex|facebookexternalhit|curl|wget|python|headless|playwright|puppeteer/i;

function todayKey(now: Date): string {
  // 北京时间（UTC+8）的自然日，和页脚一致
  return new Date(now.getTime() + 8 * 3_600_000).toISOString().slice(0, 10);
}

export const Route = createFileRoute("/api/stats/hit")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const ua = request.headers.get("user-agent") ?? "";
        if (BOT_RE.test(ua)) {
          return new Response("ok", { headers: { "Cache-Control": "no-store" } });
        }

        const url = new URL(request.url);
        // 前端唯一访客标识（localStorage 生成），缺省用 IP
        const visitorId =
          url.searchParams.get("vid") ??
          request.headers.get("cf-connecting-ip") ??
          "anon";
        const day = todayKey(new Date());
        const db = context.env.DB;

        // 统计在后台任务里跑，不阻塞响应
        context.executionCtx.waitUntil(
          (async () => {
            // 1) 跨天重置 today_views
            await db
              .prepare(
                `UPDATE site_stats SET value = 0, updated_at = unixepoch()
                 WHERE key = 'today_views' AND COALESCE(updated_at, 0) < ?`,
              )
              .bind(Math.floor(new Date(day + "T00:00:00+08:00").getTime() / 1000))
              .run();

            // 2) 累加总访问 + 今日访问
            await db
              .prepare(
                "UPDATE site_stats SET value = value + 1, updated_at = unixepoch() WHERE key IN ('total_views', 'today_views')",
              )
              .run();

            // 3) 独立访客去重（同一 vid + 当天 只记一次）
            const inserted = await db
              .prepare(
                "INSERT OR IGNORE INTO site_visitors (visitor_id, visit_date, created_at) VALUES (?, ?, unixepoch())",
              )
              .bind(visitorId, day)
              .run();
            if (inserted.meta?.changes && inserted.meta.changes > 0) {
              await db
                .prepare(
                  "UPDATE site_stats SET value = value + 1, updated_at = unixepoch() WHERE key = 'unique_visitors'",
                )
                .run();
            }
          })(),
        );

        // 返回一个 1x1 透明 gif，前端可用 img 上报（兼容无 fetch 场景）
        const gif = Uint8Array.from(
          atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"),
          (c) => c.charCodeAt(0),
        );
        return new Response(gif, {
          headers: {
            "Content-Type": "image/gif",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});

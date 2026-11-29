import { createFileRoute } from "@tanstack/react-router";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "public, max-age=60",
};

async function readCounter(
  db: D1Database,
  key: string,
): Promise<number> {
  const row = await db
    .prepare("SELECT value FROM site_stats WHERE key = ?")
    .bind(key)
    .first<{ value: number }>();
  return row?.value ?? 0;
}

export const Route = createFileRoute("/api/stats")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        try {
          const db = context.env.DB;
          const [totalViews, todayViews, uniqueVisitors] = await Promise.all([
            readCounter(db, "total_views"),
            readCounter(db, "today_views"),
            readCounter(db, "unique_visitors"),
          ]);
          return new Response(
            JSON.stringify({ totalViews, todayViews, uniqueVisitors }),
            { headers: JSON_HEADERS },
          );
        } catch {
          return new Response(
            JSON.stringify({ totalViews: 0, todayViews: 0, uniqueVisitors: 0 }),
            { headers: JSON_HEADERS },
          );
        }
      },
    },
  },
});

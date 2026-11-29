import { createFileRoute } from "@tanstack/react-router";
import { getRequestSession } from "@/lib/auth/get-request-session";
import { getRateLimiter } from "@/lib/do/rate-limiter-binding";

interface TrackRow {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  cover_url: string | null;
  audio_key: string;
  duration: number | null;
  sort_order: number;
  enabled: number;
  created_at: number;
}

async function requireAdmin() {
  const session = await getRequestSession();
  if (session?.user?.role !== "admin") return null;
  return session;
}

function toClient(row: TrackRow) {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album ?? "",
    coverUrl: row.cover_url ?? "",
    duration: row.duration ?? 0,
    sortOrder: row.sort_order,
    enabled: Boolean(row.enabled),
    createdAt: row.created_at,
    url: `/api/music/file?id=${row.id}`,
  };
}

export const Route = createFileRoute("/api/admin/music")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const session = await requireAdmin();
        if (!session) return new Response("Unauthorized", { status: 401 });
        const rows = await context.env.DB.prepare(
          "SELECT id, title, artist, album, cover_url, audio_key, duration, sort_order, enabled, created_at FROM music_tracks ORDER BY sort_order ASC, id DESC",
        ).all<TrackRow>();
        return Response.json({ tracks: (rows.results ?? []).map(toClient) });
      },

      POST: async ({ request, context }) => {
        // 上传放开给所有登录用户；admin 不受限，普通用户每小时 5 首。
        const session = await getRequestSession();
        if (!session?.user?.id) {
          return new Response("Unauthorized", { status: 401 });
        }
        if (session.user.role !== "admin") {
          const limiter = await getRateLimiter(`${session.user.id}:music:upload`);
          const result = await limiter.checkLimit({ capacity: 5, interval: "1h" });
          if (!result.allowed) {
            return Response.json(
              { error: "每小时最多上传 5 首，请稍后再试" },
              { status: 429 },
            );
          }
        }

        const form = await request.formData();
        const file = form.get("file");
        if (!(file instanceof File) || file.size === 0) {
          return Response.json({ error: "请选择音频文件" }, { status: 400 });
        }
        if (file.size > 30 * 1024 * 1024) {
          return Response.json({ error: "单曲不能超过 30MB" }, { status: 400 });
        }

        const title = String(form.get("title") || file.name.replace(/\.[^.]+$/, ""));
        const artist = String(form.get("artist") || "未知歌手");
        const album = String(form.get("album") || "");
        const coverUrl = String(form.get("coverUrl") || "");
        const duration = Number(form.get("duration") || 0) || null;
        const sortOrder = Number(form.get("sortOrder") || 0) || 0;

        const safeName = file.name.replace(/[^\w.-]+/g, "_").slice(-60);
        const key = `music/${Date.now()}-${safeName}`;
        await context.env.R2.put(key, file.stream(), {
          httpMetadata: { contentType: file.type || "audio/mpeg" },
          customMetadata: { originalName: file.name },
        });

        await context.env.DB.prepare(
          "INSERT INTO music_tracks (title, artist, album, cover_url, audio_key, mime_type, duration, sort_order, enabled) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)",
        )
          .bind(
            title,
            artist,
            album,
            coverUrl,
            key,
            file.type || "audio/mpeg",
            duration,
            sortOrder,
          )
          .run();

        return Response.json({ ok: true });
      },

      DELETE: async ({ request, context }) => {
        const session = await requireAdmin();
        if (!session) return new Response("Unauthorized", { status: 401 });
        const id = Number(new URL(request.url).searchParams.get("id"));
        if (!id) return new Response("Bad Request", { status: 400 });

        const row = await context.env.DB.prepare(
          "SELECT audio_key FROM music_tracks WHERE id = ?",
        )
          .bind(id)
          .first<{ audio_key: string }>();
        if (row?.audio_key) {
          await context.env.R2.delete(row.audio_key);
        }
        await context.env.DB.prepare("DELETE FROM music_tracks WHERE id = ?")
          .bind(id)
          .run();
        return Response.json({ ok: true });
      },

      PATCH: async ({ request, context }) => {
        const session = await requireAdmin();
        if (!session) return new Response("Unauthorized", { status: 401 });
        const body = (await request.json().catch(() => null)) as {
          id?: number;
          enabled?: boolean;
          sortOrder?: number;
        } | null;
        if (!body?.id) return new Response("Bad Request", { status: 400 });

        if (typeof body.enabled === "boolean") {
          await context.env.DB.prepare(
            "UPDATE music_tracks SET enabled = ?, updated_at = unixepoch() WHERE id = ?",
          )
            .bind(body.enabled ? 1 : 0, body.id)
            .run();
        }
        if (typeof body.sortOrder === "number") {
          await context.env.DB.prepare(
            "UPDATE music_tracks SET sort_order = ?, updated_at = unixepoch() WHERE id = ?",
          )
            .bind(body.sortOrder, body.id)
            .run();
        }
        return Response.json({ ok: true });
      },
    },
  },
});

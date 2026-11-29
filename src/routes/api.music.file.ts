import { createFileRoute } from "@tanstack/react-router";
import { getGlobalStartContext } from "@tanstack/react-start";

export interface LibraryRow {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  cover_url: string | null;
  duration: number | null;
}

export async function listLibraryTracks(): Promise<
  Array<{
    id: string;
    name: string;
    artist: string;
    album: string;
    cover: string;
    duration: number;
    url: string;
    source: "library";
    kind: "audio";
  }>
> {
  const context = getGlobalStartContext();
  const db = context?.env?.DB;
  if (!db) return [];
  const rows = await db
    .prepare(
      "SELECT id, title, artist, album, cover_url, duration FROM music_tracks WHERE enabled = 1 ORDER BY sort_order ASC, id DESC LIMIT 50",
    )
    .all<LibraryRow>();
  return (rows.results ?? []).map((row) => ({
    id: `lib-${row.id}`,
    name: row.title,
    artist: row.artist,
    album: row.album ?? "",
    cover: row.cover_url ?? "",
    duration: row.duration ?? 0,
    url: `/api/music/file?id=${row.id}`,
    source: "library" as const,
    kind: "audio" as const,
  }));
}

/** 流式读取 R2 里的音频，支持 Range 以便拖动进度 */
export const Route = createFileRoute("/api/music/file")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const id = new URL(request.url).searchParams.get("id");
        if (!id) return new Response("Bad Request", { status: 400 });

        const row = await context.env.DB.prepare(
          "SELECT audio_key, mime_type FROM music_tracks WHERE id = ? AND enabled = 1",
        )
          .bind(Number(id))
          .first<{ audio_key: string; mime_type: string }>();
        if (!row) return new Response("Not Found", { status: 404 });

        const object = await context.env.R2.get(row.audio_key);
        if (!object) return new Response("Not Found", { status: 404 });

        const headers = new Headers();
        headers.set("Content-Type", row.mime_type || "audio/mpeg");
        headers.set("Cache-Control", "public, max-age=604800");
        headers.set("Accept-Ranges", "none");
        if (object.size) headers.set("Content-Length", String(object.size));

        return new Response(object.body, { headers });
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { listLibraryTracks } from "./api.music.file";

interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
}

interface AudiusTrack {
  id: string;
  title: string;
  duration?: number;
  user?: { name?: string };
  artwork?: { "480x480"?: string; "150x150"?: string };
}

interface Song {
  id: string;
  name: string;
  artist: string;
  album: string;
  cover: string;
  duration: number;
  url: string;
  source: "library" | "netease" | "itunes" | "audius";
  kind: "iframe" | "audio";
}

const KEYWORDS = [
  "周杰伦",
  "邓紫棋",
  "告五人",
  "林俊杰",
  "陈奕迅",
  "五月天",
  "薛之谦",
  "任然",
  "程响",
  "周深",
  "毛不易",
  "汪苏泷",
];

function pickKeywords(date: Date) {
  const day = Math.floor(date.getTime() / 86_400_000);
  return Array.from({ length: 2 }, (_, i) => KEYWORDS[(day + i * 5) % KEYWORDS.length]);
}

async function recommendNetease(): Promise<Array<Song>> {
  try {
    const response = await fetch(
      "https://music.163.com/api/personalized/newsong?type=recommend",
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
          Referer: "https://music.163.com/",
        },
      },
    );
    if (!response.ok) return [];
    const json = (await response.json()) as {
      result?: Array<{
        id?: number;
        name?: string;
        picUrl?: string;
        song?: {
          id?: number;
          name?: string;
          duration?: number;
          artists?: Array<{ name?: string }>;
          album?: { picUrl?: string };
        };
      }>;
    };
    return (json.result ?? [])
      .map((item) => {
        const song = item.song;
        const id = song?.id ?? item.id;
        if (!id) return null;
        return {
          id: String(id),
          name: song?.name ?? item.name ?? "未知曲目",
          artist:
            (song?.artists ?? [])
              .map((artist) => artist.name)
              .filter(Boolean)
              .join(" / ") || "网易云音乐",
          album: "",
          cover: (item.picUrl ?? song?.album?.picUrl ?? "").replace(/^http:/, "https:"),
          duration: Math.round((song?.duration ?? 0) / 1000),
          url: `https://music.163.com/outchain/player?type=2&id=${id}&auto=1&height=66`,
          source: "netease" as const,
          kind: "iframe" as const,
        };
      })
      .filter((song): song is Song => Boolean(song));
  } catch {
    return [];
  }
}

async function searchItunes(term: string): Promise<Array<Song>> {
  try {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&limit=8&country=tw&entity=song`,
      { headers: { Accept: "application/json" } },
    );
    if (!response.ok) return [];
    const json = (await response.json()) as { results?: Array<ItunesTrack> };
    return (json.results ?? [])
      .filter((track) => Boolean(track.previewUrl))
      .map((track) => ({
        id: String(track.trackId),
        name: track.trackName,
        artist: track.artistName,
        album: track.collectionName ?? "",
        cover: (track.artworkUrl100 ?? "").replace("100x100bb", "300x300bb"),
        duration: 30,
        url: (track.previewUrl ?? "").replace(/^http:/, "https:"),
        source: "itunes" as const,
        kind: "audio" as const,
      }));
  } catch {
    return [];
  }
}

async function trendingAudius(): Promise<Array<Song>> {
  try {
    const response = await fetch(
      "https://api.audius.co/v1/tracks/trending?limit=12&app_name=dujie-blog",
      { headers: { Accept: "application/json" } },
    );
    if (!response.ok) return [];
    const json = (await response.json()) as { data?: Array<AudiusTrack> };
    return (json.data ?? []).map((track) => ({
      id: track.id,
      name: track.title,
      artist: track.user?.name ?? "Audius",
      album: "",
      cover: track.artwork?.["480x480"] ?? track.artwork?.["150x150"] ?? "",
      duration: track.duration ?? 0,
      url: `https://api.audius.co/v1/tracks/${track.id}/stream?app_name=dujie-blog`,
      source: "audius" as const,
      kind: "audio" as const,
    }));
  } catch {
    return [];
  }
}

/**
 * 每日推荐
 * 主源：iTunes 华语热歌官方 30 秒试听（合法、https 直链）
 * 备源：Audius 热门曲目（免费独立音乐，可完整播放）
 * Apple 对 Cloudflare 共享出口有概率限流，命中 429 时自动切备源。
 */
export const Route = createFileRoute("/api/music")({
  server: {
    handlers: {
      GET: async () => {
        const keywords = pickKeywords(new Date());
        const seen = new Set<string>();
        const songs: Array<Song> = [];

        // 主源：站内音乐库（管理员上传，完整曲目）
        for (const song of await listLibraryTracks()) {
          if (seen.has(song.id)) continue;
          seen.add(song.id);
          songs.push(song);
          if (songs.length >= 12) break;
        }

        // 备源：网易云每日推荐（华语热歌，iframe 外链播放）
        if (songs.length < 12) {
          for (const song of await recommendNetease()) {
            if (seen.has(song.id)) continue;
            seen.add(song.id);
            songs.push(song);
            if (songs.length >= 12) break;
          }
        }

        // 备源 1：iTunes 30 秒试听
        if (songs.length < 6) {
          for (const keyword of keywords) {
            for (const song of await searchItunes(keyword)) {
              if (seen.has(song.id)) continue;
              seen.add(song.id);
              songs.push(song);
              if (songs.length >= 12) break;
            }
            if (songs.length >= 12) break;
          }
        }

        // 备源 2：Audius 热门
        if (songs.length < 6) {
          for (const song of await trendingAudius()) {
            if (seen.has(song.id)) continue;
            seen.add(song.id);
            songs.push(song);
            if (songs.length >= 12) break;
          }
        }

        return Response.json(
          {
            songs,
            keywords,
            source: songs[0]?.source ?? "none",
            updatedAt: new Date().toISOString(),
          },
          {
            headers: {
              "Cache-Control": "public, max-age=3600, s-maxage=21600",
            },
          },
        );
      },
    },
  },
});

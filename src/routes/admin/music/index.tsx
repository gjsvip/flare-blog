import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Loader2, Music4, Trash2, Upload } from "lucide-react";

interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number;
  sortOrder: number;
  enabled: boolean;
  url: string;
}

export const Route = createFileRoute("/admin/music/")({
  ssr: false,
  component: MusicLibraryPage,
  head: () => ({ meta: [{ title: "音乐库 · 后台" }] }),
});

function formatTime(seconds: number) {
  if (!seconds) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function MusicLibraryPage() {
  const [tracks, setTracks] = useState<Array<Track>>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const load = async () => {
    const response = await fetch("/api/admin/music");
    if (!response.ok) {
      setMessage("没有权限或加载失败");
      setLoading(false);
      return;
    }
    const data = (await response.json()) as { tracks: Array<Track> };
    setTracks(data.tracks);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const upload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    const files = formData
      .getAll("file")
      .filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length === 0) {
      setMessage("请选择音频文件");
      return;
    }
    setUploading(true);
    let ok = 0;
    let failed = 0;
    let lastError = "";
    // 逐个上传：后端接口一次只收一首，限流也按首计数。
    for (const file of files) {
      const body = new FormData();
      for (const [key, value] of formData.entries()) {
        if (key !== "file") body.set(key, value);
      }
      body.set("file", file);
      // 多文件时用各自文件名当标题，单文件时沿用表单填写的标题。
      if (files.length > 1) {
        body.set("title", file.name.replace(/\.[^.]+$/, ""));
      }
      try {
        const response = await fetch("/api/admin/music", {
          method: "POST",
          body,
        });
        if (response.ok) {
          ok += 1;
        } else {
          failed += 1;
          const error = (await response.json().catch(() => null)) as { error?: string } | null;
          lastError = error?.error ?? "上传失败";
        }
      } catch {
        failed += 1;
        lastError = "网络错误";
      }
    }
    setUploading(false);
    const parts: string[] = [];
    if (ok) parts.push(`成功 ${ok} 首`);
    if (failed) parts.push(`失败 ${failed} 首${lastError ? `（${lastError}）` : ""}`);
    setMessage(parts.join("，"));
    if (ok) {
      formRef.current.reset();
      await load();
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm("删除这首曲子？文件也会从 R2 移除。")) return;
    await fetch(`/api/admin/music?id=${id}`, { method: "DELETE" });
    await load();
  };

  const toggle = async (track: Track) => {
    await fetch("/api/admin/music", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: track.id, enabled: !track.enabled }),
    });
    await load();
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 md:p-6">
      <header className="fuwari-card-base p-5">
        <h1 className="text-xl font-bold">音乐库</h1>
        <p className="mt-1 text-sm fuwari-text-50">
          上传的曲子会进入首页「每日推荐」，前台按顺序播放，停用后立即下架。
        </p>
      </header>

      <form
        ref={formRef}
        onSubmit={upload}
        className="fuwari-card-base flex flex-col gap-3 p-5"
      >
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <Upload size={16} /> 上传新曲
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs">
            音频文件（可多选，mp3/m4a，单首≤30MB）
            <input
              name="file"
              type="file"
              accept="audio/*"
              multiple
              required
              className="rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            标题
            <input
              name="title"
              required
              className="rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            歌手
            <input
              name="artist"
              defaultValue="未知歌手"
              className="rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            专辑（可选）
            <input
              name="album"
              className="rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            封面地址（可选）
            <input
              name="coverUrl"
              placeholder="/images/... 或 https://"
              className="rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            排序（越小越前）
            <input
              name="sortOrder"
              type="number"
              defaultValue={0}
              className="rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5"
            />
          </label>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-lg bg-(--fuwari-primary) px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {uploading ? "上传中…" : "上传"}
          </button>
          {message && <span className="text-xs fuwari-text-50">{message}</span>}
        </div>
      </form>

      <section className="fuwari-card-base p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
          <Music4 size={16} /> 曲库（{tracks.length}）
        </h2>
        {loading ? (
          <p className="text-xs fuwari-text-50">加载中…</p>
        ) : tracks.length === 0 ? (
          <p className="text-xs fuwari-text-50">还没有上传曲子，前台会回退到每日推荐。</p>
        ) : (
          <div className="flex flex-col">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center gap-3 border-b border-black/5 py-3 last:border-0 dark:border-white/5"
              >
                <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-black/5 dark:bg-white/10">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-(--fuwari-primary)">
                      <Music4 size={16} />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{track.title}</div>
                  <div className="truncate text-xs fuwari-text-50">
                    {track.artist} · {formatTime(track.duration)} · 排序 {track.sortOrder}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(track)}
                  className="rounded-md px-2 py-1 text-xs fuwari-text-50 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  {track.enabled ? "已上架" : "已停用"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(track.id)}
                  className="rounded-md p-1.5 text-red-500 hover:bg-red-500/10"
                  aria-label="删除"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

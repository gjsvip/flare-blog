import { createFileRoute } from "@tanstack/react-router";
import { Disc3, Pause, Play, Radio, SkipForward } from "lucide-react";
import {
  formatClock,
  useMusic,
} from "@/components/layout/xinghui/xh-music-provider";

export const Route = createFileRoute("/_public/music")({
  component: MusicPage,
  head: () => ({
    meta: [{ title: "音乐 · 渡劫博客" }, { name: "description", content: "写作时的背景电台。" }],
  }),
});

function MusicPage() {
  const { track, tracks, index, playing, progress, duration, toggle, next, playAt } = useMusic();
  const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="qy-card ">
        <span className="xh-eyebrow">CLOUD MUSIC · 站内电台</span>
        <h1 className="mt-2 text-[27px] font-black">音乐</h1>
        <p className="mt-2 text-[12.5px] text-(--xh-muted)">
          每天从华语热歌里挑 12 首：能拿到官方试听就放 30 秒片段，拿不到就切独立音乐完整曲目。
        </p>
      </header>

      <section className="qy-card ">
        <div className="flex items-center gap-5">
          <div className="xh-radio-cover" style={{ width: 76, height: 76 }}>
            <div className="grid h-full w-full place-items-center">
              <Disc3
                size={30}
                className={playing ? "animate-spin" : ""}
                style={{ animationDuration: "6s" }}
              />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="xh-radio-label">NOW PLAYING</div>
            <h2 className="mt-1 truncate text-[19px] font-black">{track.title}</h2>
            <p className="text-[11.5px] text-(--xh-muted)">{track.artist}</p>
            <div className="xh-radio-bar mt-3">
              <span>{formatClock(progress)}</span>
              <div className="xh-radio-track">
                <span style={{ width: `${pct}%`, animation: "none" }} />
              </div>
              <span>{duration ? formatClock(duration) : "--:--"}</span>
            </div>
          </div>
          <button
            type="button"
            className="xh-radio-play"
            aria-label={playing ? "暂停" : "播放"}
            onClick={toggle}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
          </button>
          <button type="button" className="xh-icon-btn" aria-label="下一首" onClick={next}>
            <SkipForward size={16} />
          </button>
        </div>
      </section>

      <section className="qy-card ">
        <h2 className="mb-2 flex items-center gap-2 text-[14px] font-black">
          <Radio size={15} /> 播放列表
        </h2>
        <div className="flex flex-col">
          {tracks.map((item, i) => (
            <button
              key={`${item.title}-${i}`}
              type="button"
              onClick={() => playAt(i)}
              className="flex items-center gap-3 border-b border-(--xh-border) py-3 text-left last:border-0"
            >
              <span className="w-5 text-[11px] text-(--xh-dim)">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className="block truncate text-[13px] font-bold"
                  style={{ color: i === index ? "#a5b4fc" : undefined }}
                >
                  {item.title}
                </span>
                <span className="block text-[10.5px] text-(--xh-dim)">
                  {item.artist} · 试听 30s
                </span>
              </span>
              {i === index && playing ? (
                <Pause size={14} className="text-[#a5b4fc]" />
              ) : (
                <Play size={14} className="text-(--xh-dim)" />
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

import { Pause, Play, SkipForward, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface Track {
  title: string;
  artist: string;
  url: string;
  kind?: "audio" | "iframe";
}

/**
 * 站内电台：公开授权的示例音源（SoundHelix, CC BY）。
 * 后续把 url 换成自己的 R2 / 网易云外链即可，播放器逻辑不变。
 */
export const TRACKS: Array<Track> = [
  {
    title: "Cloud Drift",
    artist: "SoundHelix · CC BY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    title: "Edge Runner",
    artist: "SoundHelix · CC BY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
  },
  {
    title: "Night Deploy",
    artist: "SoundHelix · CC BY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
  },
];

interface DailySong {
  id: string;
  name: string;
  artist: string;
  album?: string;
  cover?: string;
  duration?: number;
  url: string;
  kind?: "audio" | "iframe";
}

const DAILY_CACHE_KEY = "xh-daily-songs";

interface MusicContextValue {
  track: Track;
  tracks: Array<Track>;
  index: number;
  playing: boolean;
  progress: number;
  duration: number;
  started: boolean;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (value: number) => void;
  playAt: (index: number) => void;
  dismiss: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error("useMusic must be used inside XhMusicProvider");
  }
  return context;
}

export function XhMusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [started, setStarted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [tracks, setTracks] = useState<Array<Track>>(TRACKS);
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);

  // 每日推荐：服务端代理网易云公开推荐接口，当天缓存
  useEffect(() => {
    let alive = true;
    try {
      const cached = sessionStorage.getItem(DAILY_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Array<DailySong>;
        if (Array.isArray(parsed) && parsed.length) {
          setTracks(
            parsed.map((song) => ({
              title: song.name,
              artist: song.artist,
              url: song.url,
              kind: song.kind ?? "audio",
            })),
          );
          return;
        }
      }
    } catch {
      // ignore broken cache
    }
    fetch("/api/music")
      .then((response) => response.json())
      .then((data: { songs?: Array<DailySong> }) => {
        if (!alive || !data.songs?.length) return;
        setTracks(
          data.songs.map((song) => ({
            title: song.name,
            artist: song.artist,
            url: song.url,
            kind: song.kind ?? "audio",
          })),
        );
        try {
          sessionStorage.setItem(DAILY_CACHE_KEY, JSON.stringify(data.songs));
        } catch {
          // ignore quota errors
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const track = tracks[index % tracks.length] ?? TRACKS[0];

  useEffect(() => {
    if (track.kind === "iframe") return;
    const audio = new Audio(track.url);
    audio.preload = "none";
    audioRef.current = audio;

    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onEnd = () => setIndex((value) => (value + 1) % tracks.length);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);

    const onError = () => {
      // 版权受限的曲目直接跳过
      setIndex((value) => (value + 1) % tracks.length);
    };
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, [track.url, tracks.length]);

  // 切歌后保持播放状态
  useEffect(() => {
    if (!playing) return;
    if (track.kind === "iframe") {
      setIframeSrc(track.url);
      return;
    }
    setIframeSrc(null);
    const audio = audioRef.current;
    if (!audio) return;
    void audio.play().catch(() => setPlaying(false));
  }, [playing, index, track.kind, track.url]);

  const toggle = useCallback(() => {
    if (track.kind === "iframe") {
      setStarted(true);
      setHidden(false);
      if (playing) {
        setIframeSrc(null);
        setPlaying(false);
      } else {
        setIframeSrc(track.url);
        setPlaying(true);
      }
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    setStarted(true);
    setHidden(false);
    if (audio.paused) {
      void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  }, [track, playing]);

  const next = useCallback(() => {
    setIndex((value) => (value + 1) % tracks.length);
    setStarted(true);
    setHidden(false);
  }, []);

  const prev = useCallback(() => {
    setIndex((value) => (value - 1 + tracks.length) % tracks.length);
    setStarted(true);
    setHidden(false);
  }, []);

  const seek = useCallback((value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setProgress(value);
  }, []);

  const playAt = useCallback((value: number) => {
    setIndex(((value % tracks.length) + tracks.length) % tracks.length);
    setPlaying(true);
    setStarted(true);
    setHidden(false);
  }, []);

  const dismiss = useCallback(() => {
    setHidden(true);
    setIframeSrc(null);
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      setPlaying(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      track,
      tracks,
      index,
      playing,
      progress,
      duration,
      started,
      toggle,
      next,
      prev,
      seek,
      playAt,
      dismiss,
    }),
    [track, tracks, index, playing, progress, duration, started, toggle, next, prev, seek, playAt, dismiss],
  );

  return (
    <MusicContext.Provider value={value}>
      {children}
      {iframeSrc && (
        <iframe
          title="music"
          src={iframeSrc}
          allow="autoplay"
          style={{
            position: "fixed",
            left: "-9999px",
            top: 0,
            width: 1,
            height: 1,
            opacity: 0,
            pointerEvents: "none",
          }}
        />
      )}
      {started && !hidden && (
        <div className="xh-float-player" data-playing={playing}>
          <div className="xh-fp-fallback">
            <span className="text-[10px] font-black text-white">♪</span>
          </div>
          <span className="xh-fp-title">{track.title}</span>
          <button
            type="button"
            className="xh-fp-btn"
            aria-label={playing ? "暂停" : "播放"}
            onClick={toggle}
          >
            {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          </button>
          <button type="button" aria-label="下一首" onClick={next}>
            <SkipForward size={14} />
          </button>
          <button type="button" className="xh-fp-close" aria-label="关闭" onClick={dismiss}>
            <X size={13} />
          </button>
        </div>
      )}
    </MusicContext.Provider>
  );
}

export function formatClock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

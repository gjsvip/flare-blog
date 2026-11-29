import { useRouteContext } from "@tanstack/react-router";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";

interface KanadeHeroProps {
  compact?: boolean;
  title: string;
  subtitle: string;
  eyebrow?: string;
}

/**
 * Kanade 的沉浸式 Hero：全幅大图 + 冷调遮罩 + 居中排版 + 底部三层波浪。
 * 观感参考 sudoriaa/Kanade-Astro 的 Welcome.astro / Waves.vue。
 */
export function KanadeHero({
  compact = false,
  title,
  subtitle,
  eyebrow,
}: KanadeHeroProps) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const homeBg = getPublicImageSrc(
    siteConfig.theme.fuwari.homeBg,
    PUBLIC_IMAGE_WIDTH.banner,
  );

  return (
    <section
      className={`k-hero${compact ? " is-compact" : ""}`}
      aria-label={title}
    >
      <img
        src={homeBg}
        alt=""
        aria-hidden="true"
        fetchPriority={compact ? "auto" : "high"}
        className="absolute inset-0 h-full w-full object-cover object-center dark:hidden"
        style={{ objectPosition: "center 43%" }}
      />
      <img
        src="/images/home-bg.webp"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 hidden h-full w-full object-cover object-center dark:block"
        style={{ objectPosition: "center 43%" }}
      />
      <div className="k-hero-shade" />

      <div className="k-hero-content">
        <span className="k-hero-eyebrow">
          {eyebrow ?? (compact ? "PAGE · 当前所在" : "MAINTAINING · 持续更新中")}
        </span>
        <h1 className="k-hero-title">
          {title}
          <span className="k-hero-spark" aria-hidden="true">
            ✧
          </span>
        </h1>
        <p className="k-hero-sub">{subtitle}</p>
        {compact ? null : (
          <a href="#main-content" className="k-hero-explore">
            开始阅读
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </a>
        )}
      </div>

      <span className="k-hero-note" aria-hidden="true">
        ROSEMARY · KANADE
      </span>

      <div className="k-hero-waves" aria-hidden="true">
        <svg
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <path
              id="k-gentle-wave"
              d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z"
            />
          </defs>
          <g className="k-parallax">
            <use href="#k-gentle-wave" x="48" y="0" className="k-wave-layer k-wave-1" />
            <use href="#k-gentle-wave" x="48" y="3" className="k-wave-layer k-wave-2" />
            <use href="#k-gentle-wave" x="48" y="7" className="k-wave-layer" />
          </g>
        </svg>
      </div>
    </section>
  );
}

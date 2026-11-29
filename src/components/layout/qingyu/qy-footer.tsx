import { useRouteContext } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";
import {
  resolveSocialHref,
  SOCIAL_PLATFORMS,
} from "@/features/config/utils/social-platforms";

const BIRTH = new Date("2025-10-23T00:00:00+08:00").getTime();

export function QyFooter() {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const [uptime, setUptime] = useState("");
  const [views, setViews] = useState<number | null>(null);
  const socials = siteConfig.social.filter((link) => link.url).slice(0, 3);

  useEffect(() => {
    const tick = () => {
      const diff = Date.now() - BIRTH;
      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff % 86_400_000) / 3_600_000);
      const mins = Math.floor((diff % 3_600_000) / 60_000);
      const secs = Math.floor((diff % 60_000) / 1000);
      setUptime(`${days} 天 ${hours} 时 ${mins} 分 ${secs} 秒`);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // 真实访问统计：生成稳定访客标识 → 上报一次 → 拉取总数显示
  useEffect(() => {
    let vid = "";
    try {
      vid = window.localStorage.getItem("dq-vid") ?? "";
      if (!vid) {
        vid =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        window.localStorage.setItem("dq-vid", vid);
      }
    } catch {
      vid = "anon";
    }

    // 每个页面加载只计一次（sessionStorage 防止同会话刷新刷量）
    let counted = false;
    try {
      counted = window.sessionStorage.getItem("dq-viewed") === "1";
    } catch {
      /* ignore */
    }

    if (!counted) {
      const beacon = new Image();
      beacon.src = `/api/stats/hit?vid=${encodeURIComponent(vid)}`;
      try {
        window.sessionStorage.setItem("dq-viewed", "1");
      } catch {
        /* ignore */
      }
    }

    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { totalViews?: number } | null) => {
        if (typeof d?.totalViews === "number") setViews(d.totalViews);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="qy-footer">
      <div className="qy-footer-inner">
        <div className="qy-footer-left">
          <div className="qy-footer-brand">
            <img
              src={getPublicImageSrc(
                siteConfig.theme.fuwari.avatar,
                PUBLIC_IMAGE_WIDTH.avatar,
              )}
              alt=""
            />
            <b>{siteConfig.title}</b>
          </div>
          <p className="qy-footer-slogan">把好奇心变成代码，把踩坑写成路标。</p>
          <p>© 2025–{new Date().getFullYear()} {siteConfig.author}</p>
          <p>Cloudflare 全栈 · 无服务器部署</p>
        </div>

        <div className="qy-footer-right">
          <div className="qy-footer-label">联系方式</div>
          <div className="qy-footer-icons">
            {socials.map((link, index) => {
              const preset =
                link.platform !== "custom" ? SOCIAL_PLATFORMS[link.platform] : null;
              const Icon = preset?.icon;
              return (
                <a
                  key={`${link.platform}-${index}`}
                  href={resolveSocialHref(link.platform, link.url)}
                  aria-label={preset?.label ?? link.label ?? ""}
                  target={link.platform === "email" ? undefined : "_blank"}
                  rel="noreferrer"
                >
                  {Icon ? <Icon size={15} strokeWidth={1.8} /> : null}
                </a>
              );
            })}
          </div>
          <div className="qy-footer-links">
            <a href="/rss.xml">RSS</a>
            <span>|</span>
            <a href="/sitemap.xml">Sitemap</a>
            <span>|</span>
            <a href="/friend-links">友链</a>
            <span>|</span>
            <a href="/about">关于</a>
          </div>
          <div className="qy-footer-uptime">
            本站已运转：<b>{uptime || "——"}</b>
          </div>
          {views !== null && (
            <div className="qy-footer-uptime">
              已被访问：<b>{views.toLocaleString("zh-CN")}</b> 次
            </div>
          )}
          <div className="qy-footer-meta">Cloudflare · TanStack Start · D1</div>
        </div>
      </div>
    </footer>
  );
}

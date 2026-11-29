import { useRouteContext } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";

/**
 * 启动动画：圆环头像 + 站名 + 进度条，每个会话只出现一次。
 * 参考 XinghuisamaBlogs 的 SplashScreen。
 */
export function XhSplashScreen() {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const [mounted, setMounted] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("xh-splash") === "1";
    } catch {
      seen = false;
    }
    if (seen) return;

    setMounted(true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const fadeTimer = window.setTimeout(() => setFading(true), 1500);
    const endTimer = window.setTimeout(() => {
      setMounted(false);
      document.body.style.overflow = previous;
      try {
        sessionStorage.setItem("xh-splash", "1");
      } catch {
        // ignore
      }
    }, 2150);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
      document.body.style.overflow = previous;
    };
  }, []);

  if (!mounted) return null;

  return (
    <div className="xh-splash" data-fade={fading} aria-hidden="true">
      <div className="xh-splash-ring">
        <img
          className="xh-splash-avatar"
          src={getPublicImageSrc(
            siteConfig.theme.fuwari.avatar,
            PUBLIC_IMAGE_WIDTH.avatar,
          )}
          alt=""
        />
      </div>
      <p className="xh-splash-name">{siteConfig.title}</p>
      <span className="xh-splash-sub">Initializing System</span>
      <div className="xh-splash-bar">
        <span />
      </div>
      <span className="xh-splash-hint">CLOUDFLARE WORKERS · TANSTACK START</span>
    </div>
  );
}

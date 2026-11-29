import { useRouteContext } from "@tanstack/react-router";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";

/**
 * 深空背景层：壁纸 + 冷色薄雾 + 流动渐变光斑 + 星点。
 * 结构对齐 XinghuisamaBlogs 的 layout 背景组。
 */
export function XhBackground() {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const homeBg = getPublicImageSrc(
    siteConfig.theme.fuwari.homeBg,
    PUBLIC_IMAGE_WIDTH.banner,
  );

  return (
    <div className="xh-bg" aria-hidden="true">
      <img
        src={homeBg}
        alt=""
        className="xh-bg-photo dark:hidden"
        fetchPriority="high"
      />
      <img
        src="/images/home-bg.webp"
        alt=""
        className="xh-bg-photo hidden dark:block"
        fetchPriority="high"
      />
      <div className="xh-bg-veil" />
      <div className="xh-bg-gradient" />
      <div className="xh-glow xh-glow-1" />
      <div className="xh-glow xh-glow-2" />
      <div className="xh-stars" />
    </div>
  );
}

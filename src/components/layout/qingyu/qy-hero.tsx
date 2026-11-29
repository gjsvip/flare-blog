import { useRouteContext } from "@tanstack/react-router";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";
import {
  resolveSocialHref,
  SOCIAL_PLATFORMS,
} from "@/features/config/utils/social-platforms";

export function QyHero({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const socials = siteConfig.social.filter((link) => link.url).slice(0, 4);

  return (
    <section className="qy-hero">
      <span className="qy-hero-tag">
        <i />
        ~/dujie-blog
      </span>

      <div className="qy-hero-body">
        <a href="/about" className="qy-avatar" aria-label={siteConfig.author}>
          <img
            src={getPublicImageSrc(
              siteConfig.theme.fuwari.avatar,
              PUBLIC_IMAGE_WIDTH.avatar,
            )}
            alt={siteConfig.author}
          />
        </a>
        <div className="min-w-0">
          <h1 className="qy-hero-title">{title ?? siteConfig.title}</h1>
          <p className="qy-hero-desc">{description ?? siteConfig.description}</p>
          <div className="qy-hero-meta">
            <b>{siteConfig.author}</b>
            <div className="qy-social">
              {socials.map((link, index) => {
                const preset =
                  link.platform !== "custom" ? SOCIAL_PLATFORMS[link.platform] : null;
                const Icon = preset?.icon;
                return (
                  <a
                    key={`${link.platform}-${index}`}
                    href={resolveSocialHref(link.platform, link.url)}
                    aria-label={preset?.label ?? link.label ?? ""}
                    title={preset?.label ?? link.label ?? ""}
                    target={link.platform === "email" ? undefined : "_blank"}
                    rel="noreferrer"
                  >
                    {Icon ? <Icon size={15} strokeWidth={1.8} /> : null}
                  </a>
                );
              })}
              <a href="/rss.xml" aria-label="RSS" title="RSS">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.18 15.64a2.18 2.18 0 1 1 0 4.36 2.18 2.18 0 0 1 0-4.36Zm-2.18-6.4A10.76 10.76 0 0 1 14.76 20h-2.9A7.86 7.86 0 0 0 4 12.14v-2.9Zm0-6.06A16.82 16.82 0 0 1 20.94 20h-2.9A13.92 13.92 0 0 0 4 6.04V3.18Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

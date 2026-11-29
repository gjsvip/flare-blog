import { useLoaderData, useRouteContext } from "@tanstack/react-router";
import type { NavOption } from "@/components/layout/layout-props";
import { m } from "@/paraglide/messages";

interface FooterProps {
  navOptions: Array<NavOption>;
}

export function Footer(_: FooterProps) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const { currentYear } = useLoaderData({ from: "__root__" });

  return (
    <div className="k-footer-body">
      <p>
        {m.footer_copyright({
          year: currentYear.toString(),
          author: siteConfig.author,
        })}
      </p>
      <p>
        <a href="/rss.xml">RSS</a>
        <span className="k-sep">·</span>
        <a href="/sitemap.xml">Sitemap</a>
        <span className="k-sep">·</span>
        <a href="/friend-links">友链</a>
        <span className="k-sep">·</span>
        <span>{m.footer_powered_by()} TanStack Start &amp; Cloudflare</span>
      </p>
    </div>
  );
}

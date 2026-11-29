import { createFileRoute, useRouteContext } from "@tanstack/react-router";
import { Cloud, GitBranch, Mail, Rss, Sparkles } from "lucide-react";
import {
  resolveSocialHref,
  SOCIAL_PLATFORMS,
} from "@/features/config/utils/social-platforms";
import { postsInfiniteQueryOptions } from "@/features/posts/queries";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";

export const Route = createFileRoute("/_public/about")({
  component: AboutPage,
  head: () => ({
    meta: [{ title: "关于 · 渡劫博客" }, { name: "description", content: "关于渡劫：独立开发、云端 IDE 与边缘架构。" }],
  }),
});

function AboutPage() {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const { data } = useSuspenseInfiniteQuery(postsInfiniteQueryOptions({ limit: 100 }));
  const posts = data.pages.flatMap((page) => page.items);
  const socials = siteConfig.social.filter((link) => link.url);

  return (
    <div className="flex flex-col gap-6">
      <header className="qy-card ">
        <div className="flex items-center gap-5">
          <div className="xh-avatar-ring">
            <img
              src={getPublicImageSrc(siteConfig.theme.fuwari.avatar, PUBLIC_IMAGE_WIDTH.avatar)}
              alt={siteConfig.author}
            />
          </div>
          <div className="min-w-0">
            <span className="xh-eyebrow">ABOUT ME</span>
            <h1 className="xh-name mt-1">{siteConfig.author}</h1>
            <p className="xh-bio">{siteConfig.description}</p>
          </div>
        </div>
      </header>

      <section className="qy-card ">
        <h2 className="mb-3 text-[15px] font-black">这个站点</h2>
        <p className="text-[13px] leading-[2] text-(--xh-muted)">
          一个跑在 Cloudflare 边缘上的个人空间：文章、图床、统计、云端
          IDE 都收在同一个域名下。没有服务器，没有运维，只有
          Worker、D1、R2 和一堆定时任务。
        </p>
        <div className="mt-4">
          <div className="xh-about-row">
            <b>文章</b>
            <span>{posts.length} 篇</span>
          </div>
          <div className="xh-about-row">
            <b>运行在</b>
            <span>Cloudflare Workers · D1 · R2 · Queues</span>
          </div>
          <div className="xh-about-row">
            <b>框架</b>
            <span>React 19 + TanStack Start + Tailwind 4</span>
          </div>
          <div className="xh-about-row">
            <b>设计</b>
            <span>深空玻璃拟态 · 衬线排版 · Indigo</span>
          </div>
        </div>
      </section>

      <section className="qy-card ">
        <h2 className="mb-3 text-[15px] font-black">找到我</h2>
        <div className="flex flex-wrap gap-2">
          {socials.map((link, index) => {
            const preset =
              link.platform !== "custom" ? SOCIAL_PLATFORMS[link.platform] : null;
            const Icon = preset?.icon ?? Sparkles;
            return (
              <a
                key={`${link.platform}-${index}`}
                href={resolveSocialHref(link.platform, link.url)}
                className="xh-chip"
                target={link.platform === "email" ? undefined : "_blank"}
                rel="noreferrer"
              >
                <Icon size={13} />
                {preset?.label ?? link.label ?? link.platform}
              </a>
            );
          })}
          <a href="/rss.xml" className="xh-chip">
            <Rss size={13} /> RSS
          </a>
          <a href="/friend-links" className="xh-chip">
            <Mail size={13} /> 友链
          </a>
        </div>
      </section>

      <section className="qy-card ">
        <h2 className="mb-3 text-[15px] font-black">本站用到的能力</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { icon: Cloud, title: "边缘渲染", desc: "SSR 直接跑在 Worker，首屏不绕路。" },
            { icon: GitBranch, title: "开源底座", desc: "Flare Stack Blog，可自部署。" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="xh-project-icon" style={{ width: 36, height: 36 }}>
                  <Icon size={17} strokeWidth={1.7} />
                </span>
                <div>
                  <div className="text-[12.5px] font-bold">{item.title}</div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-(--xh-muted)">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import { Link, useRouteContext } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import {
  Coffee,
  Code2,
  NotebookPen,
  Rss,
  Tag,
  ArrowUpRight,
  FolderOpen,
} from "lucide-react";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";
import {
  resolveSocialHref,
  SOCIAL_PLATFORMS,
} from "@/features/config/utils/social-platforms";
import { postsInfiniteQueryOptions } from "@/features/posts/queries";
import { withCategoryFilter, withTagFilter } from "@/features/posts/utils/post-public-search";

const CATEGORY_ICONS = [Code2, NotebookPen, Coffee];

/** 侧栏数据源：一次取回近年文章，供左栏统计 / 分类 / 标签复用 */
export function useKanadeSidebarPosts() {
  const { data } = useSuspenseInfiniteQuery(
    postsInfiniteQueryOptions({ limit: 24 }),
  );
  return data.pages.flatMap((page) => page.items);
}

export function KanadeProfile() {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const posts = useKanadeSidebarPosts();
  const categoryNames = [
    ...new Set(
      posts.map((post) => post.category?.name).filter((name): name is string => Boolean(name)),
    ),
  ];
  const tagNames = new Set(posts.flatMap((post) => (post.tags ?? []).map((t) => t.name)));

  return (
    <section className="k-profile">
      <div className="k-profile-top">
        <span className="k-flower" aria-hidden="true">
          ✿
        </span>
        <span className="k-eyebrow">AUTHOR</span>
        <span className="k-spark" aria-hidden="true">
          ✧
        </span>
      </div>
      <Link to="/" className="k-profile-avatar" aria-label={siteConfig.author}>
        <img
          src={getPublicImageSrc(
            siteConfig.theme.fuwari.avatar,
            PUBLIC_IMAGE_WIDTH.avatar,
          )}
          alt={siteConfig.author}
          width={82}
          height={82}
        />
        <span className="k-online" title="在线" />
      </Link>
      <h2 className="k-profile-name">{siteConfig.author}</h2>
      <p className="k-profile-role">独立开发 / 边缘架构</p>
      <p className="k-profile-bio">{siteConfig.description}</p>

      <div className="k-profile-stats">
        <Link to="/posts">
          <strong>{posts.length}</strong>
          <span>文章</span>
        </Link>
        <Link to="/posts">
          <strong>{categoryNames.length}</strong>
          <span>分类</span>
        </Link>
        <Link to="/posts">
          <strong>{tagNames.size}</strong>
          <span>标签</span>
        </Link>
      </div>

      <div className="k-profile-social">
        {siteConfig.social
          .filter((link) => link.url)
          .slice(0, 4)
          .map((link, index) => {
            const preset =
              link.platform !== "custom" ? SOCIAL_PLATFORMS[link.platform] : null;
            const Icon = preset?.icon;
            const label = preset?.label ?? link.label ?? "";
            return (
              <a
                key={`${link.platform}-${index}`}
                href={resolveSocialHref(link.platform, link.url)}
                target={link.platform === "email" ? undefined : "_blank"}
                rel={link.platform === "email" ? undefined : "me noreferrer"}
                aria-label={label}
                title={label}
              >
                {Icon ? (
                  <Icon size={16} strokeWidth={1.6} />
                ) : (
                  <img src={link.icon} alt="" className="h-4 w-4" />
                )}
              </a>
            );
          })}
        <a href="/rss.xml" aria-label="RSS" title="RSS">
          <Rss size={16} strokeWidth={1.6} />
        </a>
      </div>

      <div className="k-profile-status">
        <span />
        正在渡劫 · 保持更新
      </div>
    </section>
  );
}

export function KanadeLeftSidebar() {
  const posts = useKanadeSidebarPosts();
  const categories = [
    ...new Map(
      posts
        .filter((post) => post.category)
        .map((post) => [post.category?.name, post.category?.name]),
    ).values(),
  ].filter((name): name is string => Boolean(name));
  const tags = [
    ...new Set(posts.flatMap((post) => (post.tags ?? []).map((t) => t.name))),
  ].slice(0, 18);

  return (
    <aside className="k-side k-left" aria-label="个人信息与分类">
      <KanadeProfile />

      {categories.length > 0 && (
        <section className="k-card k-panel">
          <h2 className="k-panel-title">
            <FolderOpen size={16} strokeWidth={1.6} />
            分类
          </h2>
          {categories.map((name, index) => {
            const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
            const count = posts.filter((post) => post.category?.name === name).length;
            return (
              <Link
                key={name}
                to="/posts"
                search={withCategoryFilter(name)}
                className="k-cat-link"
              >
                <span>
                  <Icon size={14} strokeWidth={1.5} />
                  {name}
                </span>
                <span className="k-cat-count">
                  {String(count).padStart(2, "0")}
                </span>
              </Link>
            );
          })}
        </section>
      )}

      {tags.length > 0 && (
        <section className="k-card k-panel" id="tags">
          <h2 className="k-panel-title">
            <Tag size={16} strokeWidth={1.6} />
            标签
          </h2>
          <div className="k-tag-cloud">
            {tags.map((name) => (
              <Link
                key={name}
                to="/posts"
                search={withTagFilter(name)}
                className="k-chip"
              >
                {name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <a href="/rss.xml" className="k-card k-rss-card">
        <Rss size={20} strokeWidth={1.6} />
        <div className="flex-1">
          <strong>订阅更新</strong>
          <p>RSS · 第一时间收到新文章</p>
        </div>
        <ArrowUpRight size={14} strokeWidth={1.6} />
      </a>
    </aside>
  );
}

export function KanadeLeftSidebarFallback() {
  return (
    <aside className="k-side k-left" aria-hidden="true">
      <div className="k-profile" style={{ minHeight: 360 }} />
      <div className="k-card k-panel" style={{ minHeight: 180 }} />
    </aside>
  );
}

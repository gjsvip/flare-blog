import { Link, useRouteContext } from "@tanstack/react-router";
import { Clock3, Megaphone, Sprout } from "lucide-react";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { useKanadeSidebarPosts } from "./kanade-left-sidebar";

/**
 * 右栏：通知 / 最近更新 / 引言 / 站点笔记。
 * 结构对齐 Kanade-Astro 的 RightSidebar.astro。
 */
export function KanadeRightSidebar() {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const posts = useKanadeSidebarPosts();
  const recent = [...posts]
    .sort((a, b) => {
      const at = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const bt = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return bt - at;
    })
    .slice(0, 4);

  return (
    <aside className="k-side k-right" aria-label="站点动态">
      <section className="k-card k-notice">
        <h2 className="k-panel-title" style={{ marginBottom: 10 }}>
          <Megaphone size={16} strokeWidth={1.6} />
          公告
          <span className="k-notice-dot" />
        </h2>
        <p>
          欢迎来到 <span style={{ color: "var(--k-accent)" }}>渡劫博客</span> ✿
        </p>
        <p>
          记录云端 IDE、边缘架构与独立开发的日常。文章会持续更新，欢迎通过
          RSS 订阅。
        </p>
        <Link to="/friend-links" className="k-text-link">
          去逛逛友链
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      </section>

      {recent.length > 0 && (
        <section className="k-card k-panel">
          <h2 className="k-panel-title">
            <Clock3 size={16} strokeWidth={1.6} />
            最近更新
          </h2>
          <ol className="k-recent">
            {recent.map((post, index) => (
              <li key={post.slug}>
                <span className="k-recent-num">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Link to="/post/$slug" params={{ slug: post.slug }} className="min-w-0 flex-1">
                  <h3>{post.title}</h3>
                  <time dateTime={post.publishedAt?.toISOString()}>
                    {formatPublicPostDate(post.publishedAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="k-card k-quote">
        <span className="k-quote-mark" aria-hidden="true">
          “
        </span>
        <p>代码写得越久，越知道克制比聪明重要。</p>
        <small>FROM {siteConfig.author.toUpperCase()}</small>
        <span className="k-quote-flower" aria-hidden="true">
          ✿
        </span>
      </section>

      <div className="k-site-notes">
        <Sprout size={18} strokeWidth={1.6} />
        <p>这个站点还在生长</p>
        <span>Built on Cloudflare Workers · TanStack Start</span>
      </div>
    </aside>
  );
}

export function KanadeRightSidebarFallback() {
  return (
    <aside className="k-side k-right" aria-hidden="true">
      <div className="k-card k-panel" style={{ minHeight: 160 }} />
      <div className="k-card k-panel" style={{ minHeight: 200 }} />
    </aside>
  );
}

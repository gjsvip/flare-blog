import { Link, useRouteContext } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock3, MessageCircle, Sparkles, Tag } from "lucide-react";
import { categoriesQueryOptions } from "@/features/categories/queries";
import { tagsQueryOptions } from "@/features/tags/queries";
import type { PostItem } from "@/features/posts/schema/posts.schema";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { withCategoryFilter, withTagFilter } from "@/features/posts/utils/post-public-search";
import { m } from "@/paraglide/messages";
import { HomePagination } from "./home-pagination";
import { QyHero } from "@/components/layout/qingyu/qy-hero";

interface QingyuHomeProps {
  posts: Array<PostItem>;
  page: number;
  totalPages: number;
  totalPosts: number;
}

export function QingyuHome({ posts, page, totalPages, totalPosts }: QingyuHomeProps) {
  const { data: categories = [] } = useQuery(categoriesQueryOptions);
  const { data: tags = [] } = useQuery(tagsQueryOptions);

  return (
    <div>
      <QyHero />

      <div className="qy-announce">
        <span className="qy-announce-icon">
          <MessageCircle size={15} strokeWidth={1.9} />
        </span>
        <p>
          欢迎来到渡劫博客 —— 记录云端 IDE、边缘架构与独立开发的踩坑与顿悟，持续更新中。
        </p>
        <ArrowRight size={15} strokeWidth={1.9} />
      </div>

      <div className="qy-grid">
        <div className="min-w-0">
          <div className="qy-section-head">
            <h2>最新文章</h2>
            <span className="qy-count">
              [{page}/{Math.max(totalPages, 1)}]
            </span>
          </div>

          {posts.map((post) => (
            <QyPostCard key={post.slug} post={post} />
          ))}

          {posts.length === 0 && (
            <div className="qy-card qy-empty">还没有文章，去后台写第一篇吧。</div>
          )}

          <HomePagination page={page} totalPages={totalPages} />
        </div>

        <aside className="qy-side">
          <section className="qy-card">
            <h3 className="qy-side-title">
              <Sparkles size={15} strokeWidth={1.9} />
              欢迎来访者
            </h3>
            <p>
              这里是 <b style={{ color: "var(--qy-ink)" }}>渡劫</b> 的数字花园，
              存放着 {totalPosts} 篇文章、{categories.length} 个分类与 {tags.length} 个标签。
            </p>
            <p>
              所有内容都跑在 Cloudflare 边缘节点上，没有服务器，也没有运维。
            </p>
            <div className="qy-side-stats">
              <div>
                <b>{totalPosts}</b>
                <span>文章</span>
              </div>
              <div>
                <b>{categories.length}</b>
                <span>分类</span>
              </div>
              <div>
                <b>{tags.length}</b>
                <span>标签</span>
              </div>
            </div>
            <p style={{ fontSize: 11 }}>
              感谢每一位路过的朋友，欢迎通过
              <a href="/friend-links"> 友链 </a>
              或
              <a href="/about"> 关于 </a>
              找到我。
            </p>
          </section>

          <section className="qy-card">
            <h3 className="qy-side-title">
              <Clock3 size={15} strokeWidth={1.9} />
              站点速览
            </h3>
            <div className="qy-map">
              <div>
                最近更新：<b>{posts[0] ? formatPublicPostDate(posts[0].publishedAt) : "—"}</b>
              </div>
              <div>
                运行环境：<b>Cloudflare Workers</b>
              </div>
              <div>
                框架：<b>TanStack Start + D1</b>
              </div>
              <div>
                主题：<b>清羽 · 云光</b>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function QyPostCard({ post }: { post: PostItem }) {
  const tags = (post.tags ?? []).slice(0, 3);

  return (
    <article className="qy-post">
      <Link to="/post/$slug" params={{ slug: `${post.id}.html` }}>
        <h3 className="qy-post-title">{post.title}</h3>
      </Link>

      {post.summary && <p className="qy-post-desc">{post.summary}</p>}

      <div className="qy-post-meta">
        <Clock3 size={12} strokeWidth={1.9} />
        <span>更新于 {formatPublicPostDate(post.updatedAt ?? post.publishedAt)}</span>
        {post.category && (
          <Link
            to="/posts"
            search={withCategoryFilter(post.category.name)}
            className="qy-chip qy-chip-cat"
          >
            {post.category.name}
          </Link>
        )}
        <span className="inline-flex items-center gap-1">
          <Clock3 size={11} strokeWidth={1.9} />
          {m.read_time({ count: post.readTimeInMinutes })}
        </span>
      </div>

      {tags.length > 0 && (
        <div className="qy-tag-row">
          <Tag size={12} strokeWidth={1.9} style={{ color: "#8fa0bd" }} />
          {tags.map((tag) => (
            <Link key={tag.name} to="/posts" search={withTagFilter(tag.name)} className="qy-chip">
              {tag.name}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}

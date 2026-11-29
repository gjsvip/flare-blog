import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Flame, Clock } from "lucide-react";
import { popularPostsQuery } from "@/features/posts/queries";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { m } from "@/paraglide/messages";

/**
 * 右栏「站点动态」——Kanade 三栏布局的右栏（热门文章 Top3）
 * 数据源：popularPostsQuery（与首页热门徽章同源，零新后端）
 */
export function SiteActivity() {
  const { data: popularPosts = [] } = useQuery(popularPostsQuery(3));
  if (!popularPosts?.length) return null;
  return (
    <div className="k-panel fuwari-onload-animation" style={{ animationDelay: "220ms" }}>
      <div className="k-panel-title">
        <Flame size={16} className="text-orange-400" />
        站点动态
      </div>
      <div className="flex flex-col">
        {popularPosts.map((post, i) => (
          <Link
            key={post.slug}
            to="/post/$slug"
            params={{ slug: post.slug }}
            className="k-activity-item"
          >
            <span className="k-rank">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1">
              <span className="k-title">{post.title}</span>
              <span className="k-meta flex items-center gap-2">
                <Clock size={11} />
                {m.read_time({ count: post.readTimeInMinutes })}
                {post.publishedAt && (
                  <span>· {formatPublicPostDate(post.publishedAt)}</span>
                )}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

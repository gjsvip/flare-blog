import { Link } from "@tanstack/react-router";
import { Clock3, Pin, Tag } from "lucide-react";
import {
  withCategoryFilter,
  withTagFilter,
} from "@/features/posts/utils/post-public-search";
import type { PostItem } from "@/features/posts/schema/posts.schema";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { m } from "@/paraglide/messages";

interface PostCardProps {
  post: PostItem;
  pinned?: boolean;
  popular?: boolean;
}

/** 清羽风格文章卡：纯文字，标题 + 摘要 + 更新时间 + 分类/标签 */
export function PostCard({ post, pinned, popular }: PostCardProps) {
  const tags = (post.tags ?? []).slice(0, 3);

  return (
    <article className="qy-post">
      <Link to="/post/$slug" params={{ slug: `${post.id}.html` }}>
        <h3 className="qy-post-title">
          {pinned && (
            <span className="qy-chip qy-chip-cat mr-1.5 inline-flex align-middle">
              <Pin size={10} strokeWidth={2.2} /> 置顶
            </span>
          )}
          {popular && !pinned && (
            <span className="qy-chip mr-1.5 inline-flex align-middle">热门</span>
          )}
          {post.title}
        </h3>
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
        <span>{m.read_time({ count: post.readTimeInMinutes })}</span>
      </div>

      {tags.length > 0 && (
        <div className="qy-tag-row">
          <Tag size={12} strokeWidth={1.9} style={{ color: "#8fa0bd" }} />
          {tags.map((tag) => (
            <Link key={tag.name} to="/posts" search={withTagFilter(tag.name)} className="qy-chip">
              # {tag.name}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}

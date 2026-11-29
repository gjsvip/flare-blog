import { Sparkles } from "lucide-react";
import type { PostItem } from "@/features/posts/schema/posts.schema";
import { HomePagination } from "./home-pagination";
import { PostCard } from "./post-card";

export const POPULAR_POSTS_LIMIT = 3;

interface HomePageProps {
  posts: Array<PostItem>;
  popularPosts?: Array<PostItem>;
  page: number;
  totalPages: number;
}

export function HomePage({
  posts,
  popularPosts,
  page,
  totalPages,
}: HomePageProps) {
  const popularSlugs = new Set((popularPosts ?? []).map((post) => post.slug));
  return (
    <div className="flex flex-col">
      <div className="k-hello">
        <Sparkles size={16} strokeWidth={1.6} />
        <p>你好，这里记录云端 IDE、边缘架构与独立开发的日常。</p>
        <span className="k-hello-code">MAINTAINING</span>
      </div>
      <div className="k-post-list">
        {posts.map((post, i) => (
          <div
            key={post.slug}
            className="fuwari-onload-animation"
            style={{
              animationDelay: `calc(var(--fuwari-content-delay) + ${i * 50}ms)`,
            }}
          >
            <PostCard
              post={post}
              pinned={Boolean(post.pinnedAt)}
              popular={!post.pinnedAt && popularSlugs.has(post.slug)}
            />
          </div>
        ))}
      </div>
      <HomePagination page={page} totalPages={totalPages} />
    </div>
  );
}

import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, NotebookPen, Search, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PostItem } from "@/features/posts/schema/posts.schema";
import type { TagWithCount } from "@/features/tags/tags.schema";
import { withCategoryFilter } from "@/features/posts/utils/post-public-search";
import { PostCard } from "./post-card";

export const POSTS_PER_PAGE = 24;

interface PostsPageProps {
  posts: Array<PostItem>;
  tags: Array<Omit<TagWithCount, "createdAt">>;
  selectedTag?: string;
  selectedCategory?: string;
  onTagClick: (tag?: string) => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

/**
 * 文章归档：Kanade 的 archive intro + 分类 tabs + 卡片列表 + 无限加载。
 */
export function PostsPage({
  posts,
  selectedTag,
  selectedCategory,
  onTagClick,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: PostsPageProps) {
  const observerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate({ from: "/posts" });
  const [keyword, setKeyword] = useState("");

  const categories = [
    ...new Set(
      posts
        .map((post) => post.category?.name)
        .filter((name): name is string => Boolean(name)),
    ),
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "0px" },
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div>
      <header className="qy-page-head">
        <h1>文章</h1>
        <p>
          共 {posts.length} 篇 · 关于云端 IDE、边缘架构与独立开发的实践笔记。
        </p>
      </header>

      <div className="qy-toolbar">
        <form
          className="qy-search"
          onSubmit={(event) => {
            event.preventDefault();
            void navigate({
              to: "/search",
              search: { q: keyword.trim() } as never,
            });
          }}
        >
          <Search size={15} strokeWidth={1.9} />
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            type="search"
            placeholder="搜索标题、标签…"
            aria-label="搜索文章"
          />
        </form>
      </div>

      <div className="qy-section-head">
        <h2>最新文章</h2>
        <span className="qy-count">[{posts.length}]</span>
      </div>

      <div className="qy-tabs mb-4">
        <Link
          to="/posts"
          search={{}}
          className={!selectedCategory && !selectedTag ? "is-active" : undefined}
        >
          全部
        </Link>
        {categories.map((name) => (
          <Link
            key={name}
            to="/posts"
            search={withCategoryFilter(name)}
            className={selectedCategory === name ? "is-active" : undefined}
          >
            {name}
          </Link>
        ))}
      </div>

      {(selectedTag || selectedCategory) && (
        <div className="qy-filter">
          <span>正在浏览：{selectedTag ? `# ${selectedTag}` : selectedCategory}</span>
          <button
            type="button"
            onClick={() => {
              if (selectedTag) onTagClick(undefined);
              else void navigate({ search: {}, replace: true });
            }}
          >
            清除筛选
          </button>
        </div>
      )}

      {posts.map((post, index) => (
        <div
          key={post.slug}
          className="fuwari-onload-animation"
          style={{
            animationDelay: `calc(var(--fuwari-content-delay) + ${index * 40}ms)`,
          }}
        >
          <PostCard post={post} pinned={Boolean(post.pinnedAt)} />
        </div>
      ))}

      <div ref={observerRef} className="qy-more">
        {isFetchingNextPage ? (
          <span className="inline-flex items-center gap-2 text-xs text-(--qy-muted)">
            <Loader2 size={14} className="animate-spin" />
            正在加载…
          </span>
        ) : hasNextPage ? (
          <button type="button" onClick={fetchNextPage}>
            加载更多
          </button>
        ) : posts.length > 0 ? (
          <span className="inline-flex items-center gap-3 text-xs text-(--qy-dim)">
            <i className="h-px w-6 bg-(--qy-dim)/40" />
            已经到底啦
            <i className="h-px w-6 bg-(--qy-dim)/40" />
          </span>
        ) : (
          <div className="qy-card qy-empty">这里还没有文章</div>
        )}
      </div>
    </div>
  );
}

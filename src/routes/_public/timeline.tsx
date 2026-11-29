import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { postsInfiniteQueryOptions } from "@/features/posts/queries";
import type { PostItem } from "@/features/posts/schema/posts.schema";

export const Route = createFileRoute("/_public/timeline")({
  component: TimelinePage,
  head: () => ({
    meta: [{ title: "归档 · 渡劫博客" }, { name: "description", content: "按时间排列的全部文章。" }],
  }),
});

function formatDay(value?: Date | null) {
  if (!value) return "--.--";
  const date = new Date(value);
  return `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
}

function TimelinePage() {
  const { data } = useSuspenseInfiniteQuery(postsInfiniteQueryOptions({ limit: 100 }));
  const posts = data.pages.flatMap((page) => page.items);

  const groups = posts.reduce<Record<string, Array<PostItem>>>((acc, post) => {
    if (!post.publishedAt) return acc;
    const year = String(new Date(post.publishedAt).getFullYear());
    acc[year] ??= [];
    acc[year].push(post);
    return acc;
  }, {});
  const years = Object.keys(groups).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="flex flex-col gap-6">
      <header className="qy-card ">
        <span className="xh-eyebrow">TIMELINE · 时间线</span>
        <h1 className="mt-2 text-[27px] font-black">归档</h1>
        <p className="mt-2 text-[12.5px] text-(--xh-muted)">
          {posts.length} 篇记录，按年份铺开。
        </p>
      </header>

      <div className="qy-card ">
        <div className="xh-timeline">
          {years.map((year) => (
            <div key={year}>
              <h2 className="xh-tl-year">{year}</h2>
              {groups[year].map((post) => (
                <div key={post.slug} className="xh-tl-item">
                  <span className="xh-tl-date">{formatDay(post.publishedAt)}</span>
                  <a href={`/post/${(post).id}.html`}>{post.title}</a>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

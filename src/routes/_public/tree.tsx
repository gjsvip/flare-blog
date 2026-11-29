import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { postsInfiniteQueryOptions } from "@/features/posts/queries";

export const Route = createFileRoute("/_public/tree")({
  component: TreePage,
  head: () => ({
    meta: [{ title: "灵境 · 渡劫博客" }, { name: "description", content: "以分类为枝干的知识星图。" }],
  }),
});

function TreePage() {
  const { data } = useSuspenseInfiniteQuery(postsInfiniteQueryOptions({ limit: 100 }));
  const posts = data.pages.flatMap((page) => page.items);

  const categories = [
    ...new Map(
      posts
        .filter((post) => post.category)
        .map((post) => [
          post.category?.name as string,
          {
            name: post.category?.name as string,
            count: posts.filter((item) => item.category?.name === post.category?.name).length,
          },
        ]),
    ).values(),
  ].slice(0, 9);

  const nodes = categories.map((category, index) => {
    const angle = (-90 + (index * 360) / Math.max(categories.length, 1)) * (Math.PI / 180);
    return {
      ...category,
      x: 50 + Math.cos(angle) * 34,
      y: 50 + Math.sin(angle) * 32,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <header className="qy-card ">
        <span className="xh-eyebrow">SPIRIT REALM · 灵境</span>
        <h1 className="mt-2 text-[27px] font-black">知识星图</h1>
        <p className="mt-2 text-[12.5px] text-(--xh-muted)">
          每个光点是一条枝干，点开就是这一类全部文章。
        </p>
      </header>

      <div className="xh-tree">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {nodes.map((node) => (
            <line
              key={node.name}
              x1={50}
              y1={50}
              x2={node.x}
              y2={node.y}
              stroke="rgba(129,140,248,0.35)"
              strokeWidth="0.15"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        <div className="xh-tree-node" style={{ left: "50%", top: "50%" }}>
          <span className="xh-tree-dot" style={{ width: 14, height: 14 }} />
          <b className="text-[14px]">渡劫博客</b>
          <span>{posts.length} 篇</span>
        </div>

        {nodes.map((node) => (
          <a
            key={node.name}
            href={`/posts?categoryName=${encodeURIComponent(node.name)}`}
            className="xh-tree-node"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <span className="xh-tree-dot" />
            <b>{node.name}</b>
            <span>{node.count} 篇</span>
          </a>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <a
            key={category.name}
            href={`/posts?categoryName=${encodeURIComponent(category.name)}`}
            className="xh-chip"
          >
            {category.name}
            <span className="opacity-60">{category.count}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Folder, Hash } from "lucide-react";
import { categoriesQueryOptions } from "@/features/categories/queries";
import { tagsQueryOptions } from "@/features/tags/queries";
import { withCategoryFilter, withTagFilter } from "@/features/posts/utils/post-public-search";

export const Route = createFileRoute("/_public/tags")({
  component: TagsPage,
  head: () => ({
    meta: [
      { title: "标签与分类 · 渡劫博客" },
      { name: "description", content: "按标签和分类浏览渡劫博客的全部文章。" },
    ],
  }),
});

function TagsPage() {
  const { data: tags = [] } = useQuery(tagsQueryOptions);
  const { data: categories = [] } = useQuery(categoriesQueryOptions);

  return (
    <div>
      <header className="qy-page-head">
        <h1>标签与分类</h1>
        <p>按主题找文章，比翻列表快一点。</p>
      </header>

      <section className="qy-card" style={{ marginBottom: 18 }}>
        <h2 className="qy-side-title">
          <Hash size={15} strokeWidth={2} />
          标签
        </h2>
        <div className="qy-tag-cloud">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              to="/posts"
              search={withTagFilter(tag.name)}
              className="qy-tag-pill"
            >
              {tag.name}
              <span>{tag.postCount}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="qy-card">
        <h2 className="qy-side-title">
          <Folder size={15} strokeWidth={2} />
          分类
        </h2>
        <div className="qy-cat-list">
          {categories.map((category) => (
            <Link
              key={category.id}
              to="/posts"
              search={withCategoryFilter(category.name)}
              className="qy-cat-row"
            >
              <span>{category.name}</span>
              <span className="qy-cat-count">{category.postCount}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

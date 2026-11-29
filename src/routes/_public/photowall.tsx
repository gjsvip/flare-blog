import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import type { PostItem } from "@/features/posts/schema/posts.schema";
import { postsInfiniteQueryOptions } from "@/features/posts/queries";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";

export const Route = createFileRoute("/_public/photowall")({
  component: PhotoWallPage,
  head: () => ({
    meta: [{ title: "照片墙 · 渡劫博客" }, { name: "description", content: "文章封面与随手拍的视觉收藏。" }],
  }),
});

function PhotoWallPage() {
  const { data } = useSuspenseInfiniteQuery(postsInfiniteQueryOptions({ limit: 48 }));
  const posts = data.pages.flatMap((page) => page.items);
  const photos = posts.filter((post): post is PostItem & { cover: NonNullable<PostItem["cover"]> } => Boolean(post.cover));

  return (
    <div className="flex flex-col gap-6">
      <header className="qy-card ">
        <span className="xh-eyebrow">PHOTOWALL · 视觉收藏</span>
        <h1 className="mt-2 text-[27px] font-black">照片墙</h1>
        <p className="mt-2 text-[12.5px] text-(--xh-muted)">
          {photos.length} 张封面，来自每一篇文章的视觉记忆。
        </p>
      </header>

      {photos.length === 0 ? (
        <div className="qy-card  text-center text-[12px] text-(--xh-muted)">
          还没有带封面的文章
        </div>
      ) : (
        <div className="xh-masonry">
          {photos.map((post) => (
            <a key={post.slug} href={`/post/${(post).id}.html`} className="xh-photo">
              <img
                src={getPublicImageSrc(post.cover.url, PUBLIC_IMAGE_WIDTH.cover)}
                alt={post.title}
                loading="lazy"
              />
              <div className="xh-photo-body">
                <h3>{post.title}</h3>
                <span>{formatPublicPostDate(post.publishedAt)}</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

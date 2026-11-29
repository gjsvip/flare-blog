import { ClientOnly, Link, useRouteContext } from "@tanstack/react-router";
import { ArrowLeft, Clock, FileText, Pencil } from "lucide-react";
import { useRef } from "react";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";
import { CommentSection } from "@/features/comments/components/comment-section";
import { ContentRenderer } from "@/features/posts/components/content/content-renderer";
import type { PostWithToc } from "@/features/posts/schema/posts.schema";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { withCategoryFilter } from "@/features/posts/utils/post-public-search";
import { authClient } from "@/lib/auth/auth-client";
import { m } from "@/paraglide/messages";
import { usePhotoSwipeGallery } from "./content/photo-swipe";
import { useHeadingAnchors } from "./content/use-heading-anchors";
import ZoomableImage from "./content/zoomable-image";
import { PostAdjacentNav } from "./post-adjacent-nav";
import { PostOutdatedNotice } from "./post-outdated-notice";
import TableOfContents from "./table-of-contents";

interface PostPageProps {
  post: Exclude<PostWithToc, null>;
}

function enterDelay(extraMs: number) {
  return `calc(var(--fuwari-content-delay) + ${extraMs}ms * var(--fuwari-stagger, 1))`;
}

/**
 * 文章详情：Kanade 的 article-detail 结构（分类 chip / 标题 / 作者行 / 摘要 / 封面 / 正文 / 结尾）。
 */
export function PostPage({ post }: PostPageProps) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const { data: session } = authClient.useSession();
  const coverRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  usePhotoSwipeGallery(coverRef, post.id);
  usePhotoSwipeGallery(contentRef, post.id);
  useHeadingAnchors(contentRef);
  const wordCount = post.readTimeInMinutes * 300;
  const isAdmin = session?.user.role === "admin";

  return (
    <div className="flex w-full flex-col gap-4">
      <TableOfContents headers={post.toc} />

      <article className="qy-card xh-article fuwari-onload-animation">
        <Link to="/posts" className="xh-article-back">
          <ArrowLeft size={13} strokeWidth={1.7} />
          返回文章列表
        </Link>

        <header className="xh-article-header">
          {post.category && (
            <Link
              to="/posts"
              search={withCategoryFilter(post.category.name)}
              className="xh-chip"
            >
              {post.category.name}
            </Link>
          )}
          <h1 style={{ viewTransitionName: `post-title-${post.slug}` }}>
            {post.title}
          </h1>
          <div className="xh-article-meta">
            <img
              src={getPublicImageSrc(
                siteConfig.theme.fuwari.avatar,
                PUBLIC_IMAGE_WIDTH.avatar,
              )}
              alt=""
              width={26}
              height={26}
            />
            <span>{siteConfig.author}</span>
            <span className="xh-meta-dot">·</span>
            <time dateTime={post.publishedAt?.toISOString()}>
              {formatPublicPostDate(post.publishedAt)}
            </time>
            <span className="xh-meta-dot">·</span>
            <span>{m.read_time({ count: post.readTimeInMinutes })}</span>
            <ClientOnly>
              {isAdmin && (
                <Link
                  to="/admin/posts/edit/$id"
                  params={{ id: String(post.id) }}
                  className="xh-article-edit"
                >
                  <Pencil size={12} strokeWidth={1.7} />
                  编辑
                </Link>
              )}
            </ClientOnly>
          </div>
          {post.summary && <p className="xh-article-desc">{post.summary}</p>}
        </header>

        {post.cover && (
          <div
            ref={coverRef}
            id="post-cover"
            className="xh-article-cover fuwari-onload-animation"
            style={{ animationDelay: enterDelay(120) }}
          >
            <ZoomableImage
              src={post.cover.url}
              displayWidth={PUBLIC_IMAGE_WIDTH.cover}
              alt={post.title}
              width={post.cover.width ?? undefined}
              height={post.cover.height ?? undefined}
              className="h-auto w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        )}

        <div
          className="xh-article-stats"
          style={{ animationDelay: enterDelay(150) }}
        >
          <span>
            <FileText size={14} strokeWidth={1.5} />
            {m.post_word_count({ count: wordCount })}
          </span>
          <span>
            <Clock size={14} strokeWidth={1.5} />
            {m.read_time({ count: post.readTimeInMinutes })}
          </span>
        </div>

        <PostOutdatedNotice
          publishedAt={post.publishedAt}
          updatedAt={post.updatedAt}
        />

        <div
          ref={contentRef}
          className="xh-article-body prose max-w-none! dark:prose-invert prose-base fuwari-custom-md"
        >
          <ContentRenderer content={post.contentJson} />
        </div>

        <div className="xh-article-end">
          <span aria-hidden="true">✿</span>
          <p>感谢阅读，希望这篇记录对你有用。</p>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="xh-tag-row">
            {post.tags.map((tag) => (
              <Link
                key={tag.name}
                to="/posts"
                search={{ tagName: tag.name }}
                className="xh-chip"
              >
                # {tag.name}
              </Link>
            ))}
          </div>
        )}
      </article>

      <PostAdjacentNav slug={post.slug} />

      <div
        className="qy-card  fuwari-onload-animation"
        style={{ animationDelay: enterDelay(450) }}
      >
        <CommentSection postId={post.id} />
      </div>
    </div>
  );
}

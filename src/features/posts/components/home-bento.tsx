import { Link, useRouteContext } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Music4,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";
import {
  resolveSocialHref,
  SOCIAL_PLATFORMS,
} from "@/features/config/utils/social-platforms";
import { categoriesQueryOptions } from "@/features/categories/queries";
import { tagsQueryOptions } from "@/features/tags/queries";
import type { PostItem } from "@/features/posts/schema/posts.schema";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { formatClock, useMusic } from "@/components/layout/xinghui/xh-music-provider";
import { PostCard } from "./post-card";
import { HomePagination } from "./home-pagination";

interface HomeBentoProps {
  posts: Array<PostItem>;
  page: number;
  totalPages: number;
  totalPosts: number;
}

/** 首页 Bento：资料卡 + 电台 + 歌词 + 轮播 + 海报 + 数据面板 + 文章流 */
export function HomeBento({ posts, page, totalPages, totalPosts }: HomeBentoProps) {
  const { data: categories = [] } = useQuery(categoriesQueryOptions);
  const { data: tags = [] } = useQuery(tagsQueryOptions);
  const latest = posts[0];
  const carouselPosts = posts.slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProfileCard
            postCount={totalPosts}
            categoryCount={categories.length}
            tagCount={tags.length}
          />
        </div>
        <div className="lg:col-span-5">
          <RadioCard post={latest} />
        </div>
      </div>

      <LyricBar />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <PostCarousel posts={carouselPosts} />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-8">
          {latest && <PosterCard post={latest} />}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <MomentsCard posts={posts.slice(0, 3)} />
            </div>
            <div className="sm:col-span-1">
              <ThemeCard />
            </div>
          </div>
        </div>
      </div>

      <Dashboard
        postCount={totalPosts}
        categoryCount={categories.length}
        tagCount={tags.length}
        page={page}
      />

      <div className="mt-2 flex items-end justify-between px-1">
        <div>
          <span className="xh-eyebrow">LATEST POSTS</span>
          <h2 className="mt-1 text-[22px] font-black">最新文章</h2>
        </div>
        <Link to="/posts" className="xh-more">
          全部文章
          <ArrowUpRight size={13} />
        </Link>
      </div>

      <div className="flex flex-col gap-4">
        {posts.map((post, index) => (
          <div
            key={post.slug}
            className="fuwari-onload-animation"
            style={{ animationDelay: `calc(var(--fuwari-content-delay) + ${index * 45}ms)` }}
          >
            <PostCard post={post} pinned={Boolean(post.pinnedAt)} />
          </div>
        ))}
      </div>

      <HomePagination page={page} totalPages={totalPages} />
    </div>
  );
}

function ProfileCard({
  postCount,
  categoryCount,
  tagCount,
}: {
  postCount: number;
  categoryCount: number;
  tagCount: number;
}) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const socials = siteConfig.social.filter((link) => link.url).slice(0, 5);

  return (
    <section className="xh-card xh-card-hover xh-profile xh-pad h-full">
      <div className="flex items-start gap-5">
        <div className="xh-avatar-ring">
          <img
            src={getPublicImageSrc(
              siteConfig.theme.fuwari.avatar,
              PUBLIC_IMAGE_WIDTH.avatar,
            )}
            alt={siteConfig.author}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="xh-name">{siteConfig.author}</h1>
          <p className="xh-bio">{siteConfig.description}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
        <div className="xh-stats">
          <div className="xh-stat xh-stat-1">
            <b>{postCount}</b>
            <span>Posts</span>
          </div>
          <div className="xh-divider" />
          <div className="xh-stat xh-stat-2">
            <b>{categoryCount}</b>
            <span>Series</span>
          </div>
          <div className="xh-divider" />
          <div className="xh-stat xh-stat-3">
            <b>{tagCount}</b>
            <span>Tags</span>
          </div>
        </div>
        <div className="xh-social">
          {socials.map((link, index) => {
            const preset =
              link.platform !== "custom" ? SOCIAL_PLATFORMS[link.platform] : null;
            const Icon = preset?.icon;
            return (
              <a
                key={`${link.platform}-${index}`}
                href={resolveSocialHref(link.platform, link.url)}
                aria-label={preset?.label ?? link.label ?? ""}
                title={preset?.label ?? link.label ?? ""}
              >
                {Icon ? <Icon size={16} strokeWidth={1.7} /> : <Sparkles size={16} />}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function RadioCard({ post }: { post?: PostItem }) {
  const { track, playing, progress, duration, toggle, next, prev } = useMusic();
  const cover = post?.cover
    ? getPublicImageSrc(post.cover.url, PUBLIC_IMAGE_WIDTH.cover)
    : null;
  const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <section className="xh-card xh-card-hover xh-radio xh-pad h-full">
      <div className="xh-radio-top">
        <div className="xh-radio-cover">
          {cover ? (
            <img src={cover} alt="" />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <Music4 size={22} className="text-white/80" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="xh-radio-label">Cloud Music · 站内电台</div>
          <h2 className="xh-radio-title truncate">{track.title}</h2>
          <p className="xh-radio-sub truncate">{track.artist}</p>
        </div>
      </div>

      <div>
        <div className="xh-radio-bar">
          <span>{formatClock(progress)}</span>
          <div className="xh-radio-track">
            <span style={{ width: `${pct}%`, animation: "none" }} />
          </div>
          <span>{duration ? formatClock(duration) : "--:--"}</span>
        </div>
        <div className="xh-radio-actions">
          <button type="button" aria-label="上一首" onClick={prev}>
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            className="xh-radio-play"
            aria-label={playing ? "暂停" : "播放"}
            onClick={toggle}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
          </button>
          <button type="button" aria-label="下一首" onClick={next}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

function LyricBar() {
  return (
    <div className="xh-lyric">
      <Music4 size={15} strokeWidth={1.8} />
      <div className="xh-lyric-track">
        <span>
          代码写得越久，越知道克制比聪明重要 · 在代码的海洋里渡劫、修炼、飞升 · 保持更新，保持好奇 ·
          记录云端 IDE 与边缘架构的每一次尝试 ·
        </span>
      </div>
      <span className="hidden text-[10px] tracking-[0.16em] text-(--xh-dim) sm:block">
        NOW
      </span>
    </div>
  );
}

function PostCarousel({ posts }: { posts: Array<PostItem> }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (posts.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % posts.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [posts.length]);

  if (!posts.length) {
    return <div className="xh-card xh-pad h-full min-h-[300px]" />;
  }

  return (
    <div className="xh-card xh-carousel h-full p-0">
      {posts.map((post, i) => (
        <a
          key={post.slug}
          href={`/post/${(post).id}.html`}
          className="xh-carousel-slide"
          data-active={i === index}
          aria-hidden={i !== index}
          tabIndex={i === index ? 0 : -1}
        >
          {post.cover ? (
            <img
              src={getPublicImageSrc(post.cover.url, PUBLIC_IMAGE_WIDTH.cover)}
              alt={post.title}
              loading={i === 0 ? "eager" : "lazy"}
            />
          ) : (
            <div className="h-full w-full bg-[linear-gradient(140deg,#1e1b4b,#4c1d95)]" />
          )}
          <div className="xh-carousel-shade" />
          <div className="xh-carousel-body">
            <span className="xh-carousel-tag">LATEST INSIGHT</span>
            <h3 className="xh-carousel-title">{post.title}</h3>
            <div className="xh-carousel-meta">
              {formatPublicPostDate(post.publishedAt)} ·{" "}
              {post.category?.name ?? "随笔"}
            </div>
          </div>
        </a>
      ))}
      <div className="xh-dots">
        {posts.map((post, i) => (
          <button
            key={post.slug}
            type="button"
            aria-label={`第 ${i + 1} 张`}
            data-active={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}

function PosterCard({ post }: { post: PostItem }) {
  const cover = post.cover
    ? getPublicImageSrc(post.cover.url, PUBLIC_IMAGE_WIDTH.banner)
    : "/images/home-bg.webp";
  return (
    <a href={`/post/${(post).id}.html`} className="xh-poster">
      <img src={cover} alt={post.title} loading="lazy" />
      <div className="xh-poster-shade" />
      <div className="xh-poster-body">
        <h3>{post.title}</h3>
        <p>{post.summary ?? "读读最近这篇记录"}</p>
      </div>
    </a>
  );
}

function MomentsCard({ posts }: { posts: Array<PostItem> }) {
  return (
    <section className="xh-card xh-pad h-full">
      <div className="flex items-center justify-between">
        <span className="xh-eyebrow">RECORDS</span>
        <Link to="/posts" className="xh-more">
          全部
          <ArrowUpRight size={12} />
        </Link>
      </div>
      <div className="mt-3 flex flex-col divide-y divide-white/8">
        {posts.map((post) => (
          <a
            key={post.slug}
            href={`/post/${(post).id}.html`}
            className="group flex items-baseline justify-between gap-4 py-3"
          >
            <div className="min-w-0">
              <div className="text-[11px] tracking-wider text-(--xh-dim)">
                {formatPublicPostDate(post.publishedAt)}
              </div>
              <h3 className="mt-1 truncate text-[13.5px] font-bold text-(--xh-text) group-hover:text-[#a5b4fc]">
                {post.title}
              </h3>
            </div>
            <ArrowUpRight
              size={14}
              className="flex-shrink-0 text-(--xh-dim) transition group-hover:text-[#a5b4fc]"
            />
          </a>
        ))}
      </div>
    </section>
  );
}

function ThemeCard() {
  return (
    <section className="xh-card xh-pad flex h-full flex-col items-center justify-center gap-2 text-center">
      <div className="text-[30px] leading-none">🌙</div>
      <div className="text-[13px] font-bold">夜间模式</div>
      <p className="text-[10.5px] leading-relaxed text-(--xh-muted)">
        流萤飞舞的深空
      </p>
      <div className="mt-1 flex gap-1.5">
        <span className="h-1.5 w-6 rounded-full bg-[#6366f1]" />
        <span className="h-1.5 w-3 rounded-full bg-white/20" />
        <span className="h-1.5 w-3 rounded-full bg-white/20" />
      </div>
    </section>
  );
}

function Dashboard({
  postCount,
  categoryCount,
  tagCount,
  page,
}: {
  postCount: number;
  categoryCount: number;
  tagCount: number;
  page: number;
}) {
  return (
    <section className="xh-card xh-dashboard">
      <div className="xh-dash-item">
        <b>{postCount}</b>
        <span>篇文章</span>
      </div>
      <div className="xh-dash-item">
        <b>{categoryCount}</b>
        <span>个分类</span>
      </div>
      <div className="xh-dash-item">
        <b>{tagCount}</b>
        <span>个标签</span>
      </div>
      <div className="xh-dash-item">
        <b>{page}</b>
        <span>当前页</span>
      </div>
    </section>
  );
}

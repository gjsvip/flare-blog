import jetbrainsMonoCss from "@fontsource-variable/jetbrains-mono/wght.css?url";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import katexCss from "katex/dist/katex.min.css?url";
import { z } from "zod";
import { NotFound } from "@/components/common/not-found";
import { siteConfigQuery, siteDomainQuery } from "@/features/config/queries";
import { PostPage } from "@/features/posts/components/post-page";
import { PostPageSkeleton } from "@/features/posts/components/post-page-skeleton";
import { postBySlugQuery } from "@/features/posts/queries";
import { jsonContentHasType } from "@/features/posts/utils/content";
import {
  buildArticleJsonLd,
  buildCanonicalUrl,
  canonicalLink,
} from "@/lib/seo";

const searchSchema = z.object({
  comment: z.coerce.number().optional(),
});

export const Route = createFileRoute("/_public/post/$slug")({
  validateSearch: searchSchema,
  component: RouteComponent,
  notFoundComponent: NotFound,
  loader: async ({ context, params }) => {
    // 对外地址统一 /post/{id}.html；旧的中文 slug 301 过去
    const isIdUrl = /^\d+\.html$/.test(params.slug);
    const [post, domain, siteConfig] = await Promise.all([
      context.queryClient.ensureQueryData(postBySlugQuery(params.slug)),
      context.queryClient.ensureQueryData(siteDomainQuery),
      context.queryClient.ensureQueryData(siteConfigQuery),
    ]);

    if (!post) throw notFound();

    if (!isIdUrl) {
      throw redirect({
        to: "/post/$slug",
        params: { slug: `${post.id}.html` },
        statusCode: 301,
      });
    }

    return {
      post,
      authorName: siteConfig.author,
      canonicalHref: buildCanonicalUrl(domain, `/post/${post.id}.html`),
    };
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    const canonicalHref = loaderData?.canonicalHref ?? "";
    const coverUrl =
      post?.cover && canonicalHref
        ? new URL(post.cover.url, canonicalHref).toString()
        : undefined;

    const contentStylesheets: Array<{ rel: "stylesheet"; href: string }> = [];
    if (jsonContentHasType(post?.contentJson, ["inlineMath", "blockMath"])) {
      contentStylesheets.push({ rel: "stylesheet", href: katexCss });
    }
    if (jsonContentHasType(post?.contentJson, "codeBlock")) {
      contentStylesheets.push({ rel: "stylesheet", href: jetbrainsMonoCss });
    }

    return {
      meta: [
        {
          title: post?.title,
        },
        {
          name: "description",
          content: post?.summary ?? "",
        },
        { property: "og:title", content: post?.title ?? "" },
        { property: "og:description", content: post?.summary ?? "" },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonicalHref },
        ...(coverUrl
          ? [
              { property: "og:image", content: coverUrl },
              { name: "twitter:card", content: "summary_large_image" },
              { name: "twitter:image", content: coverUrl },
            ]
          : []),
      ],
      links: [canonicalLink(canonicalHref), ...contentStylesheets],
      scripts: post
        ? [
            {
              type: "application/ld+json",
              children: buildArticleJsonLd({
                authorName: loaderData.authorName,
                canonicalHref,
                post: {
                  ...post,
                  image: coverUrl,
                },
              }),
            },
          ]
        : [],
    };
  },
  pendingComponent: () => <PostPageSkeleton />,
  pendingMs: 0,
});

function RouteComponent() {
  const { slug } = Route.useParams();
  const { data: post } = useQuery(postBySlugQuery(slug));

  if (!post) throw notFound();

  return <PostPage post={post} />;
}

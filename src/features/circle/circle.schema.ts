import { z } from "zod";
import { optionalHttpUrlSchema } from "@/lib/validation/safe-url";

export const CirclePostItemSchema = z.object({
  id: z.number(),
  kind: z.enum(["user", "friend"]),
  authorName: z.string(),
  authorAvatar: z.string().nullable(),
  authorUrl: z.string().nullable(),
  content: z.string(),
  images: z.array(z.string()),
  linkUrl: z.string().nullable(),
  linkTitle: z.string().nullable(),
  publishedAt: z.coerce.date(),
  canDelete: z.boolean().default(false),
  likeCount: z.number().default(0),
  commentCount: z.number().default(0),
  likedByMe: z.boolean().default(false),
  authorId: z.string().nullable().default(null),
  isFollowing: z.boolean().default(false),
});

export const CircleCommentSchema = z.object({
  id: z.number(),
  postId: z.number(),
  authorName: z.string(),
  authorAvatar: z.string().nullable(),
  content: z.string(),
  createdAt: z.coerce.date(),
  canDelete: z.boolean().default(false),
});

export const CreateCircleCommentInputSchema = z.object({
  postId: z.number().int().positive(),
  content: z.string().trim().min(1).max(500),
});

export const ListCircleCommentsInputSchema = z.object({
  postId: z.number().int().positive(),
});

export const ToggleCircleLikeInputSchema = z.object({
  postId: z.number().int().positive(),
});

export const DeleteCircleCommentInputSchema = z.object({
  id: z.number().int().positive(),
});

export const ListCirclePostsInputSchema = z.object({
  limit: z.number().int().min(1).max(50).default(20),
  offset: z.number().int().min(0).default(0),
  scope: z.enum(["all", "following"]).default("all"),
});

export const ToggleCircleFollowInputSchema = z.object({
  userId: z.string().min(1),
});

export const ListCirclePostsOutputSchema = z.object({
  items: z.array(CirclePostItemSchema),
  total: z.number(),
  /** 站点名 → 该好友最近一篇的标题，用于顶部「友邻动态」横条 */
  friends: z.array(
    z.object({
      id: z.number(),
      siteName: z.string(),
      siteUrl: z.string(),
      logoUrl: z.string().nullable(),
      latestTitle: z.string().nullable(),
      latestAt: z.coerce.date().nullable(),
    }),
  ),
});

export const CreateCirclePostInputSchema = z.object({
  content: z.string().trim().min(1).max(1200),
  images: z
    .array(
      z
        .string()
        .max(400)
        .refine(
          (value) =>
            value.startsWith("/api/circle/image?") ||
            /^https:\/\/[^\s]+$/i.test(value),
          "图片地址不合法",
        ),
    )
    .max(4)
    .optional(),
  linkUrl: optionalHttpUrlSchema,
  linkTitle: z.string().max(200).optional(),
});

export const DeleteCirclePostInputSchema = z.object({
  id: z.number().int().positive(),
});

export const GetCirclePostInputSchema = z.object({
  id: z.number().int().positive(),
});

export const UpdateCirclePostInputSchema = z.object({
  id: z.number().int().positive(),
  content: z.string().trim().min(1).max(1200),
  images: z
    .array(
      z
        .string()
        .max(400)
        .refine(
          (value) =>
            value.startsWith("/api/circle/image?") ||
            /^https:\/\/[^\s]+$/i.test(value),
          "图片地址不合法",
        ),
    )
    .max(4)
    .optional(),
  linkUrl: optionalHttpUrlSchema,
  linkTitle: z.string().max(200).optional(),
});

export type CirclePostItem = z.infer<typeof CirclePostItemSchema>;
export type ListCirclePostsInput = z.infer<typeof ListCirclePostsInputSchema>;
export type CreateCirclePostInput = z.infer<typeof CreateCirclePostInputSchema>;

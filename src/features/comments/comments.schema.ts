import { createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import type { CommentStatus } from "@/lib/db/schema";
import { CommentsTable } from "@/lib/db/schema";

// Date fields need to accept both Date objects and ISO strings (for JSON serialization)
const coercedDate = z.union([z.date(), z.string().pipe(z.coerce.date())]);

/** A Comment as public APIs return it; when an Admin handled it stays private. */
export const CommentSelectSchema = createSelectSchema(CommentsTable, {
  createdAt: coercedDate,
  updatedAt: coercedDate,
  // 游客作者字段：老数据为 null，部分查询未 select，故可空可缺省
  authorName: z.string().nullish(),
  authorEmail: z.string().nullish(),
  authorWebsite: z.string().nullish(),
}).omit({ handledAt: true });

// User info schema for joined queries
const CommentUserSchema = z.object({
  id: z.string().nullable(),
  name: z.string().nullable(),
  image: z.string().nullable(),
  role: z.string().nullable(),
  mutedAt: coercedDate.nullable(),
});

const CommentWithUserSchema = CommentSelectSchema.extend({
  user: CommentUserSchema.nullable(),
  post: z
    .object({
      title: z.string().optional().nullable(),
      slug: z.string().optional().nullable(),
    })
    .nullable()
    .optional(),
  replyToUser: z
    .object({
      id: z.string().optional().nullable(),
      name: z.string().optional().nullable(),
    })
    .nullable()
    .optional(),
});

// Public API Schemas
export const GetCommentsByPostIdInputSchema = z.object({
  postId: z.number(),
  offset: z.number().optional(),
  limit: z.number().optional(),
});

export const GetRepliesByRootIdInputSchema = z.object({
  postId: z.number(),
  rootId: z.number(),
  offset: z.number().optional(),
  limit: z.number().optional(),
});

const ReplyWithUserAndReplyToSchema = CommentWithUserSchema.extend({
  replyTo: z
    .object({
      id: z.string().nullable(),
      name: z.string().nullable(),
    })
    .nullable(),
});

export const GetRepliesResponseSchema = z.object({
  items: z.array(ReplyWithUserAndReplyToSchema),
  total: z.number(),
});

export const RootCommentWithReplyCountSchema = CommentWithUserSchema.extend({
  replyCount: z.number(),
  replies: z.array(ReplyWithUserAndReplyToSchema),
});

export const GetRootCommentsResponseSchema = z.object({
  items: z.array(RootCommentWithReplyCountSchema),
  total: z
    .number()
    .describe(
      "Total published comments on this post, including roots and replies but excluding deleted placeholders. This is not the number of paginated root threads.",
    ),
  viewerMuted: z.boolean(),
});

// Authed User API Schemas
const CommentBodySchema = z.string().trim().min(1);

export const CreateCommentInputSchema = z.object({
  postId: z.number(),
  content: CommentBodySchema,
  rootId: z.number().optional(),
  replyToCommentId: z.number().optional(),
  // 游客评论身份：未登录时必填昵称，邮箱/网站可选
  authorName: z.string().trim().min(1).max(32).optional(),
  authorEmail: z.string().trim().email().max(120).optional(),
  authorWebsite: z.string().trim().url().max(200).optional(),
});

export const DeleteCommentInputSchema = z.object({
  id: z.number(),
});

export const GetThreadByCommentIdInputSchema = z.object({
  postId: z.number(),
  id: z.number(),
});

export const GetMyCommentsInputSchema = z.object({
  offset: z.number().optional(),
  limit: z.number().optional(),
  status: z.custom<CommentStatus>().optional(),
});

// Admin API Schemas
export const CommentHandledInputSchema = z.object({
  id: z.number().int().positive(),
});

export const CommentsHandledCountSchema = z.object({
  count: z.number().int().nonnegative(),
});

/**
 * 全站评论管理列表（控制台用）。
 *
 * 公开接口只按 postId 拉某个文章的评论树，管理端需要的是「跨文章的扁平
 * 流水」：谁在什么文章下说了什么、当前状态、是否已处理。故单独开一个
 * adminProcedure 端点，避免把管理语义塞进公开 schema。
 */
export const AdminListCommentsInputSchema = z.object({
  offset: z.number().int().nonnegative().optional(),
  limit: z.number().int().positive().max(100).optional(),
  /** published | deleted；不传为全部 */
  status: z.enum(["published", "deleted"]).optional(),
  /** 关键词：命中评论正文或作者昵称 */
  q: z.string().trim().max(100).optional(),
  /** 只看某篇文章 */
  postId: z.number().int().positive().optional(),
  /** 只看某个作者 */
  userId: z.string().optional(),
  /** 只看待处理（未被管理员回复或标记） */
  unrepliedOnly: z.boolean().optional(),
});

export const AdminCommentItemSchema = z.object({
  id: z.number().int(),
  content: z.string().nullable(),
  status: z.string(),
  createdAt: coercedDate,
  rootId: z.number().int().nullable(),
  replyToCommentId: z.number().int().nullable(),
  handled: z.boolean(),
  postId: z.number().int(),
  postTitle: z.string().nullable(),
  postSlug: z.string().nullable(),
  userId: z.string().nullable(),
  userName: z.string().nullable(),
  userImage: z.string().nullable(),
  userRole: z.string().nullable(),
  /** 回复数（子评论条数），便于前端判断线程 */
  replyCount: z.number().int().nonnegative(),
});

export const AdminListCommentsOutputSchema = z.object({
  items: z.array(AdminCommentItemSchema),
  total: z.number().int().nonnegative(),
  counts: z.object({
    published: z.number().int().nonnegative(),
    deleted: z.number().int().nonnegative(),
    unreplied: z.number().int().nonnegative(),
  }),
});

export const AdminCommentIdInputSchema = z.object({
  id: z.number().int().positive(),
});

// Types
export type GetCommentsByPostIdInput = z.infer<
  typeof GetCommentsByPostIdInputSchema
>;
export type CreateCommentInput = z.infer<typeof CreateCommentInputSchema>;
export type DeleteCommentInput = z.infer<typeof DeleteCommentInputSchema>;
export type GetMyCommentsInput = z.infer<typeof GetMyCommentsInputSchema>;
export type AdminListCommentsInput = z.infer<
  typeof AdminListCommentsInputSchema
>;
export type AdminCommentItem = z.infer<typeof AdminCommentItemSchema>;
export type RootCommentWithReplyCount = z.infer<
  typeof RootCommentWithReplyCountSchema
>;
export type CommentWithUser = z.infer<typeof CommentWithUserSchema>;

import {
  AdminCommentIdInputSchema,
  AdminListCommentsInputSchema,
  AdminListCommentsOutputSchema,
  CommentHandledInputSchema,
  CommentSelectSchema,
  CommentsHandledCountSchema,
  CreateCommentInputSchema,
  DeleteCommentInputSchema,
  GetCommentsByPostIdInputSchema,
  GetMyCommentsInputSchema,
  GetRepliesByRootIdInputSchema,
  GetRepliesResponseSchema,
  GetRootCommentsResponseSchema,
  GetThreadByCommentIdInputSchema,
  RootCommentWithReplyCountSchema,
} from "@/features/comments/comments.schema";
import { z } from "zod";
import * as CommentService from "@/features/comments/comments.service";
import * as CommentRepo from "@/features/comments/data/comments.data";
import {
  adminProcedure,
  authProcedure,
  optionalSessionProcedure,
  turnstileMiddleware,
  withRateLimit,
} from "@/lib/orpc/procedure";
import { unwrapResult } from "@/lib/orpc/unwrap-result";

const commentErrors = {
  ROOT_COMMENT_NOT_FOUND: { status: 404, message: "Root comment not found." },
  INVALID_ROOT_ID: { status: 400, message: "Invalid root comment." },
  ROOT_COMMENT_POST_MISMATCH: {
    status: 400,
    message: "Root comment does not belong to this post.",
  },
  REPLY_TO_COMMENT_NOT_FOUND: {
    status: 404,
    message: "Reply target not found.",
  },
  REPLY_TO_COMMENT_ROOT_MISMATCH: {
    status: 400,
    message: "Reply target is not in this thread.",
  },
  ROOT_COMMENT_CANNOT_HAVE_REPLY_TO: {
    status: 400,
    message: "A root comment cannot reply to another comment.",
  },
  COMMENT_NOT_FOUND: { status: 404, message: "Comment not found." },
  POST_NOT_FOUND: { status: 404, message: "Post not found." },
  POST_NOT_PUBLISHED: {
    status: 400,
    message: "Comments require a published post.",
  },
  USER_MUTED: {
    status: 403,
    message: "Muted users cannot create comments.",
  },
  GUEST_NAME_REQUIRED: {
    status: 400,
    message: "A display name is required for guest comments.",
  },
} as const;

const roots = optionalSessionProcedure
  .route({
    method: "GET",
    path: "/posts/{postId}/comments",
    summary: "List root comments on a post",
    description:
      "Returns visible root threads with reply previews. Offset and limit paginate root threads, including deleted roots that still have published replies. Total counts all published roots and replies on the post, excluding deleted placeholders; it must not be used to calculate root pagination.",
    tags: ["Comments"],
  })
  .input(GetCommentsByPostIdInputSchema)
  .output(GetRootCommentsResponseSchema)
  .handler(({ context, input }) =>
    CommentService.getRootCommentsByPostId(context, input),
  );

const replies = optionalSessionProcedure
  .route({
    method: "GET",
    path: "/posts/{postId}/comments/{rootId}/replies",
    summary: "List replies in a comment thread",
    tags: ["Comments"],
  })
  .input(GetRepliesByRootIdInputSchema)
  .output(GetRepliesResponseSchema)
  .handler(({ context, input }) =>
    CommentService.getRepliesByRootId(context, input),
  );

const thread = optionalSessionProcedure
  .errors({ COMMENT_NOT_FOUND: commentErrors.COMMENT_NOT_FOUND })
  .route({
    method: "GET",
    path: "/posts/{postId}/comments/{id}/thread",
    summary: "Load the visible comment thread containing a comment",
    tags: ["Comments"],
  })
  .input(GetThreadByCommentIdInputSchema)
  .output(RootCommentWithReplyCountSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CommentService.getThreadByCommentId(context, input), {
      COMMENT_NOT_FOUND: () => {
        throw errors.COMMENT_NOT_FOUND();
      },
    }),
  );

const create = optionalSessionProcedure
  .use(withRateLimit({ capacity: 10, interval: "1m", key: "comments:create" }))
  .use(turnstileMiddleware)
  .errors(commentErrors)
  .route({
    method: "POST",
    path: "/posts/{postId}/comments",
    summary: "Create a comment",
    tags: ["Comments"],
  })
  .input(CreateCommentInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CommentService.createComment(context, input), {
      ROOT_COMMENT_NOT_FOUND: () => {
        throw errors.ROOT_COMMENT_NOT_FOUND();
      },
      INVALID_ROOT_ID: () => {
        throw errors.INVALID_ROOT_ID();
      },
      ROOT_COMMENT_POST_MISMATCH: () => {
        throw errors.ROOT_COMMENT_POST_MISMATCH();
      },
      REPLY_TO_COMMENT_NOT_FOUND: () => {
        throw errors.REPLY_TO_COMMENT_NOT_FOUND();
      },
      REPLY_TO_COMMENT_ROOT_MISMATCH: () => {
        throw errors.REPLY_TO_COMMENT_ROOT_MISMATCH();
      },
      ROOT_COMMENT_CANNOT_HAVE_REPLY_TO: () => {
        throw errors.ROOT_COMMENT_CANNOT_HAVE_REPLY_TO();
      },
      POST_NOT_FOUND: () => {
        throw errors.POST_NOT_FOUND();
      },
      POST_NOT_PUBLISHED: () => {
        throw errors.POST_NOT_PUBLISHED();
      },
      USER_MUTED: () => {
        throw errors.USER_MUTED();
      },
    }),
  );

const remove = authProcedure
  .use(withRateLimit({ capacity: 10, interval: "1m", key: "comments:delete" }))
  .errors(commentErrors)
  .route({
    method: "DELETE",
    path: "/comments/{id}",
    summary: "Delete own comment",
    tags: ["Comments"],
  })
  .input(DeleteCommentInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CommentService.deleteComment(context, input), {
      COMMENT_NOT_FOUND: () => {
        throw errors.COMMENT_NOT_FOUND();
      },
      PERMISSION_DENIED: () => {
        throw errors.FORBIDDEN();
      },
    }),
  );

const mine = authProcedure
  .route({
    method: "GET",
    path: "/me/comments",
    summary: "List the current user's comments",
    tags: ["Comments"],
  })
  .input(GetMyCommentsInputSchema)
  .output(z.array(CommentSelectSchema))
  .handler(({ context, input }) =>
    CommentService.getMyComments(context, input),
  );

const markHandled = adminProcedure
  .errors({ COMMENT_NOT_FOUND: commentErrors.COMMENT_NOT_FOUND })
  .route({
    method: "PUT",
    path: "/admin/comments/{id}/handled",
    summary: "Mark a comment handled",
    description:
      "Takes the Comment off the dashboard's unreplied list without replying. An Admin reply marks the Comment it answers handled too.",
    tags: ["Admin Comments"],
  })
  .input(CommentHandledInputSchema)
  .output(z.object({ success: z.boolean() }))
  .handler(({ context, input, errors }) =>
    unwrapResult(CommentService.markCommentHandled(context, input), {
      COMMENT_NOT_FOUND: () => {
        throw errors.COMMENT_NOT_FOUND();
      },
    }),
  );

const unmarkHandled = adminProcedure
  .errors({ COMMENT_NOT_FOUND: commentErrors.COMMENT_NOT_FOUND })
  .route({
    method: "DELETE",
    path: "/admin/comments/{id}/handled",
    summary: "Unmark a handled comment",
    description:
      "Undoes marking the Comment handled. It returns to the unreplied list unless an Admin Comment still answers it.",
    tags: ["Admin Comments"],
  })
  .input(CommentHandledInputSchema)
  .output(z.object({ success: z.boolean() }))
  .handler(({ context, input, errors }) =>
    unwrapResult(CommentService.unmarkCommentHandled(context, input), {
      COMMENT_NOT_FOUND: () => {
        throw errors.COMMENT_NOT_FOUND();
      },
    }),
  );

const markAllHandled = adminProcedure
  .route({
    method: "POST",
    path: "/admin/comments/handled",
    summary: "Mark all unreplied comments handled",
    description:
      "Marks every Comment on the dashboard's unreplied list handled and returns how many it marked.",
    tags: ["Admin Comments"],
  })
  .output(CommentsHandledCountSchema)
  .handler(({ context }) =>
    CommentService.markAllUnrepliedCommentsHandled(context),
  );

/**
 * 全站评论流水（控制台）。
 *
 * 公开的 `/posts/{postId}/comments` 是按文章取评论树、且只看已发布；
 * 这里给管理员的是跨文章的扁平列表，能按状态/关键词/作者筛选，
 * 并附带各状态计数，供控制台一次渲染出标签页数字。
 */
const adminList = adminProcedure
  .route({
    method: "GET",
    path: "/admin/comments",
    summary: "List all comments across posts (admin)",
    tags: ["Admin Comments"],
  })
  .input(AdminListCommentsInputSchema)
  .output(AdminListCommentsOutputSchema)
  .handler(({ context, input }) =>
    CommentService.adminListComments(context, input),
  );

/** 恢复一条被删除的评论（软删除的两态之间来回） */
const adminRestore = adminProcedure
  .errors(commentErrors)
  .route({
    method: "POST",
    path: "/admin/comments/{id}/restore",
    summary: "Restore a deleted comment (admin)",
    tags: ["Admin Comments"],
  })
  .input(AdminCommentIdInputSchema)
  .output(z.object({ success: z.boolean() }))
  .handler(async ({ context, input, errors }) => {
    const comment = await CommentRepo.findCommentById(context.db, input.id);
    if (!comment) throw errors.COMMENT_NOT_FOUND();
    await CommentRepo.updateComment(context.db, input.id, {
      status: "published",
    });
    return { success: true };
  });

export default {
  roots,
  replies,
  thread,
  create,
  remove,
  mine,
  admin: {
    markHandled,
    unmarkHandled,
    markAllHandled,
    list: adminList,
    restore: adminRestore,
  },
};

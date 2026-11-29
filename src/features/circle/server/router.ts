import { z } from "zod";
import {
  CreateCircleCommentInputSchema,
  CreateCirclePostInputSchema,
  DeleteCircleCommentInputSchema,
  DeleteCirclePostInputSchema,
  ListCircleCommentsInputSchema,
  GetCirclePostInputSchema,
  ListCirclePostsInputSchema,
  ToggleCircleFollowInputSchema,
  ToggleCircleLikeInputSchema,
  UpdateCirclePostInputSchema,
} from "@/features/circle/circle.schema";
import * as CircleService from "@/features/circle/circle.service";
import {
  adminProcedure,
  authProcedure,
  optionalSessionProcedure,
  publicProcedure,
  withRateLimit,
} from "@/lib/orpc/procedure";
import { unwrapResult } from "@/lib/orpc/unwrap-result";

const circleErrors = {
  RATE_LIMITED: { status: 429, message: "发得太快了，十分钟后再来。" },
  NOT_FOUND: { status: 404, message: "这条内容不存在。" },
  POST_NOT_FOUND: { status: 404, message: "这条动态不存在。" },
  FORBIDDEN: { status: 403, message: "没有权限，或不能关注自己。" },
} as const;

const list = optionalSessionProcedure
  .route({
    method: "GET",
    path: "/circle",
    summary: "List circle posts",
    tags: ["Circle"],
  })
  .input(ListCirclePostsInputSchema)
  .handler(({ context, input }) => CircleService.listPosts(context, input));

const create = authProcedure
  .use(
    withRateLimit({
      capacity: 6,
      interval: "10m",
      key: "circle:create",
    }),
  )
  .errors(circleErrors)
  .route({
    method: "POST",
    path: "/circle",
    summary: "Publish a circle post",
    tags: ["Circle"],
  })
  .input(CreateCirclePostInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.createPost(context, input), {
      RATE_LIMITED: () => {
        throw errors.RATE_LIMITED();
      },
    }),
  );

const remove = authProcedure
  .errors(circleErrors)
  .route({
    method: "DELETE",
    path: "/circle/{id}",
    summary: "Delete a circle post",
    tags: ["Circle"],
  })
  .input(DeleteCirclePostInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.deletePost(context, input.id), {
      NOT_FOUND: () => {
        throw errors.NOT_FOUND();
      },
      FORBIDDEN: () => {
        throw errors.FORBIDDEN();
      },
    }),
  );

const getOne = optionalSessionProcedure
  .errors(circleErrors)
  .route({
    method: "GET",
    path: "/circle/post/{id}",
    summary: "Get a circle post",
    tags: ["Circle"],
  })
  .input(GetCirclePostInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.getPost(context, input.id), {
      NOT_FOUND: () => {
        throw errors.NOT_FOUND();
      },
    }),
  );

const update = authProcedure
  .errors(circleErrors)
  .route({
    method: "PATCH",
    path: "/circle/{id}",
    summary: "Edit my circle post",
    tags: ["Circle"],
  })
  .input(UpdateCirclePostInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.updatePost(context, input), {
      NOT_FOUND: () => {
        throw errors.NOT_FOUND();
      },
      FORBIDDEN: () => {
        throw errors.FORBIDDEN();
      },
    }),
  );

// ==================== 评论 ====================

const listComments = optionalSessionProcedure
  .route({
    method: "GET",
    path: "/circle/comments",
    summary: "List comments of a circle post",
    tags: ["Circle"],
  })
  .input(ListCircleCommentsInputSchema)
  .handler(({ context, input }) =>
    CircleService.listComments(context, input.postId),
  );

const createComment = authProcedure
  .use(
    withRateLimit({
      capacity: 20,
      interval: "10m",
      key: "circle:comment",
    }),
  )
  .errors(circleErrors)
  .route({
    method: "POST",
    path: "/circle/comments",
    summary: "Comment on a circle post",
    tags: ["Circle"],
  })
  .input(CreateCircleCommentInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.createComment(context, input), {
      POST_NOT_FOUND: () => {
        throw errors.POST_NOT_FOUND();
      },
    }),
  );

const deleteComment = authProcedure
  .errors(circleErrors)
  .route({
    method: "DELETE",
    path: "/circle/comments/{id}",
    summary: "Delete a circle comment",
    tags: ["Circle"],
  })
  .input(DeleteCircleCommentInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.deleteComment(context, input.id), {
      NOT_FOUND: () => {
        throw errors.NOT_FOUND();
      },
      FORBIDDEN: () => {
        throw errors.FORBIDDEN();
      },
    }),
  );

// ==================== 点赞 ====================

const toggleLike = authProcedure
  .use(
    withRateLimit({
      capacity: 60,
      interval: "10m",
      key: "circle:like",
    }),
  )
  .errors(circleErrors)
  .route({
    method: "POST",
    path: "/circle/like",
    summary: "Toggle like on a circle post",
    tags: ["Circle"],
  })
  .input(ToggleCircleLikeInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.toggleLike(context, input.postId), {
      POST_NOT_FOUND: () => {
        throw errors.POST_NOT_FOUND();
      },
    }),
  );

// ==================== 关注 ====================

const toggleFollow = authProcedure
  .use(
    withRateLimit({
      capacity: 40,
      interval: "10m",
      key: "circle:follow",
    }),
  )
  .errors(circleErrors)
  .route({
    method: "POST",
    path: "/circle/follow",
    summary: "Toggle follow a circle author",
    tags: ["Circle"],
  })
  .input(ToggleCircleFollowInputSchema)
  .handler(({ context, input, errors }) =>
    unwrapResult(CircleService.toggleFollow(context, input.userId), {
      CANNOT_FOLLOW_SELF: () => {
        throw errors.FORBIDDEN();
      },
    }),
  );

// ==================== 通知 ====================

const notifications = optionalSessionProcedure
  .route({
    method: "GET",
    path: "/circle/notifications",
    summary: "List my circle notifications",
    tags: ["Circle"],
  })
  .handler(({ context }) => CircleService.listNotifications(context));

const readNotifications = authProcedure
  .route({
    method: "POST",
    path: "/circle/notifications/read",
    summary: "Mark circle notifications as read",
    tags: ["Circle"],
  })
  .handler(({ context }) =>
    unwrapResult(CircleService.markNotificationsRead(context), {}),
  );

// ==================== 用户主页 ====================

const userProfile = optionalSessionProcedure
  .errors(circleErrors)
  .route({
    method: "GET",
    path: "/circle/user/{userId}",
    summary: "Public circle profile of a user",
    tags: ["Circle"],
  })
  .input(
    z.object({
      userId: z.string().min(1),
      limit: z.number().int().min(1).max(50).default(20),
      offset: z.number().int().min(0).default(0),
    }),
  )
  .handler(({ context, input, errors }) =>
    unwrapResult(
      CircleService.getUserProfile(
        context,
        input.userId,
        input.limit,
        input.offset,
      ),
      {
        USER_NOT_FOUND: () => {
          throw errors.NOT_FOUND();
        },
      },
    ),
  );

const follows = publicProcedure
  .route({
    method: "GET",
    path: "/circle/follows",
    summary: "List followers or following users",
    tags: ["Circle"],
  })
  .input(
    z.object({
      userId: z.string().min(1),
      type: z.enum(["followers", "following"]).default("followers"),
    }),
  )
  .handler(({ context, input }) =>
    CircleService.listFollowUsers(context, input.userId, input.type),
  );

// ==================== 管理 ====================

const syncFeeds = adminProcedure
  .route({
    method: "POST",
    path: "/admin/circle/sync",
    summary: "Fetch friend feeds now",
    tags: ["Circle"],
  })
  .handler(async ({ context }) => {
    const { syncFriendFeeds } = await import(
      "@/features/circle/circle-feed.service"
    );
    return syncFriendFeeds(context.env, context.db, { forceAll: true });
  });

const diagnose = adminProcedure
  .route({
    method: "GET",
    path: "/admin/circle/diagnose",
    summary: "Show friend feed fetch status",
    tags: ["Circle"],
  })
  .handler(async ({ context }) => {
    const rows = await context.env.DB.prepare(
      `SELECT f.id, f.site_name, f.site_url, f.owner_name, f.feed_url,
              f.last_fetched_at, f.fetch_error,
              (SELECT COUNT(*) FROM circle_posts c WHERE c.friend_link_id = f.id) AS post_count
       FROM friend_links f
       WHERE f.status = 'approved'
       ORDER BY f.site_name ASC`,
    ).all<{
      id: number;
      site_name: string;
      site_url: string;
      owner_name: string | null;
      feed_url: string | null;
      last_fetched_at: number | null;
      fetch_error: string | null;
      post_count: number;
    }>();

    return {
      sites: (rows.results ?? []).map((row) => ({
        id: row.id,
        siteName: row.site_name,
        siteUrl: row.site_url,
        ownerName: row.owner_name,
        feedUrl: row.feed_url,
        lastFetchedAt: row.last_fetched_at
          ? new Date(row.last_fetched_at * 1000)
          : null,
        fetchError: row.fetch_error,
        postCount: Number(row.post_count ?? 0),
      })),
    };
  });

export default {
  list,
  create,
  getOne,
  update,
  remove,
  listComments,
  createComment,
  deleteComment,
  toggleLike,
  toggleFollow,
  notifications,
  readNotifications,
  userProfile,
  follows,
  syncFeeds,
  diagnose,
};

import * as CircleRepo from "./circle.data";
import type {
  CreateCirclePostInput,
  ListCirclePostsInput,
} from "./circle.schema";
import { err, ok } from "@/lib/errors";

/** 每 10 分钟最多 5 条，防刷屏 */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;

export async function listPosts(
  context: DbContext & { session?: AuthContext["session"] | null },
  input: ListCirclePostsInput,
) {
  const viewer = context.session?.user;
  const followingIds = viewer
    ? await CircleRepo.listFollowingIds(context.db, viewer.id)
    : [];
  const followingSet = new Set(followingIds);

  const [{ items, total }, friends] = await Promise.all([
    CircleRepo.listCirclePosts(context.db, {
      limit: input.limit,
      offset: input.offset,
      viewerId: viewer?.id ?? null,
      scope: input.scope,
      followingIds,
    }),
    CircleRepo.listFriendHighlights(context.db),
  ]);

  const isAdmin = viewer?.role === "admin";

  return {
    items: items.map(({ userId, ...item }) => ({
      ...item,
      canDelete: Boolean(
        isAdmin || (viewer && item.kind === "user" && viewer.id === userId),
      ),
      isFollowing: Boolean(userId && followingSet.has(userId)),
    })),
    total,
    friends,
    followingCount: followingIds.length,
  };
}

export async function createPost(
  context: DbContext & { session: AuthContext["session"] },
  input: CreateCirclePostInput,
) {
  const user = context.session.user;

  const recent = await CircleRepo.countUserPostsSince(
    context.db,
    user.id,
    new Date(Date.now() - RATE_WINDOW_MS),
  );
  if (recent >= RATE_LIMIT) {
    return err({ reason: "RATE_LIMITED" });
  }

  const item = await CircleRepo.createUserCirclePost(context.db, {
    ...input,
    userId: user.id,
    authorName: user.name?.trim() || "匿名用户",
    authorAvatar: user.image ?? null,
  });

  return ok(item);
}

export async function deletePost(
  context: DbContext & { session: AuthContext["session"] },
  id: number,
) {
  const row = await CircleRepo.findCirclePostById(context.db, id);
  if (!row) return err({ reason: "NOT_FOUND" });

  const isOwner = row.userId && row.userId === context.session.user.id;
  const isAdmin = context.session.user.role === "admin";
  if (!isOwner && !isAdmin) return err({ reason: "FORBIDDEN" });

  await CircleRepo.deleteCirclePost(context.db, id);
  return ok({ id });
}

// ==================== 评论 ====================

export async function listComments(
  context: DbContext & { session?: AuthContext["session"] | null },
  postId: number,
) {
  const rows = await CircleRepo.listCircleComments(context.db, postId);
  const viewer = context.session?.user;
  const isAdmin = viewer?.role === "admin";

  return {
    items: rows.map((row) => ({
      id: row.id,
      postId: row.postId,
      authorName: row.authorName,
      authorAvatar: row.authorAvatar,
      content: row.content,
      createdAt: row.createdAt,
      canDelete: Boolean(isAdmin || (viewer && row.userId === viewer.id)),
    })),
  };
}

export async function createComment(
  context: DbContext & { session: AuthContext["session"] },
  input: { postId: number; content: string },
) {
  const post = await CircleRepo.findCirclePostById(context.db, input.postId);
  if (!post) return err({ reason: "POST_NOT_FOUND" });

  const user = context.session.user;
  const comment = await CircleRepo.insertCircleComment(context.db, {
    postId: input.postId,
    userId: user.id,
    authorName: user.name?.trim() || "匿名用户",
    authorAvatar: user.image ?? null,
    content: input.content,
  });

  // 通知动态作者（自己评论自己不通知）
  if (post.userId && post.userId !== user.id) {
    await CircleRepo.insertNotification(context.db, {
      userId: post.userId,
      kind: "comment",
      actorId: user.id,
      actorName: user.name?.trim() || "有人",
      postId: post.id,
      content: input.content.slice(0, 80),
    });
  }

  return ok({
    id: comment.id,
    postId: comment.postId,
    authorName: comment.authorName,
    authorAvatar: comment.authorAvatar,
    content: comment.content,
    createdAt: comment.createdAt,
    canDelete: true,
  });
}

export async function deleteComment(
  context: DbContext & { session: AuthContext["session"] },
  id: number,
) {
  const row = await CircleRepo.findCircleCommentById(context.db, id);
  if (!row) return err({ reason: "NOT_FOUND" });

  const isOwner = row.userId === context.session.user.id;
  const isAdmin = context.session.user.role === "admin";
  if (!isOwner && !isAdmin) return err({ reason: "FORBIDDEN" });

  await CircleRepo.deleteCircleComment(context.db, id);
  return ok({ id });
}

// ==================== 点赞 ====================

export async function toggleLike(
  context: DbContext & { session: AuthContext["session"] },
  postId: number,
) {
  const post = await CircleRepo.findCirclePostById(context.db, postId);
  if (!post) return err({ reason: "POST_NOT_FOUND" });

  const userId = context.session.user.id;
  const existing = await CircleRepo.findLike(context.db, postId, userId);

  if (existing) {
    await CircleRepo.removeLike(context.db, postId, userId);
  } else {
    await CircleRepo.addLike(context.db, postId, userId);
  }

  const count = await CircleRepo.countLikes(context.db, postId);
  return ok({ liked: !existing, count });
}

// ==================== 关注 ====================

export async function toggleFollow(
  context: DbContext & { session: AuthContext["session"] },
  targetUserId: string,
) {
  const me = context.session.user.id;
  if (me === targetUserId) return err({ reason: "CANNOT_FOLLOW_SELF" });

  const existing = await CircleRepo.findFollow(
    context.db,
    me,
    targetUserId,
  );
  if (existing) {
    await CircleRepo.removeFollow(context.db, me, targetUserId);
  } else {
    await CircleRepo.addFollow(context.db, me, targetUserId);
    await CircleRepo.insertNotification(context.db, {
      userId: targetUserId,
      kind: "follow",
      actorId: me,
      actorName: context.session.user.name?.trim() || "有人",
    });
  }

  const followers = await CircleRepo.countFollowers(
    context.db,
    targetUserId,
  );
  return ok({ following: !existing, followers });
}

// ==================== 通知 ====================

export async function listNotifications(
  context: DbContext & { session?: AuthContext["session"] | null },
) {
  const viewer = context.session?.user;
  if (!viewer) return { items: [], unread: 0 };

  const [rows, unread] = await Promise.all([
    CircleRepo.listNotifications(context.db, viewer.id),
    CircleRepo.countUnreadNotifications(context.db, viewer.id),
  ]);

  return {
    items: rows.map((row) => ({
      id: row.id,
      kind: row.kind,
      actorName: row.actorName,
      actorId: row.actorId,
      postId: row.postId,
      content: row.content,
      createdAt: row.createdAt,
      unread: !row.readAt,
    })),
    unread,
  };
}

export async function markNotificationsRead(
  context: DbContext & { session: AuthContext["session"] },
) {
  await CircleRepo.markNotificationsRead(context.db, context.session.user.id);
  return ok({ done: true });
}

// ==================== 用户主页 ====================

export async function getUserProfile(
  context: DbContext & { session?: AuthContext["session"] | null },
  userId: string,
  limit: number,
  offset: number,
) {
  const profile = await CircleRepo.findUserProfile(context.db, userId);
  if (!profile) return err({ reason: "USER_NOT_FOUND" });

  const [posts, followers, following, postRows] = await Promise.all([
    CircleRepo.countUserPosts(context.db, userId),
    CircleRepo.countFollowers(context.db, userId),
    CircleRepo.countFollowing(context.db, userId),
    CircleRepo.listPostsByUser(context.db, userId, limit, offset),
  ]);

  const viewer = context.session?.user;
  const isFollowing = viewer
    ? Boolean(await CircleRepo.findFollow(context.db, viewer.id, userId))
    : false;

  return ok({
    user: {
      id: profile.id,
      name: profile.name,
      image: profile.image,
      joinedAt: profile.createdAt,
    },
    stats: { posts, followers, following },
    isFollowing,
    isSelf: viewer?.id === userId,
    items: postRows.map((row) => ({
      id: row.id,
      content: row.content,
      images: row.images ? (JSON.parse(row.images) as Array<string>) : [],
      linkUrl: row.linkUrl,
      linkTitle: row.linkTitle,
      publishedAt: row.publishedAt,
      likeCount: 0,
      commentCount: 0,
    })),
  });
}

// ==================== 单条 / 编辑 ====================

export async function getPost(
  context: DbContext & { session?: AuthContext["session"] | null },
  id: number,
) {
  const row = await CircleRepo.findCirclePostById(context.db, id);
  if (!row) return err({ reason: "NOT_FOUND" });

  const viewer = context.session?.user;
  const [likeCount, commentCount] = await Promise.all([
    CircleRepo.countLikes(context.db, id),
    CircleRepo.countComments(context.db, id),
  ]);
  const liked = viewer
    ? Boolean(await CircleRepo.findLike(context.db, id, viewer.id))
    : false;

  return ok({
    id: row.id,
    kind: row.kind,
    authorName: row.authorName,
    authorAvatar: row.authorAvatar,
    authorUrl: row.authorUrl,
    authorId: row.userId,
    content: row.content,
    images: row.images ? (JSON.parse(row.images) as Array<string>) : [],
    linkUrl: row.linkUrl,
    linkTitle: row.linkTitle,
    publishedAt: row.publishedAt,
    canDelete: Boolean(
      viewer?.role === "admin" || (viewer && row.userId === viewer.id),
    ),
    likeCount,
    commentCount,
    likedByMe: liked,
    isFollowing: false,
  });
}

export async function updatePost(
  context: DbContext & { session: AuthContext["session"] },
  input: {
    id: number;
    content: string;
    images?: Array<string>;
    linkUrl?: string;
    linkTitle?: string;
  },
) {
  const row = await CircleRepo.findCirclePostById(context.db, input.id);
  if (!row) return err({ reason: "NOT_FOUND" });
  if (row.userId !== context.session.user.id) {
    return err({ reason: "FORBIDDEN" });
  }
  if (row.kind !== "user") return err({ reason: "FORBIDDEN" });

  await CircleRepo.updateUserCirclePost(context.db, input.id, {
    content: input.content,
    images: input.images?.length ? JSON.stringify(input.images) : null,
    linkUrl: input.linkUrl || null,
    linkTitle: input.linkTitle?.trim() || null,
  });

  return ok({ id: input.id });
}

export async function listFollowUsers(
  context: DbContext,
  userId: string,
  type: "followers" | "following",
) {
  const rows =
    type === "followers"
      ? await CircleRepo.listFollowers(context.db, userId)
      : await CircleRepo.listFollowingUsers(context.db, userId);

  return {
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      image: row.image,
    })),
  };
}

import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { CirclePostItem, CreateCirclePostInput } from "./circle.schema";
import {
  CircleCommentsTable,
  CircleLikesTable,
  CircleNotificationsTable,
  CirclePostsTable,
  FriendLinksTable,
  UserFollowsTable,
  user as UserTable,
} from "@/lib/db/schema";

function parseImages(raw: string | null): Array<string> {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

export type CirclePostRow = CirclePostItem & { userId: string | null };

function toItem(row: typeof CirclePostsTable.$inferSelect): CirclePostRow {
  return {
    id: row.id,
    kind: row.kind,
    authorName: row.authorName,
    authorAvatar: row.authorAvatar,
    authorUrl: row.authorUrl,
    content: row.content,
    images: parseImages(row.images),
    linkUrl: row.linkUrl,
    linkTitle: row.linkTitle,
    publishedAt: row.publishedAt,
    canDelete: false,
    likeCount: 0,
    commentCount: 0,
    likedByMe: false,
    authorId: row.userId,
    isFollowing: false,
    userId: row.userId,
  };
}

async function countByPost(
  db: DB,
  table: typeof CircleLikesTable | typeof CircleCommentsTable,
  ids: Array<number>,
) {
  if (!ids.length) return new Map<number, number>();
  const rows = await db
    .select({ postId: table.postId, value: sql<number>`count(*)` })
    .from(table)
    .where(inArray(table.postId, ids))
    .groupBy(table.postId);
  return new Map(rows.map((row) => [row.postId, Number(row.value)]));
}

export async function listCirclePosts(
  db: DB,
  options: {
    limit: number;
    offset: number;
    viewerId?: string | null;
    scope?: "all" | "following";
    followingIds?: Array<string>;
  },
) {
  const scopeCondition =
    options.scope === "following"
      ? or(
          eq(CirclePostsTable.kind, "friend"),
          options.followingIds?.length
            ? inArray(CirclePostsTable.userId, options.followingIds)
            : sql`0 = 1`,
          options.viewerId
            ? eq(CirclePostsTable.userId, options.viewerId)
            : sql`0 = 1`,
        )
      : undefined;

  const rows = await db
    .select()
    .from(CirclePostsTable)
    .where(scopeCondition)
    .orderBy(desc(CirclePostsTable.publishedAt), desc(CirclePostsTable.id))
    .limit(options.limit)
    .offset(options.offset);

  const [totalRow] = await db
    .select({ value: sql<number>`count(*)` })
    .from(CirclePostsTable)
    .where(scopeCondition);

  const ids = rows.map((row) => row.id);
  const [likeCounts, commentCounts] = await Promise.all([
    countByPost(db, CircleLikesTable, ids),
    countByPost(db, CircleCommentsTable, ids),
  ]);

  const likedIds = new Set<number>();
  if (options.viewerId && ids.length) {
    const likedRows = await db
      .select({ postId: CircleLikesTable.postId })
      .from(CircleLikesTable)
      .where(
        and(
          inArray(CircleLikesTable.postId, ids),
          eq(CircleLikesTable.userId, options.viewerId),
        ),
      );
    for (const row of likedRows) likedIds.add(row.postId);
  }

  return {
    items: rows.map((row) => ({
      ...toItem(row),
      likeCount: likeCounts.get(row.id) ?? 0,
      commentCount: commentCounts.get(row.id) ?? 0,
      likedByMe: likedIds.has(row.id),
    })),
    total: Number(totalRow?.value ?? 0),
  };
}

/** 顶部友邻横条：每个已通过友链取最近一条抓取内容，一条 SQL 搞定 */
export async function listFriendHighlights(db: DB, limit = 8) {
  const rows = await db
    .select({
      id: FriendLinksTable.id,
      siteName: FriendLinksTable.siteName,
      siteUrl: FriendLinksTable.siteUrl,
      logoUrl: FriendLinksTable.logoUrl,
      latestTitle: sql<string | null>`(
        SELECT c.link_title FROM circle_posts c
        WHERE c.friend_link_id = ${FriendLinksTable.id}
        ORDER BY c.published_at DESC, c.id DESC LIMIT 1
      )`,
      latestAt: sql<number | null>`(
        SELECT c.published_at FROM circle_posts c
        WHERE c.friend_link_id = ${FriendLinksTable.id}
        ORDER BY c.published_at DESC, c.id DESC LIMIT 1
      )`,
    })
    .from(FriendLinksTable)
    .where(eq(FriendLinksTable.status, "approved"))
    .limit(40);

  return rows
    .filter((row) => row.latestTitle)
    .map((row) => ({
      id: row.id,
      siteName: row.siteName,
      siteUrl: row.siteUrl,
      logoUrl: row.logoUrl,
      latestTitle: row.latestTitle,
      latestAt: row.latestAt ? new Date(Number(row.latestAt) * 1000) : null,
    }))
    .sort((a, b) => (b.latestAt?.getTime() ?? 0) - (a.latestAt?.getTime() ?? 0))
    .slice(0, limit);
}

export async function createUserCirclePost(
  db: DB,
  input: CreateCirclePostInput & {
    userId: string;
    authorName: string;
    authorAvatar: string | null;
  },
) {
  const [row] = await db
    .insert(CirclePostsTable)
    .values({
      kind: "user",
      userId: input.userId,
      authorName: input.authorName,
      authorAvatar: input.authorAvatar,
      content: input.content,
      images: input.images?.length ? JSON.stringify(input.images) : null,
      linkUrl: input.linkUrl || null,
      linkTitle: input.linkTitle?.trim() || null,
      publishedAt: new Date(),
    })
    .returning();

  return toItem(row);
}

export async function findCirclePostById(db: DB, id: number) {
  return await db.query.CirclePostsTable.findFirst({
    where: eq(CirclePostsTable.id, id),
  });
}

export async function deleteCirclePost(db: DB, id: number) {
  await db.delete(CirclePostsTable).where(eq(CirclePostsTable.id, id));
}

export async function countUserPostsSince(
  db: DB,
  userId: string,
  since: Date,
) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(CirclePostsTable)
    .where(
      and(
        eq(CirclePostsTable.userId, userId),
        sql`${CirclePostsTable.publishedAt} >= ${Math.floor(since.getTime() / 1000)}`,
      ),
    );
  return Number(row?.value ?? 0);
}

// ==================== 评论 / 点赞 ====================

export async function listCircleComments(db: DB, postId: number) {
  return await db
    .select()
    .from(CircleCommentsTable)
    .where(eq(CircleCommentsTable.postId, postId))
    .orderBy(CircleCommentsTable.createdAt);
}

export async function insertCircleComment(
  db: DB,
  data: {
    postId: number;
    userId: string;
    authorName: string;
    authorAvatar: string | null;
    content: string;
  },
) {
  const [row] = await db
    .insert(CircleCommentsTable)
    .values(data)
    .returning();
  return row;
}

export async function findCircleCommentById(db: DB, id: number) {
  return await db.query.CircleCommentsTable.findFirst({
    where: eq(CircleCommentsTable.id, id),
  });
}

export async function deleteCircleComment(db: DB, id: number) {
  await db.delete(CircleCommentsTable).where(eq(CircleCommentsTable.id, id));
}

export async function findLike(db: DB, postId: number, userId: string) {
  return await db.query.CircleLikesTable.findFirst({
    where: and(
      eq(CircleLikesTable.postId, postId),
      eq(CircleLikesTable.userId, userId),
    ),
  });
}

export async function addLike(db: DB, postId: number, userId: string) {
  await db
    .insert(CircleLikesTable)
    .values({ postId, userId })
    .onConflictDoNothing();
}

export async function removeLike(db: DB, postId: number, userId: string) {
  await db
    .delete(CircleLikesTable)
    .where(
      and(
        eq(CircleLikesTable.postId, postId),
        eq(CircleLikesTable.userId, userId),
      ),
    );
}

export async function countLikes(db: DB, postId: number) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(CircleLikesTable)
    .where(eq(CircleLikesTable.postId, postId));
  return Number(row?.value ?? 0);
}

// ==================== 关注 ====================

export async function listFollowingIds(db: DB, followerId: string) {
  const rows = await db
    .select({ followingId: UserFollowsTable.followingId })
    .from(UserFollowsTable)
    .where(eq(UserFollowsTable.followerId, followerId));
  return rows.map((row) => row.followingId);
}

export async function findFollow(
  db: DB,
  followerId: string,
  followingId: string,
) {
  return await db.query.UserFollowsTable.findFirst({
    where: and(
      eq(UserFollowsTable.followerId, followerId),
      eq(UserFollowsTable.followingId, followingId),
    ),
  });
}

export async function addFollow(
  db: DB,
  followerId: string,
  followingId: string,
) {
  await db
    .insert(UserFollowsTable)
    .values({ followerId, followingId })
    .onConflictDoNothing();
}

export async function removeFollow(
  db: DB,
  followerId: string,
  followingId: string,
) {
  await db
    .delete(UserFollowsTable)
    .where(
      and(
        eq(UserFollowsTable.followerId, followerId),
        eq(UserFollowsTable.followingId, followingId),
      ),
    );
}

export async function countFollowers(db: DB, followingId: string) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(UserFollowsTable)
    .where(eq(UserFollowsTable.followingId, followingId));
  return Number(row?.value ?? 0);
}

// ==================== 通知 ====================

export async function insertNotification(
  db: DB,
  data: {
    userId: string;
    kind: "comment" | "follow";
    actorId: string;
    actorName: string;
    postId?: number | null;
    content?: string | null;
  },
) {
  await db.insert(CircleNotificationsTable).values({
    userId: data.userId,
    kind: data.kind,
    actorId: data.actorId,
    actorName: data.actorName,
    postId: data.postId ?? null,
    content: data.content ?? null,
  });
}

export async function listNotifications(db: DB, userId: string, limit = 30) {
  return await db
    .select()
    .from(CircleNotificationsTable)
    .where(eq(CircleNotificationsTable.userId, userId))
    .orderBy(desc(CircleNotificationsTable.createdAt))
    .limit(limit);
}

export async function countUnreadNotifications(db: DB, userId: string) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(CircleNotificationsTable)
    .where(
      and(
        eq(CircleNotificationsTable.userId, userId),
        sql`${CircleNotificationsTable.readAt} is null`,
      ),
    );
  return Number(row?.value ?? 0);
}

export async function markNotificationsRead(db: DB, userId: string) {
  await db
    .update(CircleNotificationsTable)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(CircleNotificationsTable.userId, userId),
        sql`${CircleNotificationsTable.readAt} is null`,
      ),
    );
}

// ==================== 用户主页 ====================

export async function findUserProfile(db: DB, userId: string) {
  return await db.query.user.findFirst({
    where: eq(UserTable.id, userId),
    columns: { id: true, name: true, image: true, createdAt: true },
  });
}

export async function countUserPosts(db: DB, userId: string) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(CirclePostsTable)
    .where(
      and(
        eq(CirclePostsTable.userId, userId),
        eq(CirclePostsTable.kind, "user"),
      ),
    );
  return Number(row?.value ?? 0);
}

export async function countFollowing(db: DB, followerId: string) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(UserFollowsTable)
    .where(eq(UserFollowsTable.followerId, followerId));
  return Number(row?.value ?? 0);
}

export async function listPostsByUser(
  db: DB,
  userId: string,
  limit: number,
  offset: number,
) {
  return await db
    .select()
    .from(CirclePostsTable)
    .where(eq(CirclePostsTable.userId, userId))
    .orderBy(desc(CirclePostsTable.publishedAt), desc(CirclePostsTable.id))
    .limit(limit)
    .offset(offset);
}

export async function countComments(db: DB, postId: number) {
  const [row] = await db
    .select({ value: sql<number>`count(*)` })
    .from(CircleCommentsTable)
    .where(eq(CircleCommentsTable.postId, postId));
  return Number(row?.value ?? 0);
}

export async function updateUserCirclePost(
  db: DB,
  id: number,
  data: {
    content: string;
    images: string | null;
    linkUrl: string | null;
    linkTitle: string | null;
  },
) {
  await db
    .update(CirclePostsTable)
    .set(data)
    .where(eq(CirclePostsTable.id, id));
}

export async function listFollowers(db: DB, userId: string) {
  return await db
    .select({
      id: UserTable.id,
      name: UserTable.name,
      image: UserTable.image,
    })
    .from(UserFollowsTable)
    .innerJoin(UserTable, eq(UserFollowsTable.followerId, UserTable.id))
    .where(eq(UserFollowsTable.followingId, userId))
    .limit(100);
}

export async function listFollowingUsers(db: DB, userId: string) {
  return await db
    .select({
      id: UserTable.id,
      name: UserTable.name,
      image: UserTable.image,
    })
    .from(UserFollowsTable)
    .innerJoin(UserTable, eq(UserFollowsTable.followingId, UserTable.id))
    .where(eq(UserFollowsTable.followerId, userId))
    .limit(100);
}

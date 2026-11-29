import {
  and,
  count,
  desc,
  eq,
  exists,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import {
  COMMENT_PAGE_SIZE,
  COMMENT_REPLY_PREVIEW_LIMIT,
} from "@/features/comments/comment-thread";
import { buildCommentWhereClause } from "@/features/comments/data/helper";
import type { CommentStatus } from "@/lib/db/schema";
import { CommentsTable, PostsTable, user } from "@/lib/db/schema";

const commentListColumns = {
  id: CommentsTable.id,
  content: CommentsTable.content,
  rootId: CommentsTable.rootId,
  replyToCommentId: CommentsTable.replyToCommentId,
  postId: CommentsTable.postId,
  userId: CommentsTable.userId,
  authorName: CommentsTable.authorName,
  authorEmail: CommentsTable.authorEmail,
  authorWebsite: CommentsTable.authorWebsite,
  status: CommentsTable.status,
  createdAt: CommentsTable.createdAt,
  updatedAt: CommentsTable.updatedAt,
  user: {
    id: user.id,
    name: user.name,
    image: user.image,
    role: user.role,
    mutedAt: user.mutedAt,
  },
};

export async function insertComment(
  db: DB,
  data: typeof CommentsTable.$inferInsert,
) {
  const [comment] = await db.insert(CommentsTable).values(data).returning();
  return comment;
}

export async function findCommentById(db: DB, id: number) {
  return await db.query.CommentsTable.findFirst({
    where: eq(CommentsTable.id, id),
  });
}

function visibleRootCondition(db: DB, postId: number) {
  const threadReplies = alias(CommentsTable, "thread_replies");
  return and(
    eq(CommentsTable.postId, postId),
    isNull(CommentsTable.rootId),
    or(
      eq(CommentsTable.status, "published"),
      and(
        eq(CommentsTable.status, "deleted"),
        exists(
          db
            .select({ id: threadReplies.id })
            .from(threadReplies)
            .where(
              and(
                eq(threadReplies.rootId, CommentsTable.id),
                eq(threadReplies.status, "published"),
              ),
            ),
        ),
      ),
    ),
  );
}

export async function getRootCommentsByPostId(
  db: DB,
  postId: number,
  options: {
    offset?: number;
    limit?: number;
  } = {},
) {
  const { offset = 0, limit = COMMENT_PAGE_SIZE } = options;

  const comments = await db
    .select(commentListColumns)
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .where(visibleRootCondition(db, postId))
    .orderBy(desc(CommentsTable.createdAt))
    .limit(Math.min(limit, 100))
    .offset(offset);

  return comments;
}

export async function getVisibleRootById(
  db: DB,
  postId: number,
  rootId: number,
) {
  const comments = await db
    .select(commentListColumns)
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .where(and(visibleRootCondition(db, postId), eq(CommentsTable.id, rootId)))
    .limit(1);

  return comments[0] ?? null;
}

export async function getPublishedCommentsCount(db: DB, postId: number) {
  const result = await db
    .select({ count: count() })
    .from(CommentsTable)
    .where(
      and(
        eq(CommentsTable.postId, postId),
        eq(CommentsTable.status, "published"),
      ),
    );

  return result[0].count;
}

export async function getPublishedReplyCountsByRootIds(
  db: DB,
  postId: number,
  rootIds: Array<number>,
) {
  const counts = new Map<number, number>();
  if (rootIds.length === 0) {
    return counts;
  }

  const rows = await db
    .select({
      rootId: CommentsTable.rootId,
      value: count(),
    })
    .from(CommentsTable)
    .where(
      and(
        eq(CommentsTable.postId, postId),
        inArray(CommentsTable.rootId, rootIds),
        eq(CommentsTable.status, "published"),
      ),
    )
    .groupBy(CommentsTable.rootId);

  for (const row of rows) {
    if (row.rootId != null) {
      counts.set(row.rootId, row.value);
    }
  }
  return counts;
}

export async function getReplyCountByRootId(
  db: DB,
  postId: number,
  rootId: number,
  options: {
    status?: CommentStatus | Array<CommentStatus>;
  } = {},
) {
  const { status } = options;

  const conditions = buildCommentWhereClause({
    postId,
    rootId,
    status,
  });

  const result = await db
    .select({ count: count() })
    .from(CommentsTable)
    .where(conditions);

  return result[0].count;
}

async function withReplyToUsers<T extends { replyToCommentId: number | null }>(
  db: DB,
  replies: Array<T>,
) {
  const targetIds = [
    ...new Set(
      replies
        .map((reply) => reply.replyToCommentId)
        .filter((id): id is number => id != null),
    ),
  ];
  if (targetIds.length === 0) {
    return replies.map((reply) => ({ ...reply, replyTo: null }));
  }

  const targets = await db
    .select({
      id: CommentsTable.id,
      userId: CommentsTable.userId,
    })
    .from(CommentsTable)
    .where(inArray(CommentsTable.id, targetIds));

  const userIds = [
    ...new Set(
      targets
        .map((target) => target.userId)
        .filter((id): id is string => id != null),
    ),
  ];
  const users =
    userIds.length === 0
      ? []
      : await db
          .select({ id: user.id, name: user.name })
          .from(user)
          .where(inArray(user.id, userIds));
  const userById = new Map(users.map((row) => [row.id, row]));
  const replyToByCommentId = new Map(
    targets.map((target) => [
      target.id,
      target.userId ? (userById.get(target.userId) ?? null) : null,
    ]),
  );

  return replies.map((reply) => ({
    ...reply,
    replyTo: reply.replyToCommentId
      ? (replyToByCommentId.get(reply.replyToCommentId) ?? null)
      : null,
  }));
}

export async function getRepliesByRootId(
  db: DB,
  postId: number,
  rootId: number,
  options: {
    offset?: number;
    limit?: number;
  } = {},
) {
  const { offset = 0, limit = COMMENT_PAGE_SIZE } = options;

  const replies = await db
    .select(commentListColumns)
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .where(
      and(eq(CommentsTable.postId, postId), eq(CommentsTable.rootId, rootId)),
    )
    .orderBy(CommentsTable.createdAt)
    .limit(Math.min(limit, 100))
    .offset(offset);

  return withReplyToUsers(db, replies);
}

export async function getReplyPreviewsByRootIds(
  db: DB,
  postId: number,
  rootIds: Array<number>,
) {
  const previews = new Map<
    number,
    Awaited<ReturnType<typeof getRepliesByRootId>>
  >();
  if (rootIds.length === 0) {
    return previews;
  }

  const pages = await Promise.all(
    rootIds.map(async (rootId) => ({
      rootId,
      replies: await getRepliesByRootId(db, postId, rootId, {
        limit: COMMENT_REPLY_PREVIEW_LIMIT,
      }),
    })),
  );
  for (const page of pages) {
    previews.set(page.rootId, page.replies);
  }
  return previews;
}

export async function getCommentsByUserId(
  db: DB,
  userId: string,
  options: {
    offset?: number;
    limit?: number;
    status?: CommentStatus | Array<CommentStatus>;
  } = {},
) {
  const { offset = 0, limit = COMMENT_PAGE_SIZE, status } = options;

  const conditions = buildCommentWhereClause({ userId, status });

  const comments = await db
    .select()
    .from(CommentsTable)
    .where(conditions)
    .orderBy(desc(CommentsTable.createdAt))
    .limit(Math.min(limit, 100))
    .offset(offset);

  return comments;
}

export async function updateComment(
  db: DB,
  id: number,
  data: Partial<Omit<typeof CommentsTable.$inferInsert, "id" | "createdAt">>,
) {
  const [comment] = await db
    .update(CommentsTable)
    .set(data)
    .where(eq(CommentsTable.id, id))
    .returning();
  return comment;
}

export async function getCommentAuthorWithEmail(db: DB, commentId: number) {
  const result = await db
    .select({
      userId: CommentsTable.userId,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role,
    })
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .where(eq(CommentsTable.id, commentId))
    .limit(1);

  if (
    result.length === 0 ||
    !result[0].userId ||
    !result[0].userName ||
    !result[0].userEmail
  ) {
    return null;
  }

  return {
    id: result[0].userId,
    name: result[0].userName,
    email: result[0].userEmail,
    role: result[0].userRole,
  };
}

/** Handling a Comment is bookkeeping, not an edit: `updated_at` stays. */
export const keepUpdatedAt = { updatedAt: sql`${CommentsTable.updatedAt}` };

/** Sets when an Admin handled a Comment; null puts it back in the queue. */
export async function setCommentHandledAt(
  db: DB,
  id: number,
  handledAt: Date | null,
) {
  const [comment] = await db
    .update(CommentsTable)
    .set({ handledAt, ...keepUpdatedAt })
    .where(eq(CommentsTable.id, id))
    .returning({ id: CommentsTable.id });
  return comment ?? null;
}

/** Marks a Comment handled unless it already is, keeping the first time. */
export async function markCommentHandledOnce(
  db: DB,
  id: number,
  handledAt: Date,
) {
  await db
    .update(CommentsTable)
    .set({ handledAt, ...keepUpdatedAt })
    .where(and(eq(CommentsTable.id, id), isNull(CommentsTable.handledAt)));
}

/* ------------------------------------------------------------------ */
/* 管理端：全站评论流水                                                */
/* ------------------------------------------------------------------ */

/**
 * 管理端分页列表。
 *
 * 与公开接口的关键差别：这里不过滤 post 的发布状态（下架文章的评论也要
 * 能管），也不做回复预览裁剪——管理视角要的是扁平的、可筛选的全量流水。
 */
export async function adminListComments(
  db: DB,
  options: {
    offset?: number;
    limit?: number;
    status?: CommentStatus;
    q?: string;
    postId?: number;
    userId?: string;
    unrepliedOnly?: boolean;
  } = {},
) {
  const {
    offset = 0,
    limit = 20,
    status,
    q,
    postId,
    userId,
    unrepliedOnly,
  } = options;

  const conditions = [];
  if (status !== undefined) conditions.push(eq(CommentsTable.status, status));
  if (postId !== undefined) conditions.push(eq(CommentsTable.postId, postId));
  if (userId !== undefined) conditions.push(eq(CommentsTable.userId, userId));
  if (unrepliedOnly === true) {
    conditions.push(isNull(CommentsTable.handledAt));
    // 管理员自己的回复不算「待处理」
    conditions.push(
      sql`coalesce(${user.role}, '') <> 'admin'`,
    );
  }
  if (q !== undefined && q !== "") {
    const like = `%${q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    conditions.push(
      or(
        sql`${CommentsTable.content} LIKE ${like} ESCAPE '\\'`,
        sql`coalesce(${user.name}, '') LIKE ${like} ESCAPE '\\'`,
      ),
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const rows = await db
    .select({
      id: CommentsTable.id,
      content: CommentsTable.content,
      status: CommentsTable.status,
      createdAt: CommentsTable.createdAt,
      rootId: CommentsTable.rootId,
      replyToCommentId: CommentsTable.replyToCommentId,
      handledAt: CommentsTable.handledAt,
      postId: CommentsTable.postId,
      userId: CommentsTable.userId,
      postTitle: PostsTable.title,
      postSlug: PostsTable.slug,
      userName: user.name,
      userImage: user.image,
      userRole: user.role,
      replyCount: sql<number>`(
        SELECT COUNT(*) FROM comments c2 WHERE c2.root_id = ${CommentsTable.id}
      )`,
    })
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .leftJoin(PostsTable, eq(CommentsTable.postId, PostsTable.id))
    .where(where)
    .orderBy(desc(CommentsTable.createdAt))
    .limit(Math.min(limit, 100))
    .offset(offset);

  const totalRow = await db
    .select({ value: count() })
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .where(where);

  return { rows, total: Number(totalRow[0]?.value ?? 0) };
}

/** 管理端状态计数（含待处理），一次查询拿全 */
export async function adminCommentCounts(db: DB) {
  const rows = await db
    .select({
      status: CommentsTable.status,
      value: count(),
    })
    .from(CommentsTable)
    .groupBy(CommentsTable.status);

  let published = 0;
  let deleted = 0;
  for (const r of rows) {
    if (r.status === "published") published = Number(r.value);
    if (r.status === "deleted") deleted = Number(r.value);
  }

  const unrepliedRow = await db
    .select({ value: count() })
    .from(CommentsTable)
    .leftJoin(user, eq(CommentsTable.userId, user.id))
    .where(
      and(
        eq(CommentsTable.status, "published"),
        isNull(CommentsTable.handledAt),
        sql`coalesce(${user.role}, '') <> 'admin'`,
      ),
    );

  return {
    published,
    deleted,
    unreplied: Number(unrepliedRow[0]?.value ?? 0),
  };
}

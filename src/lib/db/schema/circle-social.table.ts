import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { user } from "./auth.table";
import { CirclePostsTable } from "./circle.table";
import { createdAt, id } from "./helper";

export const CircleCommentsTable = sqliteTable(
  "circle_comments",
  {
    id,
    postId: integer("post_id")
      .notNull()
      .references(() => CirclePostsTable.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    authorAvatar: text("author_avatar"),
    content: text().notNull(),
    createdAt,
  },
  (table) => [
    index("circle_comments_post_idx").on(table.postId, table.createdAt),
  ],
);

export const CircleLikesTable = sqliteTable(
  "circle_likes",
  {
    id,
    postId: integer("post_id")
      .notNull()
      .references(() => CirclePostsTable.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt,
  },
  (table) => [
    uniqueIndex("circle_likes_unique_idx").on(table.postId, table.userId),
  ],
);

export type CircleComment = typeof CircleCommentsTable.$inferSelect;

export const UserFollowsTable = sqliteTable(
  "user_follows",
  {
    id,
    followerId: text("follower_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt,
  },
  (table) => [
    uniqueIndex("user_follows_unique_idx").on(
      table.followerId,
      table.followingId,
    ),
    index("user_follows_following_idx").on(table.followingId),
  ],
);

export type UserFollow = typeof UserFollowsTable.$inferSelect;

export const CircleNotificationsTable = sqliteTable(
  "circle_notifications",
  {
    id,
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    actorId: text("actor_id").references(() => user.id, {
      onDelete: "set null",
    }),
    actorName: text("actor_name").notNull(),
    postId: integer("post_id").references(() => CirclePostsTable.id, {
      onDelete: "cascade",
    }),
    content: text(),
    readAt: integer("read_at", { mode: "timestamp" }),
    createdAt,
  },
  (table) => [
    index("circle_notifications_user_idx").on(
      table.userId,
      table.readAt,
      table.createdAt,
    ),
  ],
);

export type CircleNotification = typeof CircleNotificationsTable.$inferSelect;

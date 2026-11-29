import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth.table";
import { FriendLinksTable } from "./friend-links.table";
import { createdAt, id } from "./helper";

export const CIRCLE_POST_KINDS = ["user", "friend"] as const;

export const CirclePostsTable = sqliteTable(
  "circle_posts",
  {
    id,
    kind: text("kind", { enum: CIRCLE_POST_KINDS }).notNull().default("user"),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    friendLinkId: integer("friend_link_id").references(
      () => FriendLinksTable.id,
      { onDelete: "cascade" },
    ),
    authorName: text("author_name").notNull(),
    authorAvatar: text("author_avatar"),
    authorUrl: text("author_url"),
    content: text().notNull(),
    images: text(),
    linkUrl: text("link_url"),
    linkTitle: text("link_title"),
    sourceKey: text("source_key"),
    publishedAt: integer("published_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    createdAt,
  },
  (table) => [
    index("circle_posts_time_idx").on(table.kind, table.publishedAt),
    index("circle_posts_user_idx").on(table.userId),
  ],
);

export type CirclePost = typeof CirclePostsTable.$inferSelect;
export type CirclePostKind = (typeof CIRCLE_POST_KINDS)[number];

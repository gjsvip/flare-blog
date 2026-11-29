import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth.table";
import { createdAt, id, updatedAt } from "./helper";

export const FRIEND_LINK_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const;

export const FriendLinksTable = sqliteTable(
  "friend_links",
  {
    id,
    siteName: text("site_name").notNull(),
    siteUrl: text("site_url").notNull(),
    ownerName: text("owner_name"),
    description: text(),
    logoUrl: text("logo_url"),
    status: text("status", { enum: FRIEND_LINK_STATUSES })
      .notNull()
      .default("pending"),
    rejectionReason: text("rejection_reason"),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    // 游客申请时填的联系邮箱（无 user_id），用于接收审核结果
    contactEmail: text("contact_email"),
    feedUrl: text("feed_url"),
    lastFetchedAt: integer("last_fetched_at", { mode: "timestamp" }),
    fetchError: text("fetch_error"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("friend_links_status_created_idx").on(table.status, table.createdAt),
    index("friend_links_user_idx").on(table.userId),
  ],
);

// ==================== types ====================
export type FriendLink = typeof FriendLinksTable.$inferSelect;
export type FriendLinkStatus = (typeof FRIEND_LINK_STATUSES)[number];

-- 关注关系：朋友圈「关注」流和作者关注按钮用
CREATE TABLE `user_follows` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `follower_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `following_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_follows_unique_idx` ON `user_follows` (`follower_id`, `following_id`);
--> statement-breakpoint
CREATE INDEX `user_follows_following_idx` ON `user_follows` (`following_id`);

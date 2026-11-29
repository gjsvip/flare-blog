-- 站内通知：有人评论我的动态 / 关注我
CREATE TABLE `circle_notifications` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `kind` text NOT NULL,
  `actor_id` text REFERENCES `user`(`id`) ON DELETE SET NULL,
  `actor_name` text NOT NULL,
  `post_id` integer REFERENCES `circle_posts`(`id`) ON DELETE CASCADE,
  `content` text,
  `read_at` integer,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `circle_notifications_user_idx` ON `circle_notifications` (`user_id`, `read_at`, `created_at`);

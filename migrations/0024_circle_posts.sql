-- 朋友圈：本站用户发布的动态 + 从友链站点抓取的文章卡片
CREATE TABLE `circle_posts` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `kind` text DEFAULT 'user' NOT NULL,
  `user_id` text REFERENCES `user`(`id`) ON DELETE SET NULL,
  `friend_link_id` integer REFERENCES `friend_links`(`id`) ON DELETE CASCADE,
  `author_name` text NOT NULL,
  `author_avatar` text,
  `author_url` text,
  `content` text NOT NULL,
  `images` text,
  `link_url` text,
  `link_title` text,
  `source_key` text,
  `published_at` integer DEFAULT (unixepoch()) NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `circle_posts_time_idx` ON `circle_posts` (`kind`, `published_at`);
--> statement-breakpoint
CREATE INDEX `circle_posts_user_idx` ON `circle_posts` (`user_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX `circle_posts_source_idx` ON `circle_posts` (`source_key`) WHERE `source_key` IS NOT NULL;
--> statement-breakpoint
ALTER TABLE `friend_links` ADD COLUMN `feed_url` text;
--> statement-breakpoint
ALTER TABLE `friend_links` ADD COLUMN `last_fetched_at` integer;
--> statement-breakpoint
ALTER TABLE `friend_links` ADD COLUMN `fetch_error` text;

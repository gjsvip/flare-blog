-- 友链站长昵称：朋友圈里显示"谁写的"，而不是站点名
ALTER TABLE `friend_links` ADD COLUMN `owner_name` text;
--> statement-breakpoint

-- 朋友圈评论
CREATE TABLE `circle_comments` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `post_id` integer NOT NULL REFERENCES `circle_posts`(`id`) ON DELETE CASCADE,
  `user_id` text REFERENCES `user`(`id`) ON DELETE SET NULL,
  `author_name` text NOT NULL,
  `author_avatar` text,
  `content` text NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `circle_comments_post_idx` ON `circle_comments` (`post_id`, `created_at`);
--> statement-breakpoint

-- 朋友圈点赞
CREATE TABLE `circle_likes` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `post_id` integer NOT NULL REFERENCES `circle_posts`(`id`) ON DELETE CASCADE,
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON DELETE CASCADE,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `circle_likes_unique_idx` ON `circle_likes` (`post_id`, `user_id`);

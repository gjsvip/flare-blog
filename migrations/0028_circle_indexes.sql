-- 朋友圈查询索引：友邻横条 / 用户主页 / 点赞计数
CREATE INDEX IF NOT EXISTS `circle_posts_friend_idx` ON `circle_posts` (`friend_link_id`, `published_at`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `circle_posts_user_time_idx` ON `circle_posts` (`user_id`, `published_at`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `circle_likes_post_idx` ON `circle_likes` (`post_id`);

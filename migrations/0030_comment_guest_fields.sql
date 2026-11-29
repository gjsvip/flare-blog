-- 游客免注册评论：作者身份字段（参照 circle_comments 的成熟设计）。
-- user_id 原本就 nullable(onDelete set null)，游客评论存 NULL；
-- 作者展示优先取 author_name，登录用户仍走 user 表关联。
ALTER TABLE `comments` ADD `author_name` text;
ALTER TABLE `comments` ADD `author_email` text;
ALTER TABLE `comments` ADD `author_website` text;

-- 游客免注册申请友链：联系邮箱字段。
-- user_id 原本就 nullable，游客申请存 NULL；
-- 审核结果邮件收件人优先取 contact_email，登录用户仍走 user 表邮箱。
ALTER TABLE `friend_links` ADD `contact_email` text;

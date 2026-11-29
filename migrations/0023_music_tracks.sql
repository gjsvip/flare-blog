-- 站内音乐库：管理员上传音频到 R2，前台「每日推荐」优先读取这里。
CREATE TABLE `music_tracks` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `title` text NOT NULL,
  `artist` text NOT NULL,
  `album` text,
  `cover_url` text,
  `audio_key` text NOT NULL,
  `mime_type` text DEFAULT 'audio/mpeg' NOT NULL,
  `duration` integer,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `enabled` integer DEFAULT 1 NOT NULL,
  `created_at` integer DEFAULT (unixepoch()) NOT NULL,
  `updated_at` integer
);
CREATE INDEX `music_tracks_enabled_idx` ON `music_tracks` (`enabled`, `sort_order`);

-- 站点访问统计：全局计数器 + 按访客指纹去重（真实数据，本地 D1 累加，不依赖已下线的 Umami）

CREATE TABLE IF NOT EXISTS site_stats (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER
);

-- 初始化计数器行
INSERT OR IGNORE INTO site_stats (key, value) VALUES ('total_views', 0);
INSERT OR IGNORE INTO site_stats (key, value) VALUES ('today_views', 0);
INSERT OR IGNORE INTO site_stats (key, value) VALUES ('unique_visitors', 0);

-- 访客去重表：同一 visitor_id + 日期 只算一个独立访客
CREATE TABLE IF NOT EXISTS site_visitors (
  visitor_id TEXT NOT NULL,
  visit_date TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (visitor_id, visit_date)
);

CREATE INDEX IF NOT EXISTS idx_site_visitors_date ON site_visitors(visit_date);

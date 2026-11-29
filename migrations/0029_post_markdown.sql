-- Markdown 原文字段：写作端保留 Markdown，渲染端继续用 content_json
ALTER TABLE posts ADD COLUMN content_markdown TEXT;

import { generateJSON } from "@tiptap/html";
import { schemaExtensions } from "@/features/posts/editor/schema";
import fs from "node:fs";

const posts = JSON.parse(fs.readFileSync("/tmp/all_posts.json", "utf-8")); // 有 slug/title/summary/日期/封面
let out: any[] = [];
for (const p of posts) {
  const html = fs.readFileSync(`/workspace/blog_old/posts/${p.slug}.body.html`, "utf-8");
  const json = generateJSON(html, schemaExtensions as any);
  // 秒级时间戳
  let d = new Date(p.published_at * 1000);
  if (isNaN(d.getTime())) { console.log("异常日期:", p.slug, p.published_at); d = new Date(); }
  out.push({ slug: p.slug, content_json: json, published_ms: d.getTime(),
    published_iso: d.toISOString(), snap_len: JSON.stringify(json).length });
}
fs.writeFileSync("/tmp/reimport_data.json", JSON.stringify(out, null, 0));
console.log("generateJSON 完成:", out.length, "篇 | 总字节:", out.reduce((s, x) => s + x.snap_len, 0));

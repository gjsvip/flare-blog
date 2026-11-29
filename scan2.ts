import fs from "node:fs";
const posts = JSON.parse(fs.readFileSync("/tmp/all_posts.json", "utf-8"));
const bad: any[] = [];
const walk = (n: any, path: string, slug: string) => {
  if (!n) return;
  if (Array.isArray(n)) return n.forEach((x, i) => walk(x, path + `[${i}]`, slug));
  if (typeof n === "object") {
    if (!("type" in n)) bad.push({ slug, path, json: JSON.stringify(n).slice(0, 140) });
    if (n.content) walk(n.content, path + ".content", slug);
  }
};
for (const p of posts) {
  walk(p.content_json, "content", p.slug);
  if (p.public_snapshot_json) {
    const sn = JSON.parse(p.public_snapshot_json);
    if (sn.contentJson) walk(sn.contentJson, "snapshot.content", p.slug);
  }
}
console.log("无type节点数:", bad.length);
for (const b of bad.slice(0, 6)) console.log(b.slug, b.path, b.json);

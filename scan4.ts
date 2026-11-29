import fs from "node:fs";
const posts = JSON.parse(fs.readFileSync("/tmp/all_posts.json", "utf-8"));
const p = posts.find((x: any) => x.slug === "dujiecode-release");
const doc = typeof p.content_json === "string" ? JSON.parse(p.content_json) : p.content_json;
console.log("顶层节点:");
doc.content.forEach((n: any, i: number) => {
  const t = n.type, c = (n.content || []).length;
  console.log(` [${i}] ${t} (children=${c})`, t === "paragraph" || t === "heading" ? "" : JSON.stringify(n).slice(0, 150));
});
// 找空 text / 空段落
const walk = (n: any, path: string) => {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) return n.forEach((x, i) => walk(x, path + `[${i}]`));
  if (n.type === "text" && (!n.text || n.text.length === 0)) console.log("!! 空text @", path, JSON.stringify(n));
  if (n.content) n.content.forEach((c: any, i: number) => walk(c, path + `.${i}.${c.type||"?"}`));
};
walk(doc, "doc");
console.log("扫描完");

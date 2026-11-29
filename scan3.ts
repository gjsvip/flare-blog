import { schemaExtensions } from "@/features/posts/editor/schema";
import { Node } from "@tiptap/pm/model";
import { getSchema } from "@tiptap/core";
import fs from "node:fs";
const posts = JSON.parse(fs.readFileSync("/tmp/all_posts.json", "utf-8"));
const schema = getSchema(schemaExtensions as any);
const p = posts.find((x: any) => x.slug === "ai-coding-agent");
const doc = p.content_json;
console.log("顶层节点数:", doc.content.length);
const types = doc.content.map((n: any) => n.type);
console.log("类型分布:", JSON.stringify(types));
for (let i = 0; i < doc.content.length; i++) {
  const probe = { type: "doc", content: [doc.content[i]] };
  try { Node.fromJSON(schema, probe); }
  catch (e: any) {
    console.log(`炸@节点${i} type=${doc.content[i].type}:`, String(e.message).slice(0, 100));
    console.log("节点JSON:", JSON.stringify(doc.content[i]).slice(0, 260));
  }
}
console.log("扫描完");

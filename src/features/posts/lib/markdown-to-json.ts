/**
 * Markdown → TipTap JSON 转换器（服务端可用）
 *
 * 关键约束：`@tiptap/*` 与编辑器 schema 不能在模块顶层静态 import。
 * Worker 的 SSR 会加载 posts 服务模块，一旦顶层就把整套 TipTap 扩展开起来，
 * 页面渲染会直接 500（浏览器 API 不在 Worker 里）。所以这里全部改成
 * 调用时才动态加载 —— 不走 Markdown 的请求完全不会付这份代价。
 */
import type { JSONContent } from "@tiptap/react";

type Manager = { parse: (md: string) => JSONContent };

let managerPromise: Promise<Manager | null> | null = null;

async function getManager(): Promise<Manager | null> {
  if (managerPromise === null) {
    managerPromise = (async () => {
      const [{ MarkdownManager }, schemaModule] = await Promise.all([
        import("@tiptap/markdown"),
        import("@/features/posts/editor/schema"),
      ]);
      return new MarkdownManager({
        extensions: schemaModule.schemaExtensions,
      }) as unknown as Manager;
    })().catch((error: unknown) => {
      console.warn(
        JSON.stringify({
          event: "markdown_manager_init_failed",
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      return null;
    });
  }
  return managerPromise;
}

function emptyDoc(): JSONContent {
  return { type: "doc", content: [{ type: "paragraph" }] };
}

function asCodeBlock(source: string): JSONContent {
  return {
    type: "doc",
    content: [
      {
        type: "codeBlock",
        attrs: { language: "markdown" },
        content: [{ type: "text", text: source }],
      },
    ],
  };
}

/**
 * 把 Markdown 文本解析成 TipTap 文档 JSON。
 * 任何失败都不吞内容：最差退化成「整篇放进代码块」。
 */
export async function markdownToTiptapDoc(
  markdown: string,
): Promise<JSONContent> {
  const source = markdown.replace(/\r\n/g, "\n").trim();
  if (source === "") {
    return emptyDoc();
  }
  const manager = await getManager();
  if (manager === null) {
    return asCodeBlock(source);
  }
  try {
    const doc = manager.parse(source);
    if (doc === null || typeof doc !== "object" || doc.type !== "doc") {
      return emptyDoc();
    }
    const content = Array.isArray(doc.content) ? doc.content : [];
    if (content.length === 0) {
      return emptyDoc();
    }
    return doc;
  } catch {
    return asCodeBlock(source);
  }
}

/** 粗略估算阅读时长（中文 400 字/分钟，英文 220 词/分钟） */
export function estimateReadingMinutes(markdown: string): number {
  const cjk = (markdown.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const words = (markdown.match(/[A-Za-z0-9]+/g) ?? []).length;
  const minutes = cjk / 400 + words / 220;
  return Math.max(1, Math.round(minutes));
}

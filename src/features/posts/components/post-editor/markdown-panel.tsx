"use client";

/**
 * Markdown 面板：后台写作入口。
 *
 * 设计取舍：
 * - 不新建一套保存链路。写完点「应用」直接把 Markdown 解析成 TipTap 文档灌进编辑器，
 *   沿用原有自动保存，避免两套内容源互相覆盖。
 * - 预览用 marked（与文章渲染同一套 Markdown 方言），所见即所得。
 * - 支持粘贴整篇 MD 覆盖，也支持「追加到末尾」。
 */
import type { Editor as TiptapEditor } from "@tiptap/react";
import { marked } from "marked";
import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";



const PLACEHOLDER = `# 从这里开始写

支持 **粗体**、*斜体*、\`行内代码\`、[链接](https://example.com)。

## 二级标题

- 无序列表
- 支持嵌套

1. 有序列表
2. 第二项

\`\`\`ts
// 代码块带语言高亮
const hello = "world";
\`\`\`

> 引用块

| 列 A | 列 B |
| --- | --- |
| 1 | 2 |

![图片说明](https://example.com/a.jpg)
`;

export function MarkdownPanel({
  open,
  editor,
  onClose,
}: {
  open: boolean;
  editor: TiptapEditor | null;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [tab, setTab] = useState<"write" | "preview">("write");

  useEffect(() => {
    if (open) {
      setTab("write");
    }
  }, [open]);

  const previewHtml = useMemo(() => {
    if (tab !== "preview" || text.trim() === "") {
      return "";
    }
    try {
      return marked.parse(text, { async: false, gfm: true, breaks: true });
    } catch {
      return "<p>预览失败</p>";
    }
  }, [tab, text]);

  if (!open) {
    return null;
  }

  const apply = async (mode: "replace" | "append") => {
    if (editor === null || text.trim() === "") {
      onClose();
      return;
    }
    try {
      // 动态加载：避免把整套 TipTap 扩展塞进首屏 bundle
      const [{ MarkdownManager }, schemaModule] = await Promise.all([
        import("@tiptap/markdown"),
        import("@/features/posts/editor/schema"),
      ]);
      const doc = new MarkdownManager({
        extensions: schemaModule.schemaExtensions,
      }).parse(text);
      if (mode === "replace") {
        editor.commands.setContent(doc, { emitUpdate: true });
      } else {
        const nodes = Array.isArray(doc.content) ? doc.content : [];
        editor.commands.insertContent(nodes as never);
      }
      onClose();
    } catch (error) {
      // 解析失败就退化成纯文本，至少不丢内容
      editor.commands.insertContent(text);
      console.warn("markdown parse failed", error);
      onClose();
    }
  };

  const wordCount = text.replace(/\s/g, "").length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white/95 backdrop-blur-sm">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-800">
            Markdown 写作
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
            {wordCount} 字
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setTab("write")}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                tab === "write" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              编辑
            </button>
            <button
              type="button"
              onClick={() => setTab("preview")}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                tab === "preview" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              预览
            </button>
          </div>
          <button
            type="button"
            onClick={() => void apply("append")}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            追加
          </button>
          <button
            type="button"
            onClick={() => void apply("replace")}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
          >
            替换正文
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        {tab === "write" ? (
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={PLACEHOLDER}
            spellCheck={false}
            className="h-full w-full resize-none bg-transparent p-6 font-mono text-[13.5px] leading-7 text-slate-800 outline-none placeholder:text-slate-300"
          />
        ) : (
          <div className="h-full overflow-auto p-6">
            <article
              className="prose prose-slate mx-auto max-w-3xl"
              // 预览用本地生成的 HTML，来源是用户自己输入的 Markdown
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          </div>
        )}
      </div>

      <footer className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
        支持标题、列表、表格、代码块、图片、引用、任务列表、数学公式（$..$ 与 $$..$$）。
        「替换正文」会覆盖编辑器现有内容，自动保存随后触发。
      </footer>
    </div>
  );
}

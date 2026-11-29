import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Send, X } from "lucide-react";
import { toast } from "sonner";
import { orpcClient } from "@/lib/orpc";
import { useRouteContext } from "@tanstack/react-router";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";

const MAX_IMAGES = 4;
const MAX_LENGTH = 1200;

export function CircleComposer({
  user,
  onPublished,
}: {
  user: { name: string; image: string | null };
  onPublished: () => void | Promise<void>;
}) {
  const [content, setContent] = useState("");
  const [images, setImages] = useState<Array<string>>([]);
  const [uploading, setUploading] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkTitle, setLinkTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { siteConfig } = useRouteContext({ from: "__root__" });
  const avatar =
    user.image ||
    getPublicImageSrc(siteConfig.theme.fuwari.avatar, PUBLIC_IMAGE_WIDTH.avatar);

  /** 浏览器端先压到 1600px 内，省流量也省 R2 存储 */
  async function compress(file: File): Promise<File> {
    if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) return file;

    const max = 1600;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 600 * 1024) {
      bitmap.close();
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((value) => resolve(value), "image/webp", 0.86),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, {
      type: "image/webp",
    });
  }

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      toast.error(`最多 ${MAX_IMAGES} 张图`);
      return;
    }

    setUploading(true);
    const uploaded: Array<string> = [];
    try {
      for (const file of Array.from(files).slice(0, room)) {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} 超过 5MB`);
          continue;
        }
        const body = new FormData();
        const prepared = await compress(file);
        body.append("file", prepared);
        const response = await fetch("/api/circle/upload", {
          method: "POST",
          body,
        });
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;
          toast.error(
            payload?.error === "TOO_LARGE"
              ? "图片太大（上限 5MB）"
              : payload?.error === "BAD_TYPE"
                ? "只支持 jpg / png / webp / gif"
                : "上传失败",
          );
          continue;
        }
        const payload = (await response.json()) as { url: string };
        uploaded.push(payload.url);
      }
      if (uploaded.length) setImages((prev) => [...prev, ...uploaded]);
    } catch {
      toast.error("上传失败，检查一下网络");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit() {
    const text = content.trim();
    if (!text) {
      toast.error("写点什么再发");
      return;
    }
    if (text.length > MAX_LENGTH) {
      toast.error(`最多 ${MAX_LENGTH} 字`);
      return;
    }

    setSubmitting(true);
    try {
      await orpcClient.circle.create({
        content: text,
        images: images.length ? images : undefined,
        linkUrl: linkUrl.trim() || undefined,
        linkTitle: linkTitle.trim() || undefined,
      });
      setContent("");
      setImages([]);
      setLinkUrl("");
      setLinkTitle("");
      setShowLink(false);
      toast.success("已发布");
      await onPublished();
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      toast.error(
        message.includes("RATE_LIMITED")
          ? "发得太快了，十分钟后再来"
          : "发布失败，稍后再试",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="qy-compose qy-card">
      <div className="qy-compose-top">
        <img src={avatar} alt="" className="qy-compose-avatar" />
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value.slice(0, MAX_LENGTH))}
          placeholder={`此刻在想什么，${user.name}？`}
          rows={3}
          className="qy-compose-input"
        />
      </div>

      {images.length > 0 ? (
        <div className="qy-compose-previews">
          {images.map((src) => (
            <div key={src} className="qy-compose-preview">
              <img src={src} alt="" />
              <button
                type="button"
                aria-label="移除图片"
                onClick={() => setImages((prev) => prev.filter((item) => item !== src))}
              >
                <X size={12} strokeWidth={2.4} />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {showLink ? (
        <div className="qy-compose-link">
          <input
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https:// 链接地址"
            type="url"
          />
          <input
            value={linkTitle}
            onChange={(event) => setLinkTitle(event.target.value)}
            placeholder="链接标题（可选）"
          />
        </div>
      ) : null}

      <div className="qy-compose-foot">
        <div className="qy-compose-tools">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading || images.length >= MAX_IMAGES}
            title="添加图片"
          >
            {uploading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ImagePlus size={16} strokeWidth={1.9} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowLink((value) => !value)}
            title="附加链接"
            data-active={showLink}
          >
            <Link2 size={16} strokeWidth={1.9} />
          </button>
          <span className="qy-compose-count">
            {content.length}/{MAX_LENGTH}
          </span>
        </div>

        <button
          type="button"
          className="qy-compose-submit"
          onClick={submit}
          disabled={submitting || !content.trim()}
        >
          {submitting ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Send size={14} strokeWidth={2} />
          )}
          发布
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        hidden
        onChange={(event) => void uploadFiles(event.target.files)}
      />
    </section>
  );
}

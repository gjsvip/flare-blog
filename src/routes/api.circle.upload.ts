import { createFileRoute } from "@tanstack/react-router";
import { getRequestSession } from "@/lib/auth/get-request-session";
import { getRateLimiter } from "@/lib/do/rate-limiter-binding";

const MAX_BYTES = 5 * 1024 * 1024;

/** 读文件头，挡掉改名成 .jpg 的可执行/HTML 文件 */
async function looksLikeImage(file: File) {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const png =
    head[0] === 0x89 &&
    head[1] === 0x50 &&
    head[2] === 0x4e &&
    head[3] === 0x47;
  const gif = head[0] === 0x47 && head[1] === 0x49 && head[2] === 0x46;
  const webp =
    head[0] === 0x52 &&
    head[1] === 0x49 &&
    head[2] === 0x46 &&
    head[3] === 0x46 &&
    head[8] === 0x57 &&
    head[9] === 0x45 &&
    head[10] === 0x42 &&
    head[11] === 0x50;
  return jpeg || png || gif || webp;
}
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export const Route = createFileRoute("/api/circle/upload")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const session = await getRequestSession();
        if (!session?.user) {
          return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
        }

        // 每用户 10 分钟最多 20 张，挡住脚本刷存储
        const limiter = await getRateLimiter(`upload:${session.user.id}`);
        const { allowed } = await limiter.checkLimit({
          capacity: 20,
          interval: "10m",
        });
        if (!allowed) {
          return Response.json({ error: "RATE_LIMITED" }, { status: 429 });
        }

        const form = await request.formData();
        const file = form.get("file");
        if (!(file instanceof File)) {
          return Response.json({ error: "NO_FILE" }, { status: 400 });
        }
        if (file.size > MAX_BYTES) {
          return Response.json({ error: "TOO_LARGE" }, { status: 413 });
        }
        const ext = ALLOWED.get(file.type);
        if (!ext) {
          return Response.json({ error: "BAD_TYPE" }, { status: 415 });
        }

        if (!(await looksLikeImage(file))) {
          return Response.json({ error: "BAD_CONTENT" }, { status: 415 });
        }

        const key = `circle/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        await context.env.R2.put(key, file.stream(), {
          httpMetadata: { contentType: file.type },
        });

        return Response.json({
          url: `/api/circle/image?key=${encodeURIComponent(key)}`,
          key,
        });
      },
    },
  },
});

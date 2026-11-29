import { createFileRoute } from "@tanstack/react-router";

/** 只允许读 circle/ 前缀，避免拿这个接口当任意对象读取器 */
export const Route = createFileRoute("/api/circle/image")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const key = new URL(request.url).searchParams.get("key");
        if (!key || !key.startsWith("circle/")) {
          return new Response("Bad Request", { status: 400 });
        }

        const object = await context.env.R2.get(key);
        if (!object) return new Response("Not Found", { status: 404 });

        const headers = new Headers();
        headers.set(
          "Content-Type",
          object.httpMetadata?.contentType ?? "image/jpeg",
        );
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
        if (object.size) headers.set("Content-Length", String(object.size));

        return new Response(object.body, { headers });
      },
    },
  },
});

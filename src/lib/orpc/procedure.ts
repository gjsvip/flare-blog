import { ORPCError, os } from "@orpc/server";
import { isAPIError } from "better-auth/api";
import { z } from "zod";
import type { RateLimitOptions } from "@/lib/do/rate-limiter";
import { getRateLimiter } from "@/lib/do/rate-limiter-binding";
import { serverEnv } from "@/lib/env/server.env";
import { verifyTurnstileToken } from "@/lib/turnstile";
import type { ApiContext, AuthedApiContext } from "./context";

async function readSession(context: ApiContext) {
  try {
    return await context.auth.api.getSession({ headers: context.headers });
  } catch (error) {
    if (
      isAPIError(error) &&
      (error.statusCode === 401 || error.statusCode === 403)
    ) {
      throw new ORPCError(
        error.statusCode === 401 ? "UNAUTHORIZED" : "FORBIDDEN",
        {
          cause: error,
        },
      );
    }
    throw error;
  }
}

export const publicProcedure = os.$context<ApiContext>().errors({
  UNAUTHORIZED: {
    status: 401,
    message: "Authentication is required.",
  },
  FORBIDDEN: {
    status: 403,
    message: "Permission denied.",
  },
  RATE_LIMITED: {
    status: 429,
    message: "Too many requests.",
    data: z.object({ retryAfterMs: z.number() }),
  },
  TURNSTILE_FAILED: {
    status: 400,
    message: "Turnstile verification failed.",
    data: z.object({
      detail: z.enum(["MISSING_TOKEN", "VERIFY_FAILED"]).optional(),
    }),
  },
});

export const optionalSessionProcedure = publicProcedure.use(
  async ({ context, next }) => {
    const session = await readSession(context);

    return next({
      context: {
        session,
      },
    });
  },
);

export const authProcedure = publicProcedure.use(
  async ({ context, errors, next }) => {
    const session = await readSession(context);

    if (!session) {
      throw errors.UNAUTHORIZED();
    }

    return next({
      context: {
        session,
      } satisfies Pick<AuthedApiContext, "session">,
    });
  },
);

export const adminProcedure = authProcedure.use(
  async ({ context, errors, next }) => {
    if (context.session.user.role !== "admin") {
      throw errors.FORBIDDEN();
    }

    return next();
  },
);

export function withRateLimit(
  options: RateLimitOptions & {
    key?: string;
    /** 管理员跳过限流（用于博客投稿/媒体上传等：admin 不受配额约束）。 */
    skipAdmin?: boolean;
    /** 按登录用户计数而非 IP（登录态下更精准，IP 会被 NAT/代理共用）。 */
    byUser?: boolean;
  },
) {
  return publicProcedure.middleware(async ({ context, errors, next }) => {
    const session = await readSession(context);
    if (options.skipAdmin && session?.user.role === "admin") {
      return next();
    }
    const identifier = options.byUser
      ? session?.user.id || context.headers.get("cf-connecting-ip") || "unknown"
      : context.headers.get("cf-connecting-ip") || session?.user.id || "unknown";
    const scope = options.key || "default";
    const uniqueIdentifier = `${identifier}:${scope}`;

    const rateLimiter = await getRateLimiter(uniqueIdentifier);
    const result = await rateLimiter.checkLimit(options);

    if (!result.allowed) {
      throw errors.RATE_LIMITED({
        data: { retryAfterMs: result.retryAfterMs },
      });
    }

    return next();
  });
}

export const turnstileMiddleware = publicProcedure.middleware(
  async ({ context, errors, next }) => {
    const secretKey = serverEnv(context.env).TURNSTILE_SECRET_KEY;
    if (!secretKey) return next();

    /**
     * 管理员跳过人机校验。
     *
     * Turnstile 防的是匿名灌水；博主在自家后台回一条评论还要过验证码，
     * 只能逼人去浏览器里点一遍，属于纯摩擦。这里认的是已经通过
     * authProcedure 校验过的会话或 API Key，身份已确定。
     */
    const sessionUser = context.session?.user;
    if (sessionUser?.role === "admin") return next();

    const token = context.headers.get("X-Turnstile-Token");
    if (!token) {
      throw errors.TURNSTILE_FAILED({
        data: { detail: "MISSING_TOKEN" },
      });
    }

    const result = await verifyTurnstileToken({ secretKey, token });
    if (!result.success) {
      throw errors.TURNSTILE_FAILED({
        data: { detail: "VERIFY_FAILED" },
      });
    }

    return next();
  },
);

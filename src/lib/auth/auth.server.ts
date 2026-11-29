import { createAuthMiddleware } from "@better-auth/core/api";
import { APIError } from "@better-auth/core/error";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getSessionFromCtx } from "better-auth/api";
import { genericOAuth } from "better-auth/plugins";
import { betterAuth } from "better-auth/minimal";
import {
  inspectApiKeyManagementAccess,
  isApiKeyManagementPath,
} from "@/lib/auth/api-key-guard";
import { createAuthConfig } from "@/lib/auth/auth.config";
import * as authSchema from "@/lib/db/schema/auth.table";
import { serverEnv } from "@/lib/env/server.env";


export function getAuth({ db, env }: { db: DB; env: Env }) {
  const {
    BETTER_AUTH_SECRET,
    BETTER_AUTH_URL,
    DUJIE_CLIENT_ID,
    DUJIE_CLIENT_SECRET,
    DUJIE_ISSUER,
  } = serverEnv(env);

  const dujieIssuer = DUJIE_ISSUER ?? "https://dash.dujie.cc";
  const dujieEnabled =
    DUJIE_CLIENT_ID !== undefined &&
    DUJIE_CLIENT_ID !== "" &&
    DUJIE_CLIENT_SECRET !== undefined &&
    DUJIE_CLIENT_SECRET !== "";

  const baseConfig = createAuthConfig();

  return betterAuth({
    ...baseConfig,
    socialProviders: {},
    plugins: [
      // 注意：必须展开 baseConfig.plugins，否则会覆盖 admin() 与 apiKey()，
      // 表现为博客后台的 x-api-key 全部 401。
      ...baseConfig.plugins,
      genericOAuth({
        config: dujieEnabled
          ? [
              {
                providerId: "dujie",
                name: "渡劫账号",
                authorizationUrl: `${dujieIssuer}/oauth/authorize`,
                tokenUrl: `${dujieIssuer}/oauth/token`,
                userInfoUrl: `${dujieIssuer}/oauth/userinfo`,
                clientId: DUJIE_CLIENT_ID as string,
                clientSecret: DUJIE_CLIENT_SECRET as string,
                scopes: ["openid", "profile", "email"],
                pkce: true,
                mapProfileToUser: (profile) => ({
                  email: String(profile.email ?? ""),
                  name: String(profile.name ?? profile.email ?? "渡劫用户"),
                  image: (profile.picture as string | null) ?? null,
                  emailVerified: true,
                }),
              },
            ]
          : [],
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (!isApiKeyManagementPath(ctx.path)) return;

        const headers = ctx.headers ?? ctx.request?.headers ?? null;
        const hasApiKeyHeader = Boolean(headers?.get("x-api-key"));
        let role: string | null = null;
        if (ctx.request && !hasApiKeyHeader) {
          const session = await getSessionFromCtx(ctx);
          const user = session?.user as { role?: string | null } | undefined;
          role = user?.role ?? null;
        }
        const denial = inspectApiKeyManagementAccess({
          path: ctx.path,
          headers,
          isHttpRequest: Boolean(ctx.request),
          role,
        });
        if (!denial.denied) return;

        throw APIError.from("FORBIDDEN", {
          code: denial.code,
          message:
            denial.code === "API_KEY_CANNOT_MANAGE_API_KEYS"
              ? "API keys cannot manage API keys"
              : "Only an Admin can manage API keys",
        });
      }),
    },
    // 账号体系只保留「渡劫账号」：不启用邮箱密码，也就不需要发验证邮件/重置邮件。
    // 原先的 sendResetPassword / sendVerificationEmail 一并移除。
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: authSchema,
    }),
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const existing = await db.query.user.findFirst({
              columns: { id: true },
            });
            if (!existing) {
              return { data: { ...user, role: "admin" } };
            }
            return { data: user };
          },
        },
      },
    },
    secret: BETTER_AUTH_SECRET,
    baseURL: BETTER_AUTH_URL,
  });
}

export type Auth = ReturnType<typeof getAuth>;
export type Session = Auth["$Infer"]["Session"];

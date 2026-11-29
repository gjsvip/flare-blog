import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AuthLayout } from "@/components/layout/auth-layout";
import { sessionQuery } from "@/features/auth/queries";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { CACHE_CONTROL } from "@/lib/constants";

export const Route = createFileRoute("/_public/_auth")({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.fetchQuery(sessionQuery);

    if (session && !location.pathname.includes("verify-email")) {
      throw redirect({ to: "/" });
    }

    // 登录体系已统一为「渡劫账号」，博客不再有独立的邮箱注册/密码/验证邮件。
    // 这个开关恒为 false，注册页、忘记密码页、邮箱验证页都会直接跳回登录页。
    const isEmailConfigured = false;

    return { session, isEmailConfigured };
  },
  component: RouteComponent,
  headers: () => {
    return CACHE_CONTROL.private;
  },
});

function RouteComponent() {
  const navigateBack = useNavigateBack({ fallbackTo: "/" });
  return (
    <AuthLayout onBack={navigateBack}>
      <Outlet />
    </AuthLayout>
  );
}

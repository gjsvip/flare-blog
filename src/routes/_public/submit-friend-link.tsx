import { createFileRoute } from "@tanstack/react-router";
import { SubmitFriendLinkPage } from "@/features/friend-links/components/submit-friend-link-page";
import { authClient } from "@/lib/auth/auth-client";
import { m } from "@/paraglide/messages";

export const Route = createFileRoute("/_public/submit-friend-link")({
  ssr: false,
  component: SubmitFriendLinkRoute,
  loader: async () => {
    return {
      title: m.friend_link_submit_title(),
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.title,
      },
    ],
  }),
});

/**
 * 友链申请对游客开放：无需注册账号即可申请。
 * 登录用户仍可查看/修改自己的申请；游客直接填称呼+联系邮箱，结果发邮件。
 */
function SubmitFriendLinkRoute() {
  const { data: session } = authClient.useSession();
  return <SubmitFriendLinkPage isAuthenticated={!!session?.user} />;
}

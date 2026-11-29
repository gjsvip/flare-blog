import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProfilePage as ProfileView } from "@/features/auth/components/profile-page";
import {
  useLogout,
  useNotificationToggle,
  useProfileForm,
} from "@/features/auth/hooks";
import { authClient } from "@/lib/auth/auth-client";
import { m } from "@/paraglide/messages";

export const Route = createFileRoute("/_public/_user/profile")({
  ssr: false,
  component: ProfilePage,
  loader: async () => {
    return {
      title: m.profile_title(),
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

function ProfilePage() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const profileForm = useProfileForm({ user });
  // 登录已统一为渡劫账号，博客不再有密码，个人页也就没有「修改密码」入口。
  const notification = useNotificationToggle(user?.id);
  const { logout } = useLogout({
    onSuccess: () => {
      void navigate({ to: "/" });
    },
  });

  if (!user) return null;

  return (
    <ProfileView
      user={user}
      profileForm={profileForm}
      passwordForm={null}
      notification={notification}
      logout={logout}
    />
  );
}

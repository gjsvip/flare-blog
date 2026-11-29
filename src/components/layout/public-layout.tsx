import {
  useLocation,
  useRouteContext,
  useRouterState,
} from "@tanstack/react-router";
import type { PublicLayoutProps } from "@/components/layout/layout-props";
import { m } from "@/paraglide/messages";
import { BackToTop } from "./back-to-top";
import { FloatingActionsProvider } from "./floating-actions";
import { PageFade } from "./page-fade";
import { QyBackground } from "./qingyu/qy-background";
import { QyFooter } from "./qingyu/qy-footer";
import { QyNavbar } from "./qingyu/qy-navbar";
import { XhMusicProvider } from "./xinghui/xh-music-provider";

export function PublicLayout({
  children,
  navOptions,
  user,
  isSessionLoading: _isSessionLoading,
}: PublicLayoutProps) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const location = useLocation();
  const isAuthPage = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId.includes("/_auth")),
  });

  return (
    <FloatingActionsProvider>
      <XhMusicProvider>
        <div className="qy-app">
          <QyBackground />
          <QyNavbar navOptions={navOptions} user={user} />

          <main className="qy-main">
            <PageFade includeSearch={location.pathname !== "/search"}>
              {children}
            </PageFade>
          </main>

          <QyFooter />

          <BackToTop />
        </div>
      </XhMusicProvider>
    </FloatingActionsProvider>
  );
}

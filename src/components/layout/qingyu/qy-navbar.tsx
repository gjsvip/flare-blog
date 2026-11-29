import { useLocation, useRouteContext } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronsLeft,
  Fingerprint,
  Folder,
  Home,
  Info,
  LayoutGrid,
  Menu,
  MessageCircle,
  Music4,
  Search,
  Share2,
  Users,
  UserIcon,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { NavOption, UserInfo } from "@/components/layout/layout-props";
import { useMusic } from "@/components/layout/xinghui/xh-music-provider";

const LINKS = [
  { id: "home", label: "首页", href: "/" },
  { id: "posts", label: "文章", href: "/posts" },
  { id: "projects", label: "项目", href: "/projects" },
  { id: "photowall", label: "照片墙", href: "/photowall" },
  { id: "moments", label: "朋友圈", href: "/moments" },
  { id: "friends", label: "友链", href: "/friend-links" },
  { id: "about", label: "关于", href: "/about" },
];

const GROUPS = [
  {
    id: "nav",
    label: "导航",
    icon: Home,
    tone: "indigo",
    links: [
      { label: "首页", href: "/" },
      { label: "文章", href: "/posts" },
      { label: "项目", href: "/projects" },
    ],
  },
  {
    id: "archive",
    label: "整理",
    icon: Folder,
    tone: "sky",
    links: [
      { label: "归档", href: "/timeline" },
      { label: "标签与分类", href: "/tags" },
      { label: "照片墙", href: "/photowall" },
      { label: "朋友圈", href: "/moments" },
    ],
  },
  {
    id: "friend",
    label: "友人",
    icon: Users,
    tone: "blue",
    links: [{ label: "友链", href: "/friend-links" }],
  },
  {
    id: "message",
    label: "留言",
    icon: MessageCircle,
    tone: "violet",
    links: [
      { label: "朋友圈", href: "/moments" },
      { label: "搜索", href: "/search" },
    ],
  },
  {
    id: "share",
    label: "分享",
    icon: Share2,
    tone: "cyan",
    links: [
      { label: "RSS 订阅", href: "/rss.xml" },
      { label: "站点地图", href: "/sitemap.xml" },
    ],
  },
  {
    id: "about",
    label: "关于",
    icon: Info,
    tone: "slate",
    links: [{ label: "关于本站", href: "/about" }],
  },
];

const TOOL_GROUPS = [
  {
    label: "个人网站",
    items: [
      { label: "个人主页", href: "/", icon: Home },
      { label: "个人博客", href: "/posts", icon: Share2 },
      { label: "个人相册", href: "/photowall", icon: LayoutGrid },
      { label: "音乐拾光", href: "/music", icon: Music4 },
      { label: "Github", href: "https://github.com/gjsvip", icon: Share2 },
    ],
  },
  {
    label: "常用服务",
    items: [
      { label: "渡劫图床", href: "https://media.dujie.cc", icon: LayoutGrid },
      { label: "访客统计", href: "https://stats.dujie.cc", icon: LayoutGrid },
      { label: "统一网关", href: "https://api.dujie.cc", icon: Share2 },
      { label: "渡劫code", href: "https://cone.dujie.cc", icon: Home },
      { label: "每日热榜", href: "/moments", icon: MessageCircle },
    ],
  },
  {
    label: "实用工具",
    items: [
      { label: "站内搜索", href: "/search", icon: Search },
      { label: "友链申请", href: "/submit-friend-link", icon: Users },
      { label: "RSS 订阅", href: "/rss.xml", icon: Share2 },
      { label: "站点地图", href: "/sitemap.xml", icon: LayoutGrid },
      { label: "我的账户", href: "/profile", icon: UserIcon },
    ],
  },
];

export function QyNavbar({ user }: { navOptions?: Array<NavOption>; user?: UserInfo }) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const pathname = useLocation({ select: (location) => location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState(false);
  const { playing, toggle, started } = useMusic();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawer(false);
    setPanel(false);
  }, [pathname]);

  useEffect(() => {
    const locked = drawer || panel;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer, panel]);

  return (
    <>
      <header className="qy-header" data-scrolled={scrolled}>
        <div className="qy-nav">
          {/* 手机端左侧胶囊工具栏 */}
          <div className="qy-pill">
            <a href="/about" className="qy-pill-icon" aria-label="关于">
              <Fingerprint size={18} strokeWidth={1.8} />
            </a>
            <a href="/" className="qy-pill-icon" aria-label="首页">
              <Home size={18} strokeWidth={1.8} />
            </a>
          </div>

          {/* 桌面端品牌 */}
          <a href="/" className="qy-brand qy-brand-desktop">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 15a4 4 0 0 1 .9-7.9A5.5 5.5 0 0 1 15.5 6 4.5 4.5 0 0 1 20 10.5 4.5 4.5 0 0 1 18 19H7a3 3 0 0 1-3-4Z" />
            </svg>
            <span>{siteConfig.title}</span>
          </a>

          <nav className="qy-links" aria-label="主导航">
            {LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="qy-link"
                data-active={
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)
                }
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* 手机端右侧胶囊工具栏 */}
          <div className="qy-pill qy-pill-right">
            <a href="/search" className="qy-pill-icon" aria-label="搜索">
              <Search size={17} strokeWidth={1.9} />
            </a>
            <button
              type="button"
              className="qy-pill-icon"
              aria-label="工具面板"
              aria-expanded={panel}
              onClick={() => setPanel((value) => !value)}
            >
              {panel ? <X size={17} /> : <LayoutGrid size={17} />}
            </button>
            <span className="qy-pill-count">1</span>
            <button
              type="button"
              className="qy-pill-icon"
              aria-label="站点导航"
              aria-expanded={drawer}
              onClick={() => setDrawer(true)}
            >
              <ChevronsLeft size={17} />
            </button>
          </div>

          {/* 桌面端工具 */}
          <div className="qy-tools">
            <a href="/search" className="qy-icon-btn" aria-label="搜索">
              <Search size={17} strokeWidth={1.9} />
            </a>
            <button
              type="button"
              className="qy-icon-btn"
              aria-label="工具面板"
              onClick={() => setPanel((value) => !value)}
            >
              <LayoutGrid size={17} strokeWidth={1.9} />
            </button>
            <a
              href={
                user
                  ? "/profile"
                  : // 带上当前页，登录完回到用户原本所在的位置（而不是被丢回首页）
                    `/login?redirectTo=${encodeURIComponent(window.location.pathname + window.location.search + window.location.hash)}`
              }
              className="qy-icon-btn"
              aria-label={user ? "我的账户" : "登录"}
            >
              {user?.image ? (
                <img src={user.image} alt="" className="h-6 w-6 rounded-full object-cover" />
              ) : (
                <UserIcon size={17} strokeWidth={1.9} />
              )}
            </a>
            <button
              type="button"
              className="qy-icon-btn qy-menu-btn"
              aria-label="菜单"
              onClick={() => setDrawer(true)}
            >
              <Menu size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* 左侧抽屉导航 */}
      {drawer && (
        <div className="qy-drawer-mask" onClick={() => setDrawer(false)} role="presentation">
          <aside
            className="qy-drawer"
            onClick={(event) => event.stopPropagation()}
            aria-label="站点导航"
          >
            <div className="qy-drawer-head">
              <div>
                <span className="qy-drawer-eyebrow">MENU</span>
                <h2>站点导航</h2>
              </div>
              <button
                type="button"
                className="qy-drawer-close"
                aria-label="关闭"
                onClick={() => setDrawer(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="qy-drawer-body">
              {GROUPS.map((group) => {
                const Icon = group.icon;
                return (
                  <details key={group.id} className="qy-drawer-group">
                    <summary className="qy-drawer-summary">
                      <span className={`qy-drawer-icon qy-tone-${group.tone}`}>
                        <Icon size={16} strokeWidth={2} />
                      </span>
                      <span className="qy-drawer-label">{group.label}</span>
                      <ChevronDown size={16} className="qy-drawer-chevron" />
                    </summary>
                    <div className="qy-drawer-links">
                      {group.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          data-active={
                            link.href === "/"
                              ? pathname === "/"
                              : pathname.startsWith(link.href)
                          }
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </details>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* 顶部下拉工具面板 */}
      {panel && (
        <div className="qy-panel-mask" onClick={() => setPanel(false)} role="presentation">
          <div
            className="qy-tool-panel"
            onClick={(event) => event.stopPropagation()}
          >
            {TOOL_GROUPS.map((group) => (
              <section key={group.label} className="qy-tool-section">
                <h3>{group.label}</h3>
                <div className="qy-tool-grid">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const external = item.href.startsWith("http");
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noreferrer" : undefined}
                      >
                        <Icon size={15} strokeWidth={1.9} />
                        {item.label}
                      </a>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* 手机端底部圆形工具条 */}
      <div className="qy-bottom-bar">
        <button
          type="button"
          className="qy-round"
          aria-label={playing ? "暂停音乐" : "播放音乐"}
          onClick={toggle}
        >
          <Music4 size={16} strokeWidth={2} />
        </button>
        <button
          type="button"
          className="qy-round"
          aria-label="切换主题"
          onClick={() => document.documentElement.classList.toggle("qy-dim")}
        >
          <span className="qy-moon" />
        </button>
        <button
          type="button"
          className="qy-round"
          aria-label="全屏"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void document.documentElement.requestFullscreen?.();
          }}
        >
          <span className="qy-fullscreen" />
        </button>
        <a href="/about" className="qy-round" aria-label="关于本站">
          <span className="qy-type">Aa</span>
        </a>
      </div>

      {/* 左下角唱片 */}
      {started && (
        <button
          type="button"
          className="qy-disc"
          data-playing={playing}
          aria-label="音乐播放器"
          onClick={toggle}
        >
          <span />
        </button>
      )}
    </>
  );
}

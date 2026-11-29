import { Link, useLocation, useRouteContext } from "@tanstack/react-router";
import { Menu, Search, UserIcon, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { NavOption, UserInfo } from "@/components/layout/layout-props";

interface XhNavbarProps {
  navOptions: Array<NavOption>;
  user?: UserInfo;
  isLoading?: boolean;
}

/**
 * XingHui 风格顶栏：固定 64px、玻璃底、粗体小号导航、active 圆点。
 */
export function XhNavbar({ navOptions, user, isLoading }: XhNavbarProps) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const pathname = useLocation({ select: (location) => location.pathname });
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let last = Math.max(0, window.scrollY);
    let travel = 0;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const delta = y - last;
      last = y;
      if (open || y < 90) {
        travel = 0;
        setHidden(false);
        return;
      }
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (Math.abs(travel) > 14) {
        setHidden(travel > 0);
        travel = 0;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  const links = [
    { id: "home", label: "首页", href: "/" },
    { id: "projects", label: "项目", href: "/projects" },
    { id: "posts", label: "归档", href: "/posts" },
    { id: "photowall", label: "照片墙", href: "/photowall" },
    { id: "music", label: "音乐", href: "/music" },
    { id: "tree", label: "灵境", href: "/tree" },
    { id: "moments", label: "朋友圈", href: "/moments" },
    { id: "friends", label: "友链", href: "/friend-links" },
    { id: "about", label: "关于", href: "/about" },
  ];
  // 外部项目入口已在 /projects 页，顶栏不再堆叠
  const external: Array<{ id: string; label: string; href: string; external: boolean }> = [];

  return (
    <>
      <div className="xh-nav-wrap" data-hidden={hidden}>
        <div className="xh-nav">
          <a href="/" className="xh-brand">
            {siteConfig.title}
          </a>

          <nav className="xh-links" aria-label="主导航">
            {links.map((option) => (
              <a
                key={option.id}
                href={option.href}
                className="xh-link"
                data-active={
                  option.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(option.href)
                }
              >
                {option.label}
              </a>
            ))}
            {external.map((option) => (
              <a
                key={option.id}
                href={option.href}
                className="xh-link"
                target="_blank"
                rel="noreferrer"
              >
                {option.label}
              </a>
            ))}
          </nav>

          <div className="xh-nav-tools">
            <Link to="/search" className="xh-icon-btn" aria-label="搜索">
              <Search size={17} strokeWidth={1.8} />
            </Link>
            <Link
              to={user ? "/profile" : "/login"}
              className="xh-icon-btn"
              aria-label={user ? "我的账户" : "登录"}
              title={isLoading ? "加载中" : user?.name ?? "登录"}
            >
              {user?.image ? (
                <img
                  src={user.image}
                  alt=""
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <UserIcon size={17} strokeWidth={1.8} />
              )}
            </Link>
            <button
              type="button"
              className="xh-icon-btn xh-menu-btn"
              aria-label="菜单"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="xh-mobile-panel">
          {[...links, ...external].map((option) => (
            <a
              key={option.id}
              href={option.href}
              data-active={
                !option.external &&
                (option.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(option.href))
              }
              target={option.external ? "_blank" : undefined}
              rel={option.external ? "noreferrer" : undefined}
            >
              {option.label}
            </a>
          ))}
          <Link to="/search">搜索</Link>
          <Link to={user ? "/profile" : "/login"}>
            {user ? "我的账户" : "登录 / 注册"}
          </Link>
        </div>
      )}
    </>
  );
}

import type { SiteConfig } from "@/features/config/site-config.schema";

export const blogConfig = {
  title: "渡劫博客",
  author: "渡劫 · gjsvip",
  description:
    "渡劫博客——独立开发者 gjsvip（渡劫）的技术自留地。记录云端 IDE「渡劫code」的诞生、Cloudflare 全栈部署与三端同步的架构实践，以及所有踩坑与顿悟。",
  social: [
    { platform: "github", url: "https://github.com/gjsvip" },
    { platform: "email", url: "mailto:3450211748@qq.com" },
    { platform: "rss", url: "/rss.xml" },
  ],
  navLinks: [],
  icons: {
    faviconSvg: "/favicon.svg",
    faviconIco: "/favicon.ico",
    favicon96: "/favicon-96x96.png",
    appleTouchIcon: "/apple-touch-icon.png",
    webApp192: "/web-app-manifest-192x192.png",
    webApp512: "/web-app-manifest-512x512.png",
  },
  theme: {
    fuwari: {
      homeBg: "/images/home-bg.webp",
      avatar: "/images/avatar.png",
      primaryHue: 250,
    },
  },
} as const satisfies SiteConfig;

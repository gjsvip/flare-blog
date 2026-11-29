/* 渡劫博客 Service Worker —— 让站点可安装为 PWA，并提供轻量离线缓存 */
const CACHE = "dujie-blog-v1";
const SHELL = ["/", "/favicon.svg", "/web-app-manifest-192x192.png", "/web-app-manifest-512x512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 页面（导航/HTML）：网络优先，保证文章更新立即生效；断网回退缓存首页
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/offline", copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/offline"))),
    );
    return;
  }

  // API / 验证文件 / sitemap / robots：不缓存，直接走网络
  const path = url.pathname;
  if (
    path.startsWith("/api/") ||
    path.includes("verify") ||
    path.includes("BingSiteAuth") ||
    path === "/sitemap.xml" ||
    path === "/robots.txt" ||
    path === "/site.webmanifest"
  ) {
    return;
  }

  // 静态资源（图片/CSS/JS/字体）：缓存优先，后台更新缓存
  if (/\.(png|jpe?g|gif|svg|webp|avif|ico|css|js|woff2?|ttf)$/i.test(path)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const network = fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        });
        return hit || network;
      }),
    );
  }
});

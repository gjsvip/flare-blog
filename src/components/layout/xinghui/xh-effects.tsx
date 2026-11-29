import { useEffect, useRef } from "react";

const DANMAKU = [
  "今天背单词了吗？",
  "BUG 修复进度 99%",
  "前方高能反应！",
  "在代码的海洋里渡劫",
  "Cloudflare 又免费了",
  "D1 查询 12ms",
  "写完这篇就睡觉",
  "Tailwind 拯救前端",
  "部署成功 ✧",
  "到底在干嘛？",
];

/**
 * 氛围层：萤火虫粒子 + 弹幕 + 点击涟漪。
 * 只在桌面端启用，避免移动端耗电。
 */
export function XhEffects() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 900px)").matches;
    if (!desktop) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const dots = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.7 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      a: Math.random() * 0.5 + 0.15,
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    const draw = () => {
      t += 0.012;
      ctx.clearRect(0, 0, width, height);
      for (const dot of dots) {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < -10) dot.x = width + 10;
        if (dot.x > width + 10) dot.x = -10;
        if (dot.y < -10) dot.y = height + 10;
        if (dot.y > height + 10) dot.y = -10;
        const alpha = dot.a * (0.6 + 0.4 * Math.sin(t + dot.phase));
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165, 180, 252, ${alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(129, 140, 248, 0.8)";
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 900px)").matches;
    if (!desktop) return;

    const onClick = (event: PointerEvent) => {
      const node = document.createElement("span");
      node.className = "xh-click";
      node.style.left = `${event.clientX}px`;
      node.style.top = `${event.clientY}px`;
      document.body.appendChild(node);
      window.setTimeout(() => node.remove(), 720);
    };
    window.addEventListener("pointerdown", onClick);
    return () => window.removeEventListener("pointerdown", onClick);
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="xh-fireflies" aria-hidden="true" />
      <div className="xh-danmaku" aria-hidden="true">
        {DANMAKU.map((text, index) => (
          <span
            key={text}
            style={{
              top: `${8 + (index * 100) / DANMAKU.length}%`,
              animationDuration: `${26 + (index % 5) * 5}s`,
              animationDelay: `${index * 3.4}s`,
            }}
          >
            {text}
          </span>
        ))}
      </div>
    </>
  );
}

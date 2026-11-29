import { createFileRoute } from "@tanstack/react-router";
import {
  Boxes,
  Cloud,
  Code2,
  Database,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Radio,
} from "lucide-react";

export const Route = createFileRoute("/_public/projects")({
  component: ProjectsPage,
  head: () => ({
    meta: [{ title: "项目 · 渡劫博客" }, { name: "description", content: "渡劫的独立开发项目：云端 IDE、API 网关、图床与统计。" }],
  }),
});

const PROJECTS = [
  {
    icon: Code2,
    name: "渡劫code",
    desc: "打开网页就能写代码的云端 IDE，基于 Cloudflare Workers + Durable Objects，支持多语言运行时与实时协作。",
    url: "https://cone.dujie.cc",
    tags: ["Workers", "Durable Objects", "Monaco"],
    meta: "运行中",
  },
  {
    icon: Radio,
    name: "统一 API 网关",
    desc: "把图床、友链检测、统计等能力收口到一个 Hono 网关，边缘延迟低于 30ms。",
    url: "https://api.dujie.cc",
    tags: ["Hono", "R2", "Edge"],
    meta: "在线",
  },
  {
    icon: ImageIcon,
    name: "渡劫图床",
    desc: "基于 R2 的图片托管与自动压缩，配合 Workers 做签名直传与防盗链。",
    url: "https://media.dujie.cc",
    tags: ["R2", "WebP", "Cache"],
    meta: "在线",
  },
  {
    icon: Database,
    name: "Umami 统计",
    desc: "把 Umami 移植到 Cloudflare Workers + D1，零服务器跑站点分析。",
    url: "https://stats.dujie.cc",
    tags: ["D1", "Workers", "Analytics"],
    meta: "在线",
  },
  {
    icon: Layers,
    name: "Flare Stack Blog",
    desc: "本站底座：React 19 + TanStack Start + Drizzle，全栈跑在 Cloudflare 上。",
    url: "https://github.com/du2333/flare-stack-blog",
    tags: ["React 19", "TanStack", "Drizzle"],
    meta: "开源",
  },
  {
    icon: Cloud,
    name: "星辉视觉实验",
    desc: "深空玻璃拟态设计系统：粒子、弹幕、玻璃卡与衬线排版的组合实验。",
    url: "/posts",
    tags: ["Design", "CSS", "Motion"],
    meta: "本站",
  },
];

function ProjectsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="qy-card ">
        <span className="xh-eyebrow">PROJECTS · 作品集</span>
        <h1 className="mt-2 text-[27px] font-black">在边缘上盖东西</h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-(--xh-muted)">
          从云端 IDE 到图床、网关与统计，全部跑在 Cloudflare 免费额度内。
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-(--xh-dim)">
          <span className="inline-flex items-center gap-1.5">
            <Boxes size={13} /> {PROJECTS.length} 个项目
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Cloud size={13} /> 100% Edge
          </span>
        </div>
      </header>

      <div className="xh-grid-2">
        {PROJECTS.map((project) => {
          const Icon = project.icon;
          const external = project.url.startsWith("http");
          return (
            <a
              key={project.name}
              href={project.url}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="xh-project"
            >
              <span className="xh-project-icon">
                <Icon size={20} strokeWidth={1.7} />
              </span>
              <h3>{project.name}</h3>
              <p>{project.desc}</p>
              <div className="xh-project-foot">
                <div className="xh-project-tags">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1">
                  {project.meta}
                  <ExternalLink size={11} />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

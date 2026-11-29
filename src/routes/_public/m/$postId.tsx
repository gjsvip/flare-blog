import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Loader2 } from "lucide-react";
import { CirclePostCard } from "@/features/circle/components/circle-post-card";
import { orpc } from "@/lib/orpc";

export const Route = createFileRoute("/_public/m/$postId")({
  component: SinglePostPage,
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      orpc.circle.getOne.queryOptions({
        input: { id: Number(params.postId) },
      }),
    );
  },
  head: () => ({
    meta: [
      { title: "动态 · 朋友圈 · 渡劫博客" },
      { name: "description", content: "渡劫博客朋友圈的一条动态。" },
    ],
  }),
});

function SinglePostPage() {
  const { postId } = Route.useParams();
  const { data, isLoading, isError } = useQuery(
    orpc.circle.getOne.queryOptions({ input: { id: Number(postId) } }),
  );

  return (
    <div>
      <Link to="/moments" className="qy-article-back qy-single-back">
        <ChevronLeft size={14} strokeWidth={2} />
        回朋友圈
      </Link>

      {isLoading ? (
        <div className="qy-circle-loading">
          <Loader2 size={16} className="animate-spin" /> 正在加载…
        </div>
      ) : isError || !data ? (
        <div className="qy-card qy-empty">
          这条动态不存在或已被删除。
          <Link to="/moments">回朋友圈</Link>
        </div>
      ) : (
        <div className="qy-single-post">
          <CirclePostCard post={data} defaultOpenComments />
        </div>
      )}
    </div>
  );
}

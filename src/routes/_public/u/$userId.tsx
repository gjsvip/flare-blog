import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { authClient } from "@/lib/auth/auth-client";
import { orpc, orpcClient } from "@/lib/orpc";

export const Route = createFileRoute("/_public/u/$userId")({
  component: UserProfilePage,
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      orpc.circle.userProfile.queryOptions({
        input: { userId: params.userId, limit: 20, offset: 0 },
      }),
    );
  },
  head: () => ({
    meta: [
      { title: "个人主页 · 朋友圈 · 渡劫博客" },
      { name: "description", content: "朋友圈里的个人主页。" },
    ],
  }),
});

function UserProfilePage() {
  const { userId } = Route.useParams();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [following, setFollowing] = useState<boolean | null>(null);
  const [panel, setPanel] = useState<"followers" | "following" | null>(null);

  const { data, isLoading, isError } = useQuery(
    orpc.circle.userProfile.queryOptions({
      input: { userId, limit: 20, offset: 0 },
    }),
  );

  const { data: followList } = useQuery({
    ...orpc.circle.follows.queryOptions({
      input: { userId, type: panel ?? "followers" },
    }),
    enabled: panel !== null,
  });

  const followMutation = useMutation({
    mutationFn: () => orpcClient.circle.toggleFollow({ userId }),
    onSuccess: async (result) => {
      setFollowing(result.following);
      toast.success(result.following ? "已关注" : "已取消关注");
      await queryClient.invalidateQueries({
        queryKey: orpc.circle.userProfile.key(),
      });
    },
    onError: () => toast.error("操作失败，稍后再试"),
  });

  if (isLoading) {
    return (
      <div className="qy-circle-loading">
        <Loader2 size={16} className="animate-spin" /> 正在加载…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="qy-card qy-empty">
        这个用户不存在。<Link to="/moments">回朋友圈</Link>
      </div>
    );
  }

  const isFollowing = following ?? data.isFollowing;

  return (
    <div>
      <section className="qy-profile-card">
        <div className="qy-profile-avatar">
          {data.user.image ? (
            <img src={data.user.image} alt="" />
          ) : (
            <span>{data.user.name.slice(0, 1)}</span>
          )}
        </div>
        <div className="qy-profile-main">
          <h1>{data.user.name}</h1>
          <p className="qy-profile-joined">
            <CalendarDays size={12} strokeWidth={1.9} />
            加入于 {formatPublicPostDate(data.user.joinedAt)}
          </p>
          <div className="qy-profile-stats">
            <div>
              <b>{data.stats.posts}</b>
              <span>动态</span>
            </div>
            <button
              type="button"
              onClick={() => setPanel(panel === "followers" ? null : "followers")}
            >
              <b>{data.stats.followers}</b>
              <span>粉丝</span>
            </button>
            <button
              type="button"
              onClick={() => setPanel(panel === "following" ? null : "following")}
            >
              <b>{data.stats.following}</b>
              <span>关注</span>
            </button>
          </div>

          {panel ? (
            <div className="qy-follow-panel">
              <div className="qy-follow-panel-head">
                <b>{panel === "followers" ? "粉丝" : "关注"}</b>
                <button type="button" onClick={() => setPanel(null)}>
                  关闭
                </button>
              </div>
              {followList?.items.length ? (
                <ul>
                  {followList.items.map((person) => (
                    <li key={person.id}>
                      <Link to="/u/$userId" params={{ userId: person.id }}>
                        <span className="qy-follow-avatar">
                          {person.image ? (
                            <img src={person.image} alt="" />
                          ) : (
                            person.name.slice(0, 1)
                          )}
                        </span>
                        {person.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="qy-follow-empty">
                  {panel === "followers" ? "还没有粉丝" : "还没有关注别人"}
                </p>
              )}
            </div>
          ) : null}
        </div>
        {data.isSelf ? (
          <span className="qy-profile-self">这是你</span>
        ) : (
          <button
            type="button"
            className="qy-profile-follow"
            data-following={isFollowing}
            disabled={followMutation.isPending}
            onClick={() => {
              if (!session?.user) {
                toast.error("登录后才能关注");
                return;
              }
              followMutation.mutate();
            }}
          >
            {isFollowing ? "已关注" : "+ 关注"}
          </button>
        )}
      </section>

      <div className="qy-section-head">
        <h2>动态</h2>
        <span className="qy-count">[{data.items.length}]</span>
      </div>

      {data.items.length === 0 ? (
        <div className="qy-card qy-empty">还没有发过动态。</div>
      ) : (
        <div className="qy-circle-feed">
          {data.items.map((item) => (
            <article key={item.id} className="qy-circle-post" data-kind="user">
              <p className="qy-circle-text">{item.content}</p>
              {item.images.length > 0 ? (
                <div
                  className={
                    item.images.length === 1
                      ? "qy-circle-images is-one"
                      : item.images.length === 2
                        ? "qy-circle-images is-two"
                        : "qy-circle-images is-many"
                  }
                >
                  {item.images.map((src) => (
                    <a
                      key={src}
                      href={src}
                      target="_blank"
                      rel="noreferrer"
                      className="qy-circle-image"
                    >
                      <img src={src} alt="" loading="lazy" />
                    </a>
                  ))}
                </div>
              ) : null}
              {item.linkUrl ? (
                <a
                  className="qy-circle-link"
                  href={item.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="qy-circle-link-label">链接</span>
                  <b>{item.linkTitle || item.linkUrl}</b>
                </a>
              ) : null}
              <div className="qy-circle-actions">
                <span className="qy-profile-time">
                  {formatPublicPostDate(item.publishedAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

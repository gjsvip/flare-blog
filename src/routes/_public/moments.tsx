import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { CirclePostCard } from "@/features/circle/components/circle-post-card";
import { CircleComposer } from "@/features/circle/components/circle-composer";
import type { CirclePostItem } from "@/features/circle/circle.schema";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { authClient } from "@/lib/auth/auth-client";
import { orpc, orpcClient } from "@/lib/orpc";

const PAGE_SIZE = 20;

export const Route = createFileRoute("/_public/moments")({
  component: CirclePage,
  loader: async ({ context }) => {
    // 首屏在 SSR 就带上第一页，避免客户端再等一次请求
    await context.queryClient.ensureQueryData(
      orpc.circle.list.queryOptions({
        input: { limit: PAGE_SIZE, offset: 0, scope: "all" },
      }),
    );
  },
  head: () => ({
    meta: [
      { title: "朋友圈 · 渡劫博客" },
      {
        name: "description",
        content: "我和友邻们的碎碎念：本站动态、友链最新文章，都在这里。",
      },
    ],
  }),
});

function CirclePage() {
  const queryClient = useQueryClient();
  const { data: session, isPending } = authClient.useSession();
  const [extraPages, setExtraPages] = useState<Array<Array<CirclePostItem>>>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scope, setScope] = useState<"all" | "following">("all");

  const { data, isLoading } = useQuery(
    orpc.circle.list.queryOptions({
      input: { limit: PAGE_SIZE, offset: 0, scope },
    }),
  );

  const total = data?.total ?? 0;
  const firstPage = data?.items ?? [];
  const items = [...firstPage, ...extraPages.flat()];
  const hasMore = items.length < total;
  const friends = data?.friends ?? [];

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const next = await orpcClient.circle.list({
        limit: PAGE_SIZE,
        offset: items.length,
        scope,
      });
      setExtraPages((prev) => [...prev, next.items]);
    } catch {
      toast.error("加载失败，稍后再试");
    } finally {
      setLoadingMore(false);
    }
  };

  const { data: notif } = useQuery({
    ...orpc.circle.notifications.queryOptions(),
    enabled: Boolean(session?.user),
    refetchInterval: 60_000,
  });

  const readMutation = useMutation({
    mutationFn: () => orpcClient.circle.readNotifications(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: orpc.circle.notifications.key(),
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => orpcClient.circle.remove({ id }),
    onSuccess: async () => {
      toast.success("已删除");
      setExtraPages([]);
      await queryClient.invalidateQueries({ queryKey: orpc.circle.list.key() });
    },
    onError: () => toast.error("删除失败"),
  });

  return (
    <div>
      <header className="qy-page-head">
        <h1>朋友圈</h1>
        <p>
          我和友邻们的碎碎念。共 {total} 条动态，{friends.length} 位友邻在更新。
        </p>
      </header>

      <div className="qy-circle-tabbar">
      <div className="qy-circle-tabs">
        <button
          type="button"
          data-active={scope === "all"}
          onClick={() => {
            setScope("all");
            setExtraPages([]);
          }}
        >
          全部
        </button>
        <button
          type="button"
          data-active={scope === "following"}
          onClick={() => {
            if (!session?.user) {
              toast.error("登录后才能看关注流");
              return;
            }
            setScope("following");
            setExtraPages([]);
          }}
        >
          关注
          {session?.user && data?.followingCount
            ? ` ${data.followingCount}`
            : ""}
        </button>
      </div>

      {session?.user ? (
        <div className="qy-notif">
          <button
            type="button"
            className="qy-notif-btn"
            aria-label="通知"
            data-active={notifOpen}
            onClick={() => {
              setNotifOpen((value) => !value);
              if (!notifOpen && notif?.unread) readMutation.mutate();
            }}
          >
            <Bell size={16} strokeWidth={1.9} />
            {notif?.unread ? <i>{notif.unread > 99 ? "99+" : notif.unread}</i> : null}
          </button>

          {notifOpen ? (
            <div className="qy-notif-panel">
              <div className="qy-notif-head">
                <b>消息</b>
                <button type="button" onClick={() => setNotifOpen(false)}>
                  关闭
                </button>
              </div>
              {notif?.items.length ? (
                <ul>
                  {notif.items.map((item) => {
                    const target =
                      item.kind === "comment" && item.postId
                        ? `/m/${item.postId}`
                        : item.actorId
                          ? `/u/${item.actorId}`
                          : "/moments";
                    return (
                      <li key={item.id} data-unread={item.unread}>
                        <span className="qy-notif-dot" />
                        <a
                          href={target}
                          onClick={() => setNotifOpen(false)}
                          className="qy-notif-item"
                        >
                          <p>
                            <b>{item.actorName}</b>
                            {item.kind === "follow"
                              ? " 关注了你"
                              : " 评论了你的动态"}
                          </p>
                          {item.content ? (
                            <span className="qy-notif-quote">{item.content}</span>
                          ) : null}
                          <span className="qy-notif-time">
                            {formatPublicPostDate(item.createdAt)}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="qy-notif-empty">还没有新消息</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
      </div>

      <div className="qy-circle-layout">
        <div className="qy-circle-main">
          {isPending ? (
            <div className="qy-compose qy-card qy-compose-skeleton" />
          ) : session?.user ? (
            <CircleComposer
              user={{
                name: session.user.name ?? "我",
                image: session.user.image ?? null,
              }}
              onPublished={async () => {
                setExtraPages([]);
                await queryClient.invalidateQueries({
                  queryKey: orpc.circle.list.key(),
                });
              }}
            />
          ) : (
            <div className="qy-compose qy-card qy-compose-guest">
              <div className="qy-compose-guest-text">
                <b>登录后就能发朋友圈</b>
                <span>说说近况、贴张图，或者分享一篇文章。</span>
              </div>
              <div className="flex items-center gap-2">
                <Link to="/login" className="qy-btn-primary">
                  登录
                </Link>
                <Link to="/register" className="qy-btn-ghost">
                  注册
                </Link>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="qy-circle-loading">
              <Loader2 size={16} className="animate-spin" />
              正在加载动态…
            </div>
          ) : items.length === 0 ? (
            <div className="qy-card qy-empty">
              还没有动态。发一条，或者等友邻更新。
            </div>
          ) : (
            <div className="qy-circle-feed">
              {items.map((item) => (
                <CirclePostCard
                  key={item.id}
                  post={item}
                  onDelete={
                    item.canDelete
                      ? () => {
                          if (window.confirm("删除这条动态？")) {
                            deleteMutation.mutate(item.id);
                          }
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          )}

          <div className="qy-more">
            {hasMore ? (
              <button type="button" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={13} className="animate-spin" /> 正在加载…
                  </span>
                ) : (
                  "加载更早"
                )}
              </button>
            ) : items.length > 0 ? (
              <span className="inline-flex items-center gap-3 text-xs">
                <i className="h-px w-6 bg-current opacity-30" />
                已经到底啦
                <i className="h-px w-6 bg-current opacity-30" />
              </span>
            ) : null}
          </div>
        </div>

        <aside className="qy-circle-side">
          <section className="qy-card">
            <h2 className="qy-side-title">
              <MessageCircle size={15} strokeWidth={2} />
              友邻动态
            </h2>
            {friends.length === 0 ? (
              <p className="qy-side-empty">
                还没抓到友邻的文章。等下一轮同步，或者去
                <Link to="/friend-links">友链页</Link>
                看看。
              </p>
            ) : (
              <ul className="qy-friend-feed">
                {friends.map((friend) => (
                  <li key={friend.id}>
                    <a
                      href={friend.siteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="qy-friend-feed-head"
                    >
                      {friend.logoUrl ? (
                        <img src={friend.logoUrl} alt="" />
                      ) : (
                        <span className="qy-friend-feed-dot" />
                      )}
                      <b>{friend.siteName}</b>
                    </a>
                    {friend.latestTitle ? (
                      <p className="qy-friend-feed-title">{friend.latestTitle}</p>
                    ) : null}
                    {friend.latestAt ? (
                      <span className="qy-friend-feed-time">
                        {formatPublicPostDate(friend.latestAt)}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            <Link to="/friend-links" className="qy-side-more">
              全部友链 →
            </Link>
          </section>

          <section className="qy-card qy-circle-tip">
            <h2 className="qy-side-title">这里会出现什么</h2>
            <ul>
              <li>你自己发的动态</li>
              <li>友链站点的新文章，自动抓取</li>
              <li>每 6 小时同步一轮</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

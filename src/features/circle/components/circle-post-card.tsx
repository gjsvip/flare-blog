import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useRouteContext } from "@tanstack/react-router";
import {
  ExternalLink,
  Heart,
  Loader2,
  MessageCircle,
  Pencil,
  Pin,
  Send,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { CirclePostItem } from "@/features/circle/circle.schema";
import {
  getPublicImageSrc,
  PUBLIC_IMAGE_WIDTH,
} from "@/features/media/utils/media.utils";
import { formatPublicPostDate } from "@/features/posts/utils/format-public-post-date";
import { authClient } from "@/lib/auth/auth-client";
import { orpc, orpcClient } from "@/lib/orpc";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function imageClass(count: number) {
  if (count === 1) return "qy-circle-images is-one";
  if (count === 2) return "qy-circle-images is-two";
  return "qy-circle-images is-many";
}

export function CirclePostCard({
  post,
  onDelete,
  defaultOpenComments = false,
}: {
  post: CirclePostItem;
  onDelete?: () => void;
  defaultOpenComments?: boolean;
}) {
  const { siteConfig } = useRouteContext({ from: "__root__" });
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();

  const fallbackAvatar = getPublicImageSrc(
    siteConfig.theme.fuwari.avatar,
    PUBLIC_IMAGE_WIDTH.avatar,
  );
  const isFriend = post.kind === "friend";
  const avatarSrc = post.authorAvatar || (isFriend ? null : fallbackAvatar);

  const [following, setFollowing] = useState(post.isFollowing);
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [open, setOpen] = useState(defaultOpenComments);
  const [draft, setDraft] = useState("");
  const [content, setContent] = useState(post.content);
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(post.content);

  const { data: comments, isLoading: loadingComments } = useQuery({
    ...orpc.circle.listComments.queryOptions({ input: { postId: post.id } }),
    enabled: open,
  });

  const editMutation = useMutation({
    mutationFn: (text: string) =>
      orpcClient.circle.update({
        id: post.id,
        content: text,
        images: post.images.length ? post.images : undefined,
        linkUrl: post.linkUrl || undefined,
        linkTitle: post.linkTitle || undefined,
      }),
    onSuccess: async () => {
      toast.success("已保存");
      setEditing(false);
      await queryClient.invalidateQueries({ queryKey: orpc.circle.list.key() });
    },
    onError: () => toast.error("保存失败"),
  });

  const followMutation = useMutation({
    mutationFn: () => orpcClient.circle.toggleFollow({ userId: post.authorId! }),
    onSuccess: async (result) => {
      setFollowing(result.following);
      toast.success(result.following ? "已关注" : "已取消关注");
      await queryClient.invalidateQueries({ queryKey: orpc.circle.list.key() });
    },
    onError: () => toast.error("操作失败，稍后再试"),
  });

  const likeMutation = useMutation({
    mutationFn: () => orpcClient.circle.toggleLike({ postId: post.id }),
    onSuccess: (result) => {
      setLiked(result.liked);
      setLikeCount(result.count);
    },
    onError: () => toast.error("点赞失败，稍后再试"),
  });

  const commentMutation = useMutation({
    mutationFn: (content: string) =>
      orpcClient.circle.createComment({ postId: post.id, content }),
    onSuccess: async () => {
      setDraft("");
      setCommentCount((value) => value + 1);
      await queryClient.invalidateQueries({
        queryKey: orpc.circle.listComments.key(),
      });
    },
    onError: () => toast.error("评论失败，稍后再试"),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (id: number) => orpcClient.circle.deleteComment({ id }),
    onSuccess: async () => {
      setCommentCount((value) => Math.max(0, value - 1));
      await queryClient.invalidateQueries({
        queryKey: orpc.circle.listComments.key(),
      });
    },
    onError: () => toast.error("删除失败"),
  });

  function requireLogin() {
    if (session?.user) return true;
    toast.error("登录后才能互动");
    return false;
  }

  return (
    <article
      className="qy-circle-post"
      data-kind={post.kind}
      id={`post-${post.id}`}
    >
      <header className="qy-circle-head">
        <span className="qy-circle-avatar-wrap">
          <span className="qy-circle-initial">
            {post.authorName.slice(0, 1)}
          </span>
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className="qy-circle-avatar"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.opacity = "0";
              }}
            />
          ) : null}
        </span>
        <div className="qy-circle-who">
          <div className="qy-circle-name">
            {post.authorId ? (
              <Link
                to="/u/$userId"
                params={{ userId: post.authorId }}
                className="qy-circle-author"
              >
                {post.authorName}
              </Link>
            ) : (
              <b>{post.authorName}</b>
            )}
            {isFriend ? (
              <span className="qy-circle-badge">
                <Pin size={10} strokeWidth={2.2} /> 友邻
              </span>
            ) : null}
            {!isFriend && post.authorId && post.authorId !== session?.user?.id ? (
              <button
                type="button"
                className="qy-circle-follow"
                data-following={following}
                disabled={followMutation.isPending}
                onClick={() => {
                  if (!requireLogin()) return;
                  followMutation.mutate();
                }}
              >
                {following ? "已关注" : "+ 关注"}
              </button>
            ) : null}
          </div>
          <span className="qy-circle-time">
            {post.authorUrl ? (
              <a href={post.authorUrl} target="_blank" rel="noreferrer">
                {hostOf(post.authorUrl)}
              </a>
            ) : (
              "本站"
            )}
            <i>·</i>
            {formatPublicPostDate(post.publishedAt)}
          </span>
        </div>
        <div className="qy-circle-tools">
          {post.canDelete && post.kind === "user" && !editing ? (
            <button
              type="button"
              aria-label="编辑"
              className="qy-circle-edit-btn"
              onClick={() => {
                setEditing(true);
                setEditDraft(content);
              }}
            >
              <Pencil size={13} strokeWidth={1.9} />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              className="qy-circle-del"
              aria-label="删除"
              onClick={onDelete}
            >
              <Trash2 size={14} strokeWidth={1.9} />
            </button>
          ) : null}
        </div>
      </header>

      {editing ? (
        <div className="qy-circle-edit">
          <textarea
            value={editDraft}
            onChange={(event) => setEditDraft(event.target.value.slice(0, 1200))}
            rows={4}
          />
          <div className="qy-circle-edit-actions">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setEditDraft(content);
              }}
            >
              取消
            </button>
            <button
              type="button"
              className="is-primary"
              disabled={editMutation.isPending || !editDraft.trim()}
              onClick={() => {
                const text = editDraft.trim();
                if (!text) return;
                setContent(text);
                editMutation.mutate(text);
              }}
            >
              {editMutation.isPending ? "保存中…" : "保存"}
            </button>
          </div>
        </div>
      ) : (
        <p className="qy-circle-text">{content}</p>
      )}

      {post.images.length > 0 ? (
        <div className={imageClass(post.images.length)}>
          {post.images.map((src, index) => (
            <a
              key={`${src}-${index}`}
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

      {post.linkUrl ? (
        <a
          className="qy-circle-link"
          href={post.linkUrl}
          target={isFriend ? "_blank" : undefined}
          rel={isFriend ? "noreferrer" : undefined}
        >
          <span className="qy-circle-link-label">
            {isFriend ? "最新文章" : "相关链接"}
          </span>
          <b>{post.linkTitle || post.linkUrl}</b>
          <ExternalLink size={13} strokeWidth={1.9} />
        </a>
      ) : null}

      <div className="qy-circle-actions">
        <button
          type="button"
          data-active={liked}
          onClick={() => {
            if (!requireLogin()) return;
            likeMutation.mutate();
          }}
          disabled={likeMutation.isPending}
        >
          <Heart
            size={15}
            strokeWidth={1.9}
            fill={liked ? "currentColor" : "none"}
          />
          {likeCount > 0 ? likeCount : "赞"}
        </button>
        <button type="button" onClick={() => setOpen((value) => !value)}>
          <MessageCircle size={15} strokeWidth={1.9} />
          {commentCount > 0 ? commentCount : "评论"}
        </button>
      </div>

      {open ? (
        <div className="qy-circle-comments">
          {loadingComments ? (
            <div className="qy-circle-comment-loading">
              <Loader2 size={13} className="animate-spin" /> 加载评论…
            </div>
          ) : comments?.items.length ? (
            <ul>
              {comments.items.map((comment) => (
                <li key={comment.id}>
                  <span className="qy-circle-comment-avatar">
                    {comment.authorName.slice(0, 1)}
                  </span>
                  <div className="qy-circle-comment-body">
                    <div className="qy-circle-comment-head">
                      <b>{comment.authorName}</b>
                      <span>{formatPublicPostDate(comment.createdAt)}</span>
                      {comment.canDelete ? (
                        <button
                          type="button"
                          aria-label="删除评论"
                          onClick={() =>
                            deleteCommentMutation.mutate(comment.id)
                          }
                        >
                          <Trash2 size={11} strokeWidth={1.9} />
                        </button>
                      ) : null}
                    </div>
                    <p>{comment.content}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="qy-circle-comment-empty">还没有评论，说两句？</p>
          )}

          {session?.user ? (
            <form
              className="qy-circle-comment-form"
              onSubmit={(event) => {
                event.preventDefault();
                const text = draft.trim();
                if (!text) return;
                commentMutation.mutate(text);
              }}
            >
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, 500))}
                placeholder="写条评论…"
                maxLength={500}
              />
              <button
                type="submit"
                disabled={commentMutation.isPending || !draft.trim()}
                aria-label="发送评论"
              >
                {commentMutation.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} strokeWidth={2} />
                )}
              </button>
            </form>
          ) : (
            <p className="qy-circle-comment-empty">
              <a href="/login">登录</a> 后可以评论
            </p>
          )}
        </div>
      ) : null}
    </article>
  );
}

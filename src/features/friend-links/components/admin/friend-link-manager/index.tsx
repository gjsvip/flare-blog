import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { orpcClient } from "@/lib/orpc";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useAdminChrome } from "@/components/admin/admin-chrome";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Button } from "@/components/ui/button";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { PageHeader } from "@/components/ui/page-heading";
import { Tabs } from "@/components/ui/tabs";
import type {
  FriendLinkStatusCounts,
  FriendLinkWithUser,
} from "@/features/friend-links/friend-links.schema";
import { useAdminFriendLinks } from "@/features/friend-links/hooks/use-friend-links";
import { allFriendLinksQuery } from "@/features/friend-links/queries";
import type { FriendLinkStatus } from "@/lib/db/schema";
import { ADMIN_ITEMS_PER_PAGE } from "@/lib/constants";
import { m } from "@/paraglide/messages";
import { FriendLinkFormDialog } from "./friend-link-form-dialog";
import { FriendLinkRejectDialog } from "./friend-link-reject-dialog";
import { FriendLinkReview } from "./friend-link-review";
import "./friend-link-manager.css";

const STATUSES: Array<FriendLinkStatus> = ["pending", "approved", "rejected"];

const emptyCounts: FriendLinkStatusCounts = {
  pending: 0,
  approved: 0,
  rejected: 0,
};

interface FriendLinkManagerProps {
  status: FriendLinkStatus;
  page: number;
  onStatusChange: (status: FriendLinkStatus) => void;
  onPageChange: (page: number) => void;
  search: string;
  onSearchChange: (search: string) => void;
}

export function FriendLinkManager({
  status,
  page,
  onStatusChange,
  onPageChange,
  search,
  onSearchChange,
}: FriendLinkManagerProps) {
  const navigate = useNavigate();
  const { setPrimaryAction } = useAdminChrome();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<FriendLinkWithUser | null>(null);
  const [rejecting, setRejecting] = useState<FriendLinkWithUser | null>(null);
  const [deleting, setDeleting] = useState<FriendLinkWithUser | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [diagnose, setDiagnose] = useState<
    | Array<{
        id: number;
        siteName: string;
        siteUrl: string;
        ownerName: string | null;
        feedUrl: string | null;
        lastFetchedAt: Date | null;
        fetchError: string | null;
        postCount: number;
      }>
    | null
  >(null);
  const countsRef = useRef(emptyCounts);

  const { data, isPending, isError } = useQuery(
    allFriendLinksQuery({
      status,
      search,
      limit: ADMIN_ITEMS_PER_PAGE,
      offset: (page - 1) * ADMIN_ITEMS_PER_PAGE,
    }),
  );

  if (data?.counts) countsRef.current = data.counts;
  const counts = data?.counts ?? countsRef.current;
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / ADMIN_ITEMS_PER_PAGE));

  const {
    create,
    update,
    approve,
    reject,
    adminDelete,
    isCreating,
    isUpdating,
    isApproving,
    isRejecting,
    isAdminDeleting,
  } = useAdminFriendLinks();

  const busy =
    isCreating || isUpdating || isApproving || isRejecting || isAdminDeleting;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  useEffect(() => {
    setPrimaryAction({
      label: m.friend_links_admin_add(),
      onClick: () => {
        setEditing(null);
        setFormOpen(true);
      },
    });
    return () => setPrimaryAction(null);
  }, [setPrimaryAction]);

  useEffect(() => {
    if (data && page > totalPages) onPageChange(totalPages);
  }, [data, page, totalPages, onPageChange]);

  const emptyCopy = {
    pending: m.friend_links_empty_pending(),
    approved: m.friend_links_empty_approved(),
    rejected: m.friend_links_empty_rejected(),
  }[status];

  return (
    <div className="friend-workspace admin-workspace fuwari-card-base">
      <PageHeader
        className="friend-header"
        title={m.friend_links_admin_title()}
        description={m.friend_review_hint()}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="regular"
              onClick={async () => {
                if (diagnose) {
                  setDiagnose(null);
                  return;
                }
                try {
                  const result = await orpcClient.circle.diagnose();
                  setDiagnose(result.sites);
                } catch {
                  toast.error("读取抓取状态失败");
                }
              }}
            >
              抓取诊断
            </Button>
            <Button
              variant="regular"
              disabled={syncing}
              onClick={async () => {
                setSyncing(true);
                try {
                  const result = await orpcClient.circle.syncFeeds();
                  toast.success(
                    `抓取完成：扫描 ${result.scanned} 个站点，新增 ${result.imported} 条，失败 ${result.failed} 个`,
                  );
                } catch {
                  toast.error("抓取失败，可能是站点超时，稍后再试");
                } finally {
                  setSyncing(false);
                }
              }}
            >
              <RefreshCw
                size={14}
                className={syncing ? "animate-spin" : undefined}
              />
              抓取友邻文章
            </Button>
            <Button onClick={openCreate}>{m.friend_links_admin_add()}</Button>
          </div>
        }
      />
      {diagnose ? (
        <div className="friend-diagnose">
          <div className="friend-diagnose-head">
            <b>友链抓取状态（{diagnose.length} 个已通过站点）</b>
            <button type="button" onClick={() => setDiagnose(null)}>
              收起
            </button>
          </div>
          {diagnose.length === 0 ? (
            <p className="friend-diagnose-empty">还没有已通过的友链。</p>
          ) : (
            <ul>
              {diagnose.map((site) => (
                <li key={site.id} data-error={Boolean(site.fetchError)}>
                  <div className="friend-diagnose-title">
                    <b>{site.ownerName || site.siteName}</b>
                    <span>{site.siteUrl}</span>
                  </div>
                  <div className="friend-diagnose-meta">
                    <span>
                      feed：{site.feedUrl ? site.feedUrl : "未识别"}
                    </span>
                    <span>
                      已抓 {site.postCount} 条 ·{" "}
                      {site.lastFetchedAt
                        ? `上次 ${new Date(site.lastFetchedAt).toLocaleString("zh-CN")}`
                        : "还没抓过"}
                    </span>
                  </div>
                  {site.fetchError ? (
                    <p className="friend-diagnose-error">{site.fetchError}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
      <Tabs
        className="friend-tabs"
        aria-label={m.friend_links_admin_title()}
        value={status}
        onValueChange={onStatusChange}
        items={STATUSES.map((item) => ({
          value: item,
          label: {
            pending: m.friend_links_tab_pending(),
            approved: m.friend_links_tab_approved(),
            rejected: m.friend_links_tab_rejected(),
          }[item],
          count: counts[item],
        }))}
      />
      <FriendLinkReview
        key={status}
        items={items}
        busy={busy}
        loading={isPending}
        error={isError}
        emptyCopy={emptyCopy}
        search={search}
        onSearchChange={onSearchChange}
        page={page}
        onApprove={(item) => approve({ id: item.id })}
        onReject={setRejecting}
        onEdit={(item) => {
          setEditing(item);
          setFormOpen(true);
        }}
        onDelete={setDeleting}
        pagination={
          <AdminPagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={total}
            itemsPerPage={ADMIN_ITEMS_PER_PAGE}
            currentPageItemCount={items.length}
            onPageChange={onPageChange}
          />
        }
      />

      <FriendLinkFormDialog
        open={formOpen}
        link={editing}
        isSaving={isCreating || isUpdating}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={(input) => {
          if (editing) {
            update(
              { id: editing.id, ...input },
              {
                onSuccess: () => {
                  setFormOpen(false);
                  setEditing(null);
                },
              },
            );
            return;
          }
          create(input, {
            onSuccess: () => {
              setFormOpen(false);
              if (status !== "approved") {
                void navigate({
                  to: "/admin/friend-links",
                  search: { status: "approved", page: 1 },
                });
              }
            },
          });
        }}
      />

      <FriendLinkRejectDialog
        link={rejecting}
        isSaving={isRejecting}
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => {
          if (!rejecting) return;
          reject(
            { id: rejecting.id, rejectionReason: reason },
            { onSuccess: () => setRejecting(null) },
          );
        }}
      />

      <ConfirmationModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          adminDelete(
            { id: deleting.id },
            { onSuccess: () => setDeleting(null) },
          );
        }}
        title={m.friend_links_delete_title()}
        message={m.friend_links_delete_message({
          name: deleting?.siteName ?? "",
        })}
        confirmLabel={m.friend_links_delete_confirm()}
        isDanger
        isLoading={isAdminDeleting}
      />
    </div>
  );
}

import { invalidate } from "@/features/cache/public-cache";
import { approvedFriendLinks } from "@/features/friend-links/friend-links.cache";
import { publishNotificationEvent } from "@/features/notification/service/notification.publisher";
import { serverEnv } from "@/lib/env/server.env";
import { err, ok } from "@/lib/errors";
import * as FriendLinkRepo from "./data/friend-links.data";
import type {
  ApproveFriendLinkInput,
  CreateFriendLinkInput,
  DeleteFriendLinkInput,
  GetAllFriendLinksInput,
  RejectFriendLinkInput,
  SubmitFriendLinkInput,
  UpdateFriendLinkInput,
} from "./friend-links.schema";

// ============ Authed User Methods ============

export async function submitFriendLink(
  context: SessionContext & { executionCtx: ExecutionContext },
  data: SubmitFriendLinkInput,
) {
  const userId = context.session?.user.id ?? null;
  const isGuest = userId === null;

  // 游客必须提供称呼和联系邮箱（审核结果靠邮件通知，无账号邮箱可用）
  const guestName = data.ownerName?.trim() || "";
  const guestEmail = data.contactEmail?.trim() || "";
  if (isGuest && (!guestName || !guestEmail)) {
    return err({ reason: "GUEST_CONTACT_REQUIRED" });
  }

  // 游客按站点 URL 全局查重；登录用户只查自己的申请（可改自己的被拒申请）
  const existing = userId
    ? await FriendLinkRepo.getFriendLinksByUserId(context.db, userId)
    : await FriendLinkRepo.getFriendLinksBySiteUrl(context.db, data.siteUrl);
  const previous =
    !isGuest && data.id !== undefined
      ? existing.find((link) => link.id === data.id)
      : undefined;
  if (!isGuest && data.id !== undefined && !previous)
    return err({ reason: "NOT_FOUND" });
  if (previous && previous.status !== "rejected")
    return err({ reason: "INVALID_STATE" });

  const activeLinks = existing.filter(
    (link) => link.status !== "rejected" && link.id !== previous?.id,
  );
  if (activeLinks.some((link) => link.siteUrl === data.siteUrl)) {
    return err({ reason: "DUPLICATE_URL" });
  }

  const values = {
    siteName: data.siteName,
    siteUrl: data.siteUrl,
    description: data.description || "",
    logoUrl: data.logoUrl || "",
    userId,
    ownerName: isGuest ? guestName : null,
    contactEmail: isGuest ? guestEmail : null,
    status: "pending" as const,
    rejectionReason: null,
  };
  const friendLink = previous && userId
    ? await FriendLinkRepo.resubmitFriendLink(
        context.db,
        previous.id,
        userId,
        values,
      )
    : await FriendLinkRepo.insertFriendLink(context.db, values);
  if (!friendLink) return err({ reason: "INVALID_STATE" });

  const { DOMAIN } = serverEnv(context.env);
  await publishNotificationEvent(context, {
    type: "friend_link.submitted",
    data: {
      siteName: data.siteName,
      siteUrl: data.siteUrl,
      description: data.description || "",
      submitterName: context.session?.user.name || guestName,
      reviewUrl: `https://${DOMAIN}/admin/friend-links`,
    },
  });

  return ok(friendLink);
}

export async function getMyFriendLinks(context: SessionContext) {
  if (!context.session?.user.id) return [];
  return await FriendLinkRepo.getFriendLinksByUserId(
    context.db,
    context.session.user.id,
  );
}

// ============ Public Methods ============

export async function getApprovedFriendLinks(
  context: DbContext & { executionCtx: ExecutionContext },
) {
  return approvedFriendLinks.get(context, {});
}

async function invalidateCache(
  context: DbContext & { executionCtx: ExecutionContext },
) {
  await invalidate.friendLinksChanged(context);
}

export async function createFriendLink(
  context: DbContext & { executionCtx: ExecutionContext },
  data: CreateFriendLinkInput,
) {
  const friendLink = await FriendLinkRepo.insertFriendLink(context.db, {
    siteName: data.siteName,
    siteUrl: data.siteUrl,
    ownerName: data.ownerName || null,
    description: data.description,
    logoUrl: data.logoUrl,
    userId: null,
    status: "approved",
  });

  await invalidateCache(context);

  return friendLink;
}

export async function getAllFriendLinks(
  context: DbContext,
  data: GetAllFriendLinksInput,
) {
  const [items, counts, total] = await Promise.all([
    FriendLinkRepo.getAllFriendLinks(context.db, {
      search: data.search,
      offset: data.offset,
      limit: data.limit,
      status: data.status,
    }),
    FriendLinkRepo.getFriendLinkStatusCounts(context.db),
    FriendLinkRepo.getAllFriendLinksCount(context.db, data),
  ]);

  return { items, total, counts };
}

export async function approveFriendLink(
  context: DbContext & { executionCtx: ExecutionContext },
  data: ApproveFriendLinkInput,
) {
  const friendLink = await FriendLinkRepo.findFriendLinkById(
    context.db,
    data.id,
  );
  if (!friendLink) {
    return err({ reason: "NOT_FOUND" });
  }

  const updated = await FriendLinkRepo.updateFriendLink(context.db, data.id, {
    status: "approved",
    rejectionReason: null,
  });

  await invalidateCache(context);

  const recipient =
    friendLink.contactEmail ||
    (await FriendLinkRepo.getApplicantEmail(context.db, friendLink.userId));
  if (recipient) {
    const { DOMAIN } = serverEnv(context.env);
    await publishNotificationEvent(
      context,
      {
        type: "friend_link.approved",
        data: {
          siteName: friendLink.siteName,
          blogUrl: `https://${DOMAIN}`,
        },
      },
      { to: recipient },
    );
  }

  return ok(updated);
}

export async function rejectFriendLink(
  context: DbContext & { executionCtx: ExecutionContext },
  data: RejectFriendLinkInput,
) {
  const friendLink = await FriendLinkRepo.findFriendLinkById(
    context.db,
    data.id,
  );
  if (!friendLink) {
    return err({ reason: "NOT_FOUND" });
  }

  const updated = await FriendLinkRepo.updateFriendLink(context.db, data.id, {
    status: "rejected",
    rejectionReason: data.rejectionReason,
  });

  if (friendLink.status === "approved") {
    await invalidateCache(context);
  }

  const recipient =
    friendLink.contactEmail ||
    (await FriendLinkRepo.getApplicantEmail(context.db, friendLink.userId));
  if (recipient) {
    await publishNotificationEvent(
      context,
      {
        type: "friend_link.rejected",
        data: {
          siteName: friendLink.siteName,
          rejectionReason: data.rejectionReason,
        },
      },
      { to: recipient },
    );
  }

  return ok(updated);
}

export async function updateFriendLink(
  context: DbContext & { executionCtx: ExecutionContext },
  data: UpdateFriendLinkInput,
) {
  const friendLink = await FriendLinkRepo.findFriendLinkById(
    context.db,
    data.id,
  );
  if (!friendLink) {
    return err({ reason: "NOT_FOUND" });
  }

  const { id, ...updateData } = data;

  const updated = await FriendLinkRepo.updateFriendLink(
    context.db,
    id,
    updateData,
  );

  if (friendLink.status === "approved") {
    await invalidateCache(context);
  }

  return ok(updated);
}

export async function deleteFriendLink(
  context: DbContext & { executionCtx: ExecutionContext },
  data: DeleteFriendLinkInput,
) {
  const friendLink = await FriendLinkRepo.findFriendLinkById(
    context.db,
    data.id,
  );
  if (!friendLink) {
    return err({ reason: "NOT_FOUND" });
  }

  await FriendLinkRepo.deleteFriendLink(context.db, data.id);

  if (friendLink.status === "approved") {
    await invalidateCache(context);
  }

  return ok({ success: true });
}

import "server-only";

import type { Prisma } from "@prisma/client";

export const draftInclude = {
  campaign: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.GeneratedDraftInclude;

export type DraftWithCampaign = Prisma.GeneratedDraftGetPayload<{
  include: typeof draftInclude;
}>;

export function toDraftResponse(draft: DraftWithCampaign) {
  return {
    id: draft.id,
    campaignId: draft.campaignId,
    campaignName: draft.campaign?.name ?? null,
    sourcePostId: draft.sourcePostId,
    targetPlatform: draft.targetPlatform,
    draftType: draft.draftType,
    content: draft.content,
    disclosure: draft.disclosure,
    platformFitReason: draft.platformFitReason,
    hashtags: Array.isArray(draft.hashtags)
      ? draft.hashtags.filter((hashtag): hashtag is string => typeof hashtag === "string")
      : [],
    status: draft.status,
    publishedUrl: draft.publishedUrl,
    publishedAt: draft.publishedAt?.toISOString() ?? null,
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
  };
}

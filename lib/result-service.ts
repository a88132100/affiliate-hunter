import "server-only";

import type { Prisma } from "@prisma/client";

export const campaignResultInclude = {
  campaign: {
    include: {
      topic: true,
      products: {
        include: {
          product: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  },
} satisfies Prisma.CampaignResultInclude;

export type CampaignResultWithRelations = Prisma.CampaignResultGetPayload<{
  include: typeof campaignResultInclude;
}>;

export type CampaignWithOptionalResult = Prisma.CampaignGetPayload<{
  include: {
    topic: true;
    products: {
      include: {
        product: true;
      };
      orderBy: {
        createdAt: "asc";
      };
    };
    result: true;
  };
}>;

export function toCampaignResultResponse(campaign: CampaignWithOptionalResult) {
  return {
    campaignId: campaign.id,
    campaignName: campaign.name,
    topicName: campaign.topic.name,
    targetPlatform: campaign.targetPlatform,
    productNames: campaign.products.map((campaignProduct) => campaignProduct.product.name),
    clicks: campaign.result?.clicks ?? 0,
    orders: campaign.result?.orders ?? 0,
    revenue: campaign.result?.revenue ?? 0,
    commission: campaign.result?.commission ?? 0,
    note: campaign.result?.note ?? null,
    hasResult: Boolean(campaign.result),
    updatedAt: campaign.result?.updatedAt.toISOString() ?? null,
  };
}

export function toSavedCampaignResultResponse(result: CampaignResultWithRelations) {
  return {
    campaignId: result.campaignId,
    campaignName: result.campaign.name,
    topicName: result.campaign.topic.name,
    targetPlatform: result.campaign.targetPlatform,
    productNames: result.campaign.products.map((campaignProduct) => campaignProduct.product.name),
    clicks: result.clicks,
    orders: result.orders,
    revenue: result.revenue,
    commission: result.commission,
    note: result.note,
    hasResult: true,
    updatedAt: result.updatedAt.toISOString(),
  };
}

import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateSubId, parseSubIdSequence } from "@/lib/subid";

export class CampaignReferenceError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
    public readonly code = "VALIDATION_ERROR",
  ) {
    super(message);
    this.name = "CampaignReferenceError";
  }
}

export const campaignInclude = {
  topic: true,
  sourcePost: true,
  products: {
    include: {
      product: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  },
} satisfies Prisma.CampaignInclude;

export type CampaignWithRelations = Prisma.CampaignGetPayload<{
  include: typeof campaignInclude;
}>;

type ResolveCampaignReferencesInput = {
  topicId: string;
  sourcePostId?: string | null;
  productIds: string[];
};

export async function resolveCampaignReferences({
  topicId,
  sourcePostId,
  productIds,
}: ResolveCampaignReferencesInput) {
  const [topic, products, sourcePost] = await Promise.all([
    prisma.topic.findUnique({
      where: {
        id: topicId,
      },
      select: {
        id: true,
        name: true,
      },
    }),
    prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
      select: {
        id: true,
        name: true,
      },
    }),
    sourcePostId
      ? prisma.sourcePost.findUnique({
          where: {
            id: sourcePostId,
          },
          select: {
            id: true,
            topicId: true,
          },
        })
      : Promise.resolve(null),
  ]);

  if (!topic) {
    throw new CampaignReferenceError("Topic not found", 404, "NOT_FOUND");
  }

  if (sourcePostId && !sourcePost) {
    throw new CampaignReferenceError("SourcePost not found", 404, "NOT_FOUND");
  }

  if (sourcePost && sourcePost.topicId !== topic.id) {
    throw new CampaignReferenceError("SourcePost must belong to the selected Topic");
  }

  const productById = new Map(products.map((product) => [product.id, product]));
  const missingProductIds = productIds.filter((productId) => !productById.has(productId));

  if (missingProductIds.length > 0) {
    throw new CampaignReferenceError("One or more Products were not found", 404, "NOT_FOUND");
  }

  const orderedProducts = productIds.map((productId) => productById.get(productId)!);

  return {
    topic,
    sourcePost,
    products: orderedProducts,
  };
}

export async function buildCampaignSubId({
  sourcePlatform,
  targetPlatform,
  topicName,
  productName,
  existingSubId,
  date = new Date(),
}: {
  sourcePlatform: string;
  targetPlatform: string;
  topicName: string;
  productName: string;
  existingSubId?: string | null;
  date?: Date;
}) {
  const existingSequence = parseSubIdSequence(existingSubId);
  const sequence = existingSequence ?? (await nextCampaignSequence(date));

  return generateSubId({
    sourcePlatform,
    targetPlatform,
    topicName,
    productName,
    date,
    sequence,
  });
}

export function toCampaignResponse(campaign: CampaignWithRelations) {
  return {
    id: campaign.id,
    name: campaign.name,
    topicId: campaign.topicId,
    topicName: campaign.topic.name,
    sourcePostId: campaign.sourcePostId,
    sourcePostSummary: campaign.sourcePost?.summary ?? campaign.sourcePost?.content ?? null,
    sourcePlatform: campaign.sourcePlatform,
    targetPlatform: campaign.targetPlatform,
    affiliateNetwork: campaign.affiliateNetwork,
    subId: campaign.subId,
    status: campaign.status,
    productIds: campaign.products.map((campaignProduct) => campaignProduct.productId),
    productNames: campaign.products.map((campaignProduct) => campaignProduct.product.name),
    createdAt: campaign.createdAt.toISOString(),
    updatedAt: campaign.updatedAt.toISOString(),
  };
}

async function nextCampaignSequence(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const count = await prisma.campaign.count({
    where: {
      createdAt: {
        gte: start,
        lt: end,
      },
    },
  });

  return count + 1;
}

import {
  buildCampaignSubId,
  campaignInclude,
  CampaignReferenceError,
  resolveCampaignReferences,
  toCampaignResponse,
} from "@/lib/campaign-service";
import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { campaignUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const campaign = await prisma.campaign.findUnique({
      where: {
        id,
      },
      include: campaignInclude,
    });

    if (!campaign) {
      return fail("Campaign not found", 404, "NOT_FOUND");
    }

    return ok(toCampaignResponse(campaign));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load campaign"));
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = campaignUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const existing = await prisma.campaign.findUnique({
      where: {
        id,
      },
      include: campaignInclude,
    });

    if (!existing) {
      return fail("Campaign not found", 404, "NOT_FOUND");
    }

    const existingProductIds = existing.products.map((campaignProduct) => campaignProduct.productId);
    const nextProductIds = parsed.data.productIds ?? existingProductIds;
    const nextTopicId = parsed.data.topicId ?? existing.topicId;
    const nextSourcePostId =
      parsed.data.sourcePostId === undefined ? existing.sourcePostId : parsed.data.sourcePostId;
    const nextSourcePlatform = parsed.data.sourcePlatform ?? existing.sourcePlatform;
    const nextTargetPlatform = parsed.data.targetPlatform ?? existing.targetPlatform;

    const references = await resolveCampaignReferences({
      topicId: nextTopicId,
      sourcePostId: nextSourcePostId,
      productIds: nextProductIds,
    });

    const shouldRegenerateSubId =
      parsed.data.topicId !== undefined ||
      parsed.data.sourcePlatform !== undefined ||
      parsed.data.targetPlatform !== undefined ||
      parsed.data.productIds !== undefined;

    const subId = shouldRegenerateSubId
      ? await buildCampaignSubId({
          sourcePlatform: nextSourcePlatform,
          targetPlatform: nextTargetPlatform,
          topicName: references.topic.name,
          productName: references.products[0].name,
          existingSubId: existing.subId,
          date: existing.createdAt,
        })
      : existing.subId;

    const campaign = await prisma.$transaction(async (tx) => {
      await tx.campaign.update({
        where: {
          id,
        },
        data: {
          ...(parsed.data.topicId !== undefined ? { topicId: parsed.data.topicId } : {}),
          ...(parsed.data.sourcePostId !== undefined
            ? { sourcePostId: parsed.data.sourcePostId }
            : {}),
          ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
          ...(parsed.data.sourcePlatform !== undefined
            ? { sourcePlatform: parsed.data.sourcePlatform }
            : {}),
          ...(parsed.data.targetPlatform !== undefined
            ? { targetPlatform: parsed.data.targetPlatform }
            : {}),
          ...(parsed.data.affiliateNetwork !== undefined
            ? { affiliateNetwork: parsed.data.affiliateNetwork }
            : {}),
          ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
          subId,
        },
      });

      if (parsed.data.productIds !== undefined) {
        await tx.campaignProduct.deleteMany({
          where: {
            campaignId: id,
          },
        });

        await tx.campaignProduct.createMany({
          data: parsed.data.productIds.map((productId) => ({
            campaignId: id,
            productId,
          })),
        });
      }

      return tx.campaign.findUniqueOrThrow({
        where: {
          id,
        },
        include: campaignInclude,
      });
    });

    return ok(toCampaignResponse(campaign));
  } catch (error) {
    if (error instanceof CampaignReferenceError) {
      return fail(error.message, error.status, error.code);
    }

    return fail(messageFromUnknown(error, "Failed to update campaign"));
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    await prisma.campaign.delete({
      where: {
        id,
      },
    });

    return ok({ id });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to delete campaign"));
  }
}

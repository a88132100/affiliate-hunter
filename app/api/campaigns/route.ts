import {
  buildCampaignSubId,
  campaignInclude,
  CampaignReferenceError,
  resolveCampaignReferences,
  toCampaignResponse,
} from "@/lib/campaign-service";
import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { getCampaigns } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { campaignCreateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getCampaigns();
    return ok(result.data);
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load campaigns"));
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = campaignCreateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const references = await resolveCampaignReferences({
      topicId: parsed.data.topicId,
      sourcePostId: parsed.data.sourcePostId,
      productIds: parsed.data.productIds,
    });

    const subId = await buildCampaignSubId({
      sourcePlatform: parsed.data.sourcePlatform,
      targetPlatform: parsed.data.targetPlatform,
      topicName: references.topic.name,
      productName: references.products[0].name,
    });

    const campaign = await prisma.$transaction(async (tx) => {
      const created = await tx.campaign.create({
        data: {
          topicId: parsed.data.topicId,
          sourcePostId: parsed.data.sourcePostId ?? null,
          name: parsed.data.name,
          sourcePlatform: parsed.data.sourcePlatform,
          targetPlatform: parsed.data.targetPlatform,
          affiliateNetwork: parsed.data.affiliateNetwork,
          status: parsed.data.status,
          subId,
        },
      });

      await tx.campaignProduct.createMany({
        data: parsed.data.productIds.map((productId) => ({
          campaignId: created.id,
          productId,
        })),
      });

      return tx.campaign.findUniqueOrThrow({
        where: {
          id: created.id,
        },
        include: campaignInclude,
      });
    });

    return ok(toCampaignResponse(campaign), { status: 201 });
  } catch (error) {
    if (error instanceof CampaignReferenceError) {
      return fail(error.message, error.status, error.code);
    }

    return fail(messageFromUnknown(error, "Failed to create campaign"));
  }
}

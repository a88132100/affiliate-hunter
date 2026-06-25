import { generatePlatformDrafts, InvalidAIDraftsError } from "@/lib/ai-drafts";
import { campaignInclude } from "@/lib/campaign-service";
import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { draftInclude, toDraftResponse } from "@/lib/draft-service";
import {
  OpenAIConfigurationError,
  OpenAIRequestError,
} from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { draftGenerateRequestSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = draftGenerateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const campaign = await prisma.campaign.findUnique({
      where: {
        id: parsed.data.campaignId,
      },
      include: campaignInclude,
    });

    if (!campaign) {
      return fail("Campaign not found", 404, "NOT_FOUND");
    }

    if (campaign.products.length === 0) {
      return fail("Campaign must bind at least one Product before draft generation", 400, "VALIDATION_ERROR");
    }

    const result = await generatePlatformDrafts(campaign);

    const savedDrafts = await prisma.$transaction(async (tx) => {
      const created = [];

      for (const draft of result.drafts) {
        const saved = await tx.generatedDraft.create({
          data: {
            campaignId: campaign.id,
            sourcePostId: campaign.sourcePostId,
            targetPlatform: campaign.targetPlatform,
            draftType: draft.draftType,
            content: draft.content,
            disclosure: draft.disclosure,
            platformFitReason: draft.platformFitReason,
            hashtags: draft.hashtags,
            status: "draft",
          },
          include: draftInclude,
        });

        created.push(saved);
      }

      return created;
    });

    return ok(savedDrafts.map(toDraftResponse), { status: 201 });
  } catch (error) {
    if (error instanceof InvalidAIDraftsError) {
      return fail(
        "AI draft output failed validation. Nothing was written to the database.",
        502,
        "AI_VALIDATION_ERROR",
      );
    }

    if (error instanceof OpenAIConfigurationError) {
      return fail(error.message, 503, "OPENAI_CONFIGURATION_ERROR");
    }

    if (error instanceof OpenAIRequestError) {
      return fail(error.message, 502, "OPENAI_REQUEST_ERROR");
    }

    return fail(messageFromUnknown(error, "Failed to generate drafts"));
  }
}

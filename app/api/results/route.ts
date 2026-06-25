import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { getCampaignResults } from "@/lib/data";
import {
  campaignResultInclude,
  toSavedCampaignResultResponse,
} from "@/lib/result-service";
import { prisma } from "@/lib/prisma";
import { campaignResultUpsertSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getCampaignResults();
    return ok(result.data);
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load campaign results"));
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = campaignResultUpsertSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const campaign = await prisma.campaign.findUnique({
      where: {
        id: parsed.data.campaignId,
      },
      select: {
        id: true,
      },
    });

    if (!campaign) {
      return fail("Campaign not found", 404, "NOT_FOUND");
    }

    const existing = await prisma.campaignResult.findUnique({
      where: {
        campaignId: parsed.data.campaignId,
      },
      select: {
        id: true,
      },
    });

    const result = await prisma.campaignResult.upsert({
      where: {
        campaignId: parsed.data.campaignId,
      },
      create: {
        campaignId: parsed.data.campaignId,
        clicks: parsed.data.clicks,
        orders: parsed.data.orders,
        revenue: parsed.data.revenue,
        commission: parsed.data.commission,
        note: parsed.data.note ?? null,
      },
      update: {
        clicks: parsed.data.clicks,
        orders: parsed.data.orders,
        revenue: parsed.data.revenue,
        commission: parsed.data.commission,
        note: parsed.data.note ?? null,
      },
      include: campaignResultInclude,
    });

    return ok(toSavedCampaignResultResponse(result), { status: existing ? 200 : 201 });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to save campaign result"));
  }
}

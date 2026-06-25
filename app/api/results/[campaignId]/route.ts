import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import {
  campaignResultInclude,
  toCampaignResultResponse,
  toSavedCampaignResultResponse,
} from "@/lib/result-service";
import { prisma } from "@/lib/prisma";
import { campaignResultUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    campaignId: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { campaignId } = await context.params;
    const campaign = await prisma.campaign.findUnique({
      where: {
        id: campaignId,
      },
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
        result: true,
      },
    });

    if (!campaign) {
      return fail("Campaign not found", 404, "NOT_FOUND");
    }

    return ok(toCampaignResultResponse(campaign));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load campaign result"));
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { campaignId } = await context.params;
    const body = await request.json();
    const parsed = campaignResultUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const campaign = await prisma.campaign.findUnique({
      where: {
        id: campaignId,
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
        campaignId,
      },
      select: {
        id: true,
      },
    });

    const result = await prisma.campaignResult.upsert({
      where: {
        campaignId,
      },
      create: {
        campaignId,
        clicks: parsed.data.clicks ?? 0,
        orders: parsed.data.orders ?? 0,
        revenue: parsed.data.revenue ?? 0,
        commission: parsed.data.commission ?? 0,
        note: parsed.data.note ?? null,
      },
      update: {
        ...(parsed.data.clicks !== undefined ? { clicks: parsed.data.clicks } : {}),
        ...(parsed.data.orders !== undefined ? { orders: parsed.data.orders } : {}),
        ...(parsed.data.revenue !== undefined ? { revenue: parsed.data.revenue } : {}),
        ...(parsed.data.commission !== undefined
          ? { commission: parsed.data.commission }
          : {}),
        ...(parsed.data.note !== undefined ? { note: parsed.data.note } : {}),
      },
      include: campaignResultInclude,
    });

    return ok(toSavedCampaignResultResponse(result), { status: existing ? 200 : 201 });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to update campaign result"));
  }
}

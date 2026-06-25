import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { topicUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toTopicResponse(topic: {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    sourcePosts: number;
    campaigns: number;
  };
}) {
  return {
    id: topic.id,
    name: topic.name,
    description: topic.description,
    sourcePostCount: topic._count.sourcePosts,
    campaignCount: topic._count.campaigns,
    createdAt: topic.createdAt.toISOString(),
    updatedAt: topic.updatedAt.toISOString(),
  };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const topic = await prisma.topic.findUnique({
      where: {
        id,
      },
      include: {
        _count: {
          select: {
            sourcePosts: true,
            campaigns: true,
          },
        },
      },
    });

    if (!topic) {
      return fail("找不到指定主題", 404, "NOT_FOUND");
    }

    return ok(toTopicResponse(topic));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load topic"));
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = topicUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const topic = await prisma.topic.update({
      where: {
        id,
      },
      data: parsed.data,
      include: {
        _count: {
          select: {
            sourcePosts: true,
            campaigns: true,
          },
        },
      },
    });

    return ok(toTopicResponse(topic));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to update topic"));
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    await prisma.topic.delete({
      where: {
        id,
      },
    });

    return ok({ id });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to delete topic"));
  }
}

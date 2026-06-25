import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { topicCreateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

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

export async function GET() {
  try {
    const topics = await prisma.topic.findMany({
      include: {
        _count: {
          select: {
            sourcePosts: true,
            campaigns: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return ok(topics.map(toTopicResponse));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load topics"));
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = topicCreateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const topic = await prisma.topic.create({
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

    return ok(toTopicResponse(topic), { status: 201 });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to create topic"));
  }
}

import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { calculateHotScore } from "@/lib/scoring";
import { normalizeSourcePostInput, sourcePostUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function toSourcePostResponse(post: {
  id: string;
  topicId: string;
  platform: string;
  authorName: string | null;
  authorHandle: string | null;
  postUrl: string | null;
  content: string;
  summary: string | null;
  likes: number;
  replies: number;
  reposts: number;
  views: number | null;
  hotScore: number;
  commerceScore: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  topic: {
    id: string;
    name: string;
  };
  analysis: {
    hookType: string | null;
    audience: string | null;
    painPoint: string | null;
    emotion: string | null;
    viralReason: string | null;
    commercePotential: string | null;
    productKeywords: unknown;
    suggestedAngles: unknown;
    riskNotes: string | null;
  } | null;
}) {
  return {
    id: post.id,
    topicId: post.topicId,
    topicName: post.topic.name,
    sourcePlatform: post.platform,
    platform: post.platform,
    authorName: post.authorName,
    authorHandle: post.authorHandle,
    postUrl: post.postUrl,
    content: post.content,
    summary: post.summary,
    likes: post.likes,
    replies: post.replies,
    reposts: post.reposts,
    views: post.views,
    hotScore: post.hotScore,
    commerceScore: post.commerceScore,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    analysis: post.analysis,
  };
}

const sourcePostInclude = {
  topic: {
    select: {
      id: true,
      name: true,
    },
  },
  analysis: {
    select: {
      hookType: true,
      audience: true,
      painPoint: true,
      emotion: true,
      viralReason: true,
      commercePotential: true,
      productKeywords: true,
      suggestedAngles: true,
      riskNotes: true,
    },
  },
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const post = await prisma.sourcePost.findUnique({
      where: {
        id,
      },
      include: sourcePostInclude,
    });

    if (!post) {
      return fail("找不到指定熱門內容", 404, "NOT_FOUND");
    }

    return ok(toSourcePostResponse(post));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load source post"));
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = normalizeSourcePostInput(await request.json());
    const parsed = sourcePostUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

    const existing = await prisma.sourcePost.findUnique({
      where: {
        id,
      },
      select: {
        likes: true,
        replies: true,
        reposts: true,
      },
    });

    if (!existing) {
      return fail("找不到指定熱門內容", 404, "NOT_FOUND");
    }

    if (parsed.data.topicId) {
      const topic = await prisma.topic.findUnique({
        where: {
          id: parsed.data.topicId,
        },
        select: {
          id: true,
        },
      });

      if (!topic) {
        return fail("找不到指定主題", 404, "NOT_FOUND");
      }
    }

    const likes = parsed.data.likes ?? existing.likes;
    const replies = parsed.data.replies ?? existing.replies;
    const reposts = parsed.data.reposts ?? existing.reposts;

    const post = await prisma.sourcePost.update({
      where: {
        id,
      },
      data: {
        ...parsed.data,
        publishedAt:
          parsed.data.publishedAt === undefined
            ? undefined
            : parsed.data.publishedAt
              ? new Date(parsed.data.publishedAt)
              : null,
        hotScore: calculateHotScore(likes, replies, reposts),
      },
      include: sourcePostInclude,
    });

    return ok(toSourcePostResponse(post));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to update source post"));
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    await prisma.sourcePost.delete({
      where: {
        id,
      },
    });

    return ok({ id });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to delete source post"));
  }
}

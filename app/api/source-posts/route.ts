import { NextRequest } from "next/server";
import { fail, messageFromUnknown, messageFromZodError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { calculateHotScore } from "@/lib/scoring";
import { sourcePlatforms } from "@/lib/platform-rules";
import { normalizeSourcePostInput, sourcePostCreateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

const sourcePlatformSet = new Set<string>(sourcePlatforms);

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

export async function GET(request: NextRequest) {
  try {
    const topicId = request.nextUrl.searchParams.get("topicId") ?? undefined;
    const sourcePlatform =
      request.nextUrl.searchParams.get("sourcePlatform") ??
      request.nextUrl.searchParams.get("platform") ??
      undefined;
    const sort = request.nextUrl.searchParams.get("sort") ?? "hotScoreDesc";

    if (sourcePlatform && sourcePlatform !== "all" && !sourcePlatformSet.has(sourcePlatform)) {
      return fail("SourcePost platform 必須是支援平台之一", 400, "VALIDATION_ERROR");
    }

    const orderBy =
      sort === "hotScoreAsc"
        ? { hotScore: "asc" as const }
        : sort === "createdAtDesc"
          ? { createdAt: "desc" as const }
          : { hotScore: "desc" as const };

    const posts = await prisma.sourcePost.findMany({
      where: {
        ...(topicId ? { topicId } : {}),
        ...(sourcePlatform && sourcePlatform !== "all" ? { platform: sourcePlatform } : {}),
      },
      include: {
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
      },
      orderBy,
    });

    return ok(posts.map(toSourcePostResponse));
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to load source posts"));
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = normalizeSourcePostInput(await request.json());
    const parsed = sourcePostCreateSchema.safeParse(body);

    if (!parsed.success) {
      return fail(messageFromZodError(parsed.error), 400, "VALIDATION_ERROR");
    }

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

    const post = await prisma.sourcePost.create({
      data: {
        topicId: parsed.data.topicId,
        platform: parsed.data.platform,
        authorName: parsed.data.authorName ?? null,
        authorHandle: parsed.data.authorHandle ?? null,
        postUrl: parsed.data.postUrl ?? null,
        content: parsed.data.content,
        summary: parsed.data.summary ?? null,
        likes: parsed.data.likes,
        replies: parsed.data.replies,
        reposts: parsed.data.reposts,
        views: parsed.data.views ?? null,
        hotScore: calculateHotScore(parsed.data.likes, parsed.data.replies, parsed.data.reposts),
        publishedAt: parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : null,
      },
      include: {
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
      },
    });

    return ok(toSourcePostResponse(post), { status: 201 });
  } catch (error) {
    return fail(messageFromUnknown(error, "Failed to create source post"));
  }
}

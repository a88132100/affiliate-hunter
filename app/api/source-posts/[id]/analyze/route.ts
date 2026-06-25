import { fail, messageFromUnknown, ok } from "@/lib/api-response";
import { analyzeSourcePost, InvalidAIAnalysisError } from "@/lib/ai-analysis";
import {
  OpenAIConfigurationError,
  OpenAIRequestError,
} from "@/lib/openai";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type SavedAnalysis = {
  id: string;
  sourcePostId: string;
  hookType: string | null;
  audience: string | null;
  painPoint: string | null;
  emotion: string | null;
  viralReason: string | null;
  commercePotential: string | null;
  commerceScore: number;
  productKeywords: unknown;
  suggestedAngles: unknown;
  riskNotes: string | null;
  updatedAt: Date;
};

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const post = await prisma.sourcePost.findUnique({
      where: {
        id,
      },
      include: {
        topic: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!post) {
      return fail("Source post not found.", 404, "NOT_FOUND");
    }

    const analysis = await analyzeSourcePost({
      topicName: post.topic.name,
      sourcePlatform: post.platform,
      authorName: post.authorName,
      authorHandle: post.authorHandle,
      content: post.content,
      summary: post.summary,
      likes: post.likes,
      replies: post.replies,
      reposts: post.reposts,
      views: post.views,
      hotScore: post.hotScore,
    });

    const saved = await prisma.$transaction(async (tx) => {
      const savedAnalysis = await tx.postAnalysis.upsert({
        where: {
          sourcePostId: post.id,
        },
        create: {
          sourcePostId: post.id,
          hookType: analysis.hookType,
          audience: analysis.audience,
          painPoint: analysis.painPoint,
          emotion: analysis.emotion,
          viralReason: analysis.viralReason,
          commercePotential: analysis.commercePotential,
          commerceScore: analysis.commerceScore,
          productKeywords: analysis.productKeywords,
          suggestedAngles: analysis.suggestedAngles,
          riskNotes: analysis.riskNotes,
          rawJson: analysis,
        },
        update: {
          hookType: analysis.hookType,
          audience: analysis.audience,
          painPoint: analysis.painPoint,
          emotion: analysis.emotion,
          viralReason: analysis.viralReason,
          commercePotential: analysis.commercePotential,
          commerceScore: analysis.commerceScore,
          productKeywords: analysis.productKeywords,
          suggestedAngles: analysis.suggestedAngles,
          riskNotes: analysis.riskNotes,
          rawJson: analysis,
        },
      });

      const updatedPost = await tx.sourcePost.update({
        where: {
          id: post.id,
        },
        data: {
          commerceScore: analysis.commerceScore,
        },
        select: {
          id: true,
          commerceScore: true,
        },
      });

      return {
        analysis: savedAnalysis,
        sourcePost: updatedPost,
      };
    });

    return ok({
      sourcePostId: post.id,
      commerceScore: saved.sourcePost.commerceScore,
      analysis: toAnalysisResponse(saved.analysis),
    });
  } catch (error) {
    if (error instanceof InvalidAIAnalysisError) {
      return fail(
        "AI analysis output failed validation. Nothing was written to the database.",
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

    return fail(messageFromUnknown(error, "Failed to analyze source post"));
  }
}

function toAnalysisResponse(analysis: SavedAnalysis) {
  return {
    id: analysis.id,
    sourcePostId: analysis.sourcePostId,
    hookType: analysis.hookType,
    audience: analysis.audience,
    painPoint: analysis.painPoint,
    emotion: analysis.emotion,
    viralReason: analysis.viralReason,
    commercePotential: analysis.commercePotential,
    commerceScore: analysis.commerceScore,
    productKeywords: stringArrayFromJson(analysis.productKeywords),
    suggestedAngles: stringArrayFromJson(analysis.suggestedAngles),
    riskNotes: analysis.riskNotes,
    updatedAt: analysis.updatedAt.toISOString(),
  };
}

function stringArrayFromJson(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

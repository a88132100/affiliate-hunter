import "server-only";

import {
  postAnalysisResultSchema,
  type PostAnalysisResult,
} from "@/lib/validators";
import { createStructuredResponse } from "@/lib/openai";

type AnalyzeSourcePostInput = {
  topicName: string;
  sourcePlatform: string;
  authorName: string | null;
  authorHandle: string | null;
  content: string;
  summary: string | null;
  likes: number;
  replies: number;
  reposts: number;
  views: number | null;
  hotScore: number;
};

export class InvalidAIAnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidAIAnalysisError";
  }
}

const postAnalysisJsonSchema = {
  type: "object",
  properties: {
    hookType: {
      type: "string",
      description: "The main hook pattern that made the source post noticeable.",
    },
    audience: {
      type: "string",
      description: "The likely audience segment in Traditional Chinese.",
    },
    painPoint: {
      type: "string",
      description: "The practical pain point, desire, or job to be done.",
    },
    emotion: {
      type: "string",
      description: "The emotion driving engagement.",
    },
    viralReason: {
      type: "string",
      description: "Why this post can spread or get replies.",
    },
    commercePotential: {
      type: "string",
      description: "Natural affiliate/product-fit reasoning without guaranteed claims.",
    },
    commerceScore: {
      type: "number",
      minimum: 0,
      maximum: 100,
      description: "Affiliate commerce potential score from 0 to 100.",
    },
    productKeywords: {
      type: "array",
      minItems: 1,
      maxItems: 8,
      items: {
        type: "string",
      },
      description: "Product search keywords or product categories.",
    },
    suggestedAngles: {
      type: "array",
      minItems: 1,
      maxItems: 5,
      items: {
        type: "string",
      },
      description: "Compliant content angles for later human review.",
    },
    riskNotes: {
      type: "string",
      description: "Compliance or claim risks. Use 'No major risk found.' when appropriate.",
    },
  },
  required: [
    "hookType",
    "audience",
    "painPoint",
    "emotion",
    "viralReason",
    "commercePotential",
    "commerceScore",
    "productKeywords",
    "suggestedAngles",
    "riskNotes",
  ],
  additionalProperties: false,
};

export async function analyzeSourcePost(
  post: AnalyzeSourcePostInput,
): Promise<PostAnalysisResult> {
  const outputText = await createStructuredResponse({
    schemaName: "source_post_analysis",
    schema: postAnalysisJsonSchema,
    input: [
      {
        role: "system",
        content: [
          "You analyze manually entered social content for affiliate decision support.",
          "Return concise Traditional Chinese.",
          "Do not draft posts, do not promise guaranteed sales or revenue, and do not make medical or absolute claims.",
          "Prefer practical, low-risk product-fit observations.",
        ].join(" "),
      },
      {
        role: "user",
        content: [
          `Topic: ${post.topicName}`,
          `Source platform: ${post.sourcePlatform}`,
          `Author: ${post.authorName ?? "unknown"} (${post.authorHandle ?? "unknown"})`,
          `Metrics: likes=${post.likes}, replies=${post.replies}, reposts=${post.reposts}, views=${post.views ?? 0}, hotScore=${post.hotScore}`,
          `Summary: ${post.summary ?? "none"}`,
          "Content:",
          post.content,
        ].join("\n"),
      },
    ],
  });

  const parsedJson = parseJson(outputText);
  const parsed = postAnalysisResultSchema.safeParse(parsedJson);

  if (!parsed.success) {
    throw new InvalidAIAnalysisError(
      parsed.error.issues.map((issue) => issue.message).join("; "),
    );
  }

  return parsed.data;
}

function parseJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new InvalidAIAnalysisError("AI returned invalid JSON.");
  }
}

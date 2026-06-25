import "server-only";

import type { CampaignWithRelations } from "@/lib/campaign-service";
import { createStructuredResponse } from "@/lib/openai";
import { platformRules } from "@/lib/platform-rules";
import {
  generatedDraftResultSchema,
  type GeneratedDraftResult,
} from "@/lib/validators";

export const defaultAffiliateDisclosure =
  "\u672c\u6587\u5305\u542b\u806f\u76df\u884c\u92b7\u9023\u7d50\uff1b\u82e5\u4f60\u900f\u904e\u9023\u7d50\u8cfc\u8cb7\uff0c\u6211\u53ef\u80fd\u53d6\u5f97\u5206\u6f64\uff0c\u4f46\u4e0d\u5f71\u97ff\u4f60\u7684\u8cfc\u8cb7\u50f9\u683c\u3002";

export class InvalidAIDraftsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidAIDraftsError";
  }
}

const generatedDraftsJsonSchema = {
  type: "object",
  properties: {
    drafts: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          draftType: {
            type: "string",
            description: "Short draft format label, for example story, checklist, comparison, or soft CTA.",
          },
          content: {
            type: "string",
            description: "The platform-adapted draft body in Traditional Chinese.",
          },
          disclosure: {
            type: "string",
            description: "Affiliate disclosure shown separately from the draft body.",
          },
          platformFitReason: {
            type: "string",
            description: "Why this draft fits the target platform rules.",
          },
          hashtags: {
            type: "array",
            maxItems: 8,
            items: {
              type: "string",
            },
            description: "Optional platform-friendly hashtags without # prefix.",
          },
        },
        required: [
          "draftType",
          "content",
          "disclosure",
          "platformFitReason",
          "hashtags",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["drafts"],
  additionalProperties: false,
};

export async function generatePlatformDrafts(
  campaign: CampaignWithRelations,
): Promise<GeneratedDraftResult> {
  const targetPlatform =
    campaign.targetPlatform in platformRules
      ? campaign.targetPlatform
      : "other";
  const platform = platformRules[targetPlatform as keyof typeof platformRules];
  const products = campaign.products.map(({ product }) => ({
    name: product.name,
    category: product.category,
    keywords: Array.isArray(product.keywords) ? product.keywords : [],
    price: product.price,
    note: product.note,
    affiliateNetwork: product.affiliateNetwork,
  }));

  const outputText = await createStructuredResponse({
    schemaName: "platform_drafts",
    schema: generatedDraftsJsonSchema,
    maxOutputTokens: 2600,
    input: [
      {
        role: "system",
        content: [
          "You generate exactly three affiliate-content drafts for human review.",
          "Return Traditional Chinese.",
          "Do not auto-post, do not imply the content is already published, and do not include instructions to bypass platform rules.",
          "Avoid guaranteed sales, guaranteed results, medical claims, investment claims, urgency manipulation, or must-buy language.",
          "Every draft must include a separate affiliate disclosure field.",
        ].join(" "),
      },
      {
        role: "user",
        content: [
          `Campaign: ${campaign.name}`,
          `Topic: ${campaign.topic.name}`,
          `sourcePlatform: ${campaign.sourcePlatform}`,
          `targetPlatform: ${campaign.targetPlatform}`,
          `affiliateNetwork: ${campaign.affiliateNetwork}`,
          `Sub ID: ${campaign.subId}`,
          "",
          "Target platform rules:",
          `Label: ${platform.label}`,
          `Style: ${platform.style}`,
          `Formats: ${platform.formats.join(", ")}`,
          `Length hint: ${platform.maxLengthHint}`,
          "",
          "Source post:",
          campaign.sourcePost
            ? campaign.sourcePost.summary ?? campaign.sourcePost.content
            : "No source post is bound to this campaign.",
          "",
          "Products:",
          JSON.stringify(products, null, 2),
          "",
          `Disclosure to use exactly or adapt only minimally: ${defaultAffiliateDisclosure}`,
          "Generate three distinct drafts. Keep content useful, natural, and review-ready.",
        ].join("\n"),
      },
    ],
  });

  const parsedJson = parseJson(outputText);
  const parsed = generatedDraftResultSchema.safeParse(parsedJson);

  if (!parsed.success) {
    throw new InvalidAIDraftsError(
      parsed.error.issues.map((issue) => issue.message).join("; "),
    );
  }

  return {
    drafts: parsed.data.drafts.map((draft) => ({
      ...draft,
      disclosure: draft.disclosure.trim() || defaultAffiliateDisclosure,
    })),
  };
}

function parseJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new InvalidAIDraftsError("AI returned invalid JSON.");
  }
}

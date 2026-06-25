import { z } from "zod";
import {
  affiliateNetworks,
  sourcePlatforms,
  targetPlatforms,
} from "@/lib/platform-rules";

const emptyStringToNull = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return null;
  }

  return value;
};

const optionalNullableText = z.preprocess(
  emptyStringToNull,
  z.string().trim().nullable().optional(),
);

const optionalNullableUrl = z.preprocess(
  emptyStringToNull,
  z.string().trim().url("Invalid URL").nullable().optional(),
);

const nonNegativeInt = z.coerce.number().int("Must be an integer").min(0, "Must be 0 or greater");

const optionalNullableNonNegativeInt = z.preprocess(
  emptyStringToNull,
  z.union([nonNegativeInt, z.null()]).optional(),
);

const optionalNullableDateString = z.preprocess(
  emptyStringToNull,
  z
    .string()
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date")
    .nullable()
    .optional(),
);

export const sourcePlatformSchema = z.enum(sourcePlatforms, {
  message: "SourcePost platform is not supported",
});

export const targetPlatformSchema = z.enum(targetPlatforms, {
  message: "Target platform is not supported",
});

export const affiliateNetworkSchema = z.enum(affiliateNetworks, {
  message: "Affiliate network is not supported",
});

export const topicCreateSchema = z.object({
  name: z.string().trim().min(1, "Topic name is required"),
  description: optionalNullableText,
});

export const topicUpdateSchema = z
  .object({
    name: z.string().trim().min(1, "Topic name is required").optional(),
    description: optionalNullableText,
  })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one topic field to update");

export const sourcePostCreateSchema = z.object({
  topicId: z.string().trim().min(1, "Topic is required"),
  platform: sourcePlatformSchema.default("manual"),
  authorName: optionalNullableText,
  authorHandle: optionalNullableText,
  postUrl: optionalNullableUrl,
  content: z.string().trim().min(1, "SourcePost content is required"),
  summary: optionalNullableText,
  likes: nonNegativeInt.default(0),
  replies: nonNegativeInt.default(0),
  reposts: nonNegativeInt.default(0),
  views: optionalNullableNonNegativeInt,
  publishedAt: optionalNullableDateString,
});

export const sourcePostUpdateSchema = z
  .object({
    topicId: z.string().trim().min(1, "Topic is required").optional(),
    platform: sourcePlatformSchema.optional(),
    authorName: optionalNullableText,
    authorHandle: optionalNullableText,
    postUrl: optionalNullableUrl,
    content: z.string().trim().min(1, "SourcePost content is required").optional(),
    summary: optionalNullableText,
    likes: nonNegativeInt.optional(),
    replies: nonNegativeInt.optional(),
    reposts: nonNegativeInt.optional(),
    views: optionalNullableNonNegativeInt,
    publishedAt: optionalNullableDateString,
  })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one source post field to update");

export function normalizeSourcePostInput(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return input;
  }

  const record = input as Record<string, unknown>;

  if (!("platform" in record) && "sourcePlatform" in record) {
    return {
      ...record,
      platform: record.sourcePlatform,
    };
  }

  return record;
}

const optionalNullableNumber = z.preprocess(
  emptyStringToNull,
  z.union([z.coerce.number().min(0), z.null()]).optional(),
);

const keywordArray = z.preprocess((value) => {
  if (typeof value === "string") {
    return value
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean);
  }

  return value;
}, z.array(z.string().trim().min(1)).default([]));

const productIdArray = z.array(z.string().trim().min(1)).min(1, "Select at least one product");

export const productCreateSchema = z.object({
  name: z.string().trim().min(1, "Product name is required"),
  category: optionalNullableText,
  keywords: keywordArray,
  shopeeUrl: optionalNullableUrl,
  affiliateUrl: optionalNullableUrl,
  affiliateNetwork: affiliateNetworkSchema.default("shopee"),
  price: optionalNullableNumber,
  estimatedRate: optionalNullableNumber,
  note: optionalNullableText,
  isActive: z.boolean().default(true),
});

export const productUpdateSchema = productCreateSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one product field to update",
);

export const campaignStatusSchema = z.enum(["draft", "active", "paused", "archived"], {
  message: "Campaign status must be draft, active, paused, or archived",
});

export const campaignCreateSchema = z.object({
  topicId: z.string().trim().min(1, "Topic is required"),
  sourcePostId: optionalNullableText,
  name: z.string().trim().min(1, "Campaign name is required"),
  sourcePlatform: sourcePlatformSchema.default("manual"),
  targetPlatform: targetPlatformSchema.default("threads"),
  affiliateNetwork: affiliateNetworkSchema.default("shopee"),
  status: campaignStatusSchema.default("draft"),
  productIds: productIdArray,
});

export const campaignUpdateSchema = z
  .object({
    topicId: z.string().trim().min(1, "Topic is required").optional(),
    sourcePostId: optionalNullableText,
    name: z.string().trim().min(1, "Campaign name is required").optional(),
    sourcePlatform: sourcePlatformSchema.optional(),
    targetPlatform: targetPlatformSchema.optional(),
    affiliateNetwork: affiliateNetworkSchema.optional(),
    status: campaignStatusSchema.optional(),
    productIds: productIdArray.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one campaign field to update");

export const draftGenerateRequestSchema = z.object({
  campaignId: z.string().trim().min(1, "Campaign is required"),
});

export const draftStatusSchema = z.enum(["draft", "edited", "published", "archived"], {
  message: "Draft status must be draft, edited, published, or archived",
});

const draftText = z.string().trim().min(1).max(2000);

export const generatedDraftResultSchema = z.object({
  drafts: z
    .array(
      z.object({
        draftType: z.string().trim().min(1).max(80),
        content: draftText,
        disclosure: z.string().trim().min(1).max(300),
        platformFitReason: z.string().trim().min(1).max(500),
        hashtags: z.array(z.string().trim().min(1).max(40)).max(8),
      }),
    )
    .length(3, "AI must return exactly 3 drafts"),
});

export const draftUpdateSchema = z
  .object({
    content: draftText.optional(),
    status: draftStatusSchema.optional(),
    publishedUrl: optionalNullableUrl,
  })
  .refine((data) => Object.keys(data).length > 0, "Provide at least one draft field to update");

const resultAmount = z.coerce.number().min(0, "Must be 0 or greater");

const campaignResultMetricsSchema = z.object({
  clicks: nonNegativeInt.default(0),
  orders: nonNegativeInt.default(0),
  revenue: resultAmount.default(0),
  commission: resultAmount.default(0),
  note: optionalNullableText,
});

export const campaignResultUpsertSchema = campaignResultMetricsSchema.extend({
  campaignId: z.string().trim().min(1, "Campaign is required"),
});

export const campaignResultUpdateSchema = campaignResultMetricsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Provide at least one result field to update");

export type TopicCreateInput = z.infer<typeof topicCreateSchema>;
export type TopicUpdateInput = z.infer<typeof topicUpdateSchema>;
export type SourcePostCreateInput = z.infer<typeof sourcePostCreateSchema>;
export type SourcePostUpdateInput = z.infer<typeof sourcePostUpdateSchema>;
export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type CampaignCreateInput = z.infer<typeof campaignCreateSchema>;
export type CampaignUpdateInput = z.infer<typeof campaignUpdateSchema>;
export type DraftGenerateRequestInput = z.infer<typeof draftGenerateRequestSchema>;
export type DraftUpdateInput = z.infer<typeof draftUpdateSchema>;
export type GeneratedDraftResult = z.infer<typeof generatedDraftResultSchema>;
export type CampaignResultUpsertInput = z.infer<typeof campaignResultUpsertSchema>;
export type CampaignResultUpdateInput = z.infer<typeof campaignResultUpdateSchema>;

const analysisText = z.string().trim().min(1).max(500);

export const postAnalysisResultSchema = z.object({
  hookType: analysisText.max(120),
  audience: analysisText.max(180),
  painPoint: analysisText.max(220),
  emotion: analysisText.max(120),
  viralReason: analysisText.max(320),
  commercePotential: analysisText.max(320),
  commerceScore: z.coerce.number().min(0).max(100),
  productKeywords: z.array(analysisText.max(60)).min(1).max(8),
  suggestedAngles: z.array(analysisText.max(180)).min(1).max(5),
  riskNotes: analysisText.max(320),
});

export type PostAnalysisResult = z.infer<typeof postAnalysisResultSchema>;

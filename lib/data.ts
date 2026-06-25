import { prisma } from "@/lib/prisma";
import {
  fallbackDashboard,
  fallbackProducts,
  fallbackSourcePosts,
  fallbackTopics,
} from "@/lib/fallback-data";
import { toCampaignResultResponse } from "@/lib/result-service";

type DataSource = "database" | "fallback";

export type SourcePostAnalysisView = {
  hookType: string | null;
  audience: string | null;
  painPoint: string | null;
  emotion: string | null;
  viralReason: string | null;
  commercePotential: string | null;
  commerceScore: number;
  productKeywords: string[];
  suggestedAngles: string[];
  riskNotes: string | null;
};

export type SourcePostListItem = Omit<(typeof fallbackSourcePosts)[number], "analysis"> & {
  analysis: SourcePostAnalysisView;
};

export type ProductListItem = {
  id: string;
  name: string;
  category: string;
  keywords: string[];
  shopeeUrl: string | null;
  affiliateUrl: string | null;
  affiliateNetwork: string;
  price: number;
  estimatedRate: number;
  note: string | null;
  isActive: boolean;
};

export type CampaignListItem = {
  id: string;
  name: string;
  topicId: string;
  topicName: string;
  sourcePostId: string | null;
  sourcePostSummary: string | null;
  sourcePlatform: string;
  targetPlatform: string;
  affiliateNetwork: string;
  subId: string;
  status: string;
  productIds: string[];
  productNames: string[];
  createdAt: string;
  updatedAt: string;
};

export type DraftListItem = {
  id: string;
  campaignId: string | null;
  campaignName: string | null;
  sourcePostId: string | null;
  targetPlatform: string;
  draftType: string;
  content: string;
  disclosure: string;
  platformFitReason: string | null;
  hashtags: string[];
  status: string;
  publishedUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CampaignResultListItem = {
  campaignId: string;
  campaignName: string;
  topicName: string;
  targetPlatform: string;
  productNames: string[];
  clicks: number;
  orders: number;
  revenue: number;
  commission: number;
  note: string | null;
  hasResult: boolean;
  updatedAt: string | null;
};

type RankingRow = {
  name: string;
  value: number;
};

export type DashboardData = {
  totals: {
    postCount: number;
    clicks: number;
    orders: number;
    revenue: number;
    commission: number;
    averageConversionRate: number;
    averageRevenuePerPost: number;
  };
  topTopics: RankingRow[];
  topProducts: RankingRow[];
  topTargetPlatforms: RankingRow[];
  topDraftTypes: RankingRow[];
  trafficNoOrders: RankingRow[];
  ordersLowTraffic: RankingRow[];
};

type AnalysisLike = {
  hookType?: unknown;
  audience?: unknown;
  painPoint?: unknown;
  emotion?: unknown;
  viralReason?: unknown;
  commercePotential?: unknown;
  productKeywords?: unknown;
  suggestedAngles?: unknown;
  riskNotes?: unknown;
};

function messageFromError(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown database error";
}

function stringArrayFromJson(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function textOrNull(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function toAnalysisView(
  analysis: AnalysisLike | null | undefined,
  commerceScore: number,
): SourcePostAnalysisView {
  return {
    hookType: textOrNull(analysis?.hookType),
    audience: textOrNull(analysis?.audience),
    painPoint: textOrNull(analysis?.painPoint),
    emotion: textOrNull(analysis?.emotion),
    viralReason: textOrNull(analysis?.viralReason),
    commercePotential: textOrNull(analysis?.commercePotential),
    commerceScore,
    productKeywords: stringArrayFromJson(analysis?.productKeywords),
    suggestedAngles: stringArrayFromJson(analysis?.suggestedAngles),
    riskNotes: textOrNull(analysis?.riskNotes),
  };
}

export async function getTopics(): Promise<{
  data: typeof fallbackTopics;
  source: DataSource;
  error?: string;
}> {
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

    return {
      source: "database",
      data: topics.map((topic) => ({
        id: topic.id,
        name: topic.name,
        description: topic.description ?? "",
        sourcePostCount: topic._count.sourcePosts,
        campaignCount: topic._count.campaigns,
      })),
    };
  } catch (error) {
    return {
      source: "fallback",
      data: fallbackTopics,
      error: messageFromError(error),
    };
  }
}

export async function getSourcePosts(topicId?: string): Promise<{
  data: SourcePostListItem[];
  source: DataSource;
  error?: string;
}> {
  try {
    const posts = await prisma.sourcePost.findMany({
      where: topicId ? { topicId } : undefined,
      include: {
        topic: true,
        analysis: true,
      },
      orderBy: {
        hotScore: "desc",
      },
    });

    return {
      source: "database",
      data: posts.map((post) => ({
        id: post.id,
        topicId: post.topicId,
        topicName: post.topic.name,
        authorName: post.authorName ?? "未知作者",
        authorHandle: post.authorHandle ?? "@unknown",
        content: post.content,
        summary: post.summary ?? post.content,
        likes: post.likes,
        replies: post.replies,
        reposts: post.reposts,
        views: post.views ?? 0,
        hotScore: post.hotScore,
        commerceScore: post.commerceScore,
        publishedAtLabel: post.publishedAt
          ? post.publishedAt.toLocaleDateString("zh-TW")
          : "未設定",
        analysis: toAnalysisView(post.analysis, post.commerceScore),
      })),
    };
  } catch (error) {
    const posts = topicId
      ? fallbackSourcePosts.filter((post) => post.topicId === topicId)
      : fallbackSourcePosts;

    return {
      source: "fallback",
      data: posts.map((post) => ({
        ...post,
        analysis: toAnalysisView(post.analysis, post.commerceScore),
      })),
      error: messageFromError(error),
    };
  }
}

export async function getProducts(): Promise<{
  data: ProductListItem[];
  source: DataSource;
  error?: string;
}> {
  try {
    const products = await prisma.product.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      source: "database",
      data: products.map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category ?? "未分類",
        keywords: stringArrayFromJson(product.keywords),
        shopeeUrl: product.shopeeUrl,
        affiliateUrl: product.affiliateUrl,
        affiliateNetwork: product.affiliateNetwork,
        price: product.price ?? 0,
        estimatedRate: product.estimatedRate ?? 0,
        note: product.note,
        isActive: product.isActive,
      })),
    };
  } catch (error) {
    return {
      source: "fallback",
      data: fallbackProducts.map((product) => ({
        ...product,
        shopeeUrl: null,
        affiliateUrl: null,
        affiliateNetwork: "shopee",
        note: null,
      })),
      error: messageFromError(error),
    };
  }
}

export async function getCampaigns(): Promise<{
  data: CampaignListItem[];
  source: DataSource;
  error?: string;
}> {
  try {
    const campaigns = await prisma.campaign.findMany({
      include: {
        topic: true,
        sourcePost: true,
        products: {
          include: {
            product: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      source: "database",
      data: campaigns.map((campaign) => ({
        id: campaign.id,
        name: campaign.name,
        topicId: campaign.topicId,
        topicName: campaign.topic.name,
        sourcePostId: campaign.sourcePostId,
        sourcePostSummary: campaign.sourcePost?.summary ?? campaign.sourcePost?.content ?? null,
        sourcePlatform: campaign.sourcePlatform,
        targetPlatform: campaign.targetPlatform,
        affiliateNetwork: campaign.affiliateNetwork,
        subId: campaign.subId,
        status: campaign.status,
        productIds: campaign.products.map((campaignProduct) => campaignProduct.productId),
        productNames: campaign.products.map((campaignProduct) => campaignProduct.product.name),
        createdAt: campaign.createdAt.toISOString(),
        updatedAt: campaign.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    return {
      source: "fallback",
      data: [],
      error: messageFromError(error),
    };
  }
}

export async function getDrafts(): Promise<{
  data: DraftListItem[];
  source: DataSource;
  error?: string;
}> {
  try {
    const drafts = await prisma.generatedDraft.findMany({
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      source: "database",
      data: drafts.map((draft) => ({
        id: draft.id,
        campaignId: draft.campaignId,
        campaignName: draft.campaign?.name ?? null,
        sourcePostId: draft.sourcePostId,
        targetPlatform: draft.targetPlatform,
        draftType: draft.draftType,
        content: draft.content,
        disclosure: draft.disclosure,
        platformFitReason: draft.platformFitReason,
        hashtags: stringArrayFromJson(draft.hashtags),
        status: draft.status,
        publishedUrl: draft.publishedUrl,
        publishedAt: draft.publishedAt?.toISOString() ?? null,
        createdAt: draft.createdAt.toISOString(),
        updatedAt: draft.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    return {
      source: "fallback",
      data: [],
      error: messageFromError(error),
    };
  }
}

export async function getCampaignResults(): Promise<{
  data: CampaignResultListItem[];
  source: DataSource;
  error?: string;
}> {
  try {
    const campaigns = await prisma.campaign.findMany({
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
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      source: "database",
      data: campaigns.map(toCampaignResultResponse),
    };
  } catch (error) {
    return {
      source: "fallback",
      data: [],
      error: messageFromError(error),
    };
  }
}

export async function getDashboard(): Promise<{
  data: DashboardData;
  source: DataSource;
  error?: string;
}> {
  try {
    const campaigns = await prisma.campaign.findMany({
      include: {
        topic: true,
        products: {
          include: {
            product: true,
          },
        },
        drafts: true,
        result: true,
      },
    });

    const totals = {
      postCount: campaigns.reduce((sum, campaign) => sum + campaign.drafts.length, 0),
      clicks: 0,
      orders: 0,
      revenue: 0,
      commission: 0,
      averageConversionRate: 0,
      averageRevenuePerPost: 0,
    };

    const topicCommission = new Map<string, number>();
    const productCommission = new Map<string, number>();
    const targetPlatformCommission = new Map<string, number>();
    const draftTypeCounts = new Map<string, number>();

    for (const campaign of campaigns) {
      const commission = campaign.result?.commission ?? 0;
      const revenue = campaign.result?.revenue ?? 0;
      const clicks = campaign.result?.clicks ?? 0;
      const orders = campaign.result?.orders ?? 0;

      totals.clicks += clicks;
      totals.orders += orders;
      totals.revenue += revenue;
      totals.commission += commission;

      topicCommission.set(
        campaign.topic.name,
        (topicCommission.get(campaign.topic.name) ?? 0) + commission,
      );

      targetPlatformCommission.set(
        campaign.targetPlatform,
        (targetPlatformCommission.get(campaign.targetPlatform) ?? 0) + commission,
      );

      for (const campaignProduct of campaign.products) {
        productCommission.set(
          campaignProduct.product.name,
          (productCommission.get(campaignProduct.product.name) ?? 0) + commission,
        );
      }

      for (const draft of campaign.drafts) {
        draftTypeCounts.set(draft.draftType, (draftTypeCounts.get(draft.draftType) ?? 0) + 1);
      }
    }

    totals.averageConversionRate = totals.clicks > 0 ? totals.orders / totals.clicks : 0;
    totals.averageRevenuePerPost =
      totals.postCount > 0 ? totals.commission / totals.postCount : 0;

    return {
      source: "database",
      data: {
        totals,
        topTopics: toSortedRows(topicCommission),
        topProducts: toSortedRows(productCommission),
        topTargetPlatforms: toSortedRows(targetPlatformCommission),
        topDraftTypes: toSortedRows(draftTypeCounts),
        trafficNoOrders: campaigns
          .filter((campaign) => (campaign.result?.clicks ?? 0) > 0 && (campaign.result?.orders ?? 0) === 0)
          .map((campaign) => ({
            name: campaign.name,
            value: campaign.result?.clicks ?? 0,
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5),
        ordersLowTraffic: campaigns
          .filter((campaign) => (campaign.result?.orders ?? 0) > 0 && (campaign.result?.clicks ?? 0) < 100)
          .map((campaign) => ({
            name: campaign.name,
            value: campaign.result?.clicks ?? 0,
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5),
      },
    };
  } catch (error) {
    return {
      source: "fallback",
      data: toFallbackDashboardData(),
      error: messageFromError(error),
    };
  }
}

function toFallbackDashboardData(): DashboardData {
  const totals = fallbackDashboard.totals as typeof fallbackDashboard.totals & {
    revenue?: number;
  };

  return {
    totals: {
      postCount: totals.postCount,
      clicks: totals.clicks,
      orders: totals.orders,
      revenue: totals.revenue ?? 0,
      commission: totals.commission,
      averageConversionRate: totals.clicks > 0 ? totals.orders / totals.clicks : 0,
      averageRevenuePerPost:
        totals.postCount > 0 ? totals.commission / totals.postCount : 0,
    },
    topTopics: fallbackDashboard.topTopics,
    topProducts: fallbackDashboard.topProducts,
    topTargetPlatforms: [{ name: "threads", value: totals.commission }],
    topDraftTypes: fallbackDashboard.topDraftTypes,
    trafficNoOrders: fallbackDashboard.trafficNoOrders,
    ordersLowTraffic: fallbackDashboard.ordersLowTraffic,
  };
}

function toSortedRows(map: Map<string, number>) {
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

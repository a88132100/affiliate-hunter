export const platformLabels: Record<string, string> = {
  threads: "Threads",
  instagram: "Instagram",
  facebook: "Facebook",
  dcard: "Dcard",
  line: "LINE 社群",
  blog: "部落格",
  youtube: "YouTube",
  tiktok: "TikTok",
  manual: "手動輸入",
  other: "其他",
};

export const statusLabels: Record<string, string> = {
  draft: "草稿",
  edited: "已編輯",
  active: "進行中",
  paused: "暫停",
  published: "已發布",
  archived: "已封存",
  inactive: "停用",
  saved: "已儲存",
  new: "尚未填寫",
};

export const affiliateNetworkLabels: Record<string, string> = {
  shopee: "蝦皮",
  other: "其他",
};

export const fieldLabels = {
  campaign: "分潤活動",
  campaignManagement: "分潤活動管理",
  campaignName: "活動名稱",
  campaignResults: "活動成效",
  topic: "主題",
  sourcePost: "來源內容",
  inspirationSource: "靈感來源",
  noSourcePost: "不綁定來源內容",
  sourcePlatform: "來源平台",
  targetPlatform: "發布平台",
  affiliateNetwork: "分潤來源",
  status: "狀態",
  products: "綁定商品",
  product: "商品",
  aiDraftGeneration: "AI 草稿生成",
  generateThreeDrafts: "生成 3 篇草稿",
  disclosure: "分潤揭露",
  platformFit: "平台適配說明",
  publishedUrl: "發布連結",
  hotScore: "熱門分數",
  commerceScore: "帶貨分數",
  clicks: "點擊",
  orders: "訂單",
  revenue: "營收",
  commission: "佣金",
  conversion: "轉換率",
  note: "備註",
} as const;

export function getLabel(labels: Record<string, string>, value: string | null | undefined) {
  if (!value) {
    return "未設定";
  }

  return labels[value] ?? value;
}

import { platformLabels } from "@/lib/labels";

export const platformRules = {
  threads: {
    label: platformLabels.threads,
    style: "短文字、口語、情緒強、互動感高，適合引發留言。",
    formats: ["短故事型", "吐槽共鳴型", "提問互動型"],
    maxLengthHint: "建議 80 到 500 字。",
  },
  instagram: {
    label: platformLabels.instagram,
    style: "生活感、視覺導向、段落短，適合搭配圖片、Reels 或輪播。",
    formats: ["IG Caption", "Reels 腳本文案", "輪播貼文文案"],
    maxLengthHint: "建議 100 到 800 字，可加入 Hashtag。",
  },
  facebook: {
    label: platformLabels.facebook,
    style: "可使用較完整敘事，適合個人貼文、粉專或社團分享。",
    formats: ["經驗分享型", "清單整理型", "問題解法型"],
    maxLengthHint: "建議 300 到 1500 字。",
  },
  dcard: {
    label: platformLabels.dcard,
    style: "真實心得、避雷、懶人包，語氣自然，適合年輕族群。",
    formats: ["心得文", "避雷文", "懶人包"],
    maxLengthHint: "建議 500 到 2000 字。",
  },
  line: {
    label: platformLabels.line,
    style: "短、直接、熟人感，CTA 明確，不要太像廣告。",
    formats: ["短推薦", "優惠提醒", "群組分享"],
    maxLengthHint: "建議 50 到 300 字。",
  },
  blog: {
    label: platformLabels.blog,
    style: "SEO 導向、段落清楚、有小標題，可承接長尾搜尋。",
    formats: ["文章大綱", "SEO 文章", "商品比較文"],
    maxLengthHint: "建議 1000 字以上，可先生成大綱。",
  },
  youtube: {
    label: platformLabels.youtube,
    style: "搭配影片內容，重點整理、連結清楚、CTA 明確。",
    formats: ["影片說明欄", "商品清單", "時間軸推薦"],
    maxLengthHint: "建議 200 到 1000 字。",
  },
  tiktok: {
    label: platformLabels.tiktok,
    style: "短影音導向，開頭強鉤子，適合腳本與字幕文案。",
    formats: ["短影音腳本", "字幕文案", "留言區 CTA"],
    maxLengthHint: "建議 50 到 300 字。",
  },
  other: {
    label: platformLabels.other,
    style: "依照使用者補充的平台說明產生。",
    formats: ["通用貼文"],
    maxLengthHint: "依使用者需求調整。",
  },
} as const;

export type TargetPlatform = keyof typeof platformRules;

export const targetPlatforms = [
  "threads",
  "instagram",
  "facebook",
  "dcard",
  "line",
  "blog",
  "youtube",
  "tiktok",
  "other",
] as const;

export const affiliateNetworks = ["shopee", "other"] as const;

export type AffiliateNetwork = (typeof affiliateNetworks)[number];

export const sourcePlatforms = [
  "threads",
  "instagram",
  "facebook",
  "dcard",
  "line",
  "blog",
  "youtube",
  "tiktok",
  "manual",
  "other",
] as const;

export type SourcePlatform = (typeof sourcePlatforms)[number];

export const sourcePlatformLabels: Record<SourcePlatform, string> = {
  threads: platformLabels.threads,
  instagram: platformLabels.instagram,
  facebook: platformLabels.facebook,
  dcard: platformLabels.dcard,
  line: platformLabels.line,
  blog: platformLabels.blog,
  youtube: platformLabels.youtube,
  tiktok: platformLabels.tiktok,
  manual: platformLabels.manual,
  other: platformLabels.other,
};

import { calculateHotScore } from "@/lib/scoring";

export const disclosure =
  "※ 這篇含蝦皮分潤連結，購買可能讓我獲得分潤，但不影響你的價格。";

export const fallbackTopics = [
  {
    id: "topic_storage",
    name: "租屋收納",
    description: "小坪數、免釘牆、可搬家帶走的收納解法。",
    sourcePostCount: 1,
    campaignCount: 1,
  },
  {
    id: "topic_baking",
    name: "烘焙工具",
    description: "新手烘焙常用工具、秤量、溫控與整理。",
    sourcePostCount: 1,
    campaignCount: 1,
  },
  {
    id: "topic_office",
    name: "辦公室好物",
    description: "久坐、桌面整理、通勤與辦公舒適度。",
    sourcePostCount: 1,
    campaignCount: 0,
  },
  {
    id: "topic_fitness",
    name: "健身用品",
    description: "居家訓練、防護與恢復用品。",
    sourcePostCount: 0,
    campaignCount: 0,
  },
  {
    id: "topic_saving",
    name: "省錢生活",
    description: "日用品、替代方案與低成本生活技巧。",
    sourcePostCount: 0,
    campaignCount: 0,
  },
];

export const fallbackSourcePosts = [
  {
    id: "post_storage",
    topicId: "topic_storage",
    topicName: "租屋收納",
    authorName: "租屋筆記",
    authorHandle: "@tiny_room",
    content:
      "租屋最可怕的不是房間小，\n是你每買一樣東西，\n都會感覺房間又少了一坪。",
    summary:
      "租屋最可怕的不是房間小，是每買一樣東西，都會感覺房間又少了一坪。",
    likes: 12000,
    replies: 388,
    reposts: 1780,
    views: 260000,
    hotScore: calculateHotScore(12000, 388, 1780),
    commerceScore: 86,
    publishedAtLabel: "2 小時前",
    analysis: {
      productKeywords: ["免釘牆收納架", "床底收納箱", "窄縫收納櫃", "真空壓縮袋"],
    },
  },
  {
    id: "post_baking",
    topicId: "topic_baking",
    topicName: "烘焙工具",
    authorName: "烘焙新手村",
    authorHandle: "@bake_start",
    content:
      "新手做蛋糕一直失敗，\n有時候不是配方問題，\n是你根本沒有秤準。",
    summary:
      "新手做蛋糕一直失敗，有時候不是配方問題，而是沒有把材料重量秤準。",
    likes: 8300,
    replies: 260,
    reposts: 960,
    views: 180000,
    hotScore: calculateHotScore(8300, 260, 960),
    commerceScore: 78,
    publishedAtLabel: "4 小時前",
    analysis: {
      productKeywords: ["電子秤", "矽膠刮刀", "烤箱溫度計", "麵粉篩"],
    },
  },
  {
    id: "post_office",
    topicId: "topic_office",
    topicName: "辦公室好物",
    authorName: "辦公室生存",
    authorHandle: "@desk_daily",
    content:
      "上班久坐最痛苦的不是工作，\n是你明明沒運動，\n肩頸卻像打完一場仗。",
    summary:
      "久坐最痛苦的不是工作本身，是明明沒有運動，肩頸卻像剛打完一場硬仗。",
    likes: 9600,
    replies: 430,
    reposts: 1500,
    views: 210000,
    hotScore: calculateHotScore(9600, 430, 1500),
    commerceScore: 72,
    publishedAtLabel: "今天",
    analysis: {
      productKeywords: ["螢幕架", "腰靠", "腳踏墊", "桌上收納架"],
    },
  },
];

export const fallbackProducts = [
  {
    id: "product_rack",
    name: "免釘洞伸縮收納架",
    category: "租屋收納",
    keywords: ["免釘", "收納架", "租屋", "廚房"],
    price: 399,
    estimatedRate: 0.05,
    isActive: true,
  },
  {
    id: "product_box",
    name: "床底滑輪收納箱",
    category: "租屋收納",
    keywords: ["床底", "收納箱", "換季"],
    price: 299,
    estimatedRate: 0.04,
    isActive: true,
  },
  {
    id: "product_scale",
    name: "0.1g 精準電子秤",
    category: "烘焙工具",
    keywords: ["電子秤", "烘焙", "新手"],
    price: 250,
    estimatedRate: 0.05,
    isActive: true,
  },
  {
    id: "product_cushion",
    name: "辦公室人體工學腰靠",
    category: "辦公室好物",
    keywords: ["腰靠", "辦公室", "久坐"],
    price: 499,
    estimatedRate: 0.04,
    isActive: true,
  },
];

export const fallbackDashboard = {
  totals: {
    postCount: 4,
    clicks: 275,
    orders: 5,
    commission: 92.3,
    averageConversionRate: 0.0182,
    averageRevenuePerPost: 23.08,
  },
  topTopics: [
    { name: "租屋收納", value: 79.8 },
    { name: "烘焙工具", value: 12.5 },
  ],
  topProducts: [
    { name: "免釘洞伸縮收納架", value: 79.8 },
    { name: "0.1g 精準電子秤", value: 12.5 },
  ],
  topDraftTypes: [
    { name: "故事型", value: 2 },
    { name: "實用教學型", value: 2 },
    { name: "清單型", value: 1 },
  ],
  trafficNoOrders: [{ name: "辦公室好物", value: 0 }],
  ordersLowTraffic: [{ name: "烘焙工具", value: 95 }],
};

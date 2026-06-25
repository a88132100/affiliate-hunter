import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function calculateHotScore(likes, replies, reposts) {
  return likes * 1 + replies * 3 + reposts * 4;
}

const topicNames = ["烘焙工具", "租屋收納", "辦公室好物", "健身用品", "省錢生活"];

const sourcePosts = [
  {
    topicName: "租屋收納",
    platform: "threads",
    content: "租屋最可怕的不是房間小，\n是你每買一樣東西，\n都會感覺房間又少了一坪。",
    likes: 12000,
    replies: 388,
    reposts: 1780,
    views: 300000,
  },
  {
    topicName: "烘焙工具",
    platform: "instagram",
    content: "新手做蛋糕一直失敗，\n有時候不是配方問題，\n是你根本沒有秤準。",
    likes: 8300,
    replies: 260,
    reposts: 960,
    views: 180000,
  },
  {
    topicName: "辦公室好物",
    platform: "facebook",
    content: "上班久坐最痛苦的不是工作，\n是你明明沒運動，\n肩頸卻像打完一場仗。",
    likes: 9600,
    replies: 430,
    reposts: 1500,
    views: 250000,
  },
];

const products = [
  {
    name: "電子秤",
    category: "烘焙工具",
    keywords: ["電子秤", "烘焙工具"],
    affiliateNetwork: "shopee",
    price: 299,
    estimatedRate: 3,
  },
  {
    name: "免釘收納架",
    category: "租屋收納",
    keywords: ["免釘收納架", "租屋收納"],
    affiliateNetwork: "shopee",
    price: 399,
    estimatedRate: 3,
  },
  {
    name: "人體工學坐墊",
    category: "辦公室好物",
    keywords: ["人體工學坐墊", "辦公室好物"],
    affiliateNetwork: "shopee",
    price: 599,
    estimatedRate: 3,
  },
];

async function main() {
  await prisma.campaignResult.deleteMany();
  await prisma.generatedDraft.deleteMany();
  await prisma.campaignProduct.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.product.deleteMany();
  await prisma.postAnalysis.deleteMany();
  await prisma.sourcePost.deleteMany();
  await prisma.topic.deleteMany();

  const topics = await Promise.all(
    topicNames.map((name) =>
      prisma.topic.create({
        data: { name },
      }),
    ),
  );

  const topicByName = new Map(topics.map((topic) => [topic.name, topic]));

  for (const post of sourcePosts) {
    const topic = topicByName.get(post.topicName);

    if (!topic) {
      throw new Error(`Missing seed topic: ${post.topicName}`);
    }

    await prisma.sourcePost.create({
      data: {
        topicId: topic.id,
        platform: post.platform,
        content: post.content,
        likes: post.likes,
        replies: post.replies,
        reposts: post.reposts,
        views: post.views,
        hotScore: calculateHotScore(post.likes, post.replies, post.reposts),
      },
    });
  }

  await prisma.product.createMany({
    data: products,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

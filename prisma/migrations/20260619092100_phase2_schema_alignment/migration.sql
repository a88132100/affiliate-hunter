-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Topic" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourcePost" (
    "id" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "platform" TEXT NOT NULL DEFAULT 'manual',
    "authorName" TEXT,
    "authorHandle" TEXT,
    "postUrl" TEXT,
    "content" TEXT NOT NULL,
    "summary" TEXT,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "replies" INTEGER NOT NULL DEFAULT 0,
    "reposts" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER,
    "hotScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "commerceScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SourcePost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PostAnalysis" (
    "id" TEXT NOT NULL,
    "sourcePostId" TEXT NOT NULL,
    "hookType" TEXT,
    "audience" TEXT,
    "painPoint" TEXT,
    "emotion" TEXT,
    "viralReason" TEXT,
    "commercePotential" TEXT,
    "commerceScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "productKeywords" JSONB,
    "suggestedAngles" JSONB,
    "riskNotes" TEXT,
    "rawJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PostAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "keywords" JSONB,
    "shopeeUrl" TEXT,
    "affiliateUrl" TEXT,
    "affiliateNetwork" TEXT NOT NULL DEFAULT 'shopee',
    "price" DOUBLE PRECISION,
    "estimatedRate" DOUBLE PRECISION,
    "note" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "sourcePostId" TEXT,
    "name" TEXT NOT NULL,
    "sourcePlatform" TEXT NOT NULL DEFAULT 'manual',
    "targetPlatform" TEXT NOT NULL DEFAULT 'threads',
    "affiliateNetwork" TEXT NOT NULL DEFAULT 'shopee',
    "subId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignProduct" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CampaignProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedDraft" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT,
    "sourcePostId" TEXT,
    "targetPlatform" TEXT NOT NULL DEFAULT 'threads',
    "draftType" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "disclosure" TEXT NOT NULL,
    "platformFitReason" TEXT,
    "hashtags" JSONB,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedUrl" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneratedDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignResult" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "orders" INTEGER NOT NULL DEFAULT 0,
    "revenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "commission" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SourcePost_topicId_idx" ON "SourcePost"("topicId");

-- CreateIndex
CREATE INDEX "SourcePost_platform_idx" ON "SourcePost"("platform");

-- CreateIndex
CREATE INDEX "SourcePost_hotScore_idx" ON "SourcePost"("hotScore");

-- CreateIndex
CREATE UNIQUE INDEX "PostAnalysis_sourcePostId_key" ON "PostAnalysis"("sourcePostId");

-- CreateIndex
CREATE INDEX "Campaign_topicId_idx" ON "Campaign"("topicId");

-- CreateIndex
CREATE INDEX "Campaign_sourcePostId_idx" ON "Campaign"("sourcePostId");

-- CreateIndex
CREATE INDEX "Campaign_sourcePlatform_idx" ON "Campaign"("sourcePlatform");

-- CreateIndex
CREATE INDEX "Campaign_targetPlatform_idx" ON "Campaign"("targetPlatform");

-- CreateIndex
CREATE INDEX "Campaign_affiliateNetwork_idx" ON "Campaign"("affiliateNetwork");

-- CreateIndex
CREATE INDEX "Campaign_status_idx" ON "Campaign"("status");

-- CreateIndex
CREATE INDEX "CampaignProduct_productId_idx" ON "CampaignProduct"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "CampaignProduct_campaignId_productId_key" ON "CampaignProduct"("campaignId", "productId");

-- CreateIndex
CREATE INDEX "GeneratedDraft_campaignId_idx" ON "GeneratedDraft"("campaignId");

-- CreateIndex
CREATE INDEX "GeneratedDraft_sourcePostId_idx" ON "GeneratedDraft"("sourcePostId");

-- CreateIndex
CREATE INDEX "GeneratedDraft_targetPlatform_idx" ON "GeneratedDraft"("targetPlatform");

-- CreateIndex
CREATE INDEX "GeneratedDraft_status_idx" ON "GeneratedDraft"("status");

-- CreateIndex
CREATE INDEX "GeneratedDraft_draftType_idx" ON "GeneratedDraft"("draftType");

-- CreateIndex
CREATE UNIQUE INDEX "CampaignResult_campaignId_key" ON "CampaignResult"("campaignId");

-- AddForeignKey
ALTER TABLE "SourcePost" ADD CONSTRAINT "SourcePost_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostAnalysis" ADD CONSTRAINT "PostAnalysis_sourcePostId_fkey" FOREIGN KEY ("sourcePostId") REFERENCES "SourcePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_sourcePostId_fkey" FOREIGN KEY ("sourcePostId") REFERENCES "SourcePost"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignProduct" ADD CONSTRAINT "CampaignProduct_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignProduct" ADD CONSTRAINT "CampaignProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedDraft" ADD CONSTRAINT "GeneratedDraft_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedDraft" ADD CONSTRAINT "GeneratedDraft_sourcePostId_fkey" FOREIGN KEY ("sourcePostId") REFERENCES "SourcePost"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignResult" ADD CONSTRAINT "CampaignResult_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

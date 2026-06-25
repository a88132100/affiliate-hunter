import { CampaignCrudPage } from "@/components/campaign-crud-page";
import { getCampaigns, getProducts, getSourcePosts, getTopics } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const [campaignsResult, topicsResult, sourcePostsResult, productsResult] = await Promise.all([
    getCampaigns(),
    getTopics(),
    getSourcePosts(),
    getProducts(),
  ]);

  const isDatabaseBacked =
    campaignsResult.source === "database" &&
    topicsResult.source === "database" &&
    sourcePostsResult.source === "database" &&
    productsResult.source === "database";

  return (
    <CampaignCrudPage
      initialCampaigns={campaignsResult.data}
      topics={topicsResult.data}
      sourcePosts={sourcePostsResult.data}
      products={productsResult.data}
      isDatabaseBacked={isDatabaseBacked}
    />
  );
}

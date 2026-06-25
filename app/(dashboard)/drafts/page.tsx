import { DraftsWorkbench } from "@/components/drafts-workbench";
import { getCampaigns, getDrafts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DraftsPage() {
  const [draftsResult, campaignsResult] = await Promise.all([getDrafts(), getCampaigns()]);

  return (
    <DraftsWorkbench
      initialDrafts={draftsResult.data}
      campaigns={campaignsResult.data}
      isDatabaseBacked={
        draftsResult.source === "database" && campaignsResult.source === "database"
      }
    />
  );
}

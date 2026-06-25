import { ResultsDashboardPage } from "@/components/results-dashboard-page";
import { getCampaignResults, getDashboard } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [dashboardResult, resultsResult] = await Promise.all([
    getDashboard(),
    getCampaignResults(),
  ]);

  return (
    <ResultsDashboardPage
      initialDashboard={dashboardResult.data}
      initialResults={resultsResult.data}
      isDatabaseBacked={
        dashboardResult.source === "database" && resultsResult.source === "database"
      }
    />
  );
}

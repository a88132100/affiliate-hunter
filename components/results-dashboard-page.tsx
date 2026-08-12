"use client";

import { BarChart3, DollarSign, MousePointerClick, Save, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CampaignResultListItem, DashboardData } from "@/lib/data";
import { fieldLabels, getLabel, platformLabels, statusLabels } from "@/lib/labels";

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiFailure = {
  success: false;
  error: {
    message: string;
  };
};

type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function ResultsDashboardPage({
  initialDashboard,
  initialResults,
  isDatabaseBacked,
}: {
  initialDashboard: DashboardData;
  initialResults: CampaignResultListItem[];
  isDatabaseBacked: boolean;
}) {
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [results, setResults] = useState(initialResults);
  const [savingCampaignId, setSavingCampaignId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveResult(result: CampaignResultListItem) {
    if (!isDatabaseBacked) {
      setError("目前使用備用資料，請連接資料庫後再回填成效。");
      return;
    }

    setSavingCampaignId(result.campaignId);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/results/${result.campaignId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          clicks: result.clicks,
          orders: result.orders,
          revenue: result.revenue,
          commission: result.commission,
          note: result.note ?? "",
        }),
      });
      const payload = (await response.json()) as ApiResponse<CampaignResultListItem>;

      if (!payload.success) {
        setError(payload.error.message);
        return;
      }

      setResults((current) =>
        current.map((item) =>
          item.campaignId === payload.data.campaignId ? payload.data : item,
        ),
      );
      await refreshDashboard();
      setMessage("成效已儲存。");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "成效儲存失敗。");
    } finally {
      setSavingCampaignId(null);
    }
  }

  async function refreshDashboard() {
    const response = await fetch("/api/dashboard");
    const payload = (await response.json()) as ApiResponse<DashboardData>;

    if (!payload.success) {
      throw new Error(payload.error.message);
    }

    setDashboard(payload.data);
  }

  function patchResult(campaignId: string, patch: Partial<CampaignResultListItem>) {
    setResults((current) =>
      current.map((result) =>
        result.campaignId === campaignId ? { ...result, ...patch } : result,
      ),
    );
  }

  const stats = [
    {
      icon: <BarChart3 size={18} />,
      label: "草稿數",
      value: formatNumber(dashboard.totals.postCount),
    },
    {
      icon: <MousePointerClick size={18} />,
      label: fieldLabels.clicks,
      value: formatNumber(dashboard.totals.clicks),
    },
    {
      icon: <ShoppingCart size={18} />,
      label: fieldLabels.orders,
      value: formatNumber(dashboard.totals.orders),
    },
    {
      icon: <DollarSign size={18} />,
      label: fieldLabels.revenue,
      value: formatMoney(dashboard.totals.revenue),
    },
    {
      icon: <DollarSign size={18} />,
      label: fieldLabels.commission,
      value: formatMoney(dashboard.totals.commission),
    },
    {
      icon: <BarChart3 size={18} />,
      label: fieldLabels.conversion,
      value: formatPercent(dashboard.totals.averageConversionRate),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted">成效追蹤</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">成效儀表板</h1>
        </div>
        <Badge>{isDatabaseBacked ? "資料庫" : "備用資料"}</Badge>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted">{stat.label}</p>
              <span className="text-muted">{stat.icon}</span>
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums text-ink">{stat.value}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RankingCard title="主題佣金排行" rows={dashboard.topTopics} valueType="money" />
        <RankingCard title="商品佣金排行" rows={dashboard.topProducts} valueType="money" />
        <RankingCard
          title="發布平台佣金排行"
          rows={dashboard.topTargetPlatforms}
          valueType="money"
          nameLabels={platformLabels}
        />
        <RankingCard title="草稿類型統計" rows={dashboard.topDraftTypes} valueType="count" />
        <RankingCard
          title="有點擊但無訂單"
          rows={dashboard.trafficNoOrders}
          valueType="count"
        />
        <RankingCard
          title="有訂單但流量偏低"
          rows={dashboard.ordersLowTraffic}
          valueType="count"
        />
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted">手動回填</p>
            <h2 className="mt-1 text-xl font-semibold text-ink">分潤活動成效</h2>
          </div>
          {message ? <p aria-live="polite" className="text-sm text-success">{message}</p> : null}
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        </div>

        {results.length > 0 ? (
          <div className="grid gap-4">
            {results.map((result) => (
              <article
                key={result.campaignId}
                className="rounded-lg border border-line bg-surface p-5 shadow-soft"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-ink">{result.campaignName}</h3>
                      <Badge>{getLabel(platformLabels, result.targetPlatform)}</Badge>
                      <Badge>
                        {result.hasResult
                          ? getLabel(statusLabels, "saved")
                          : getLabel(statusLabels, "new")}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted">{result.topicName}</p>
                    <p className="mt-1 text-sm text-muted">
                      {result.productNames.join(", ") || "未綁定商品"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    disabled={savingCampaignId === result.campaignId || !isDatabaseBacked}
                    onClick={() => saveResult(result)}
                  >
                    <Save size={16} />
                    {savingCampaignId === result.campaignId ? "儲存中..." : "儲存成效"}
                  </Button>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <MetricInput
                    label={fieldLabels.clicks}
                    value={result.clicks}
                    step="1"
                    onChange={(value) =>
                      patchResult(result.campaignId, { clicks: toNonNegativeInt(value) })
                    }
                  />
                  <MetricInput
                    label={fieldLabels.orders}
                    value={result.orders}
                    step="1"
                    onChange={(value) =>
                      patchResult(result.campaignId, { orders: toNonNegativeInt(value) })
                    }
                  />
                  <MetricInput
                    label={fieldLabels.revenue}
                    value={result.revenue}
                    step="0.01"
                    onChange={(value) =>
                      patchResult(result.campaignId, { revenue: toNonNegativeNumber(value) })
                    }
                  />
                  <MetricInput
                    label={fieldLabels.commission}
                    value={result.commission}
                    step="0.01"
                    onChange={(value) =>
                      patchResult(result.campaignId, { commission: toNonNegativeNumber(value) })
                    }
                  />
                  <label className="block">
                    <span className="text-sm font-medium text-ink">{fieldLabels.note}</span>
                    <Input
                      className="mt-2"
                      value={result.note ?? ""}
                      onChange={(event) =>
                        patchResult(result.campaignId, { note: event.target.value || null })
                      }
                    />
                  </label>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Card className="text-sm text-muted">尚無可回填成效的分潤活動。</Card>
        )}
      </section>
    </div>
  );
}

function RankingCard({
  title,
  rows,
  valueType,
  nameLabels,
}: {
  title: string;
  rows: Array<{ name: string; value: number }>;
  valueType: "money" | "count";
  nameLabels?: Record<string, string>;
}) {
  return (
    <Card>
      <h2 className="font-semibold text-ink">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.length > 0 ? (
          rows.map((row) => (
            <div
              key={`${title}-${row.name}`}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="min-w-0 truncate text-ink">
                {nameLabels ? getLabel(nameLabels, row.name) : row.name}
              </span>
              <span className="shrink-0 font-medium text-muted">
                {valueType === "money" ? formatMoney(row.value) : formatNumber(row.value)}
              </span>
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-line bg-canvas/50 p-6 text-sm text-muted">
            尚無資料
          </div>
        )}
      </div>
    </Card>
  );
}

function MetricInput({
  label,
  value,
  step,
  onChange,
}: {
  label: string;
  value: number;
  step: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <Input
        className="mt-2"
        min="0"
        step={step}
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function toNonNegativeInt(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function toNonNegativeNumber(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 0,
  }).format(value);
}

function formatMoney(value: number) {
  return `$${new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 2,
  }).format(value)}`;
}

function formatPercent(value: number) {
  return new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 2,
    style: "percent",
  }).format(value);
}

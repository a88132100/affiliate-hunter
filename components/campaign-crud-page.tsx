"use client";

import { Pencil, Save, Target, Trash2, X } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  CampaignListItem,
  ProductListItem,
  SourcePostListItem,
} from "@/lib/data";
import type { TopicCreateInput } from "@/lib/validators";
import {
  affiliateNetworks,
  platformRules,
  sourcePlatforms,
  targetPlatforms,
} from "@/lib/platform-rules";

type TopicOption = TopicCreateInput & {
  id: string;
};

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

type CampaignFormState = {
  name: string;
  topicId: string;
  sourcePostId: string;
  sourcePlatform: string;
  targetPlatform: string;
  affiliateNetwork: string;
  status: string;
  productIds: string[];
};

function initialForm(topics: TopicOption[], products: ProductListItem[]): CampaignFormState {
  return {
    name: "",
    topicId: topics[0]?.id ?? "",
    sourcePostId: "",
    sourcePlatform: "manual",
    targetPlatform: "threads",
    affiliateNetwork: "shopee",
    status: "draft",
    productIds: products[0]?.id ? [products[0].id] : [],
  };
}

export function CampaignCrudPage({
  initialCampaigns,
  topics,
  sourcePosts,
  products,
  isDatabaseBacked,
}: {
  initialCampaigns: CampaignListItem[];
  topics: TopicOption[];
  sourcePosts: SourcePostListItem[];
  products: ProductListItem[];
  isDatabaseBacked: boolean;
}) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [form, setForm] = useState<CampaignFormState>(() => initialForm(topics, products));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredSourcePosts = useMemo(
    () => sourcePosts.filter((post) => post.topicId === form.topicId),
    [form.topicId, sourcePosts],
  );
  const selectedTargetPlatform = platformRules[form.targetPlatform as keyof typeof platformRules];
  const hasRequiredChoices = topics.length > 0 && products.length > 0;

  async function submitCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isDatabaseBacked) {
      setError("目前使用 fallback 資料，需連接資料庫後才能新增或更新 Campaign。");
      return;
    }

    if (!hasRequiredChoices) {
      setError("請先建立至少一個 Topic 與一個 Product。");
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(
        editingId ? `/api/campaigns/${editingId}` : "/api/campaigns",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            topicId: form.topicId,
            sourcePostId: form.sourcePostId || null,
            sourcePlatform: form.sourcePlatform,
            targetPlatform: form.targetPlatform,
            affiliateNetwork: form.affiliateNetwork,
            status: form.status,
            productIds: form.productIds,
          }),
        },
      );
      const payload = (await response.json()) as ApiResponse<CampaignListItem>;

      if (!payload.success) {
        setError(payload.error.message);
        return;
      }

      setCampaigns((current) =>
        editingId
          ? current.map((campaign) =>
              campaign.id === payload.data.id ? payload.data : campaign,
            )
          : [payload.data, ...current],
      );
      resetForm();
      setMessage(editingId ? "Campaign 已更新。" : "Campaign 已建立。");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Campaign 儲存失敗。");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteCampaign(campaignId: string) {
    if (!isDatabaseBacked) {
      setError("目前使用 fallback 資料，需連接資料庫後才能刪除 Campaign。");
      return;
    }

    const confirmed = window.confirm("確定要刪除這個 Campaign？");

    if (!confirmed) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as ApiResponse<{ id: string }>;

      if (!payload.success) {
        setError(payload.error.message);
        return;
      }

      setCampaigns((current) => current.filter((campaign) => campaign.id !== campaignId));

      if (editingId === campaignId) {
        resetForm();
      }

      setMessage("Campaign 已刪除。");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Campaign 刪除失敗。");
    }
  }

  function editCampaign(campaign: CampaignListItem) {
    setEditingId(campaign.id);
    setEditingSubId(campaign.subId);
    setForm({
      name: campaign.name,
      topicId: campaign.topicId,
      sourcePostId: campaign.sourcePostId ?? "",
      sourcePlatform: campaign.sourcePlatform,
      targetPlatform: campaign.targetPlatform,
      affiliateNetwork: campaign.affiliateNetwork,
      status: campaign.status,
      productIds: campaign.productIds,
    });
    setError(null);
    setMessage(null);
  }

  function resetForm() {
    setForm(initialForm(topics, products));
    setEditingId(null);
    setEditingSubId(null);
    setError(null);
  }

  function setTopic(topicId: string) {
    setForm({
      ...form,
      topicId,
      sourcePostId: "",
    });
  }

  function toggleProduct(productId: string) {
    setForm((current) => {
      const exists = current.productIds.includes(productId);
      const nextProductIds = exists
        ? current.productIds.filter((id) => id !== productId)
        : [...current.productIds, productId];

      return {
        ...current,
        productIds: nextProductIds,
      };
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,460px)_1fr]">
      <section>
        <div className="mb-5">
          <p className="text-sm font-medium text-muted">Phase 5</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">Campaign 管理</h1>
        </div>

        <Card>
          <form className="space-y-4" onSubmit={submitCampaign}>
            <Field label="Campaign 名稱">
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="例如：小空間收納 Threads 推廣"
              />
            </Field>

            <Field label="Topic">
              <select
                className="h-11 w-full rounded-full border border-line bg-white px-4 text-sm outline-none transition focus:border-ink"
                value={form.topicId}
                onChange={(event) => setTopic(event.target.value)}
              >
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="SourcePost">
              <select
                className="h-11 w-full rounded-full border border-line bg-white px-4 text-sm outline-none transition focus:border-ink"
                value={form.sourcePostId}
                onChange={(event) => setForm({ ...form, sourcePostId: event.target.value })}
              >
                <option value="">不綁定 SourcePost</option>
                {filteredSourcePosts.map((post) => (
                  <option key={post.id} value={post.id}>
                    {post.summary.slice(0, 72)}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="sourcePlatform"
                value={form.sourcePlatform}
                options={sourcePlatforms}
                onChange={(value) => setForm({ ...form, sourcePlatform: value })}
              />
              <SelectField
                label="targetPlatform"
                value={form.targetPlatform}
                options={targetPlatforms}
                onChange={(value) => setForm({ ...form, targetPlatform: value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="affiliateNetwork"
                value={form.affiliateNetwork}
                options={affiliateNetworks}
                onChange={(value) => setForm({ ...form, affiliateNetwork: value })}
              />
              <SelectField
                label="status"
                value={form.status}
                options={["draft", "active", "paused", "archived"] as const}
                onChange={(value) => setForm({ ...form, status: value })}
              />
            </div>

            <div>
              <p className="text-sm font-medium text-ink">綁定 Products</p>
              <div className="mt-2 max-h-48 space-y-2 overflow-auto rounded-2xl border border-line p-3">
                {products.map((product) => (
                  <label key={product.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.productIds.includes(product.id)}
                      onChange={() => toggleProduct(product.id)}
                    />
                    <span className="font-medium text-ink">{product.name}</span>
                    <span className="text-muted">{product.category}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-neutral-50 p-4 text-sm">
              <p className="font-medium text-ink">Sub ID</p>
              <p className="mt-2 break-all text-muted">
                {editingSubId ?? "建立後自動產生：source_target_topic_YYYYMMDD_pNN_product"}
              </p>
            </div>

            {selectedTargetPlatform ? (
              <div className="rounded-2xl border border-line p-4 text-sm text-muted">
                <p className="font-medium text-ink">{selectedTargetPlatform.label}</p>
                <p className="mt-2 leading-6">{selectedTargetPlatform.maxLengthHint}</p>
              </div>
            ) : null}

            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            {message ? <p className="text-sm text-muted">{message}</p> : null}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={isSaving || !isDatabaseBacked}>
                {editingId ? <Save size={16} /> : <Target size={16} />}
                {isSaving ? "儲存中..." : editingId ? "更新 Campaign" : "建立 Campaign"}
              </Button>
              {editingId ? (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  <X size={16} />
                  取消編輯
                </Button>
              ) : null}
            </div>
          </form>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
          <p className="text-sm font-medium text-muted">Campaign 列表</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">
            {campaigns.length} 個 Campaign
          </h2>
        </div>

        {campaigns.map((campaign) => (
          <article
            key={campaign.id}
            className="rounded-2xl border border-line bg-white p-5 shadow-soft"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-ink">{campaign.name}</h3>
                  <Badge>{campaign.status}</Badge>
                  <Badge>{campaign.targetPlatform}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted">{campaign.topicName}</p>
                <p className="mt-3 break-all rounded-xl border border-line px-3 py-2 text-xs text-muted">
                  {campaign.subId}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={() => editCampaign(campaign)}>
                  <Pencil size={16} />
                  編輯
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!isDatabaseBacked}
                  onClick={() => deleteCampaign(campaign.id)}
                >
                  <Trash2 size={16} />
                  刪除
                </Button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-3">
              <Metric label="sourcePlatform" value={campaign.sourcePlatform} />
              <Metric label="affiliateNetwork" value={campaign.affiliateNetwork} />
              <Metric label="Products" value={campaign.productNames.join(", ")} />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function SelectField<T extends readonly string[]>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: T;
  value: string;
  onChange: (value: T[number]) => void;
}) {
  return (
    <Field label={label}>
      <select
        className="h-11 w-full rounded-full border border-line bg-white px-4 text-sm outline-none transition focus:border-ink"
        value={value}
        onChange={(event) => onChange(event.target.value as T[number])}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line px-3 py-2">
      <p>{label}</p>
      <p className="mt-1 truncate font-medium text-ink">{value || "-"}</p>
    </div>
  );
}

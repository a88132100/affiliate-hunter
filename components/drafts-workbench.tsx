"use client";

import { Clipboard, FileText, Save, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CampaignListItem, DraftListItem } from "@/lib/data";
import { fieldLabels, getLabel, platformLabels, statusLabels } from "@/lib/labels";

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiFailure = {
  success: false;
  error: {
    message: string;
    code?: string;
  };
};

type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

const draftStatuses = ["draft", "edited", "published", "archived"] as const;
const openAIUnavailableMessage =
  "尚未設定 OpenAI API Key，AI 分析與草稿生成功能暫時無法使用。";

export function DraftsWorkbench({
  initialDrafts,
  campaigns,
  isDatabaseBacked,
}: {
  initialDrafts: DraftListItem[];
  campaigns: CampaignListItem[];
  isDatabaseBacked: boolean;
}) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [selectedCampaignId, setSelectedCampaignId] = useState(campaigns[0]?.id ?? "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [savingDraftId, setSavingDraftId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generateDrafts() {
    if (!isDatabaseBacked) {
      setError("目前使用備用資料，請連接資料庫後再生成草稿。");
      return;
    }

    if (!selectedCampaignId) {
      setError("請先選擇一個分潤活動。");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/drafts/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          campaignId: selectedCampaignId,
        }),
      });
      const payload = (await response.json()) as ApiResponse<DraftListItem[]>;

      if (!payload.success) {
        setError(toUserFacingError(payload.error.message, payload.error.code));
        return;
      }

      setDrafts((current) => [...payload.data, ...current]);
      setMessage(`已生成 ${payload.data.length} 篇草稿。`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "草稿生成失敗。");
    } finally {
      setIsGenerating(false);
    }
  }

  async function saveDraft(draft: DraftListItem) {
    if (!isDatabaseBacked) {
      setError("目前使用備用資料，請連接資料庫後再儲存草稿。");
      return;
    }

    setSavingDraftId(draft.id);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/drafts/${draft.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: draft.content,
          status: draft.status,
          publishedUrl: draft.publishedUrl ?? "",
        }),
      });
      const payload = (await response.json()) as ApiResponse<DraftListItem>;

      if (!payload.success) {
        setError(toUserFacingError(payload.error.message, payload.error.code));
        return;
      }

      setDrafts((current) =>
        current.map((item) => (item.id === payload.data.id ? payload.data : item)),
      );
      setMessage("草稿已儲存。");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "草稿儲存失敗。");
    } finally {
      setSavingDraftId(null);
    }
  }

  async function copyDraft(draft: DraftListItem) {
    const text = [draft.content, draft.disclosure].filter(Boolean).join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setMessage("草稿已複製。");
      setError(null);
    } catch {
      setError("複製到剪貼簿失敗。");
    }
  }

  function patchDraft(draftId: string, patch: Partial<DraftListItem>) {
    setDrafts((current) =>
      current.map((draft) => (draft.id === draftId ? { ...draft, ...patch } : draft)),
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <Card>
          <p className="text-sm font-medium text-muted">內容產製</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">
            {fieldLabels.aiDraftGeneration}
          </h1>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-ink">{fieldLabels.campaign}</span>
              <select
                className="mt-2 h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
                value={selectedCampaignId}
                onChange={(event) => setSelectedCampaignId(event.target.value)}
              >
                {campaigns.map((campaign) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.name} / {getLabel(platformLabels, campaign.targetPlatform)}
                  </option>
                ))}
              </select>
            </label>

            <Button
              type="button"
              className="w-full"
              disabled={isGenerating || !isDatabaseBacked || campaigns.length === 0}
              onClick={generateDrafts}
            >
              <Sparkles size={16} />
              {isGenerating ? "生成中..." : fieldLabels.generateThreeDrafts}
            </Button>

            {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
            {message ? <p aria-live="polite" className="text-sm text-success">{message}</p> : null}
          </div>
        </Card>

        <Card>
          <p className="text-sm font-medium text-muted">待審草稿</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">
            人工確認後再使用的分潤草稿
          </h2>
          <div className="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-3">
            <Metric label="活動數" value={String(campaigns.length)} />
            <Metric label="草稿數" value={String(drafts.length)} />
            <Metric
              label="已發布"
              value={String(drafts.filter((draft) => draft.status === "published").length)}
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {drafts.map((draft) => (
          <article key={draft.id} className="rounded-lg border border-line bg-surface p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge>{getLabel(platformLabels, draft.targetPlatform)}</Badge>
                  <Badge>{getLabel(statusLabels, draft.status)}</Badge>
                </div>
                <h2 className="mt-2 text-lg font-semibold text-ink">{draft.draftType}</h2>
              </div>
              <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">
                {draft.content.length} 字
              </span>
            </div>

            <p className="mt-3 text-sm text-muted">{draft.campaignName ?? "未命名活動"}</p>

            <textarea
              className="mt-4 min-h-48 w-full resize-none rounded-lg border border-line bg-surface px-3.5 py-3 text-base leading-7 text-ink outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
              value={draft.content}
              onChange={(event) => patchDraft(draft.id, { content: event.target.value })}
            />

            <div className="mt-4 rounded-lg border border-brand/15 bg-brand-soft/40 p-4 text-sm leading-6 text-muted">
              <p className="font-medium text-ink">{fieldLabels.disclosure}</p>
              <p className="mt-1">{draft.disclosure}</p>
              {draft.platformFitReason ? (
                <>
                  <p className="mt-3 font-medium text-ink">{fieldLabels.platformFit}</p>
                  <p className="mt-1">{draft.platformFitReason}</p>
                </>
              ) : null}
              {draft.hashtags.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {draft.hashtags.map((hashtag) => (
                    <Badge key={hashtag}>{hashtag}</Badge>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-4 grid gap-3">
              <label className="block">
                <span className="text-sm font-medium text-ink">{fieldLabels.status}</span>
                <select
                  className="mt-2 h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
                  value={draft.status}
                  onChange={(event) => patchDraft(draft.id, { status: event.target.value })}
                >
                  {draftStatuses.map((status) => (
                    <option key={status} value={status}>
                      {getLabel(statusLabels, status)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink">{fieldLabels.publishedUrl}</span>
                <Input
                  value={draft.publishedUrl ?? ""}
                  onChange={(event) =>
                    patchDraft(draft.id, { publishedUrl: event.target.value || null })
                  }
                  placeholder="https://..."
                />
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => copyDraft(draft)}>
                <Clipboard size={16} />
                複製
              </Button>
              <Button
                type="button"
                disabled={savingDraftId === draft.id || !isDatabaseBacked}
                onClick={() => saveDraft(draft)}
              >
                <Save size={16} />
                {savingDraftId === draft.id ? "儲存中..." : "儲存"}
              </Button>
            </div>
          </article>
        ))}
      </div>

      {drafts.length === 0 ? (
        <Card className="text-sm text-muted">
          <FileText size={18} />
          <p className="mt-2">尚未建立草稿。</p>
        </Card>
      ) : null}
    </div>
  );
}

function toUserFacingError(message: string, code?: string) {
  if (code === "OPENAI_CONFIGURATION_ERROR" || message.includes("OPENAI_API_KEY")) {
    return openAIUnavailableMessage;
  }

  return message;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-canvas/60 px-3 py-2">
      <p>{label}</p>
      <p className="mt-1 font-semibold text-ink">{value}</p>
    </div>
  );
}

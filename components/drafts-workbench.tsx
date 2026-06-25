"use client";

import { Clipboard, FileText, Save, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CampaignListItem, DraftListItem } from "@/lib/data";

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

const draftStatuses = ["draft", "edited", "published", "archived"] as const;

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
      setError("Database is not connected. Draft generation is disabled.");
      return;
    }

    if (!selectedCampaignId) {
      setError("Select a campaign first.");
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
        setError(payload.error.message);
        return;
      }

      setDrafts((current) => [...payload.data, ...current]);
      setMessage(`Generated ${payload.data.length} drafts.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Draft generation failed.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function saveDraft(draft: DraftListItem) {
    if (!isDatabaseBacked) {
      setError("Database is not connected. Draft edits are disabled.");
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
        setError(payload.error.message);
        return;
      }

      setDrafts((current) =>
        current.map((item) => (item.id === payload.data.id ? payload.data : item)),
      );
      setMessage("Draft saved.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Draft save failed.");
    } finally {
      setSavingDraftId(null);
    }
  }

  async function copyDraft(draft: DraftListItem) {
    const text = [draft.content, draft.disclosure].filter(Boolean).join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setMessage("Draft copied.");
      setError(null);
    } catch {
      setError("Clipboard copy failed.");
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
          <p className="text-sm font-medium text-muted">Phase 6</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">AI draft generation</h1>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-ink">Campaign</span>
              <select
                className="mt-2 h-11 w-full rounded-full border border-line bg-white px-4 text-sm outline-none transition focus:border-ink"
                value={selectedCampaignId}
                onChange={(event) => setSelectedCampaignId(event.target.value)}
              >
                {campaigns.map((campaign) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.name} / {campaign.targetPlatform}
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
              {isGenerating ? "Generating..." : "Generate 3 drafts"}
            </Button>

            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            {message ? <p className="text-sm text-muted">{message}</p> : null}
          </div>
        </Card>

        <Card>
          <p className="text-sm font-medium text-muted">Review queue</p>
          <h2 className="mt-1 text-xl font-semibold text-ink">Human-approved campaign drafts</h2>
          <div className="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-3">
            <Metric label="Campaigns" value={String(campaigns.length)} />
            <Metric label="Drafts" value={String(drafts.length)} />
            <Metric
              label="Published"
              value={String(drafts.filter((draft) => draft.status === "published").length)}
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {drafts.map((draft) => (
          <article key={draft.id} className="rounded-2xl border border-line bg-white p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge>{draft.targetPlatform}</Badge>
                  <Badge>{draft.status}</Badge>
                </div>
                <h2 className="mt-2 text-lg font-semibold text-ink">{draft.draftType}</h2>
              </div>
              <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">
                {draft.content.length} chars
              </span>
            </div>

            <p className="mt-3 text-sm text-muted">{draft.campaignName ?? "Untitled campaign"}</p>

            <textarea
              className="mt-4 min-h-48 w-full resize-none rounded-2xl border border-line px-4 py-3 text-sm leading-7 text-ink outline-none focus:border-ink"
              value={draft.content}
              onChange={(event) => patchDraft(draft.id, { content: event.target.value })}
            />

            <div className="mt-4 rounded-2xl bg-neutral-50 p-4 text-sm leading-6 text-muted">
              <p className="font-medium text-ink">Disclosure</p>
              <p className="mt-1">{draft.disclosure}</p>
              {draft.platformFitReason ? (
                <>
                  <p className="mt-3 font-medium text-ink">Platform fit</p>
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
                <span className="text-sm font-medium text-ink">Status</span>
                <select
                  className="mt-2 h-11 w-full rounded-full border border-line bg-white px-4 text-sm outline-none transition focus:border-ink"
                  value={draft.status}
                  onChange={(event) => patchDraft(draft.id, { status: event.target.value })}
                >
                  {draftStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink">Published URL</span>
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
                Copy
              </Button>
              <Button
                type="button"
                disabled={savingDraftId === draft.id || !isDatabaseBacked}
                onClick={() => saveDraft(draft)}
              >
                <Save size={16} />
                {savingDraftId === draft.id ? "Saving..." : "Save"}
              </Button>
            </div>
          </article>
        ))}
      </div>

      {drafts.length === 0 ? (
        <Card className="text-sm text-muted">
          <FileText size={18} />
          <p className="mt-2">No drafts yet.</p>
        </Card>
      ) : null}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line px-3 py-2">
      <p>{label}</p>
      <p className="mt-1 font-semibold text-ink">{value}</p>
    </div>
  );
}

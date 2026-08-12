"use client";

import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SourcePostAnalysisView } from "@/lib/data";
import { fieldLabels } from "@/lib/labels";

type AnalyzeSuccess = {
  success: true;
  data: {
    commerceScore: number;
    analysis: SourcePostAnalysisView;
  };
};

type AnalyzeFailure = {
  success: false;
  error: {
    message: string;
    code?: string;
  };
};

type AnalyzeResponse = AnalyzeSuccess | AnalyzeFailure;
const openAIUnavailableMessage =
  "尚未設定 OpenAI API Key，AI 分析與草稿生成功能暫時無法使用。";

type SourcePostAnalysisActionsProps = {
  postId: string;
  initialAnalysis: SourcePostAnalysisView;
  isDatabaseBacked: boolean;
};

export function SourcePostAnalysisActions({
  postId,
  initialAnalysis,
  isDatabaseBacked,
}: SourcePostAnalysisActionsProps) {
  const [analysis, setAnalysis] = useState(initialAnalysis);
  const [commerceScore, setCommerceScore] = useState(initialAnalysis.commerceScore);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAnalysis =
    Boolean(analysis.hookType) ||
    Boolean(analysis.viralReason) ||
    analysis.productKeywords.length > 0 ||
    analysis.suggestedAngles.length > 0;

  async function analyzePost() {
    if (!isDatabaseBacked) {
      setError("目前使用備用資料，請連接資料庫後再寫入 AI 分析。");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/source-posts/${postId}/analyze`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as AnalyzeResponse | null;

      if (!payload?.success) {
        setError(
          toUserFacingError(
            payload?.error.message ?? "AI 分析失敗，請稍後再試。",
            payload?.error.code,
          ),
        );
        return;
      }

      setAnalysis(payload.data.analysis);
      setCommerceScore(payload.data.commerceScore);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "AI 分析失敗，請稍後再試。");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-5 space-y-4 border-t border-line pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={analyzePost} disabled={isLoading || !isDatabaseBacked}>
          <Sparkles size={16} />
          {isLoading ? "分析中..." : "分析這篇"}
        </Button>
        {hasAnalysis ? (
          <span className="inline-flex items-center gap-1 text-sm text-muted">
            <CheckCircle2 size={15} className="text-ink" />
            已有 AI 分析
          </span>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="inline-flex items-start gap-2 text-sm leading-6 text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : null}

      {hasAnalysis ? (
        <div className="space-y-3 text-sm leading-6 text-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-ink">{fieldLabels.commerceScore}</span>
            <Badge className="text-ink">{commerceScore}</Badge>
            {analysis.hookType ? <Badge>{analysis.hookType}</Badge> : null}
            {analysis.emotion ? <Badge>{analysis.emotion}</Badge> : null}
          </div>

          <AnalysisLine label="受眾" value={analysis.audience} />
          <AnalysisLine label="痛點" value={analysis.painPoint} />
          <AnalysisLine label="爆點原因" value={analysis.viralReason} />
          <AnalysisLine label="帶貨潛力" value={analysis.commercePotential} />
          <AnalysisList label="商品關鍵字" values={analysis.productKeywords} />
          <AnalysisList label="內容角度" values={analysis.suggestedAngles} />
          <AnalysisLine label="風險備註" value={analysis.riskNotes} />
        </div>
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

function AnalysisLine({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null;
  }

  return (
    <p>
      <span className="font-medium text-ink">{label}：</span>
      {value}
    </p>
  );
}

function AnalysisList({ label, values }: { label: string; values: string[] }) {
  if (values.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-medium text-ink">{label}：</span>
      {values.map((value) => (
        <Badge key={value}>{value}</Badge>
      ))}
    </div>
  );
}

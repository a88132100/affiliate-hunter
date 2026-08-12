import { BarChart3, MessageCircle, Repeat2, ThumbsUp } from "lucide-react";
import { SourcePostAnalysisActions } from "@/components/source-post-analysis-actions";
import { getSourcePosts } from "@/lib/data";
import { fieldLabels } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function InspirationPage() {
  const postsResult = await getSourcePosts();
  const posts = postsResult.data;
  const isDatabaseBacked = postsResult.source === "database";
  const analyzedCount = posts.filter((post) => post.analysis.hookType).length;
  const averageCommerceScore =
    posts.length > 0
      ? posts.reduce((sum, post) => sum + post.commerceScore, 0) / posts.length
      : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted">熱門內容</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-normal text-ink">
              靈感分析
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="w-fit rounded-full border border-line px-3 py-1 text-sm text-muted">
              依{fieldLabels.hotScore}排序
            </span>
            <span className="w-fit rounded-full border border-line px-3 py-1 text-sm text-muted">
              資料來源：{isDatabaseBacked ? "資料庫" : "備用資料"}
            </span>
          </div>
        </div>

        {!isDatabaseBacked && postsResult.error ? (
          <p role="status" className="mb-4 rounded-lg border border-warning/25 bg-warning/5 px-4 py-3 text-sm text-warning">
            資料庫暫時不可用，目前顯示備用資料。
          </p>
        ) : null}

        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-lg border border-line bg-surface p-5 shadow-soft"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-ink">{post.authorName}</h2>
                    <span className="text-sm text-muted">{post.authorHandle}</span>
                    <span className="text-sm text-muted">{post.publishedAtLabel}</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs text-muted">
                      {post.topicName}
                    </span>
                  </div>
                  <p className="mt-3 max-w-3xl text-base leading-7 text-ink">
                    {post.summary}
                  </p>
                </div>
                <div className="rounded-lg border border-brand/20 bg-brand-soft/60 px-3 py-2 text-sm">
                  <p className="text-muted">帶貨分數</p>
                  <p className="text-xl font-semibold text-ink">{post.commerceScore}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 text-sm text-muted sm:grid-cols-4">
                <Metric icon={<ThumbsUp size={16} />} label="讚" value={formatNumber(post.likes)} />
                <Metric icon={<MessageCircle size={16} />} label="回覆" value={formatNumber(post.replies)} />
                <Metric icon={<Repeat2 size={16} />} label="轉發" value={formatNumber(post.reposts)} />
                <Metric
                  icon={<BarChart3 size={16} />}
                  label={fieldLabels.hotScore}
                  value={formatNumber(post.hotScore)}
                />
              </div>

              <SourcePostAnalysisActions
                postId={post.id}
                initialAnalysis={post.analysis}
                isDatabaseBacked={isDatabaseBacked}
              />
            </article>
          ))}
        </div>
      </section>

      <aside className="h-fit rounded-lg border border-line bg-surface p-5 shadow-soft">
        <p className="text-sm font-medium text-muted">內容洞察</p>
        <h2 className="mt-2 text-xl font-semibold text-ink">AI 內容分析</h2>
        <div className="mt-5 space-y-4 text-sm text-muted">
          <Stat label="內容數" value={formatNumber(posts.length)} />
          <Stat label="已分析" value={formatNumber(analyzedCount)} />
          <Stat label="平均帶貨分數" value={formatNumber(averageCommerceScore)} />
        </div>
      </aside>
    </div>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-TW", {
    maximumFractionDigits: 0,
  }).format(value);
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-line bg-canvas/60 px-3 py-2">
      <span className="text-brand">{icon}</span>
      <span>{label}</span>
      <strong className="ml-auto font-semibold text-ink">{value}</strong>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line pb-3 last:border-b-0 last:pb-0">
      <span>{label}</span>
      <strong className="text-base font-semibold text-ink">{value}</strong>
    </div>
  );
}

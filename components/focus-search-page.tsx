import Link from "next/link";
import { Search, Sparkles } from "lucide-react";

const quickTopics = [
  "烘焙工具",
  "廚房好物",
  "租屋收納",
  "辦公室好物",
  "健身用品",
  "省錢生活",
  "情侶禮物",
  "AI 工具",
];

export function FocusSearchPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="rounded-lg border border-line bg-surface p-6 shadow-soft md:p-8">
        <p className="text-sm font-medium text-muted">聚焦搜尋</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal text-ink md:text-4xl">
          今天想經營什麼主題？
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          輸入主題，我幫你找今天的熱門貼文，再換句話說生成屬於你的貼文。
        </p>

        <div className="mt-8">
          <label className="text-sm font-medium text-ink" htmlFor="topic-search">
            搜尋主題
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                size={18}
              />
              <input
                id="topic-search"
                className="h-12 w-full rounded-lg border border-line bg-surface pl-11 pr-4 text-base text-ink outline-none transition-colors duration-200 placeholder:text-muted/80 focus:border-brand focus:ring-2 focus:ring-brand/15"
                placeholder="例如：烘焙工具、租屋收納、健身護膝、辦公室好物"
              />
            </div>
            <Link
              href="/inspiration"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-dark"
            >
              <Sparkles aria-hidden="true" size={16} />
              搜尋熱門
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {quickTopics.map((topic) => (
            <Link
              key={topic}
              href="/inspiration"
              className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3 text-sm text-ink transition-colors duration-200 hover:border-brand/40 hover:bg-brand-soft/60"
            >
              {topic}
            </Link>
          ))}
        </div>
      </section>

      <aside className="rounded-lg border border-line bg-surface p-6 shadow-soft">
        <p className="text-sm font-medium text-muted">MVP 流程</p>
        <ol className="mt-4 space-y-4 text-sm leading-6 text-ink">
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
              1
            </span>
            找出某個主題下的熱門貼文與互動訊號。
          </li>
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
              2
            </span>
            分析爆點、受眾痛點與自然可帶貨方向。
          </li>
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
              3
            </span>
            產生保留揭露聲明的 Threads 草稿。
          </li>
        </ol>
      </aside>
    </div>
  );
}

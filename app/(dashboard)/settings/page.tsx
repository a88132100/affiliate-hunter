import { Save } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-5">
        <p className="text-sm font-medium text-muted">設定</p>
        <h1 className="mt-1 text-2xl font-semibold text-ink">分潤揭露與工作台設定</h1>
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
        <label className="block">
          <span className="text-sm font-medium text-ink">預設分潤揭露文字</span>
          <textarea
            className="mt-2 min-h-32 w-full resize-none rounded-2xl border border-line px-4 py-3 leading-7 outline-none focus:border-ink"
            defaultValue="※ 這篇含蝦皮分潤連結，購買可能讓我獲得分潤，但不影響你的價格。"
          />
        </label>
        <div className="mt-5 rounded-2xl border border-line bg-neutral-50 p-4 text-sm leading-6 text-muted">
          所有帶分潤連結的草稿都必須保留揭露聲明。MVP 不會自動發布，也不會大量生成貼文。
        </div>
        <button className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-medium text-white">
          <Save size={16} />
          儲存設定
        </button>
      </section>
    </div>
  );
}

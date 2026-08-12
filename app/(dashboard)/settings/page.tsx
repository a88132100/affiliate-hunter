import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-5">
        <p className="text-sm font-medium text-muted">設定</p>
        <h1 className="mt-1 text-2xl font-semibold text-ink">分潤揭露與工作台設定</h1>
      </div>

      <section className="rounded-lg border border-line bg-surface p-5 shadow-soft">
        <label className="block">
          <span className="text-sm font-medium text-ink">預設分潤揭露文字</span>
          <textarea
            className="mt-2 min-h-32 w-full resize-none rounded-lg border border-line bg-surface px-3.5 py-3 text-base leading-7 text-ink outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
            defaultValue="※ 這篇含蝦皮分潤連結，購買可能讓我獲得分潤，但不影響你的價格。"
          />
        </label>
        <div className="mt-5 rounded-lg border border-brand/15 bg-brand-soft/50 p-4 text-sm leading-6 text-muted">
          所有帶分潤連結的草稿都必須保留揭露聲明。MVP 不會自動發布，也不會大量生成貼文。
        </div>
        <Button type="button" className="mt-5">
          <Save size={16} />
          儲存設定
        </Button>
      </section>
    </div>
  );
}

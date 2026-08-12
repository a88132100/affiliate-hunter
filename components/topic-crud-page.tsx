"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, Plus, RefreshCw, Save, Sparkles, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ApiResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: {
        message: string;
        code?: string;
      };
    };

type Topic = {
  id: string;
  name: string;
  description: string | null;
  sourcePostCount: number;
  campaignCount: number;
  createdAt: string;
  updatedAt: string;
};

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

async function readApi<T>(response: Response): Promise<T> {
  const result = (await response.json()) as ApiResponse<T>;

  if (!result.success) {
    throw new Error(result.error.message);
  }

  return result.data;
}

export function TopicCrudPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const editingTopic = useMemo(
    () => topics.find((topic) => topic.id === editingTopicId) ?? null,
    [editingTopicId, topics],
  );

  async function loadTopics() {
    setLoading(true);
    setError(null);

    try {
      const data = await readApi<Topic[]>(await fetch("/api/topics", { cache: "no-store" }));
      setTopics(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "主題讀取失敗");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTopics();
  }, []);

  function resetForm() {
    setName("");
    setDescription("");
    setEditingTopicId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const endpoint = editingTopicId ? `/api/topics/${editingTopicId}` : "/api/topics";
    const method = editingTopicId ? "PATCH" : "POST";

    try {
      const topic = await readApi<Topic>(
        await fetch(endpoint, {
          method,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description: description || null,
          }),
        }),
      );

      setMessage(editingTopicId ? "主題已更新" : "主題已建立");

      if (editingTopicId) {
        setTopics((current) => current.map((item) => (item.id === topic.id ? topic : item)));
      } else {
        setTopics((current) => [topic, ...current]);
      }

      resetForm();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "主題儲存失敗");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(topic: Topic) {
    setEditingTopicId(topic.id);
    setName(topic.name);
    setDescription(topic.description ?? "");
    setMessage(null);
    setError(null);
  }

  async function deleteTopic(topic: Topic) {
    const confirmed = window.confirm(`刪除「${topic.name}」？相關熱門內容會一併刪除。`);

    if (!confirmed) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      await readApi<{ id: string }>(
        await fetch(`/api/topics/${topic.id}`, {
          method: "DELETE",
        }),
      );
      setTopics((current) => current.filter((item) => item.id !== topic.id));
      setMessage("主題已刪除");

      if (editingTopicId === topic.id) {
        resetForm();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "主題刪除失敗");
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium text-muted">選題研究</p>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-normal text-ink md:text-4xl">
              今天想經營什麼主題？
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
              輸入主題，我幫你整理內容靈感與分潤方向。
            </p>
          </div>
          <Link
            href="/inspiration"
            className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors duration-200 hover:border-brand/40 hover:bg-brand-soft/60"
          >
            <Sparkles size={16} />
            管理靈感庫
          </Link>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-lg border border-line bg-surface p-6 shadow-soft">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-ink" htmlFor="topic-name">
                主題名稱
              </label>
              <Input
                id="topic-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="例如：烘焙工具、租屋收納、辦公室好物"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-ink" htmlFor="topic-description">
                備註描述
              </label>
              <textarea
                id="topic-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="min-h-28 w-full rounded-lg border border-line bg-surface px-3.5 py-3 text-base leading-6 text-ink outline-none transition-colors duration-200 placeholder:text-muted/80 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
                placeholder="可補充受眾、商品方向或內容角度"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setName(topic)}
                  className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink transition-colors duration-200 hover:border-brand/40 hover:bg-brand-soft/60"
                >
                  {topic}
                </button>
              ))}
            </div>

            {error ? (
              <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
                {error}
              </p>
            ) : null}
            {message ? (
              <p aria-live="polite" className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm text-success">
                {message}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {editingTopic ? <Save size={16} /> : <Plus size={16} />}
                {saving ? "儲存中" : editingTopic ? "儲存修改" : "建立主題"}
              </Button>
              {editingTopic ? (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  <X size={16} />
                  取消編輯
                </Button>
              ) : null}
              <Button type="button" variant="ghost" onClick={loadTopics} disabled={loading}>
                <RefreshCw size={16} />
                重新整理
              </Button>
            </div>
          </form>
        </section>

        <aside className="rounded-lg border border-line bg-surface p-5 shadow-soft">
          <p className="text-sm font-medium text-muted">主題用途</p>
          <h2 className="mt-2 text-xl font-semibold text-ink">
            主題會成為靈感與分潤活動的核心分類
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            建立後可作為靈感來源、商品與分潤活動的共同分類，讓後續內容更容易整理與追蹤。
          </p>
        </aside>
      </div>

      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold text-ink">主題列表</h2>
          <span className="text-sm text-muted">{topics.length} 個主題</span>
        </div>

        {loading ? (
          <div className="rounded-lg border border-line bg-surface p-5 text-sm text-muted shadow-soft">
            讀取主題中...
          </div>
        ) : null}

        {!loading && topics.length === 0 ? (
          <div className="rounded-lg border border-line bg-surface p-5 text-sm text-muted shadow-soft">
            尚未建立主題。
          </div>
        ) : null}

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => (
            <article key={topic.id} className="rounded-lg border border-line bg-surface p-5 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-ink">{topic.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
                    {topic.description || "尚未填寫描述"}
                  </p>
                </div>
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-muted">
                  {topic.sourcePostCount} 靈感
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-muted">
                <span>{topic.campaignCount} 個分潤活動</span>
                <span>{new Date(topic.createdAt).toLocaleDateString("zh-TW")}</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={() => startEdit(topic)}>
                  <Edit3 size={15} />
                  編輯
                </Button>
                <Button type="button" variant="danger" onClick={() => void deleteTopic(topic)}>
                  <Trash2 size={15} />
                  刪除
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

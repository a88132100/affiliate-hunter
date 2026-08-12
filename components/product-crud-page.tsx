"use client";

import { Pencil, PackagePlus, Save, Trash2, X } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProductListItem } from "@/lib/data";
import { affiliateNetworkLabels, fieldLabels, getLabel } from "@/lib/labels";
import { affiliateNetworks } from "@/lib/platform-rules";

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

type ProductFormState = {
  name: string;
  category: string;
  keywords: string;
  shopeeUrl: string;
  affiliateUrl: string;
  affiliateNetwork: string;
  price: string;
  estimatedRate: string;
  note: string;
  isActive: boolean;
};

const emptyForm: ProductFormState = {
  name: "",
  category: "",
  keywords: "",
  shopeeUrl: "",
  affiliateUrl: "",
  affiliateNetwork: "shopee",
  price: "",
  estimatedRate: "",
  note: "",
  isActive: true,
};

export function ProductCrudPage({
  initialProducts,
  isDatabaseBacked,
}: {
  initialProducts: ProductListItem[];
  isDatabaseBacked: boolean;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeCount = useMemo(
    () => products.filter((product) => product.isActive).length,
    [products],
  );

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isDatabaseBacked) {
      setError("目前使用備用資料，請連接資料庫後再新增或更新商品。");
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          keywords: form.keywords,
          shopeeUrl: form.shopeeUrl,
          affiliateUrl: form.affiliateUrl,
          affiliateNetwork: form.affiliateNetwork,
          price: form.price,
          estimatedRate: form.estimatedRate,
          note: form.note,
          isActive: form.isActive,
        }),
      });
      const payload = (await response.json()) as ApiResponse<ProductListItem>;

      if (!payload.success) {
        setError(payload.error.message);
        return;
      }

      setProducts((current) =>
        editingId
          ? current.map((product) => (product.id === payload.data.id ? payload.data : product))
          : [payload.data, ...current],
      );
      setForm(emptyForm);
      setEditingId(null);
      setMessage(editingId ? "商品已更新。" : "商品已新增。");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "商品儲存失敗。");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteProduct(productId: string) {
    if (!isDatabaseBacked) {
      setError("目前使用備用資料，請連接資料庫後再刪除商品。");
      return;
    }

    const confirmed = window.confirm("確定要刪除這個商品？已綁定分潤活動的商品可能無法刪除。");

    if (!confirmed) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as ApiResponse<{ id: string }>;

      if (!payload.success) {
        setError(payload.error.message);
        return;
      }

      setProducts((current) => current.filter((product) => product.id !== productId));

      if (editingId === productId) {
        clearForm();
      }

      setMessage("商品已刪除。");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "商品刪除失敗。");
    }
  }

  function editProduct(product: ProductListItem) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category === "未分類" ? "" : product.category,
      keywords: product.keywords.join(", "),
      shopeeUrl: product.shopeeUrl ?? "",
      affiliateUrl: product.affiliateUrl ?? "",
      affiliateNetwork: product.affiliateNetwork,
      price: product.price ? String(product.price) : "",
      estimatedRate: product.estimatedRate ? String(product.estimatedRate) : "",
      note: product.note ?? "",
      isActive: product.isActive,
    });
    setError(null);
    setMessage(null);
  }

  function clearForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError(null);
    setMessage(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,430px)_1fr]">
      <section>
        <div className="mb-5">
          <p className="text-sm font-medium text-muted">商品資料</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">綁定商品管理</h1>
        </div>

        <Card>
          <form className="space-y-4" onSubmit={submitProduct}>
            <Field label="商品名稱">
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="例如：收納架、量杯、桌墊"
              />
            </Field>

            <Field label="分類">
              <Input
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                placeholder="例如：居家收納"
              />
            </Field>

            <Field label="關鍵字">
              <Input
                value={form.keywords}
                onChange={(event) => setForm({ ...form, keywords: event.target.value })}
                placeholder="用逗號分隔，例如：收納, 小空間, 層架"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="蝦皮商品連結">
                <Input
                  value={form.shopeeUrl}
                  onChange={(event) => setForm({ ...form, shopeeUrl: event.target.value })}
                  placeholder="https://shopee.tw/..."
                />
              </Field>
              <Field label="分潤連結">
                <Input
                  value={form.affiliateUrl}
                  onChange={(event) => setForm({ ...form, affiliateUrl: event.target.value })}
                  placeholder="https://..."
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={fieldLabels.affiliateNetwork}>
                <select
                  className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
                  value={form.affiliateNetwork}
                  onChange={(event) =>
                    setForm({ ...form, affiliateNetwork: event.target.value })
                  }
                >
                  {affiliateNetworks.map((network) => (
                    <option key={network} value={network}>
                      {getLabel(affiliateNetworkLabels, network)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="價格">
                <Input
                  inputMode="decimal"
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: event.target.value })}
                  placeholder="399"
                />
              </Field>
              <Field label="預估佣金率">
                <Input
                  inputMode="decimal"
                  value={form.estimatedRate}
                  onChange={(event) => setForm({ ...form, estimatedRate: event.target.value })}
                  placeholder="0.05"
                />
              </Field>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-ink">備註</span>
              <textarea
                className="mt-2 min-h-24 w-full resize-none rounded-lg border border-line bg-surface px-3.5 py-3 text-base text-ink outline-none transition-colors duration-200 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm"
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="適合的情境、限制、素材注意事項"
              />
            </label>

            <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
              <input
                className="size-4 accent-brand"
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              />
              啟用商品
            </label>

            {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
            {message ? <p aria-live="polite" className="text-sm text-success">{message}</p> : null}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={isSaving || !isDatabaseBacked}>
                {editingId ? <Save size={16} /> : <PackagePlus size={16} />}
                {isSaving ? "儲存中..." : editingId ? "更新商品" : "新增商品"}
              </Button>
              {editingId ? (
                <Button type="button" variant="secondary" onClick={clearForm}>
                  <X size={16} />
                  取消編輯
                </Button>
              ) : null}
            </div>
          </form>
        </Card>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted">商品列表</p>
            <h2 className="mt-1 text-xl font-semibold text-ink">
              {products.length} 個商品
            </h2>
          </div>
          <Badge>{activeCount} 個啟用中</Badge>
        </div>

        <div className="space-y-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="rounded-lg border border-line bg-surface p-5 shadow-soft"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-ink">{product.name}</h3>
                    <Badge>{getLabel(affiliateNetworkLabels, product.affiliateNetwork)}</Badge>
                    <Badge>{product.isActive ? "啟用中" : "停用"}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted">{product.category}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.keywords.map((keyword) => (
                      <Badge key={keyword}>{keyword}</Badge>
                    ))}
                  </div>
                  {product.note ? (
                    <p className="mt-3 text-sm leading-6 text-muted">{product.note}</p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button type="button" variant="secondary" onClick={() => editProduct(product)}>
                    <Pencil size={16} />
                    編輯
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    disabled={!isDatabaseBacked}
                    onClick={() => deleteProduct(product.id)}
                  >
                    <Trash2 size={16} />
                    刪除
                  </Button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-3">
                <Metric label="價格" value={product.price ? `$${product.price}` : "-"} />
                <Metric
                  label="預估佣金率"
                  value={product.estimatedRate ? String(product.estimatedRate) : "-"}
                />
                <Metric label="分潤連結" value={product.affiliateUrl ? "已設定" : "-"} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-canvas/60 px-3 py-2">
      <p>{label}</p>
      <p className="mt-1 truncate font-medium text-ink">{value}</p>
    </div>
  );
}

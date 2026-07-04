"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  FileText,
  Search,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";

const navItems = [
  { href: "/search", label: "聚焦搜尋", icon: Search },
  { href: "/inspiration", label: "靈感分析", icon: Sparkles },
  { href: "/products", label: "綁定商品", icon: Boxes },
  { href: "/campaigns", label: "分潤活動", icon: Target },
  { href: "/drafts", label: "AI 草稿", icon: FileText },
  { href: "/dashboard", label: "成效儀表板", icon: BarChart3 },
  { href: "/settings", label: "設定", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-white text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/search" className="w-fit">
              <p className="text-xl font-semibold tracking-normal text-ink">Affiliate Hunter</p>
              <p className="text-sm text-muted">從靈感到分潤草稿的內容工作台</p>
            </Link>
            <span className="w-fit rounded-full border border-line px-3 py-1 text-xs font-medium text-muted">
              MVP 準備中
            </span>
          </div>
          <nav className="flex gap-2 overflow-x-auto pb-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || (pathname === "/" && item.href === "/search");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-ink"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

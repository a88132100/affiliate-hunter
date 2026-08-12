"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  FileText,
  Radar,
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
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-20 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white shadow-soft transition-transform focus:translate-y-0"
      >
        跳至主要內容
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <Link href="/search" className="flex items-center gap-3 border-b border-line px-5 py-5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-brand text-white">
            <Radar aria-hidden="true" size={20} />
          </span>
          <span>
            <span className="block text-base font-semibold text-ink">Affiliate Hunter</span>
            <span className="block text-xs text-muted">分潤內容工作台</span>
          </span>
        </Link>

        <nav aria-label="主要導覽" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || (pathname === "/" && item.href === "/search");

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "bg-brand-soft text-brand-dark"
                    : "text-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-4">
          <div className="flex items-center gap-2 rounded-lg bg-canvas px-3 py-2.5 text-xs font-medium text-muted">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            MVP 準備中
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link href="/search" className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
                <Radar aria-hidden="true" size={18} />
              </span>
              <span className="truncate text-base font-semibold text-ink">Affiliate Hunter</span>
            </Link>
            <span className="shrink-0 rounded-full border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-muted">
              MVP
            </span>
          </div>
          <nav
            aria-label="主要導覽"
            className="flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || (pathname === "/" && item.href === "/search");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "bg-brand text-white"
                      : "border border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"
                  }`}
                >
                  <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

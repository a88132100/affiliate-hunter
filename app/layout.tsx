import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "分潤獵手 | Affiliate Hunter",
  description: "Threads 熱門話題 × 蝦皮分潤內容助手",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}

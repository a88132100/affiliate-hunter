# 分潤獵手 Product Spec

## Product

分潤獵手（Affiliate Hunter）是「社群熱門話題 x 蝦皮分潤內容助手」。

產品定位是 AI 分潤選題與內容決策工作台，不是洗文工具、爬蟲工具或自動發文工具。

## Core Workflow

1. 使用者建立主題，例如烘焙工具、租屋收納、辦公室好物。
2. 使用者手動新增熱門內容靈感。
3. 來源平台可為 Threads、Instagram、Facebook、Dcard、LINE、Blog、YouTube、TikTok、Manual、Other。
4. 系統計算 hotScore。
5. 使用者觸發 AI 熱門內容分析。
6. 使用者手動新增蝦皮商品與分潤連結。
7. 使用者建立 Campaign，選擇 Topic、SourcePost、sourcePlatform、targetPlatform、affiliateNetwork 與商品。
8. 系統產生 Sub ID。
9. AI 依 targetPlatform 產生 3 篇平台適配草稿。
10. 使用者人工審核、複製、編輯、標記已發布。
11. 使用者手動回填 clicks、orders、commission、revenue。
12. Dashboard 統計主題、商品、平台與文案類型成效。

## Supported Options

sourcePlatform:

- `threads`
- `instagram`
- `facebook`
- `dcard`
- `line`
- `blog`
- `youtube`
- `tiktok`
- `manual`
- `other`

targetPlatform:

- `threads`
- `instagram`
- `facebook`
- `dcard`
- `line`
- `blog`
- `youtube`
- `tiktok`
- `other`

affiliateNetwork:

- `shopee`
- `other`

## Pages

- `/search`: 建立主題。
- `/inspiration`: 管理熱門內容靈感，支援手動新增、編輯、刪除、hotScore 排序、sourcePlatform 篩選與 AI 分析結果。
- `/products`: 管理商品，包含 affiliateNetwork、商品 URL、分潤 URL、價格、預估分潤比例與啟用狀態。
- `/campaigns`: 建立分潤活動，選 Topic、SourcePost、sourcePlatform、targetPlatform、affiliateNetwork、Products，並產生 Sub ID。
- `/drafts`: 管理 AI 草稿，顯示 targetPlatform、draftType、content、disclosure、platformFitReason、status、publishedUrl。
- `/dashboard`: 顯示 Campaign、草稿、點擊、成交、分潤、最佳主題、最佳商品、最佳發布平台、最佳文案類型。
- `/settings`: 管理分潤揭露文字與工作台設定。

## Language Rules

Allowed terms:

- 高潛力貼文
- 平台適配草稿
- 分潤內容草稿
- 社群內容草稿
- 帶貨潛力分析

Forbidden terms:

- 保證爆款
- 保證成交
- 必買
- 一定有效
- 最強神器
- 穩賺
- 保證收益

## Disclosure

Default disclosure:

```text
※ 這篇含分潤連結，購買可能讓我獲得分潤，但不影響你的價格。
```

Every draft containing affiliate links or product recommendations must include disclosure.

## Current Local Status

The repo already contains a Next.js App Router + Tailwind + Prisma project from earlier work. It must be re-aligned with this Google Drive spec before continuing feature work.

Known gaps:

- Missing `/campaigns` page.
- Current Prisma schema uses `String[]`; spec requires Json fields for array-like data.
- Campaign schema lacks `sourcePostId`, `sourcePlatform`, `targetPlatform`, and `affiliateNetwork`.
- GeneratedDraft schema lacks `targetPlatform`, `platformFitReason`, and `hashtags`.
- API responses are not yet unified as `{ success, data }` and `{ success, error }`.
- Zod validators are not yet implemented.
- `platform-rules.ts` and `subid.ts` are not yet implemented.

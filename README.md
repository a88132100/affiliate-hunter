# Affiliate Hunter

Affiliate Hunter is a Next.js App Router MVP for affiliate content planning. It helps a user move from manually entered social inspiration to campaign planning, AI-assisted analysis, platform-adapted draft generation, manual publishing review, and manual result tracking.

This project is a decision and workflow tool. It is not a crawler, scraping tool, auto-posting system, fake engagement tool, multi-account manager, or platform bypass tool.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma
- OpenAI API, server-side only
- Zod
- npm

## Required Environment

Copy `.env.example` to `.env` and fill in local values:

```text
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/affiliate_hunter?schema=public"
OPENAI_API_KEY=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Do not commit `.env` or `.env.local`. The OpenAI key must stay server-side.

## Local Development

Install dependencies:

```bash
npm install
```

Validate Prisma:

```bash
npx prisma validate
```

Run the app:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:3000/search
```

When using the local app, keep the terminal running `npm run dev` open. Closing it stops the local server.

## Database

Prisma is configured for PostgreSQL only. With a valid `DATABASE_URL`, run:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

If `DATABASE_URL` is invalid, pages fall back where possible and write actions are disabled.

## Workflow

1. Create Topics in `/search`.
2. Add manual SourcePosts in `/inspiration`.
3. Run AI analysis for manually entered posts.
4. Add Products in `/products`.
5. Create Campaigns in `/campaigns`.
6. Generate 3 platform-adapted drafts in `/drafts`.
7. Review, edit, copy, and manually publish drafts.
8. Manually enter clicks, orders, revenue, and commission in `/dashboard`.

## Compliance Rules

- No crawling or third-party scraping.
- No Shopee scraping.
- No auto-posting or bulk posting.
- No fake likes, comments, replies, or engagement.
- No multi-account matrix tooling.
- No automatic buying or self-purchase flows.
- No platform bypass logic.
- AI output must remain a draft until a user manually reviews and publishes it.
- Drafts that contain affiliate links or product recommendations must include disclosure.
- AI prompts must avoid guaranteed sales, guaranteed revenue, medical claims, investment claims, and must-buy language.

Default disclosure:

```text
※ 這篇含分潤連結，購買可能讓我獲得分潤，但不影響你的價格。
```

## Verification

Useful checks:

```bash
npx prisma validate
npm run typecheck
npm run build
```

`npm run lint` is not currently available because this project has no lint script.

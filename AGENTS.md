# AGENTS.md

## Source Of Truth

Follow the Google Drive file named `蝦皮分潤工具開發文檔` as the current product spec.

If local code conflicts with that document, treat the Google Drive spec as authoritative and realign the code in the next appropriate phase.

## Phase Discipline

Work phase by phase. After each phase, stop and report:

1. Completed work.
2. Added files.
3. Modified files.
4. Commands run.
5. Test results.
6. Failures or incomplete items.
7. Next phase plan.

Do not proceed to the next phase unless the user explicitly allows it.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma
- OpenAI API
- Zod
- npm
- Vercel target

Do not replace these without explicit user approval.

## Prohibited Work

Do not implement crawlers, Shopee scraping, auto-posting, bulk post generation, account matrices, fake engagement, auto-buying, platform bypasses, or black-hat traffic tooling.

## AI Rules

- Keep OpenAI calls server-side.
- Never expose `OPENAI_API_KEY` to client code.
- Validate AI JSON with Zod before writes.
- Do not write invalid AI output to the database.
- Do not generate claims like guaranteed sales, guaranteed results, medical effect, guaranteed revenue, or "must buy".

## API Rules

All API routes should return:

```json
{
  "success": true,
  "data": {}
}
```

or:

```json
{
  "success": false,
  "error": {
    "message": "Readable error"
  }
}
```

Use try/catch in all API routes.

## Local Project Notes

The current workspace already contains an initial Next.js project. It is not a git repository.

Known re-alignment items from the Google Drive spec:

- Add `/campaigns`.
- Add Zod validators.
- Add `lib/platform-rules.ts`.
- Add `lib/subid.ts`.
- Convert Prisma array-like fields to Json.
- Add sourcePlatform, targetPlatform, affiliateNetwork fields.
- Normalize API response envelopes.

Current local PostgreSQL credentials in `.env` are placeholders. Migration and seed require a valid `DATABASE_URL`.

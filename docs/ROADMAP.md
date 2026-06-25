# Roadmap

This roadmap follows the Google Drive document. Each phase must stop and report before moving to the next phase unless the user explicitly approves continuing.

## Phase 0: Read Project And Plan

Status: current phase.

Tasks:

- Inspect repo status.
- Determine whether this is a new or existing Next.js project.
- Create or update docs.
- Create AGENTS.md.
- Produce implementation plan.

Exit criteria:

- Current repo status reported.
- Docs created.
- Implementation plan produced.
- Stop before Phase 1.

## Phase 1: Project And UI Skeleton

Needed alignment work:

- Add `/campaigns`.
- Consider moving dashboard pages into `app/(dashboard)`.
- Create shared folders for layout, UI, forms, cards, dashboard components.
- Add basic reusable Button, Input, Card, Badge components only if they reduce duplication.
- Ensure all pages can switch through nav.

Existing local work:

- Next.js App Router exists.
- Tailwind exists.
- Navigation exists.
- `/search`, `/inspiration`, `/products`, `/drafts`, `/dashboard`, `/settings` exist.

Gaps:

- `/campaigns` missing.
- Route group structure not yet aligned.
- Shared UI component folders not yet aligned.

## Phase 2: Prisma And Database

Needed alignment work:

- Convert array-like schema fields from `String[]` to `Json`.
- Add missing platform and affiliate fields.
- Add SourcePost to Campaign relation.
- Add GeneratedDraft platform fields.
- Update seed data to match sourcePlatform and targetPlatform requirements.
- Keep PostgreSQL only.

Existing local work:

- Prisma is installed.
- PostgreSQL datasource exists.
- Prisma Client is generated.
- Seed script exists.
- Local `.env` exists but database credentials are not currently valid.

Gaps:

- Schema is not yet compliant with the Drive spec.
- Migration and seed are blocked until a valid `DATABASE_URL` is provided.

## Phase 3: Topic And SourcePost CRUD

Tasks:

- Topic create/list/read/edit/delete.
- SourcePost create/list/edit/delete.
- sourcePlatform support.
- hotScore calculation.
- Sort by hotScore.
- Filter by sourcePlatform.
- Zod validation.

## Phase 4: AI Hot Content Analysis

Tasks:

- Server-side OpenAI client.
- Analyze API.
- Zod validation for AI JSON.
- Save PostAnalysis.
- Sync commerceScore to SourcePost.
- Display analysis result.

## Phase 5: Product And Campaign

Tasks:

- Product CRUD.
- Campaign CRUD.
- Product binding.
- sourcePlatform, targetPlatform, affiliateNetwork fields.
- Sub ID generation.

## Phase 6: AI Platform Draft Generation

Tasks:

- Draft generation API.
- Generate 3 drafts per request.
- Use `platform-rules.ts`.
- Save GeneratedDraft.
- Support copy, edit, published status, publishedUrl.

## Phase 7: Results And Dashboard

Tasks:

- CampaignResult create/update.
- Dashboard totals.
- Top topics, products, target platforms, draft types.
- Avoid division by zero.

## Phase 8: Compliance And Launch Cleanup

Tasks:

- Confirm no crawler, auto-posting, fake engagement, account matrix, or forbidden growth tools.
- Confirm AI key is server-only.
- Confirm disclosure exists on affiliate drafts.
- Confirm forbidden claims are not generated.
- Add README and usage docs.

## Recommended Next Step

After this Phase 0 report, the next step should be Phase 1 alignment, because the current UI skeleton is close but not fully compliant with the Google Drive spec.

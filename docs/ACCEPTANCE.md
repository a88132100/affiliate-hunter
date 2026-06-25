# Acceptance Criteria

## Phase 0

- Repo inspected.
- Project status documented.
- `/docs` files created or updated.
- `AGENTS.md` created or updated.
- Implementation plan produced.
- Work stops before Phase 1.

## Phase 1

- `npm run dev` can start.
- All pages can switch from nav.
- Required pages exist:
  - `/search`
  - `/inspiration`
  - `/products`
  - `/campaigns`
  - `/drafts`
  - `/dashboard`
  - `/settings`
- UI is white background, black text, minimal tool style.

## Phase 2

- `npx prisma validate` passes.
- `npx prisma migrate dev` can execute when valid PostgreSQL credentials are provided.
- Seed can create initial data.
- Schema uses Json fields for array-like data.
- Prisma Client is available through `lib/prisma.ts`.

## Phase 3

- User can add a Topic.
- User can add a SourcePost manually.
- User can choose sourcePlatform.
- hotScore calculates correctly.
- SourcePost list sorts by hotScore.
- SourcePost list filters by sourcePlatform.
- Zod validation rejects invalid form data.

## Phase 4

- Clicking analyze generates AI analysis.
- Invalid AI JSON does not crash the page.
- Invalid AI JSON is not written to DB.
- Analysis is saved to PostAnalysis.
- commerceScore syncs to SourcePost.

## Phase 5

- User can add Product.
- User can create Campaign.
- User can choose targetPlatform.
- User can bind Products.
- Sub ID matches:

```text
sourcePlatform_targetPlatform_topicSlug_YYYYMMDD_pNN_productSlug
```

## Phase 6

- Each generation creates exactly 3 drafts.
- Drafts follow targetPlatform rules.
- Every affiliate draft includes disclosure.
- Every draft has platformFitReason.
- No auto-posting exists.

## Phase 7

- User can manually enter clicks, orders, revenue, commission.
- Dashboard totals are correct.
- clicks = 0 never causes division by zero.
- Dashboard shows targetPlatform performance.

## Phase 8

- No crawler features.
- No auto-posting.
- No multi-account matrix.
- No fake engagement.
- No exposed OpenAI key.
- `npm run typecheck` passes.
- `npm run build` passes.
- `npm run lint` passes if a lint script exists.
- README is complete.

## MVP Completion Definition

MVP is complete only when all user-facing workflow steps work end to end:

- Topic creation.
- Manual SourcePost creation.
- sourcePlatform selection.
- hotScore calculation.
- AI analysis.
- Manual Product creation.
- Campaign creation.
- targetPlatform selection.
- Sub ID generation.
- 3 platform-adapted AI drafts.
- Disclosure on drafts.
- Copy/edit/mark published.
- Manual result entry.
- Dashboard statistics.
- Typecheck and build pass.
- No prohibited features.

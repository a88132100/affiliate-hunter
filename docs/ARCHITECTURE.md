# Architecture

## Stack

- Framework: Next.js App Router
- Language: TypeScript
- Styling: Tailwind CSS
- Database: PostgreSQL
- ORM: Prisma
- AI: OpenAI API, server side only
- Validation: Zod
- Package manager: npm
- Deployment target: Vercel

Do not use SQLite, Pages Router, plain JavaScript, crawler packages, or auto-posting packages.

## Target Structure

```text
app/
  (dashboard)/
    layout.tsx
    search/page.tsx
    inspiration/page.tsx
    products/page.tsx
    campaigns/page.tsx
    drafts/page.tsx
    dashboard/page.tsx
    settings/page.tsx
  api/
    topics/
    source-posts/
    products/
    campaigns/
    drafts/
    results/
    dashboard/
components/
  layout/
  ui/
  forms/
  cards/
  dashboard/
lib/
  prisma.ts
  openai.ts
  validators.ts
  utils.ts
  scoring.ts
  subid.ts
  platform-rules.ts
prisma/
  schema.prisma
  seed.ts
types/
  index.ts
docs/
```

## Data Model Requirements

Use PostgreSQL + Prisma. For stable portability, array-like data must use `Json` instead of `String[]`.

Required models:

- Topic
- SourcePost
- PostAnalysis
- Product
- Campaign
- CampaignProduct
- GeneratedDraft
- CampaignResult

Important fields to preserve:

- SourcePost.platform defaults to `manual`.
- PostAnalysis.productKeywords and suggestedAngles are Json.
- Product.affiliateNetwork defaults to `shopee`.
- Campaign.sourcePostId, sourcePlatform, targetPlatform, affiliateNetwork, subId.
- GeneratedDraft.targetPlatform, platformFitReason, hashtags.
- CampaignResult.clicks, orders, revenue, commission.

## API Contract

All API routes must return a consistent envelope.

Success:

```json
{
  "success": true,
  "data": {}
}
```

Failure:

```json
{
  "success": false,
  "error": {
    "message": "Readable error",
    "code": "OPTIONAL_CODE"
  }
}
```

All API routes need `try/catch`.

## AI Boundary

- `OPENAI_API_KEY` is server-only.
- Client components must never read `OPENAI_API_KEY`.
- AI calls must live in API routes or server-only modules.
- AI responses must be validated with Zod before writes.
- Failed validation must return a readable error and must not write to DB.
- AI must not auto-publish content.

## Platform Rules

Create `lib/platform-rules.ts` with target platform labels, style descriptions, allowed formats, and length hints. Draft generation must use these rules.

## Scoring

`hotScore = likes + replies * 3 + reposts * 4`

If views > 0:

`engagementRate = (likes + replies + reposts) / views`

Otherwise:

`engagementRate = 0`

## Current Architecture Gaps

The existing local app is a flat `app/` layout, not yet grouped under `app/(dashboard)`. This is acceptable during transition, but Phase 1 alignment should introduce `/campaigns` and shared component folders before deeper CRUD work.

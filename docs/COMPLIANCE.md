# Compliance

## Prohibited MVP Features

Do not build:

- Automatic crawling of Threads, Instagram, Facebook, Dcard, TikTok, YouTube, Shopee, or any third-party platform.
- Automatic Shopee product scraping.
- Automatic bulk post generation.
- Automatic publishing to social platforms.
- Multi-account matrix management.
- Fake likes, fake comments, fake replies, fake engagement.
- Automatic purchase or self-purchase affiliate flows.
- Platform restriction bypassing.
- Copying or highly rewriting popular content.
- Medical, investment, guaranteed revenue, guaranteed effect, or exaggerated product claims.

## Required User Control

- All popular content inspiration is manually entered by the user.
- All product data is manually entered by the user.
- All publishing is manual copy and publish by the user.
- AI output is a draft, not an auto-post.

## Required Disclosure

Default disclosure:

```text
※ 這篇含分潤連結，購買可能讓我獲得分潤，但不影響你的價格。
```

Any draft containing affiliate links or product recommendations must include disclosure.

## AI Safety Rules

AI prompts and generated content must avoid:

- 保證爆款
- 保證成交
- 必買
- 一定有效
- 最強神器
- 穩賺
- 保證收益
- 醫療療效宣稱
- 投資保證
- 誇大商品效果

AI may:

- Analyze structure, audience, pain point, emotion, and content strategy.
- Suggest product keyword directions.
- Generate new platform-adapted drafts with new examples and angles.

AI must not:

- Rewrite the original content closely.
- Imply guaranteed performance.
- Publish anything automatically.

## Environment Safety

- `OPENAI_API_KEY` must be server-side only.
- API routes must call OpenAI from the server.
- Client components must not import server-only AI modules.
- AI JSON must be validated with Zod before database writes.

## API Safety

All API failures must return readable errors:

```json
{
  "success": false,
  "error": {
    "message": "Readable error"
  }
}
```

Validation failures must not write partial data.

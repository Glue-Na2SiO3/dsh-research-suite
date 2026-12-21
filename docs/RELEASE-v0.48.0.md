# dsh-research-suite v0.48.0 — Research launcher + literature discovery/download/classification

Release date: 2026-12-21

## Research mode launcher

- Visible label is now exactly four Chinese characters: 科研模式.
- New low-saturation capsule: gradient border, breathing soft glow, periodic
  sheen sweep, orbiting dot, hover lift, active press and clear focus ring.
- Style is injected by the launcher itself, so it works before the overlay opens.
- `prefers-reduced-motion` disables animation/transition.

## Research-mode literature discovery

- Library top now has “文献发现 · 搜索并直接下载 PDF”.
- Enter or button searches open literature via arXiv / OpenAlex / Crossref /
  Semantic Scholar (`library.discover`), defaulting to open-access PDFs only.
- Result cards show title, year/authors/venue, source chips, PDF availability
  and a classification preview.
- “下载 PDF 并入库” calls `library.acquire`: metadata is added to the library,
  OA PDF is downloaded to the default `.research-suite/papers/files/` directory,
  `%PDF-` + SHA-256 post-write verification run, attachment is attached and the
  full-text index is built. The UI then selects the paper and opens the reader.
- No open-access PDF → metadata is preserved, the card shows a clear error and
  reader actions offer PDF retry; no paywall/CAPTCHA bypass.
- Automatic classification (`lib/auto-classify.js`) maps title/venue/abstract/
  tags to topic collections (AI/computing, life/medicine, physics/materials,
  math/stats, engineering, earth/environment, chemistry, social/economic,
  humanities/arts, fallback 待归类) and adds `自动分类:<主题>` tags idempotently.
  Reader has “自动分类” and “下载 / 重试 PDF” actions.
- Existing Google Scholar/CNKI advanced search, local search/filter/import,
  notes, annotations, PDF views and reading controls remain.

## Verification

- Full suite: 275 tests; syntax 86 JS files 0 failed.
- New tests: classification rules/fallback/idempotence, discovery OA preview,
  mocked OA acquire + storage + auto-classify + metadata-only error path.
- Real network: OpenAlex/arxiv returned OA PDF candidates; Semantic Scholar 429
  was accurately reported as a partial source failure.
- Real OpenAlex query → PDF 702,939 bytes → 24 pages / 92,549 chars indexed →
  classified as 计算机与人工智能 in a temp workspace (cleaned afterwards).

## Limits

- No real Firefox/WebKit, authenticated DSH browser harness, screen-reader manual
  audit or manual IME verification in this round.
- Discovery depends on external source availability/rate limits; UI reports
  partial source failures and shows results from healthy sources.
- Only legal open-access PDFs are downloaded; paywalls are never bypassed.

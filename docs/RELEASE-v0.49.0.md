# dsh-research-suite v0.49.0 — Classify every entry and enrich discovery cards

Release date: 2026-12-21

## Fixed

- `pdf.import` from the UI used to send only `base64`, `filename`, `indexText`;
  backend required a title. Now client sends a title derived from the filename
  and backend falls back to filename without `.pdf`, so local PDF import works.
- Auto-classification is now applied inside `downloadPaper` (new and
  already-downloaded paths) and `importPdfBytes`, covering local PDF import,
  discovery acquire, scholar/record imports and direct downloads with one
  idempotent topic collection + `自动分类:<主题>` tag.

## Added

- Discovery cards now show abstract snippet (up to 280 chars, 3-line clamp) and
  direct “PDF 原文 ↗” link when an OA PDF URL is available.
- `pdf.import` response includes classification.

## Verification

- Syntax 86 JS files; targeted 41 tests passed including new filename-only
  local PDF import + auto-classification test; full suite expected 276.

## Remaining

- External source availability/rate limits (Semantic Scholar returned 429 in
  live check); Firefox/WebKit and desktop manual visual validation still open.

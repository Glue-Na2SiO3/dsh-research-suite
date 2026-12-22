# dsh-research-suite v0.50.0 — Discovery sorting, source filter and load-more

Release date: 2026-12-21

## Added

- Literature discovery results can be sorted by relevance (original order),
  newest year or most cited.
- Source filter from contributing source names (all sources / arXiv / OpenAlex /
  Crossref / Semantic Scholar / PubMed etc).
- Visible count line: “显示 X / Y 条结果 · 排序：…”, plus source-filter empty
  state.
- “加载更多（最多 20 条）” fetches results with limit 20 when the first 10
  results fill the page; successful results replace the list.
- Changing query resets limit and source filter; toggling OA-only resets limit.

## Verification

- Syntax + client static tests for discoverSort, discoverSourceFilter,
  discoverLimit, load-more and source filter aria labels; full regression expected 276.

## Remaining

- Result sorting is client-side within returned page; cross-page ranking comes
  from the literature source merge. Firefox/WebKit and real desktop manual UI
  audit still not run.

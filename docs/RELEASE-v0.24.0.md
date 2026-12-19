# dsh-research-suite v0.24.0 — Idea board search filter

Release date: 2026-12-20

## Added

- Idea candidate board header search (`筛选 Idea…`) filters client-side by
  title, question, hypothesis, method, status and tags.
- Header shows matched/total idea count; no-match message distinguishes from
  a board with zero ideas.

## Verification

- Syntax + client static tests pass (`ideaQuery`, `visibleIdeaList`, 筛选 Idea).

## Remaining

- Firefox/WebKit and authenticated DSH browser harness;
  backend staged/resumable long tasks.

# dsh-research-suite v0.30.0 — Keyboard navigation for view tabs

Release date: 2026-12-20

## Accessibility

- The seven research workspace tabs (role=tablist / role=tab) now support:
  - ArrowLeft / ArrowRight wrap navigation with selection + focus moving
  - Home / End to first/last tab
  - roving tabindex (selected 0, others -1)
- Existing click/tap tab behavior is unchanged; no data or API behavior changes.

## Verification

- Syntax + client static tests updated for handlers and tabindex.

## Remaining

- Live keyboard interaction was not manually tested with a real screen reader;
  Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

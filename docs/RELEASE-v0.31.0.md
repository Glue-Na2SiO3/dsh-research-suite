# dsh-research-suite v0.31.0 — Escape clears search filters

Release date: 2026-12-20

## Added

- Task board and Idea candidate search inputs now clear on Escape, restoring the
  full board without manual deletion; clear buttons remain available.

## Verification

- Syntax + client static test (`event.key === 'Escape'`) pass.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

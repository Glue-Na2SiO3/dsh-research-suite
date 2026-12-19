# dsh-research-suite v0.25.0 — Idea coverage in 1500-round campaign

Release date: 2026-12-20

## Testing

- Every 100th round of `scripts/campaign-1500.mjs` now:
  - adds an Idea via `workspace.ideaAdd`;
  - scores it via `workspace.ideaScore` (4/4/4/4, risk 2);
  - asserts score 80 and recommendation `prioritize`;
  - asserts `workspace.records.ideas` count and that the scored idea is present.
- Final overview/records cross-check now includes `ideas`.
- Re-run: **1500 rounds / 10,166 probes / 0 issues / 0 slow / 0 throws /
  441 expected rejections / 150 task mutations / 145,507 ms**.
  Report: `reports/campaign-1500-after-round15.json`.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness;
  backend staged/resumable long tasks.

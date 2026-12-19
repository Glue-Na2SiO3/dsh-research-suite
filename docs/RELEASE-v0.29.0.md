# dsh-research-suite v0.29.0 — Full Idea listing beyond 100

Release date: 2026-12-20

## Fixed

- Analogous to the v0.18 task fix: `workspace.records` asked `listIdeas` for only
  100 Ideas. It now uses the registry maximum of 200, so Idea candidate boards
  beyond 100 entries no longer silently hide older ideas.

## Testing

- 1500-round campaign now creates and scores an Idea every 10 rounds instead of
  every 100 (150 scored Ideas total). Each round asserts `records.ideas.length`
  equals the number created and the just-scored Idea (80/100 prioritize) exists.
- Re-run: **1500 rounds / 10,571 probes / 0 issues / 0 slow / 0 throws /
  441 expected rejections / 150 task mutations / 70,966 ms**.
  Report: `reports/campaign-1500-after-round20.json`.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

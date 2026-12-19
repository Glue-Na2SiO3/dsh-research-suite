# dsh-research-suite v0.18.0 — Full task listing beyond 100 tasks

Release date: 2026-12-20

## Fixed

- The cockpit `workspace.records` endpoint asked `listTasks` for only 100 tasks,
  silently hiding older tasks in the task board after crossing 100. It now asks
  for the existing registry maximum of 500.
- Campaign assertion extended: every 10 rounds, `records.tasks.length` must
  equal all generated tasks + seeded task, and every task must have a valid
  status (previously only first 10 statuses were checked).

## Verification

- Full 1500-round campaign after fix: 1500 rounds / 10,121 probes / 0 throws /
  0 slow / 0 issues / 441 expected rejections / 150 task mutations /
  52,075 ms. Report: `reports/campaign-1500-after-round8.json`.

## Remaining

- Real cross-browser matrix and backend staged/resumable long tasks.

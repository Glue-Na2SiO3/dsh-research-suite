# dsh-research-suite v0.17.0 — Bulk task completion

Release date: 2026-12-20

## Added

- Per-column “完成本列 / Complete all” button in todo/doing/blocked columns
  (hidden on done, disabled when column is empty).
- New owner-only RPC `workspace.taskBulkStatus` with `{taskIds,status}`:
  validates 1–200 IDs and status in todo/doing/blocked/done, updates each
  task through existing `updateTask`.
- Success shows “已批量更新 N 个任务。” and records `task-bulk` in UI activity history.

## Verification

- Syntax pass; client + UI bridge tests 20/20 including new bulk update + invalid
  input test.

## Remaining

- Real cross-browser matrix and backend staged/resumable long tasks.

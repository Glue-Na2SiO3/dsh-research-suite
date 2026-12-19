# dsh-research-suite v0.34.0 — Escape cancels task edit

Release date: 2026-12-20

## Added

- In task edit mode, pressing Escape inside the composer cancels the edit and
  clears the loaded fields, matching the existing “取消编辑 / Cancel edit”
  button. No effect when not editing.

## Verification

- Syntax + client static test (`editingTaskId && event.key === 'Escape'`) pass.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

# dsh-research-suite v0.16.0 — Task board inline editing

Release date: 2026-12-20

## Added

- Every task card exposes an **编辑 / Edit** button that loads the task into the
  existing composer, including title, owner, due date, priority, status and notes.
- The primary button becomes **保存修改 / Save changes** in edit mode and sends
  all editable fields through the existing `workspace.taskUpdate` RPC.
- A **取消编辑 / Cancel edit** button clears the edit state and form.
- Edit actions are recorded in local UI activity history.

## Verification

- Syntax and client static tests pass; full suite/package checks recorded in
  the dated test report.

## Remaining

- Real cross-browser matrix and backend staged/resumable long tasks.

# dsh-research-suite v0.23.0 — Task board search filter

Release date: 2026-12-20

## Added

- Task board header search input (`筛选任务…`) filters tasks client-side by
  title, owner, notes, priority, status and due date.
- Filtered columns show “没有匹配任务” when no tasks match; summary count stays
  overall open count.
- Useful after v0.18 fix allowing up to 500 tasks to be listed.

## Verification

- Syntax + client static tests pass (`taskQuery`, `visibleTaskList`, `rs-task-search`).

## Remaining

- Firefox/WebKit and authenticated DSH browser harness;
  backend staged/resumable long tasks.

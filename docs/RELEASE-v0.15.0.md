# dsh-research-suite v0.15.0 — Task board CSV/Markdown export

Release date: 2026-12-20

## Added

- Task board now exports all current tasks as:
  - CSV (UTF-8 BOM, quoted cells, quote escaping, columns id/title/status/owner/due/priority/notes)
  - Markdown table (escaped pipes and newlines)
- Export buttons disable when the task list is empty; export action is logged in UI activity history.

## Verification

- Syntax and client static tests pass; full suite and package checks are in dated report.

## Remaining

- Real cross-browser matrix and backend staged/resumable long tasks.

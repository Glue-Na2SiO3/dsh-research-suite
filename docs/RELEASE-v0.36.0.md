# dsh-research-suite v0.36.0 — Clarify export scope under filters

Release date: 2026-12-20

## Changed

- Export behavior is unchanged: CSV/Markdown always include every task.
- While a task search filter is active, the export buttons now read
  “导出全部 CSV / Export all CSV” and “导出全部 MD / Export all MD”, making
  clear that export is not limited to the filtered view.

## Verification

- Syntax + client static test (`导出全部 CSV`) pass.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

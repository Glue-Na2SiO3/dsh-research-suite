# dsh-research-suite v0.35.0 — Clarify bulk completion scope under filters

Release date: 2026-12-20

## Fixed

- After v0.23 introduced task search, column bulk completion acted on the
  filtered visible tasks while its label/aria still claimed “whole column”.
  Now in filtered state the button reads “完成可见 / Complete shown” with
  aria-label “完成当前筛选结果 / Complete filtered tasks”; when no query is
  active it remains “完成本列 / Complete all”.

## Verification

- Syntax + client static tests for new labels; full regression expected 269.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

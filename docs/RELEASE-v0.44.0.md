# dsh-research-suite v0.44.0 — Filtered task count in board summary

Release date: 2026-12-20

## Added

- While the task search filter is active, the board header summary shows
  “<matched> / <total> 项匹配 · <open> 项未完成”, so the user can see how many
  tasks the query narrowed down to. Without a filter it shows only the open
  task count as before.

## Verification

- Syntax + client static test (`项匹配`).

## Remaining

- Real Firefox/WebKit, authenticated DSH UI harness, backend long-task staging,
  and real screen reader / OS reduced-motion manual verification.

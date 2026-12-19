# dsh-research-suite v0.40.0 — Ctrl/Cmd+Enter submits task from notes

Release date: 2026-12-20

## Added

- In the task composer, Ctrl+Enter / Cmd+Enter now submits (creates or saves)
  from any field, including the notes textarea. Plain Enter in the textarea
  still inserts a newline; single-line Enter and Escape behavior unchanged.

## Verification

- Syntax + client static test (`event.ctrlKey || event.metaKey`); full regression
  must pass before commit.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

# dsh-research-suite v0.33.0 — Task edit focuses the composer

Release date: 2026-12-20

## Changed

- Clicking “编辑 / Edit” on a task loads fields as before, then smoothly
  scrolls the task composer into view and focuses its title input, so the user
  can immediately type in long boards.

## Verification

- Syntax + client static test (`rs-task-field-title input`) pass.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

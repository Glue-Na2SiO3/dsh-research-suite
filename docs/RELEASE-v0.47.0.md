# dsh-research-suite v0.47.0 — IME composition guard for search Escape

Release date: 2026-12-20

## Fixed

- Task and Idea search inputs now return early on `event.isComposing ||
  event.keyCode === 229` before handling Escape-to-clear. Pressing Escape to
  cancel an IME candidate no longer wipes the search field.
- Combined with v0.45.0, all four keyboard-submit/cancel handlers guarded:
  task composer, Idea quick-create, task search, Idea search.

## Verification

- Syntax + client static test expects four composition guards.

## Remaining

- No real IME manual interaction; Firefox/WebKit and backend long-task staging
  remain blocked.

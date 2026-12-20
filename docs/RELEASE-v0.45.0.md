# dsh-research-suite v0.45.0 — Do not submit during IME composition

Release date: 2026-12-20

## Fixed

- `onTaskComposerKeyDown` and the Idea quick-create form keydown handler now
  return early when `event.isComposing || event.keyCode === 229`. Pressing Enter
  to confirm a Chinese/Japanese input-method candidate no longer creates/saves
  a task or Idea prematurely. Normal Enter submit, Escape cancel and
  Ctrl/Cmd+Enter behavior are unchanged outside composition.

## Verification

- Syntax + client static tests assert the composition guard appears twice
  (task composer and Idea quick-create).

## Remaining

- No real IME manual interaction was run; Firefox/WebKit and backend long-task
  staging remain blocked.

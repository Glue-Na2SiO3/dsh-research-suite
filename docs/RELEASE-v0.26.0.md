# dsh-research-suite v0.26.0 — Error toast coverage

Release date: 2026-12-20

## Changed

- Task add/edit/status/bulk catch paths, Idea create/score catch paths and chart
  inspect/generate catch paths now call `showToast(message, 'error')` in
  addition to existing inline error states.
- Error toast uses existing `data-tone="error"` style (red border/text on
  surface) and auto-dismisses after 3.2s.

## Verification

- Syntax and client static test updated for error-toast call pattern.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

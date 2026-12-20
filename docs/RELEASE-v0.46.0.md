# dsh-research-suite v0.46.0 — Live board count announcements

Release date: 2026-12-20

## Accessibility

- Task and Idea board summary spans now use `role="status"`,
  `aria-live="polite"`, `aria-atomic="true"`. When a user types a filter, the
  matched/total and open/total count update can be announced by screen readers
  as one complete phrase.

## Verification

- Syntax + client static test asserts two `'aria-atomic': 'true'` summary rows.

## Remaining

- No real screen reader manual verification; Firefox/WebKit and backend
  long-task staging remain blocked.

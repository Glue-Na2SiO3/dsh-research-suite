# dsh-research-suite v0.43.0 — Reduced-motion-aware scroll

Release date: 2026-12-20

## Accessibility

- Added `prefersReducedMotion` helper (`window.matchMedia` guarded).
- Task edit composer scroll and Idea score shortcut scroll use behavior
  `auto` when `prefers-reduced-motion: reduce` matches, `smooth` otherwise.

## Verification

- Syntax + client static tests for helper and reduced-motion branch pass.

## Remaining

- No real screen reader / OS reduced-motion manual verification;
  Firefox/WebKit and backend long-task staging remain blocked.

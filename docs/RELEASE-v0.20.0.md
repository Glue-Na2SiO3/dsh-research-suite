# dsh-research-suite v0.20.0 — Global toast feedback

Release date: 2026-12-20

## Added

- Bottom-right global toast (`rs-toast`, `role=status`, `aria-live=polite`) for:
  task added, task edited, task status changed, bulk task update and chart
  generated. Auto-dismisses after 3.2s; existing inline notices remain.
- Toast uses accent border, surface background, subtle slide-in animation;
  error tone supported; responsive full-width under 640px; reduced-motion
  disables animation via existing media rule.

## Verification

- Client static tests updated (`rs-toast`, `showToast`); syntax passes.

## Remaining

- Firefox/WebKit compatibility and full authenticated DSH browser harness;
  backend staged/resumable long tasks.

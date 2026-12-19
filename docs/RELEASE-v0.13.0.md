# dsh-research-suite v0.13.0 — Long-task feedback and browser fallbacks

Release date: 2026-12-20

## Changes

- Chart workbench shows an accessible indeterminate progress bar while
  inspecting columns or generating a figure.
- Config import rejects files larger than 2MB before parsing.
- Overlay scrollbars use thin rounded thumbs (standard `scrollbar-color` plus
  WebKit pseudo-elements).
- When `backdrop-filter` is unsupported, cards/panels fall back to a solid
  surface color.
- Reduced-motion CSS disables the new progress animation as well.

## Verification

- Client static tests assert progress bar, scrollbar and size guard strings.
- Syntax check and full suite results are in the dated test report.
- CUA screenshot for this round may be skipped if the environment keeps the
  window minimized; the limitation is recorded honestly in `dev_log.md`.

## Remaining

- Real cross-browser test matrix (the plugin still only has DSH Chromium
  window verification).
- Wiring backend long-task stage events to determinate progress and resumable
  jobs is future work.

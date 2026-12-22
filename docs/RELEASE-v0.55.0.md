# dsh-research-suite v0.55.0 — Batch-classify existing library papers

Release date: 2026-12-21

## Added

- `autoClassifyAllPapers(root, { onlyUnclassified })` pages through all library
  papers (including archived), skips ones already carrying an auto-classification
  tag by default, classifies the rest, and reports total/targets/classified/results.
- RPC `library.classifyAll` (default onlyUnclassified true) and UI button
  “批量自动分类未分类文献 / Auto-classify unclassified” above discovery panel.
  Success message reports count; no unclassified papers yields a friendly no-op
  toast and refresh.
- This brings older library entries imported before auto-classification into the
  same collections/tags system without touching manual tags.

## Verification

- Targeted 16 tests passed (auto-classify + library-discovery + client);
  full suite expected 279. CUA real-UI limitation from v0.54 remains (blank
  minimized window shell during background probe; no foreground activation).

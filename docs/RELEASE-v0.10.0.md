# dsh-research-suite v0.10.0 — 1500-round campaign and chart inspection cache

Release date: 2026-12-20

## Summary

This release adds a deterministic 1500-round researcher-workflow campaign and
uses its first run to find and fix a real repeated-latency issue.

## What the campaign does

`scripts/campaign-1500.mjs` seeds a temporary local workspace with three
library papers (with notes), two datasets (CSV and TSV), and a lab task. For
1500 rounds with a fixed seed it probes UI RPCs:

- `app.status`, `library` (random queries/status/tag/limits),
  `workspace.overview`, `workspace.records`, `paper`, `notes.export`
- `scholar.links`, `chart.sources`, `chart.inspect`
- `workspace.taskAdd`, `workspace.taskUpdate`, followed by records readback
- invalid inputs (missing paper/task, bad dataset path, empty task title,
  unknown endpoint) must reject
- cross-checks overview vs records counts, task counts, JSON serializability

It writes JSON reports to `reports/campaign-1500-<label>.json` and exits
non-zero only when valid probes fail or invariants break. Slow probes
(>2000ms) are recorded separately.

## Baseline findings

`reports/campaign-1500-before.json`

- 1500 rounds, **10,121 probes**
- 0 throws, 0 functional/invariant failures
- 441 expected rejections, 150 task add/update round trips
- **30 issues**: all `chart.inspect` probes took about 2.2–2.5s
- duration 108,337ms

## Unified fix

`lib/chart-workbench.js` now caches `inspectChartDataset` results keyed by
absolute workspace + file path, with cache validation by file `mtimeMs` and
`size`. Entries are invalidated when the file changes; the cache is bounded to
50 entries. `tests/chart-workbench.test.mjs` adds a test that appends a row
and confirms the profile changes from 2 to 3 rows.

## After fix

`reports/campaign-1500-after-1.json`

- same seed and same **1500 rounds / 10,121 probes**
- **0 issues, 0 slow, 0 throws**
- 441 expected rejections, 150 task mutations still verified
- duration **40,914ms** (vs 108,337ms)
- cold inspect still ~2,188ms per fresh Python process (reported separately;
  warmed before measured rounds)

Full details: `reports/campaign-1500-summary.md`.

## Automated tests and release

- Local test suite: **266 passed / 0 failed**.
- Extracted tarball test run recorded in release-manifest.
- No new runtime npm dependencies; no data migration.
- Existing `requirements.txt` remains sufficient.

## Known limits

- The campaign is UI RPC/local workspace automation, not 1500 human GUI
  operations or 1500 real online searches/downloads.
- Browser DOM interactions and animations remain covered by previous real CUA
  verification, not this Node script.
- First chart inspection per file/process still pays Python pandas startup;
  caching only removes repeated unchanged-file cost.
- OCR for scanned PDFs and rectangle/ink annotations remain future work.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

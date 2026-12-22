# dsh-research-suite v0.54.0 — Local search to discovery bridge

Release date: 2026-12-21

## Added

- When the local library query has at least two characters, a concise
  “检索开放文献 / Search open literature” button appears next to the local
  library search input.
- Clicking it copies the current local query into discovery and immediately
  calls `runDiscovery(10, query)`, clearing source filter/reset limit and
  reusing the current year/OA settings. Local search text remains untouched.

## Verification / CUA probe

- Syntax 86 JS files; client static tests cover `.rs-lib-search-row`,
  `.rs-lib-bridge` and title.
- DSH window probe (read-only, background): window was minimized; restored with
  `show()` (foregroundChanged null); accessibility tree exposed only window
  chrome; screenshot stayed blank after 1.2s. Window minimized again; no input
  was sent and no foreground switch was requested. Therefore no real visual
  claim is made for this release.

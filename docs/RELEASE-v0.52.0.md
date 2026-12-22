# dsh-research-suite v0.52.0 — Recent literature discovery searches

Release date: 2026-12-21

## Added

- Successful literature discovery queries are saved in localStorage up to six
  unique recent entries (`dsh-research-suite:discover-history`).
- “最近检索 / Recent searches” chips appear below the discovery hint; clicking
  one sets the query, resets limit/source filter and immediately re-runs via
  `runDiscovery(10, query)`.
- Query override fixes a stale closure when setting query state and re-running
  in the same click.

## Verification

- Syntax + client static tests for history state/storage/callback; full suite
  expected 276.

## Remaining

- History stores query text only (not year/source/OA filters); Firefox/WebKit
  and real desktop manual visual validation remain open.

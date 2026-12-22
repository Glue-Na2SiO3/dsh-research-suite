# dsh-research-suite v0.51.0 — Year-range filter for literature discovery

Release date: 2026-12-21

## Added

- Discovery controls now include start/end year number inputs (1800–2200).
  The values are forwarded as `yearFrom` / `yearTo` to the aggregated literature
  search; changing either resets the limit to 10 so “load more” starts from a
  clean page. Invalid or reversed ranges show an inline error before calling.
- Updated no-result guidance to mention adjusting year range/source filter.
- Mocked `library.discover` regression confirms `yearFrom=2024, yearTo=2024`
  filters out a 2025 result while the OpenAlex source remains status ok.

## Verification

- Syntax + client static tests for year state/error; full suite expected 276.

## Remaining

- Cross-source year normalization depends on each provider's metadata;
  Firefox/WebKit and manual desktop UI checks still open.

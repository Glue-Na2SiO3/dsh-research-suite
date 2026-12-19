# dsh-research-suite v0.5.1 — Test-report metadata fix

Release date: 2026-12-19

## Summary

v0.5.1 is a small metadata-only patch release after v0.5.0. The test runner
previously wrote a hard-coded `"version": "0.4.0"` into
`reports/test-report.json`. `scripts/run-tests.mjs` now reads the version from
`package.json`, so reports built from this release correctly identify
`0.5.1`.

No connector, knowledge, citation, lab, cockpit, PDF-highlight, API or storage
behavior changed from v0.5.0. The feature set is documented in
[RELEASE-v0.5.0.md](RELEASE-v0.5.0.md).

## Verification

- **245 passed / 0 failed** locally, with `test-report.json` version `0.5.1`.
- Extracted release tarball: syntax OK and **245 passed / 0 failed**.
- GitHub Actions success on the release commit and tag.
- Release artifact: `dsh-research-suite-0.5.1.tgz` with SHA-256 in
  `release-manifest.json`; verify the checksum before installing.

## Upgrade

- No data migration or new runtime npm dependency; use the same optional
  Python packages from `requirements.txt` as v0.5.0 (`reportlab` and `pypdf`
  for PDF highlight overlays).
- Reinstall/refresh the bundle in DSH if the profile points to v0.5.0, then
  refresh the Web GUI with `Ctrl+Shift+R`.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

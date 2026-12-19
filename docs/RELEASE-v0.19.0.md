# dsh-research-suite v0.19.0 — Real Edge headless compatibility audit

Release date: 2026-12-20

## Added

- `scripts/compatibility-audit.mjs`:
  - launches installed Microsoft Edge in headless mode on a local probe page;
  - checks `scrollbar-color`, `scrollbar-width`, backdrop-filter, conic-gradient,
    flex gap, CSS grid and optional chaining;
  - statically checks `-webkit-background-clip`, standard background-clip,
    backdrop fallback, standard/WebKit scrollbars and reduced-motion;
  - probes DSH Web URL and records the auth boundary;
  - writes `reports/compatibility-audit.json`.
- Real run: all static checks true and all Edge feature checks true;
  DSH local URL returned 401, so full plugin UI cannot be loaded standalone.

## Verification

- `node scripts/compatibility-audit.mjs` exit 0 after fixing the probe's own
  invalid scrollbar-color test value.

## Limits

- Firefox/WebKit untested; only Edge Chromium feature checks + previous DSH
  Electron Chromium UI verification exist.
- Real authenticated browser harness for the complete plugin UI remains future work.

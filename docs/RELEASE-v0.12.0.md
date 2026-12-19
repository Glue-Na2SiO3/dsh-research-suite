# dsh-research-suite v0.12.0 — Settings, history and configuration backup

Release date: 2026-12-20

## Added

- Top-bar 「设置 / Settings」 panel with local UI activity history.
- History auto-records view switches plus task add/status and chart generation; export as Markdown or JSON; one-click clear UI history.
- Versioned configuration backup/import (`version: 1`) containing theme, accent, reader font size, advanced mode, local annotation notes and activity history. Import validates theme, accent hex, font bounds, note shape and caps counts.
- Reader font size (12–22) now persists via localStorage `FONT_KEY`; restored after page refresh.
- Basic/advanced mode toggle stored locally. Advanced mode reveals a font-size slider and raw config preview.
- Escape closes the settings panel before closing research mode.

## Verification

- `node --check client.js`, syntax check, client static tests and full suite run.
- CUA visual check for this round could not run because the DSH window was minimized by the environment; the UI was verified statically and by tests instead. This limitation is recorded in the dated dev log.
- Stable rollback reference: `v0.11.0`.

## Remaining candidates

- Backend research-log integration and batch operations.
- Cross-browser and long-task progress/resume hardening.

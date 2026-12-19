# dsh-research-suite v0.2.0 release notes

> **Historical only.** v0.2.0 tried composing `dsh-zotero` as an internal dependency. Per user request, v0.3.0 completely removed Zotero and that composition; do not use this release as the current architecture.

Status: published — https://github.com/Glue-Na2SiO3/dsh-research-suite/releases/tag/v0.2.0

## Highlights

### Zotero UI genuinely migrated into the suite

- `dsh-research-suite` now depends internally on `dsh-zotero@1.6.1` and mounts its full UI through the suite's own `cordis.patch.yml`: core, right-sidebar library panel, PDF reader with annotations, scholarly tools, legacy zotero skills and optional enrichment.
- Users install/enable only the one `dsh-research-suite` bundle. The former standalone `dsh-zotero` bundle is no longer enabled or listed as a separate bundle.
- The migrated UI is loaded by the DSH client module loader from the suite's internal dependency and keeps its original chunks/locales/behavior.

### Research-mode color studio and annotation desk

- Six persistent themes: Match DSH, Graphite blue, Warm paper, Forest mist, Nebula dusk, Sakura dawn.
- Custom accent color picker and reset.
- Five highlighter colors, selected-text capture, optional annotation comment, timestamp, deletion and localStorage persistence.
- Visual upgrade: gradient headline, glow and grid backdrop, glass cards with colored top bars, hover lift, entrance animation, responsive layout and reduced-motion support.

### Verification

- **182 passed / 0 failed** automated tests on Windows and Linux GitHub Actions.
- Real DSH window checked: Zotero literature panel opens under suite; color studio opens; Warm paper theme applies; a colored annotation is saved; test state is deleted/restored; returns to full DSH.

## Install / upgrade

```powershell
cd dsh-research-suite
npm install --legacy-peer-deps --ignore-scripts   # installs internal dsh-zotero@1.6.1 UI dependency
# then reinstall/enable dsh-research-suite from DSH plugin_manager and press Ctrl+Shift+R
```

Existing profile users should not re-enable the old top-level `dsh-zotero` bundle: that would create duplicate client-module sources for the same package. Zotero must be running with its local API enabled for live library data; if not, the migrated panel shows an actionable `ZOTERO_NOT_RUNNING` message.

## Companion

`dsh-inline-visuals@1.2.0` is intentionally retained as the generic inline visualization companion (`show_visual`/`edit_visual`); it is not replaced by this suite.

# dsh-research-suite v0.3.0 — Self-contained research suite

Release date: 2026-12-19

## Summary

v0.3.0 removes Zotero, `dsh-zotero`, the old standalone research UI and all runtime
npm dependencies. The suite now provides its own local paper library, original PDF
storage/viewing, reading notes and annotations, research ideas, reproduction
records, local statistics/figures, and structured manuscript writing with exports.

This release is the first **self-contained** release of the suite. v0.2.0 was an
experimental Zotero composition and is superseded.

## Highlights

- **Zero Zotero dependency**: no `research_zotero` / `scholarly_*` tools, no
  `dsh-zotero` package or composed rows. `package.json` has no runtime npm
  dependencies.
- **Self-contained research cockpit** in research mode: `Overview / Library`
  tabs, local library list/search, stats, text reading and original PDF view,
  reading status/favorite controls, notes and colored annotations, six themes
  and custom accent.
- **Open-access acquisition**: `research_download` fetches legitimate OA PDFs,
  stores the original bytes untouched (SHA-256 checked on write, reuse and
  preview), extracts searchable text, and fails honestly on missing OA access
  or non-PDF responses.
- **Idea lab**: `research_idea` persists structured ideas, weighted scores and
  assistive external + local novelty checks with source-failure reporting and
  an explicit not-a-novelty-determination caveat.
- **Reproducible experiments**: `research_repro` creates scaffolds, records
  metadata, runs real local commands with logs/exit codes/timing/metrics, and
  compares reported vs observed metrics (Markdown + JSON).
- **Local statistics and figures**: `research_data` profiles data, runs group
  tests with assumption checks/effect sizes/Holm posthoc and correlations;
  `research_plot` writes PNG/SVG figures plus specs/manifests.
- **Scientific writing**: `research_manuscript` manages structured sections and
  immutable snapshots, resolves citations only from the local BibTeX library,
  and exports Markdown / LaTeX / styled DOCX. Unknown citation keys are errors,
  never invented references.
- **Adapters**: MCP stdio, one-shot CLI, OpenAI tools manifest and 25 research
  skills. 212 automated tests pass locally and in GitHub Actions.

## Upgrade / migration

- Uninstall or disable `dsh-zotero` if it is still present in a profile. It is
  no longer used, and v0.3.0 does not read Zotero libraries or attachments.
- Replace any old research plugin installation with `dsh-research-suite`
  v0.3.0 and refresh DSH (`Ctrl+Shift+R`).
- Existing files under `.research-suite/` (BibTeX library, project state,
  papers, ideas, reproductions, figures, manuscripts) are read in place. Back
  up the workspace before major upgrades.

## Install

```powershell
# In the DSH plugin_manager tool:
# plugin_manager({ action: "install_bundle", target: "C:\absolute\path\to\dsh-research-suite" })
```

Install optional Python dependencies for PDF text extraction, statistics,
figures and DOCX export:

```powershell
python -m pip install -r requirements.txt
```

DSH's bundled Python is discovered automatically. The pure-agent features
(literature search, local library, notes, ideas, reproduction metadata,
manuscript structure) remain usable without extra npm packages.

## Verification

- Local: **212 passed / 0 failed**.
- GitHub Actions: success on the release commit.
- Real DSH checks: local library loaded, `Attention Is All You Need` text shown
  with corrected spacing and original 15-page PDF embedded; live
  `research_data` profile/compare and `research_plot bar`; a real manuscript was
  created, snapshotted and exported to Markdown, LaTeX and DOCX, with the DOCX
  read back to verify paragraphs and resolved citations.
- Release artifacts: `dsh-research-suite-0.3.0.tgz` plus
  `dsh-research-suite-0.3.0.tgz.sha256` and `release-manifest.json` are attached
  to the GitHub release. Verify the SHA-256 before installing.

## Known limits

- The research cockpit is text-first; original PDF preview uses Chromium's
  embedded viewer. Direct highlighting inside PDF pages is not yet included.
- Collection/tag filter controls and note/annotation export in the cockpit are
  planned for a later release.
- Statistical results are exploratory and do not establish causation or replace
  study-design review. Novelty checks are assistive, not exhaustive or legal
  novelty determinations.
- The broad P1 researcher-perspective backlog in `docs/FEATURES.md` (systematic
  review matrices, bias appraisal, sample-size helpers, provenance, submission
  packages, etc.) is a roadmap beyond this release.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

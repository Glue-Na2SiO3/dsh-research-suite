# dsh-research-suite v0.6.0 — Six-area research cockpit completion

Release date: 2026-12-19

## Summary

v0.6.0 closes the remaining gaps in the six research-mode areas shown in the
overview: Literature desk, Writing & submission, Experiments & analysis,
Projects & memory, Talks & proposals, and Research integrity. Existing tools
were extended rather than duplicated where possible, and the six overview
cards now open live capability panels instead of being static text.

Runtime npm dependencies remain at zero and no Zotero/`dsh-zotero` dependency
was reintroduced. New data remains local under `.research-suite/`.

## Six-area completion

### 1. Literature desk — 文献工作台

- New `research_queries`: build structured `AND`/`OR`/`NOT` plans, add title/
  author approximate post-filters, year range, open-access selection and source
  selection; save, list, get, run and delete reusable queries under
  `.research-suite/queries/queries.json`.
- `research_library` now exports BibTeX, CSL JSON, RIS, Markdown with notes and
  annotations, or full JSON. It can also build a reading matrix
  (Metadata / questions / methods / findings / limitations / notes /
  annotations / reproductions) as Markdown, CSV or JSON, derived from local
  library metadata, notes, knowledge cards and reproduction records.
- Existing multi-source search, DOI/arXiv reading, batch ingest, BibTeX,
  Google Scholar/CNKI connectors and local PDF import remain available.

### 2. Writing & submission — 写作与投稿

- `research_manuscript action=preflight`: checks unresolved citations,
  TODO/TBD/XXX/placeholder text, empty sections, missing image files, missing
  abstract/title and no-section manuscripts, with separate errors and warnings.
- `research_manuscript export format=pdf`: local reportlab PDF with title,
  authors, abstract, headings, sections and references; Markdown, LaTeX and
  styled DOCX remain available.
- New `research_proposal`: funder/call/deadline/amount/duration fields; default
  10-section grant template; ordered sections; preflight for placeholders,
  empty sections and missing call/deadline; Markdown and DOCX export. It is a
  local draft only and never submits to a funder.
- `research_idea action=compare`: ranks scored ideas, reports metric leaders
  (risk lower-is-better), and flags unscored ideas or missing novelty checks.
- Existing reference audit, venue selection, submission checklist, reviewer
  responses, novelty scan and CRediT contributions remain available.

### 3. Experiments & analysis — 实验与分析

- `research_protocol`: versioned protocol/lab notebook with objective,
  hypothesis, materials, ordered steps, parameters, revision snapshots and
  deviation records; Markdown/JSON export.
- `research_repro action=package`: bounded ZIP of the reproduction directory
  with `package-manifest.json`; files exceeding `maxFileBytes` or
  `maxTotalBytes` are listed as omitted rather than silently dropped.
- `research_data action=run_compare`: per-metric mean/std, min/max, best run,
  relative change vs baseline, missing values and differing configuration keys;
  defaults direction from metric names and accepts `lowerIsBetter`; explicitly
  does not infer statistical significance.
- `research_plot` adds `roc`, `pr` and `confusion` figures with numeric checks
  (both classes required for ROC/PR). Existing bar/line/scatter/box/hist/heatmap
  figures remain.
- Existing design, data profile, statistical tests, power, dataset registry
  and figure manifest/gallery remain available.

### 4. Projects & memory — 项目与积累

- New `research_evidence`: structured claim-evidence ledger requiring a quote
  and source (or linked local paperId), with page/locator, relation
  (supports/contradicts/neutral/unclear), strength, limitations, tags,
  claim/project links and explicit `aiDistilled` flag.
- `research_evidence verify` checks quotes against the linked local paper text
  index; not-found is not proof of absence and always includes a note. Exports
  Markdown/JSON/CSV audit tables.
- Existing projects, logs, claims, experiments, knowledge cards, review queue,
  concept graph, lab tasks/decisions/failures/handoff remain.

### 5. Talks & proposals — 汇报与申报

- `research_report` adds `slides` and `defense` outlines with slide-by-slide
  speaker notes, evidence/experiment grounding, limitations, next steps and
  anticipated defense questions.
- `research_proposal` supplies the longer written proposal/grant workspace.
- Weekly report, group meeting and poster outline remain available.

### 6. Research integrity — 科研规范

- Evidence ledger flags AI-distilled content, strengths, limitations and local
  quote verification status.
- Existing `research_cite`, `research_verify`, `research_bib`,
  `research_citations`, `research_similarity` and knowledge cards remain;
  similarity output is still explicitly not a formal plagiarism report.

### Cockpit

- The six capability cards are now buttons: clicking opens a panel with
  connected capabilities, tool names, an example prompt, area-specific live
  counts and buttons for the library/figure gallery.
- New owner-only RPC endpoints `workspace.overview` (live counts from JSON
  stores) and `app.status` (version from package.json).
- Footer version now comes from `app.status`; the previous hard-coded
  `v0.4.0` is removed.

## Verification

- Local automated tests: **259 passed / 0 failed**.
- Extracted release tarball: syntax OK and **259 passed / 0 failed**.
- Tool surface: **32 native `research_*` tools and 25 prompts**.
- GitHub Actions: success on the release commit and tag.
- Real DSH checks:
  - saved structured query `"calibration" ("selective prediction" OR "reliability")`
  - evidence ledger verified a saved Attention quote against the local text
    index (`verified: true`, method `local-text`)
  - `run_compare` returned accuracy mean 0.825 / loss mean 0.525, best run
    `tuned`, and `lr` as differing config
  - existing manuscript preflight: 3 sections, 170 words, 2 references,
    0 placeholders, 0 missing citations, 0 issues
  - six cards are clickable; the Experiments & analysis panel rendered real
    counts (0 experiments, 0 reproductions, 1 figure, 1 dataset) and live
    footer `dsh-research-suite · v0.5.1` before the version bump
- Release artifact: `dsh-research-suite-0.6.0.tgz` with SHA-256 in
  `release-manifest.json`; verify checksum before installing.

## Upgrade

- Reads v0.4/v0.5 `.research-suite/` data in place. Back up the workspace first.
- No runtime npm dependencies; Python packages from `requirements.txt` are
  needed for PDF/DOCX/statistics/figures (including reportlab and pypdf for
  highlight overlays and PDF export).
- New local directories/files: `queries/queries.json`,
  `evidence/evidence.json`, `protocols/protocols.json`,
  `proposals/proposals.json`, plus exports under those folders.
- Reinstall/refresh the bundle in DSH if the profile points to v0.5.1, then
  refresh the Web GUI with `Ctrl+Shift+R`.

## Known limits

- Similarity triage is local lexical overlap, not a plagiarism database.
- Quote verification only checks presence in the local extracted text; it does
  not prove truth, source quality or absence from the paper when not found.
- `run_compare` does not run significance tests or infer causality.
- Proposal/preflight outputs are local drafts; users must verify funder rules,
  eligibility, citations and deadlines.
- Interactive freehand PDF selection/annotation and a visual chart builder UI
  remain future enhancements; highlights are generated from saved annotation
  quotes into a derived PDF and figures are generated through `research_plot`.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

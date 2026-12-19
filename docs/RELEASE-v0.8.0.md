# dsh-research-suite v0.8.0 — Researcher journey and complete workspace navigation

Release date: 2026-12-19

## Summary

v0.8.0 responds to a researcher-perspective audit: before this release the
cockpit had many agent tools, but the UI only exposed Overview and Library;
data, writing, projects, communication and integrity records were not visible
as their own workspaces. This release adds a seven-tab information architecture
and real record pages fed by an owner-only `workspace.records` RPC.

The full researcher task prompt used for this pass is in
[RESEARCH-USER-JOURNEY-PROMPT.md](RESEARCH-USER-JOURNEY-PROMPT.md).

## Information architecture

Top navigation now contains:

1. **总览 / Overview** — six capability cards; clicking a card enters its own area.
2. **文献与阅读 / Literature & reading** — existing three-pane library, filters,
   online search/import, PDF reading, PDF selection/highlight, figure gallery
   and chart workbench entry.
3. **数据与实验 / Data & experiments** — real registered datasets, figures,
   protocols, reproductions, study designs and experiment records; chart
   workbench and figure gallery; empty states name the agent tool to use next.
4. **写作与投稿 / Writing & submission** — manuscripts, proposal drafts and
   submission records with status/word/section/version metadata.
5. **项目与证据 / Projects & evidence** — projects, project logs, claims,
   evidence ledger, lab tasks and experiment ledger.
6. **汇报与申报 / Talks & proposals** — proposal drafts, reports/outlines and
   manuscripts feeding talks, posters and defense outlines.
7. **科研规范 / Integrity** — evidence ledger with support/contradict/neutral,
   strength, local verification, AI-distilled flags and limitations, plus a
   tool reference card.

## Backend and UI details

- New owner-only RPC `workspace.records` returns arrays for datasets, figures,
  protocols, reproductions, designs, experiments, projects, logs, claims,
  evidence, tasks, manuscripts, proposals, submissions and reports.
- Dataset records carry path/format/column/provenance counts; figures are
  recent manifest entries with preview paths; protocol records include step,
  deviation and revision counts; reproduction records include run/comparison
  counts and last verdict; evidence includes verification/AI-distilled flags.
- Empty pages show concrete next-step guidance instead of blank space:
  e.g. “use research_dataset register”, “research_protocol create”,
  “research_repro create”, “research_proposal create”, “research_report generate”.
- Clicking any overview capability card now enters its mapped workspace rather
  than opening only a library button.
- Switching workspaces scrolls the overlay back to the top, fixing a real
  usability bug observed when a user visited the data tab after scrolling.
- New pages keep the existing dark glass theme and teal accent, wrap tabs on
  smaller widths, add a subtle rise animation and improve entity metadata
  readability (meta 10px, title 12px, module hints 11px).
- The page includes direct entries for chart workbench and figure gallery, and
  “Open in chart workbench” from each dataset.
- The complete researcher-perspective prompt is saved in
  `docs/RESEARCH-USER-JOURNEY-PROMPT.md` for future audits.

## Verification

- Local automated tests: **264 passed / 0 failed**.
- Extracted tarball will be verified during release (see release manifest).
- New regression: `tests/ui-bridge.test.mjs` checks `workspace.records` returns
  records across areas with real project/log data; client static tests assert
  the seven view names, `workspace.records`, area page/module classes.
- Real DSH CUA checks:
  - top navigation showed seven tab items: 总览, 文献与阅读, 数据与实验,
    写作与投稿, 项目与证据, 汇报与申报, 科研规范
  - 数据与实验 page showed the registered demo scores dataset (6 rows,
    `group` categorical, `value` numeric), the existing generated bar figure
    and the smoke figure, plus protocol/reproduction/design/experiment empty
    states and a working chart workbench button
  - 写作与投稿 showed the existing manuscript and submission; 项目与证据 and
    科研规范 showed the real evidence record “Attention Is All You Need”
    (verified, supports, moderate, page 1); 汇报与申报 showed empty-state
    guidance for proposals and reports
  - scrolling/header clipping observed during tab changes was fixed by
    resetting the overlay scroll on view changes
- Release artifact: `dsh-research-suite-0.8.0.tgz` with SHA-256 in
  `release-manifest.json`; verify checksum before installing.

## Upgrade

- No new npm runtime dependency and no data migration; existing `.research-suite/`
  records are read in place.
- Existing Python packages from `requirements.txt` still cover PDF selection
  (`pypdfium2`), PDF highlight (`reportlab`/`pypdf`), chart workbench and DOCX.
- Reinstall/refresh the bundle in DSH if the profile points to v0.7.0, then
  refresh the Web GUI with `Ctrl+Shift+R`.

## Known limits

- Area pages are primarily read-only views of local records; create/edit/delete
  and exports remain agent-tool operations in the conversation. Buttons that
  are present open the chart workbench, figure gallery or data-driven entries.
- Empty areas intentionally show instructions rather than fake examples.
- OCR for scanned PDFs, rectangle/ink PDF annotations, and richer record
  editing in the cockpit remain future work.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

# Changelog

## 0.1.0 — 2026-12-19

### Added

- First integrated `dsh-research-suite` DSH bundle: 13 Host tools + 25 runtime research skills.
- Multi-source literature search (arXiv, OpenAlex, Crossref, Semantic Scholar) with deduplication and source-failure reporting.
- Bounded reading from DOI, arXiv, public URL and local PDF/DOCX/text.
- Batch PDF/DOCX/text ingest via Python bridge with parsed JSON artifacts.
- BibTeX/RIS/APA/IEEE/GB/T 7714/MLA/Chicago/CSL JSON citation support and BibTeX parser.
- Local BibTeX library management, citation verification, venue metadata lookup.
- Research project, log, claim-evidence and experiment records in `.research-suite/`.
- Local similarity triage with explicit academic-integrity caveats.
- 178 automated tests (all passing) and machine-readable test report.
- DSH client research-mode overlay: `科研模式` launcher, full-screen research workspace, `切回完整 DSH`/Esc back, zh/en copy, persisted client-only state.
- Cross-platform adapters: MCP stdio server (`bin/research-suite-mcp.mjs`), one-shot CLI (`bin/research-suite-call.mjs`), generated `dist/tool-manifest.json`, `dist/openai-tools.json`, `dist/prompts.json`.
- Extended literature sources: PubMed, Europe PMC and DBLP in `research_search`; opt-in via `sources` while the original four remain the default.
- Read-only `research_zotero` tool for the local Zotero API (search, collections, item/children, annotations, attachment full text via local file/URL, citation export).
- Host deployment applied; live `research_search`/`research_read` smoke calls verified. WorkBuddy user MCP config written (verification requires WorkBuddy reload).
- Documentation, prompt catalog, optional Python requirements, GitHub Actions CI.

### Cutover and release

- Cutover executed on 2026-12-19: `dsh-zotero@1.6.1` was disabled and removed from the desktop profile. `dsh-inline-visuals@1.2.0` is intentionally retained as a general visualization companion, not a replaced research-workflow plugin. Pre-cutover profile metadata backup: `releases/before-cutover/`.
- CI fix: test Python discovery now falls back to `python3` on Linux; failing test names are printed on failure. GitHub Actions run succeeded on the final main commit.
- GitHub publication: https://github.com/Glue-Na2SiO3/dsh-research-suite (public, MIT); release v0.1.0.

### Known limitations

- The legacy Zotero-specific panel/reader UI and non-overlapping legacy SOPs are not ported one-to-one; agent-facing Zotero workflows are covered by `research_zotero` / `research_read` and the research-mode window is the new unified surface. Zotero write/cloud API is intentionally not supported.
- Tests are deterministic automated tests; they do not guarantee absence of all defects.

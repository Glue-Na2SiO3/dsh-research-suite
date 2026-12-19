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

### Known limitations

- Old DSH plugins are not removed yet; Zotero reader/panel UI, Zotero write/cloud API and inline visuals remain migration gaps. PubMed/Europe PMC/DBLP and read-only local Zotero access are now covered by the suite.
- GitHub publication: https://github.com/Glue-Na2SiO3/dsh-research-suite (public, MIT); release v0.1.0.
- Tests are deterministic automated tests; they do not guarantee absence of all defects.

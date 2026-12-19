# dsh-research-suite v0.1.0 release notes

Status: **published v0.1.0** — https://github.com/Glue-Na2SiO3/dsh-research-suite/releases/tag/v0.1.0

## Highlights

- Unified DSH Host bundle with **13 tools** and **25 research workflow prompts**.
- DSH Web **科研模式**: full-screen research workspace launched from the lower-left `科研模式` button; `切回完整 DSH` / Esc restores the original UI; client-only state stored in localStorage.
- Literature: arXiv, OpenAlex, Crossref, Semantic Scholar, PubMed, Europe PMC, DBLP adapters; dedupe, source failure reporting, OA links.
- Reading: DOI/arXiv/public URL/local PDF, DOCX, Markdown, TeX — bounded windows with continuation offset; batch ingest to `.research-suite/parsed`.
- Citations: APA, IEEE, GB/T 7714, MLA, Chicago, BibTeX, RIS, CSL JSON; BibTeX parser/library/import/export/dedupe; Crossref/OpenAlex verification with retracted/unavailable distinctions.
- Research records: projects, JSONL logs, claim/evidence ledger, experiments.
- Local similarity triage (explicitly not formal plagiarism detection).
- Read-only local Zotero API tool: search, collections, item children, annotations, attachment full text (local file/URL, bounded windows) and citation export.
- Cross-platform: MCP stdio server, one-shot CLI, generated OpenAI tool definitions / prompt bundle.
- Test suite: **178 passed / 0 failed** (Windows, Node 24.22.3, Python 3.12.14). See `reports/test-report.json`.

## Verification caveats

- OpenAlex and Semantic Scholar can return HTTP 429 in live use; the tools report per-source failure.
- DBLP returned an anti-bot HTTP 202 page during live smoke; DBLP code is covered by mocked tests and reports source failure honestly.
- Zotero local API integration is tested with mocks; local Zotero must be running with Settings → Advanced local API enabled.
- WorkBuddy user-level MCP config is written, but its GUI connection status is not yet confirmed after reload.
- Cutover after this release build: `dsh-zotero@1.6.1` was disabled and removed from the DSH profile; `dsh-inline-visuals@1.2.0` remains as a generic visualization companion. The old Zotero-specific panel/reader UI is not ported control-for-control; agent-facing Zotero tasks are covered by `research_zotero`/`research_read`, and the research-mode window is the new focused UI.

## Release artifacts

- GitHub repository: https://github.com/Glue-Na2SiO3/dsh-research-suite (public, MIT).
- Git tag `v0.1.0` (annotated), pushed with `main`.
- npm-compatible source tarball `dsh-research-suite-0.1.0.tgz` and its SHA-256 attached to the GitHub release.
- CI workflow: `.github/workflows/ci.yml`.

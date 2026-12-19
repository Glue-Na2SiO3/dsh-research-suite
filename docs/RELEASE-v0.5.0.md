# dsh-research-suite v0.5.0 — Scholarly web connectors and P2 research workbench

Release date: 2026-12-19

## Summary

v0.5.0 builds on the self-contained v0.4.0 suite with configurable literature-library
web connectors and the next layer of research knowledge/collaboration tools:
knowledge cards and concept graphs, citation tracing and topic landscapes,
lab task/decision/failure handoff records, CRediT contribution matrices, a
cockpit online search/import panel, star ratings, a figure gallery, and visible
PDF highlights on derived copies.

No Zotero or `dsh-zotero` dependency was reintroduced. Runtime npm dependencies
remain at zero. All new records live in the active workspace under
`.research-suite/`.

## Highlights

### Literature library web connectors — `research_scholar`

- **Google Scholar**
  - SerpAPI connector using a user-supplied `serpApiKey` or
    `SERPAPI_API_KEY`/`SERP_API_KEY`; normalizes title, authors, year, venue,
    URL, PDF link, snippet and citation count
  - direct HTML or configured public mirror bases via `scholarBaseUrls` /
    `RESEARCH_SCHOLAR_BASE_URLS`; reports `PROVIDER_BLOCKED` or
    `PROVIDER_UNAVAILABLE` on verification/limiting instead of bypassing it
- **CNKI**
  - public endpoint attempt with the CNKI search form and HTML-fragment parser
  - explicit `PROVIDER_BLOCKED` on security verification or HTTP 403/429
  - search/advanced-search links for browser handoff
- **Import and acquire**
  - save normalized results to the local library; optionally try an OA PDF
  - import official RIS, RefWorks or BibTeX records (including CNKI exports)
  - import workspace or base64 PDFs with `%PDF-` validation, SHA-256, stored
    original, and text indexing
  - `links` and `status` actions expose handoff URLs and whether a SerpAPI key
    is configured without echoing the key
- **Cockpit**
  - "联网检索" provider/query panel with result cards and "加入文库"
  - direct Google Scholar / CNKI links and local PDF / record import controls

Google Scholar has no official free API. CNKI and mirrors may use CAPTCHAs,
WAF or institutional access. The suite never solves CAPTCHAs, simulates login,
or bypasses paywalls; failures lead to links, official exports and user-owned
PDF import.

### Knowledge, citations and collaboration

- **`research_knowledge`**
  - card types: concept, method, dataset, metric, question, finding, term, note
  - summary/body, question/answer, source quote, page, tags, local paper IDs,
    card links
  - search/filter, question review queue and mark-reviewed counter
  - graph over cards, referenced papers, tags and free concept links
  - Markdown, JSON and Mermaid export
- **`research_citations`**
  - `trace`: resolves a local paper ID, DOI or title through OpenAlex; fetches
    bounded referenced works and citing works; saves trace JSON plus a Mermaid
    graph
  - `landscape`: bounded topic sample by year, venue, title keywords and
    citation count; reports failed sources and coverage caveats; saves JSON
    and Markdown
- **`research_lab`**
  - tasks with owner, due date, priority, status, notes and links
  - decisions with rationale, alternatives and impact
  - failure records with what was tried, symptom, cause, resolution and lesson
  - generated handoff README combining project context, tasks, decisions,
    failures and recent logs
  - CRediT contribution matrix with role validation, Markdown matrix and
    generated contribution statement (plus JSON)

### Cockpit and PDF

- **1–5 star paper rating** stored in the local paper library
- **Figure gallery** reads `.research-suite/figures/manifest.json` and displays
  PNG/SVG previews through a path-constrained RPC
- **`research_library` annotations → highlighted PDF**
  - `scripts/highlight_pdf.py` finds saved annotation quotes with pdfplumber,
    draws translucent rectangles with reportlab and merges them into a derived
    PDF with pypdf
  - derived file stored under `.research-suite/papers/annotated/`
  - the original PDF and its SHA-256 stay unchanged
  - unmatched quotes, rotated pages and out-of-range pages are reported as
    `skipped`; nothing is guessed
  - cockpit "带高亮 PDF" action loads the derived copy in the embedded viewer

## Upgrade / migration

- v0.5.0 reads existing `.research-suite/` data in place. Back up the workspace
  before upgrades.
- No Zotero dependency, no runtime npm dependency and no `npm install` step.
- PDF text extraction, analysis, figures, DOCX and the new PDF highlighting
  require optional Python packages from `requirements.txt`. `reportlab` and
  `pypdf` were added for highlight overlays and merging.
- Re-enable/reinstall the bundle in DSH if your profile points to an older
  version, then refresh with `Ctrl+Shift+R`.
- New local data locations: `.research-suite/knowledge/cards.json`,
  `.research-suite/citations/`, `.research-suite/lab/lab.json` and
  `.research-suite/papers/annotated/`.

## Install

```powershell
# In the DSH plugin_manager tool:
# plugin_manager({ action: "install_bundle", target: "C:\absolute\path\to\dsh-research-suite" })
```

Optional Python dependencies:

```powershell
python -m pip install -r requirements.txt
```

## Verification

- Local automated tests: **245 passed / 0 failed**.
- CI: GitHub Actions success on the release commit.
- Tool surface: **28 native `research_*` tools and 25 prompts**.
- Real DSH checks:
  - `research_scholar status/links`; cockpit "联网检索" panel, Google
    Scholar/CNKI links and import controls rendered
  - `research_knowledge` created two cards, built a 7-node/9-edge graph and
    exported Markdown/JSON/Mermaid
  - `research_citations trace` on local PLOS paper
    `doi:10.1371/journal.pone.0358974` returned 3 references and 1 citing work
    from OpenAlex; a follow-up landscape request surfaced an OpenAlex HTTP 429
    as `failedSources` instead of inventing data
  - `research_lab` created a task and a decision record
  - figure gallery loaded the real `smoke-method-comparison.png` preview
  - PDF highlight: generated a derived copy of the 15-page Attention PDF with
    a visible yellow highlight from one saved annotation quote; derived file
    was 2,259,785 bytes and the original SHA-256 stayed
    `bdfaa68d…8df697`
- Release artifact: `dsh-research-suite-0.5.0.tgz` with SHA-256 in
  `release-manifest.json`; verify checksum before installing.

## Known limits / not included

- The PDF highlight feature is quote-anchored and generates a visible
  **derived** overlay; it is not interactive freehand/selection editing inside
  the PDF viewer, and rotated pages are not automatically highlighted.
- CNKI automated search can be blocked by security verification; Google
  Scholar HTML/mirrors can be unreachable or challenged. SerpAPI needs the
  user's own key and quota. No CAPTCHA/paywall/login bypass is provided.
- Merge-mirror endpoints are user-configured and untrusted third-party data;
  confirm their provenance and terms before configuring them.
- The figure gallery is a read-only preview; figure creation remains the
  `research_plot` agent tool. There is no visual chart builder UI yet.
- Citation traces use OpenAlex only (not Semantic Scholar) and may be rate
  limited or incomplete; verify metadata and citation direction at the source.
- Contribution roles use the CRediT taxonomy but authors must confirm the
  matrix and any acknowledgement/ authorship obligations before submission.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

# dsh-research-suite v0.4.0 — Research workflow expansion

Release date: 2026-12-19

## Summary

v0.4.0 builds on the self-contained v0.3.0 suite with the researcher-perspective
P1 workflow layer: systematic-review records and evidence synthesis, study
design/pre-registration/ethics, dataset dictionaries and provenance, sample-size
and power calculations, submission checklists and reviewer responses, weekly/group
meeting/poster drafts, and a more capable research cockpit.

No Zotero or `dsh-zotero` dependency was reintroduced. Runtime npm dependencies
remain at zero. Everything new is stored locally under the active workspace in
`.research-suite/`.

## Highlights

- **Systematic review — `research_review`**
  - review question, protocol, eligibility include/exclude criteria, source counts
  - title/abstract and full-text screening records linked to local papers
  - PRISMA-lite counts derived from local records
  - evidence matrix with built-in and custom columns
  - risk-of-bias domains with low / some_concerns / high / unclear judgements
  - Markdown, JSON and four CSV exports
- **Study design — `research_design`**
  - question, design type, falsifiable hypothesis, outcomes and analysis plan
  - sample size/power plan, randomization, blinding, stopping rules
  - inclusion/exclusion criteria and ethics fields (approval, consent, data
    protection, risks and mitigations)
  - completeness checklist and immutable local pre-registration snapshot (JSON + Markdown)
  - explicitly a local snapshot, not a submission to a registry
- **Dataset governance — `research_dataset`**
  - workspace file registration with byte size and SHA-256
  - source, URL, accession, license, version, owner and access date
  - column data dictionary; optional automatic profile-derived types
  - provenance events for collection, cleaning, transformation, validation,
    analysis and export
  - integrity verification and Markdown/JSON dictionary export
- **Power analysis — `research_data action=power`**
  - two-sample t test, one-way ANOVA, two proportions, correlation
  - required per-group sample size and achieved power at a supplied n
  - explicit approximation and design caveats
- **Submission and reporting — `research_submission`**
  - local checklist templates for CONSORT, STROBE, PRISMA, ARRIVE, TRIPOD and GENERIC
    (aids only; always check the current official guideline)
  - status, venue, article type, deadline, notes
  - checklist evidence/owner/state
  - reviewer comments, responses, manuscript changes, locations and resolution status
  - Markdown exports and a local ZIP submission package combining the latest
    manuscript exports, extra workspace files, summary, checklist and response letter
- **Research communication — `research_report`**
  - weekly report, group meeting outline, poster outline
  - aggregates local projects, logs, claims, experiments, reproductions, reviews,
    designs, datasets and manuscripts for a chosen period
  - manual highlights and next steps; writes Markdown into `.research-suite/reports/`
- **Cockpit enhancement**
  - library filters: collection, tag, reading status and favorites-only, plus clear-all
  - per-paper notes and colored annotations exported to Markdown or JSON under
    `.research-suite/papers/exports/`
  - preserved six themes, custom accent, glassy three-pane layout and reduced-motion support

## Upgrade / migration

- v0.4.0 reads existing v0.3.0 `.research-suite/` data in place. Back up the
  workspace before upgrades.
- No Zotero dependency, no runtime npm dependency, and no `npm install` step.
- For statistics, figures and DOCX/ZIP exports, ensure optional Python packages
  from `requirements.txt` are available to DSH's Python. DSH's bundled runtime is
  discovered automatically.
- Re-enable/reinstall the bundle in DSH if your profile still points to v0.3.0,
  then refresh with `Ctrl+Shift+R`.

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

- Local automated tests: **228 passed / 0 failed**.
- CI: GitHub Actions success on the release commit.
- Real DSH checks:
  - created a review and screened local `arxiv:1706.03762`; PRISMA-lite counts updated
  - registered the local demonstration CSV; auto profile dictionary, SHA-256 and
    provenance stored
  - `research_data power`: two-sample t, d=0.5, power=0.8 → 64 per group
  - created a submission linked to the exported manuscript, marked a checklist item,
    added and resolved a reviewer comment, and built a 7-entry ZIP (manuscript
    Markdown/LaTeX/DOCX, PNG, summary, checklist, response letter)
  - generated weekly and poster Markdown reports from local records
  - cockpit favorites filter changed `2 / 2` to `1 / 2`; a temporary note was
    exported to Markdown from the reading pane; test data was restored afterwards
  - v0.3.0 checks remain valid: original 15-page PDF embedded, 39,882 indexed
    characters, statistics/figure/manuscript export verified
- Release artifact: `dsh-research-suite-0.4.0.tgz` with SHA-256 in
  `release-manifest.json`; verify checksum before installing.

## Known limits / not included

- The cockpit is still text-first for reading; original PDF preview uses the
  Chromium PDF viewer. Direct highlighting inside rendered PDF pages is not included.
- Pre-registration is a local immutable snapshot, not an external registry submission.
- Reporting-guideline checklists are local templates, not a substitute for the
  current official checklist or journal instructions.
- Review screening, bias appraisal and reports are researcher/agent-entered and
  must be checked against sources. Automation does not certify systematic reviews.
- Further P1/P2 ideas such as concept graph, contribution matrix, ethics workflow
  expansion and richer in-PDF interactions remain in `docs/FEATURES.md` roadmap.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

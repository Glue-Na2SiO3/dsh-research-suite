# dsh-research-suite v0.56.0 — In-app manuscript workbench

Release date: 2026-12-23

## Why this round

Whole-workflow audit found the writing & submission area was still a read-only
record dashboard: users had to ask the agent to create/edit manuscripts and
then could only inspect them. That breaks the day-to-day writing loop.

## Added

- In-app manuscript workbench in 写作与投稿 / Writing & submission:
  - New manuscript form (title + optional venue)
  - Open manuscript picker with word counts
  - Editable metadata: title, venue, status, abstract
  - Section editor: new section, select section, title/content Markdown,
    save, delete (with confirm), outline and word counts
  - Citation/placeholder preflight button displaying errors/warnings
  - Export Markdown and DOCX with saved-path notice
  - Refresh records after writes; success/error states
- Owner-only RPC endpoints:
  `writing.manuscriptCreate`, `writing.manuscriptGet`,
  `writing.manuscriptUpdate`, `writing.sectionSave`, `writing.sectionDelete`,
  `writing.preflight`, `writing.export`.

## Verification

- `node scripts/check-syntax.mjs`: 87 files, 0 failed
- New `tests/writing-ui.test.mjs` covers full lifecycle through RPC and reads
  exported Markdown back; clean/warning preflight and error codes checked.
- Targeted client/ui-bridge/writing tests: 23/23 pass.
- Full suite expected 280.

## Still open

- Data/protocol/evidence/project/report pages still need direct create/edit
  forms in later rounds; this release does not claim full UI parity.
- Real desktop visual validation remains limited by the previously documented
  CUA blank minimized DSH window; no visual claim is made here.

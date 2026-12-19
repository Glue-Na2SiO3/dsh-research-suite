# dsh-research-suite v0.21.0 — Idea quick-create from the board

Release date: 2026-12-20

## Added

- Quick idea capture form in Projects & evidence → Idea candidates:
  - title (required, max 500)
  - question, hypothesis, method (max 5000 each)
  - submit button disabled while busy/no title
- New `workspace.ideaAdd` RPC uses existing `createIdea`; after success clears
  form, refreshes records, logs activity `idea`, and shows a toast.
- New UI bridge regression test creates an idea, reads it in workspace.records
  and rejects an empty title.

## Verification

- Syntax 83 files 0 failed; client + UI bridge 21/21 tests; full suite expected 268.

## Remaining

- Idea scoring UI (still `research_idea score` via conversation);
  Firefox/WebKit; backend staged/resumable long tasks.

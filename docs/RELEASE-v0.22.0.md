# dsh-research-suite v0.22.0 — Idea score form

Release date: 2026-12-20

## Added

- Idea candidate board now contains a scoring form when at least one idea exists:
  - select idea
  - novelty / impact / feasibility / data readiness / risk selects 1–5
  - optional rationale up to 5000 chars
  - Save scores button
- New `workspace.ideaScore` RPC uses existing `scoreIdea`.
- After saving: score/100 + recommendation toast, activity history `idea-score`,
  records refresh so the score bar and five metric bars update immediately.
- New UI bridge test: metrics 4/4/4/4 risk 2 → score 80 and recommendation prioritize;
  workspace.records exposes updated score.

## Verification

- Syntax 83 files 0 failed; client + UI bridge 22/22 tests; full suite expected 269.

## Remaining

- Firefox/WebKit compatibility, authenticated DSH browser harness,
  backend staged/resumable long tasks.

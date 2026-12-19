# dsh-research-suite v0.37.0 — Preselect newly created Idea for scoring

Release date: 2026-12-20

## Changed

- `workspace.ideaAdd` result now populates `ideaScoreId` with the newly created
  Idea's id (or empty when absent), so the score form is ready for the new Idea
  immediately after creation.

## Verification

- Syntax + client static test for the new-idea preselect expression pass.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

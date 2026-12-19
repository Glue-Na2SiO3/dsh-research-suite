# dsh-research-suite v0.39.0 — Enter submits Idea quick-create

Release date: 2026-12-20

## Added

- Pressing Enter inside one of the Idea quick-create single-line inputs (title,
  question, hypothesis, method) calls addWorkspaceIdea, matching task composer
  submit. The separate five-dimension score panel is unaffected.

## Verification

- Syntax + client static tests; full regression must pass before commit.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

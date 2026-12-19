# dsh-research-suite v0.38.0 — Enter submits task composer

Release date: 2026-12-20

## Added

- In the task composer, pressing Enter while focus is in a single-line input
  (INPUT element) calls addWorkspaceTask, creating or saving the task. Textarea
  notes keep Enter for newlines. Escape cancellation remains.

## Verification

- Syntax + client static tests for handler and INPUT guard pass.

## Remaining

- Firefox/WebKit and authenticated DSH browser harness; backend long-task staging.

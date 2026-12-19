# dsh-research-suite v0.14.0 — Client timeout and input length guards

Release date: 2026-12-20

## Changes

- `callBridge` now races every local RPC with a 120000ms timeout, clears the
  timer in `finally`, and reports `CLIENT_TIMEOUT` with a clear message. Callers
  may pass `options.timeoutMs` with a minimum of 1000ms.
- Task owner input has maxLength 300 and notes maxLength 10000, matching the
  local task registry limits; title already had maxLength 500.
- Existing progress bar/skeleton, scrollbar and CSS fallback from v0.13.0 stay.

## Verification

- Syntax check and client static tests updated; full suite is in the dated test report.

## Remaining

- Real cross-browser matrix and backend long-task staged/resumable execution
  are still pending.

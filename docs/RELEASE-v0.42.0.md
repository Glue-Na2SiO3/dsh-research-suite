# dsh-research-suite v0.42.0 — Distinct accessible names for Idea score buttons

Release date: 2026-12-20

## Accessibility

- Every Idea card's Score shortcut now carries `aria-label`
  “评分: <idea title> / Score: <idea title>” so repeated “评分” buttons can be
  told apart by screen reader users. Visible label and click behavior unchanged.

## Verification

- Syntax + client static test (`rs-idea-score-link', 'aria-label'`) pass.

## Remaining

- No real screen reader manual audit; Firefox/WebKit and backend long-task
  staging remain blocked.

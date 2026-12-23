# dsh-research-suite v0.57.0 — Direct project logs, claims and evidence capture

Release date: 2026-12-23

## Why this round

The projects & evidence page already displayed projects, logs, claims, evidence,
ideas and tasks, but only ideas/tasks could be created in the UI. The research
memory loop therefore still required leaving the cockpit for log/claim/evidence
capture. This round connects the three highest-value record primitives.

## Added

- In 项目与证据 / Projects & evidence, a “科研记录快速录入 / Quick research records”
  workbench with three cards:
  1. **Project log** — title, kind, linked project, content
  2. **Claim / hypothesis** — text, status, confidence 1–5, linked project
  3. **Evidence record** — optional local paper link, source, quote, relation,
     strength, limitations, optional local full-text verification
- Owner-only RPC endpoints:
  - `workspace.logAdd` → `addLog`
  - `workspace.claimAdd` → `addClaim`
  - `evidence.add` → `addEvidence`
- New entries are written to the current workspace, show success/error feedback
  and trigger `workspace.records` refresh.
- Forms include project/paper selectors populated from real records and paper
  library; evidence saves with optional `verify: true`.

## Verification

- Syntax 88 JS files, 0 failed
- `tests/project-records-ui.test.mjs` creates project + log + claim + evidence,
  checks project linkage, then reads back through `workspace.records`
- Targeted client/ui-bridge/project-record tests 23/23 pass
- Full suite expected 281

## Still open

- Dataset/protocol/experiment/submission/report direct editing remains to be
  connected in later rounds.

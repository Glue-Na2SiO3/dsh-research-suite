# dsh-research-suite v0.9.0 — Visual research cockpit, task board and Idea clarity

Release date: 2026-12-20

## Summary

v0.9.0 is the visual and workflow polish pass requested after v0.8.0:

- the Overview now shows a real-count **research asset bar chart** and a
  **task status donut** instead of text-only cards;
- the Data & experiments view shows actual PNG figure thumbnails inline, not
  only a list of paths;
- Projects & evidence now has an editable **Kanban task board** (todo / doing /
  blocked / done) with quick task creation and status buttons;
- ideas get a clear **Idea candidate board** with question, score, status,
  recommendation, five self-assessment bars and tags;
- papers, citations and reproduction repositories expose external links:
  paper page, DOI, arXiv, open-access PDF, code repository, data/models.
- reading desk now has a text-size control (`A− / A+`, 12–22px) next to the
  existing text/PDF/PDF-select modes.

## Visual dashboard and charts

- `科研资产总览 / Research assets` bar chart uses live counts from
  `workspace.overview`: papers, knowledge cards, evidence, protocols,
  manuscripts, figures, datasets, projects. Every bar has a count label and a
  colour from a coherent blue/teal/violet/warm palette.
- `任务进度 / Task progress` donut is built from live task status counts and
  shows total, completed/total fraction, a four-colour legend and up to three
  open task previews linking to the task board.
- Fixed a latent bug: the overview-count effect previously ran only after a
  capability card was clicked, so the new dashboard initially showed zeros.
  It now loads when the overlay opens on Overview.
- Fixed a hook-order bug introduced during development where a new gallery
  effect was placed after an early return; it was moved above the return so
  React keeps hook order stable on open/close.
- Fixed a TDZ render bug where the paper-links module was referenced by the
  writing view before its declaration; it now loads before all views that use it.

## Inline figure gallery

- Entering Data & experiments triggers the existing gallery loader and shows
  up to four actual PNG previews in a full-width showcase card at the top of
  the module grid.
- Each card shows the figure title, type and creation date; the existing
  gallery preview and chart workbench buttons remain available.

## Task board

- New owner-only RPCs:
  - `workspace.taskAdd` → existing `addTask` (title, owner, due, priority,
    status, notes)
  - `workspace.taskUpdate` → existing `updateTask` with status/title/owner/
    due/priority/notes patch
- Projects & evidence view shows four status columns, a compact composer
  (title, owner, due date, priority, status, optional notes) and per-card
  buttons to move a task to todo/doing/blocked/done.
- Empty columns show a quiet “暂无任务” placeholder; task errors and success
  notices are visible; buttons have accessible labels like `完成: <title>`.
- Live verification: added “检查论文外链并规划下一步阅读” with owner `lead`,
  saw it in 待办, clicked 开始, and confirmed it moved to 进行中 with the notice
  “任务状态已更新。” The overview donut updated to 0/2 complete with a todo and
  doing segment.

## Idea board

- `workspace.records` now also returns `ideas` and minimal paper metadata for
  link cards.
- Idea cards are readable at a glance: title, status, score/100, research
  question or hypothesis, coloured score bar, novelty/impact/feasibility/
  data-readiness/risk bars with 1–5 values, recommendation and tags.
- The board clearly states that scores are researcher-entered and only aid
  ranking; they do not prove novelty. Empty state tells the user to call
  `research_idea create` and `research_idea score`.
- Not-yet-scored ideas show `未评分` without fake bars.

## External links and reading assistance

- Library reading desk: paper page, DOI, arXiv and open-access PDF links
  generated from local metadata; links open in a new tab with
  `noreferrer noopener`.
- `论文与引用链接 / Paper & citation links` module in Writing & submission and
  Integrity lists local papers with their links and a clear paywall boundary
  note.
- Reproductions show paper page, code repository and data/models links when
  those URLs are stored in the reproduction card.
- Reader has `字号 A− 15 A+` control (12–22px); live verification clicked A+
  and the displayed value changed to 16, with the text rendered larger.
- Existing DOI/arXiv/OA link fields are used as stored; no link is fabricated
  and no paywall bypass is attempted.

## Verification

- Full local test suite: **265 passed / 0 failed**.
- Extracted release tarball verification recorded in release-manifest.
- New regression: `workspace.taskAdd` + `workspace.taskUpdate` via owner-only
  RPC; `workspace.records` includes ideas/papers plus existing arrays; client
  static tests cover dashboard, gallery, task board, idea board and chip links.
- Real DSH CUA checks:
  - Overview showed 9 asset items across 8 bars with non-zero real counts and
    task donut 0/1 complete
  - Data & experiments showed `2 张图`, actual bar chart and smoke figure PNGs
  - Projects & evidence showed Idea board empty state, Task board with one
    existing task; adding a task and moving it to 进行中 both persisted
  - Integrity showed `论文与引用链接` with arXiv, DOI and open-access PDF
    hyperlinks for both local papers
  - Library showed paper homepage and open-access PDF links, plus A− / A+ font
    controls; A+ changed the value to 16
  - Home task donut refreshed to 0/2 after the task board change

## Upgrade

- No new npm runtime dependency. No data migration: existing task, idea and
  library records are read in place.
- Existing Python packages from `requirements.txt` remain sufficient.
- Reinject/reload the bundle and refresh the Web GUI (`Ctrl+Shift+R`) if old
  client code is cached.

## Known limits

- Area pages still focus on read-only record lists except for the new
  editable task board; creating projects/logs/claims/proposals etc. remains an
  agent-tool operation with explicit instructions in empty states.
- Idea board is a read-only view; create/score/update still use
  `research_idea`.
- External link buttons open public pages; availability depends on upstream
  websites, network access and the actual URL stored in the local record.
- OCR for scanned PDFs and rectangle/ink PDF annotations are still future work.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

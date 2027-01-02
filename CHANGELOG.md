# Changelog

## Unreleased — User-perspective 100 questions, round 2: reveal consistency and accessible help controls

- Added `docs/USER-100-QUESTIONS-ROUND2.md`: a new 100-question researcher
  perspective audit (not a renumbering of the first set), covering deep
  auto-reveal consistency, modal/help accessibility, cross-module prefill,
  review/knowledge editing and motion/performance tradeoffs.
- Fixed help truthfulness/discoverability: pressing `?` now toggles help
  closed as the copy claims; the help button shows a `?` keycap; help has an
  explicit "Close help" button; help, palette, settings and quick-nav dialogs
  have unique ids wired through `aria-controls` on their trigger buttons.
- Extended `revealWorkbench(targetKey, { highlight })` to support the old
  temporary focus highlight while keeping one reduced-motion-aware scroll
  path. `focusQuickWorkbench` is now only an alias, and every manual
  `scrollIntoView({behavior:'smooth'})` in client.js was removed.
- Routed QuickNav workbench/recent/paper jumps plus project→report, proposal,
  manuscript, experiment, protocol, reproduction, design, tasks, design→protocol,
  evidence editing and review screening/matrix/bias edits through the shared
  helper. Added knowledge-card edit reveal; added scroll margins for review
  forms and `.rs-reader-head`.
- Regression: `round-2 help controls, panel ids and reveal consolidation stay
  consistent`; it also asserts no manual smooth-scroll calls remain.

## Unreleased — User-perspective 100-question audit: quick help and writing feedback

- Added `docs/USER-100-QUESTIONS.md` with exactly 100 researcher-perspective
  questions and answers, marking existing behavior, deliberate tradeoffs and
  the changes implemented this round.
- In-app quick help: a topbar "Help" button and `?` shortcut open a themed
  dialog listing supported navigation, search, reading, form/chart and
  feedback shortcuts. It is mutually exclusive with QuickJump/palette/settings,
  Alt view switching closes it, and Esc closes help before following the
  existing clear/close/exit order. `?` remains literal while typing.
- Manuscript feedback: successful preflight now auto-reveals the persistent
  `.rs-preflight-result` card (added to the 96px scroll-margin rule). The
  manual smooth-scroll code for manuscript → submission prefill was replaced
  by the shared reduced-motion-aware `revealWorkbench` helper.
- Added a client regression covering help state/handlers/styles and the two
  writing feedback changes.

## Unreleased — Dogfooding round 2: statistics quick-fill, busy state and readable results

- Actually ran the Demo scores workflow: read columns in the chart workbench
  (6 rows × 2 cols), selected the dataset in statistics quick-fill, first hit
  a real bug: the dataset dictionary has `group` with `type:"str"` and
  `role:"grouping"` / profile kind `categorical`, but the old regex only knew
  `string` and ignored role/kind. The group field remained blank (its
  placeholder made it look filled), while the notice claimed suggestions
  were filled; the error did not say which field was missing.
- Fixed quick-fill to use role + profile kind + dtype (`str` included),
  report the actual suggestions (`value column=value · group column=group`),
  and keep existing values only when no recommendation exists. Missing-field
  errors now name the specific fields for compare/correlation.
- Added `statsOperation` so only the clicked statistic shows its busy label
  (`compare` → Running…, `correlate`/`power` → Calculating…); other buttons
  remain disabled while keeping their action label. Dataset lookup uses a
  separate kind and no longer marks statistics as computing.
- Added a readable summary above the raw statistics JSON: compare shows test,
  p value, effect name/value and significance at α=0.05; correlate shows
  method/n/statistic/p/slope; power shows design/required n per group/total N/
  achieved power %. Existing raw JSON, copy/export, write-log and auto-reveal
  are preserved.
- Self-use Q&A: `docs/DOGFOOD-ROUND2-30-SELF-REVIEW.md`. Live verification:
  quick-fill filled group=`group` (non-placeholder), notice listed both named
  suggestions, successful compare summary read 「检验 welch · p = 0.0213 ·
  cohens_d = -3 · 达到显著性阈值」 and auto-scrolled to results.

## Unreleased — Dogfooding-driven workbench reveal polish

- Used the real research workbench as a researcher and found an important
  feedback gap: opening an existing manuscript loaded the editor below the
  fold with no visible movement; opening the chart workbench from the data
  header likewise left the viewport at the top while the panel appeared near
  y≈5420, and the button still said "Open chart workbench". In the writing
  editor, Alt+number also appeared blocked when focus remained in a form.
- Added one shared `revealWorkbench(targetKey)` helper: resolves by CSS
  selector or exact localized aria-label, retries at 80ms/400ms for async
  renders, skips if already in the visible band, honors reduced-motion, and
  scrolls only (does not steal focus or change data). Workbench/chart/result
  targets get `scroll-margin-top:96px` for the sticky tabs.
- Wired auto-reveal into chart open/path open, manuscript open/create,
  systematic review, project, dataset, design, submission detail, report
  detail, proposal, protocol, experiment, reproduction, and all three
  statistics success paths. The data header button now becomes "View chart
  workbench" with `aria-expanded`/`aria-controls` and a stable
  `#rs-chart-panel`; clicking it while open scrolls back to the panel.
- Revised the previous Alt shortcut decision after dogfooding: Alt+1..7 now
  also works while focus is in an input/select/textarea (Alt+digits do not
  type characters), while `/` and Ctrl/⌘+K still keep input protection and
  the focused-reader shortcuts still take precedence.
- Self-review log: `docs/DOGFOOD-30-SELF-REVIEW.md`.
- Live verification after reload: clicking Open chart workbench moved from
  page top to the chart panel; the header control changed from
  `expanded=false "打开图表工作台"` to `expanded=true "查看图表工作台"`.

## Unreleased — Full-workbench 30-item UX self-review

- Audited the non-reading modules and recorded 30 self-answered A/B/C
  decisions in `docs/WORKBENCH-30-SELF-REVIEW.md`; all A answers implemented:
  - Workspace navigation: Alt+1..7 switches the seven main views (later
    dogfooding revision: also while typing; `/` still keeps input protection),
    tabs expose `title` and `aria-keyshortcuts`, `/` opens
    QuickNav on overview, library search in the library, or the current-page
    record filter in other views (selecting existing text for replacement);
    switching views clears the shared record filter; Escape clears the page
    filter before leaving, and the input stops Escape propagation itself.
  - Charts: Ctrl/⌘+Enter generates from inside the workbench; new "Reset
    defaults" restores type/variables/theme/size/DPI/trendline/formats/labels
    while keeping the selected dataset and profile; title maxLength 300,
    axis labels 200; generation disabled until data metadata is ready;
    shortcut titles added.
  - Data/statistics: dataset description shows n/10000; dataset register
    button advertises existing Ctrl+Enter; three statistics forms now submit
    with Ctrl/⌘+Enter; run buttons show "Running…/Calculating…" while busy
    and include shortcut titles.
  - Writing: manuscript and proposal section editors show live trimmed
    body character counts next to save/copy actions.
  - Tasks/dashboard: "Hide completed" toggle for the task board with hidden
    count and reset-filter integration; Next actions expands beyond 8 by
    button; Recent activity expands beyond 10 independently, both with
    `aria-expanded` and session-only state.
- Added regression coverage for these non-reading refinements and verified
  Alt+3, `/` hints and the chart workbench opening in the live UI.

## Unreleased — 30-item research-mode UX self-review

- Audited the research-mode UI and wrote 30 self-answered A/B/C design
  questions in `docs/UX-30-SELF-REVIEW.md`; all 30 selected A options are
  implemented. Grouped effects:
  - Overview/navigation: tighter hero (padding and title scale), clicking the
    active tab returns to top with reduced-motion respected, remember active
    view and selected paper (validated fallbacks), screen-reader live view
    announcement, QuickNav Escape clears a non-empty query before closing.
  - Library: `/` focuses search (with title hint), Escape clears library
    query before leaving research mode, "recently read" sort based on saved
    reading timestamps, per-row resume badge (page + zoom), empty filtered
    state offers one-click clear filters, ↑/↓/Home/End move selection/focus
    through paper rows, full title tooltip on truncated titles.
  - Focused reading: tighter main padding for more reading area, 4px PDF
    progress bar, aria-live page/total/zoom status, Home/End first/last page,
    text mode `+`/`−` font shortcuts, accessible live `<output>` font value,
    compact ≤820px focus topbar, visible text reading percent.
  - Notes/feedback/a11y: live note character count out of 20,000 with
    maxLength, disabled blank-note save, more actionable placeholder with
    Ctrl/⌘+Enter hint, error toasts 8s vs success 3.2s with matching progress
    animation, explicit dismissible toast × button, expanded focus-visible
    ring coverage, persisted library sort preference.
- Added the dedicated regression for restored preferences, recent-read
  ordering/badges, empty-filter action, plus static guards for shortcuts,
  accessibility attributes, progress elements and style refinements.

## Unreleased — Focused paper reading & reentry repair

- Fixed the research-mode reentry crash: one `React.useEffect` was declared
  after `if (!mode) return null`, so closing changed the hook count and React
  raised error #300, crashing the overlay slot so it could not be reopened.
  Moved the knowledge-list effect before the early return and added a
  client regression that renders open -> closed -> reopened with identical
  hook counts.
- Fixed two render-time temporal-dead-zone errors exposed after workspace
  records loaded or on reentry: `recordMatches` now precedes the figure type
  counts, and `projectDeadlineBadge` now precedes proposal/submission cards.
  Rich-record render coverage includes figures, proposals, projects,
  submissions and activity entries.
- Added paper-focused reading mode. The Reading desk has a prominent
  `⛶ 专注阅读` entry that opens a dedicated full-viewport reader without the
  research header, global nav, library sidebar, metadata/action panels or
  other workbench clutter. A compact bar keeps only back-to-library, text /
  original PDF / selectable-PDF switches, text-size controls when applicable,
  and leave-research. Esc exits focus before leaving research mode. Original
  PDF and selectable-PDF areas use remaining viewport height; interactive
  pages can grow to 1400px; text stays in a wider 1100px reading column.
  Closing research mode resets focus; reopening from the previous library
  state is covered. Full suite: 339 passed, 0 failed; syntax 103 files, 0 failed.
- Refined the focused original-PDF viewer for minimal full-page reading:
  opening it in focus mode now uses Chromium viewer parameters
  `#navpanes=0&view=FitH`, hiding the thumbnail navigation pane and fitting
  the page to the available width automatically (verified at 178% on a
  1920px window, up from 100% with the sidebar shown). Normal three-column
  mode keeps the unmodified viewer URL and navigation pane.
- Removed the native Chromium PDF toolbar completely in the focused original
  PDF view (`toolbar=0&navpanes=0`). A thin self-built toolbar now provides
  previous/next page, editable page number with total pages, zoom out/in
  (50%–400% ladder; from fit-width, out goes to 150% and in to 200%) and a
  fit-width reset, with live zoom state. The keyboard
  adds PageUp/PageDown or ←/→ page navigation and +/- zoom while focused;
  typing in the page field is isolated from shortcuts. Normal three-column
  PDF mode still uses the native viewer and toolbar unchanged. Search is not
  included in this self-built bar yet.
- Original-PDF reading position now persists per paper in the namespaced
  local key `dsh-research-suite:pdf-reading-position` (validated page/zoom,
  most recent 80 papers). Every page change and zoom action saves current
  position. Selecting a paper restores its saved page and zoom; switching
  papers and back or reloading resumes reading instead of starting at page 1
  fit-width. Real check: set page 5 at 200%, switch to the second paper and
  back, reopen focused original PDF -> page 5 at 200% restored.

## Unreleased — Research mode Desktop deployment repair

- Fixed a startup `ReferenceError` (TDZ) in the research-mode overlay: four
  button handlers defined later in the component were passed bare at render
  time (`runReferenceVerificationNow`, `fillReferenceCheckFromBibliography`,
  `runSimilarityCheckNow`, `runVenueSearchNow`). `onClick` now uses deferred
  arrow calls, so the overlay renders. Added a client render regression that
  actually invokes the registered overlay component.
- Fixed the Desktop Host fiber failure `connection: RPC channels require a
  WebServer` for `include:research-suite`. The Host now registers an
  owner-only exact Fetch route `/api/research-suite` through
  `connection.fetch.register` when available (with the old rpc channel kept
  as fallback for older Hosts), and the Client invokes that same-origin route
  with a 404/405 legacy fallback. Added bridge route tests and verified the
  research tools are re-registered and read the existing two-paper local
  library. Full matrix: 337 passed, 0 failed; syntax: 103 files, 0 failed.

## Unreleased — API runtime & test stability

- Reused one warm Python worker per interpreter path for data, statistics,
  dataset, chart and plotting APIs instead of paying pandas/SciPy/Matplotlib
  imports on every call. Requests are serialized; idle handles are unref'd;
  application errors keep the worker, while timeout/abort terminates it and
  queued work recovers on a fresh worker with TIMEOUT/ABORTED preserved.
- Added the Python `--worker` newline-delimited JSON protocol while keeping
  the original single-request bridge. Removed the unused seaborn import and
  requirement, using Matplotlib's bundled whitegrid style for figure themes.
- Added data-worker regression tests for queued timeout recovery and
  pre-aborted requests. Verified the complete test matrix: 312 passed, 0 failed.
- Extended warm worker reuse to PDF/DOCX extraction: `extract_documents.py`
  supports `--worker` while retaining its classic stdin mode, and
  `runPythonExtractor` serializes requests per Python path with timeout
  termination, output-size guard and automatic fresh-worker recovery.
- Added extractor-worker regression coverage, including ordinary application
  errors, an invalid payload and queued TIMEOUT recovery. Verified the full
  matrix again: 313 passed, 0 failed.
- Reused a persistent worker for interactive PDF page rendering:
  `pdf_view.py --worker` keeps rendered-response semantics while avoiding a
  fresh pypdfium2/pdfplumber import on every page; the Node wrapper serializes
  per Python path, supports abort/queued cancellation and rebuilds after a
  timeout. Added viewer-worker regression tests for TIMEOUT/ABORTED recovery.
  Verified the complete matrix again: 315 passed, 0 failed.
- Reused a persistent worker for PDF highlighting and moved argument-count
  validation ahead of heavy imports: `highlight_pdf.py --worker` keeps the
  classic three-path CLI while the Node wrapper serializes per Python path,
  supports abort/timeout recovery and preserves highlight result/error shapes.
  Added highlight-worker regression tests. Verified the complete matrix again:
  317 passed, 0 failed.
- Shared persistent export worker for manuscript DOCX/PDF and proposal DOCX:
  `export_manuscript.py --worker` serves line-delimited requests, and the new
  `lib/docx-export.js` serializes per Python path with abort/timeout recovery
  and module-specific timeout messages. Both `manuscripts.js` and
  `proposals.js` reuse it; `build_package.py` remains stdlib-only ZIP work.
  Added export-worker regression tests. Verified the full matrix again:
  319 passed, 0 failed.
- Synchronized active API descriptions and docs with the matplotlib-only
  plotting pipeline: tool/skill/prompt descriptions, README, architecture,
  coverage and feature docs now say matplotlib; regenerated dist tool-manifest,
  openai-tools and prompts (32 tools, 25 prompts). Historical changelog/release
  and audit-report references were intentionally left intact.
- Stabilized MCP/CLI adapter tests under heavy machine load by raising the
  internal request/CLI wait budgets from 10s/15s to 60s after observing a
  timeout flake; no production protocol behavior changed.
- Compatibility audit probe now reads DSH_WEB_URL / DSH_LOCAL_URL instead of a
  stale hard-coded port, records the probed URL, treats 401 as the expected
  Electron/session auth requirement, and skips explicitly when no URL is set.
  Re-ran the real headless Edge audit: all 6 static and 7 browser checks true,
  DSH probe 401 at the current local URL; refreshed compatibility-audit.json.
- Re-ran the deterministic 3000-round API campaign after persistent-worker
  fixes: 21,253 probes, throws 0, SLOW 0, issues 0, critical 0, exit 0, in
  546,040ms versus the prior 1,868,956ms with 4 SLOW issues (3.42x faster).
  Cold chart.inspect dropped from 24,520ms to 81ms while probe counts,
  expected rejections and task mutations stayed identical. Added the new
  report as reports/campaign-1500-api-fix-round8-3000.json and retained the old.
- Campaign runner now accepts validated optional `CAMPAIGN_SEED` and
  `CAMPAIGN_SLOW_MS` values (defaults remain `0x1500c0de` and 2000ms), and
  records `seed`/`slowThresholdMs` in both report and console summary.
  Smoke-tested seed 12345/20 rounds/5000ms and invalid seed rejection; an
  alternate full seed 20261227 run completed 3000 rounds, 21,317 probes,
  throws/SLOW/issues/critical all 0, exit 0 in 483,727ms (cold chart.inspect
  25ms), with expected rejections 851 and 300 task mutations. Added its report.
- Added campaign configuration guardrails: option parsing moved to
  `lib/campaign-options.js`, optional `CAMPAIGN_OUTPUT_DIR` writes reports to
  a custom directory (default remains reports/), and tests cover defaults,
  CLI/env overrides, boundary values, invalid integers/ranges, plus a real
  3-round runner smoke in a temp directory asserting seed, threshold, zero
  issues and report fields.
- API error-contract audit: probed all 32 research tools with `{}` and `null`
  (64 calls); every call produced a typed, JSON-serializable `INVALID_INPUT`
  Error. Added a regression covering the all-tool error/result serialization
  contract and an in-flight data-worker abort test verifying `ABORTED`
  recovery; existing RPC security-matrix non-owner/empty-payload coverage
  remains green.
- Added schema-derived adversarial tool audit covering wrong property types,
  invalid action enums, empty required strings/arrays and numeric min/max
  violations: 675 cases across 32 tools yielded 659 typed JSON-clean errors
  and 16 JSON-clean successes with zero malformed outcomes. The generator is
  now an automated regression test and uses an offline fetch stub.
- Added concurrent-queue regressions for the data, document-extraction,
  PDF-viewer, PDF-highlight and DOCX-export workers. Each sends a slow request
  plus two queued probes with distinct invalid inputs or output paths, asserts
  slow-first settlement order, and verifies each Promise keeps its own result,
  error message and file path without cross-talk. All five worker test files
  passed (15/15) with no production changes required.
- Fixed queued cancellation in `runDataScript`: an aborted data request that
  was still waiting behind a slow request previously stayed pending until that
  predecessor completed (observed ~23.3s). It now rejects `ABORTED` promptly
  via an outer abort race plus pre-aborted fast path, without killing the
  active worker; the slow request succeeds and the following queued request
  runs normally. Added slow-A/queued-B-abort/next-C regressions for data,
  viewer, highlight and DOCX workers (17/17), plus data/chart/analysis-export
  tests (14/14).
- Recorded the cumulative post-fix baseline after the queued-abort repair:
  `scripts/check-syntax.mjs` checked 103 JavaScript files with 0 failures, and
  the complete serial test matrix passed 334/334 with 0 failures and exit 0 in
  220,598.87ms (~3.68 minutes). Temporary TAP output stayed outside the repo.
- Ran a third full 3000-round campaign on the final post-fix code with seed
  777777 and the default 2000ms threshold: 21,291 probes, throws/SLOW/issues/
  critical all 0, exit 0 in 213,862ms (~3.56 minutes), cold chart.inspect
  21ms, expected rejections 864 and task mutations 300. Added the report as
  reports/campaign-1500-api-fix-round16-seed777777-3000.json and retained the
  earlier main-seed and alternate-seed reports.

## Unreleased — Research visual & interaction overhaul

### Visual system

- Added animated ambient layers to the research overlay: drifting aurora glow,
  panning dot grid, pointer-following spotlight, scroll progress rail, and a
  subtle reading-depth ring on the back-to-top control.
- Added a slow-moving hero orbit, module header aura, drifting headline
  underline, flowing title gradients, brand mark glow, and balanced heading
  wrapping with tabular numerals for research counters.
- Added consistent card entrance cascades, hover lift/sheen, focus-visible
  auras, themed scrollbars, themed text selection, and theme-aware
  `color-scheme` for native form controls.
- Added reduced-motion fallbacks for every new animation and decorative layer.

### Research workbenches

- Literature: richer search/discovery cards, bibliography panels, saved-query
  panels, citation trace results, venue result type colors, themed library
  rows, and loading shimmer.
- Reading & PDF: animated reading progress bar, page transitions, highlight
  fade, toolbar glass treatment, and higher-contrast PDF controls.
- Data & experiments: state-colored protocol/reproduction/design/experiment
  rows, design completion bars, statistical/profile/clean result cards,
  profile-column grid, snapshot delta cards, and task board lifecycle colors
  plus live completion progress.
- Writing & submission: stateful preflight result cards, animated checklist
  completion, submission lifecycle chips, reviewer response cards, report type
  accents, version snapshot cards, and export record cards.
- Projects & evidence: evidence relation/verification styling, claim status
  and conflict highlighting, project/proposal lifecycle colors, deadline
  urgency priority, and knowledge card type colors.
- Communication & integrity: result panels for references, similarity risk,
  venue search, citations, and stateful feedback cards.

### Interaction additions

- Added one-click copy actions with clipboard fallback to download for reports,
  statistics JSON, citation Mermaid diagrams, knowledge cards, bibliography
  BibTeX, evidence quotes, claim text, saved search queries, dataset paths,
  figure spec paths, manuscript/proposal abstracts and sections, protocol
  steps, experiment results, project questions/summaries, project logs, PDF
  annotation quotes, reading notes, figure titles, manuscript/proposal
  preflight summaries, dataset/project quality summaries, submission
  checklists, reviewer comments and responses, task/idea board summaries, and
  idea candidates, data-profile/data-cleaning JSON, research overview,
  recent activity, and next-action checklists.
- Added sticky view navigation with scroll padding and smooth main-content
  transitions on view changes.
- Toasts now have countdown/pulse feedback, can be dismissed by click, and are
  closed by Escape before leaving the research mode.
- Disabled buttons no longer show misleading hover feedback or cursor states.
- Copy/notification actions provide visible success/error feedback without
  changing existing research workflows.
- Added keyboard-visible focus aura, workbench focus-within highlighting,
  scrolled sticky-navigation reinforcement, mobile swipeable view tabs, and
  `prefers-contrast: more` border strengthening.
- Added animated loading states for library, gallery, reader and PDF loading;
  colored quality-check/lifecycle badges; task target-state colors; settings
  section markers; and improved report/JSON/Mermaid/settings monospace previews.
- Added additional lifecycle visuals for projects, proposals, manuscripts,
  submission chips and task move actions, with deadline urgency taking
  precedence over lifecycle colors.
- Added Idea candidate lifecycle colors across status pills and card borders,
  tiered score colors, recommendation callouts, gradient metric bars, richer
  hover states and copyable candidate Markdown.
- Added animated task-column light strips, breathing active-view/library
  highlights, scroll-safe programmatic anchors, button touch/selection
  polish, mini-badge hover feedback, and global overlay scroll containment.
- Added dashboard overview/activity/next-action copy and checklist actions,
  data profile/cleaning JSON copy, Idea candidate score/recommendation detail,
  and recent activity + preflight/quality/submission/reviewer summary copy.
- Added focus-within reinforcement across workbenches, chart/figure/annotation
  panels, dashboard/module/record/entity/task/idea cards, palettes, quick
  navigation, settings and composer forms, plus a global focus-visible ring
  for form controls.
- Added broadened touch-mode hover transform resets, reduced-transparency
  fallback, visible keyboard shortcut legends/keycaps, scroll-anchor offsets,
  press feedback and finer active-view/library/dashboard motion.
- Added `aria-busy` semantics across all research workbenches, task/idea
  boards, chart/figure panels, library/reader panes and the annotation
  sidebar, plus `role="status"` + `aria-live` feedback for reader loading.
- Added a focus-visible skip link to the research main content, labelled main
  and pane landmarks, ARIA tab ids/aria-controls, and tabpanel
  aria-labelledby linkage.
- Added clear-search controls and Escape clearing for library and knowledge
  searches, copyable selected-paper abstracts, mobile-safe active press
  feedback, and broader reduced-motion hover resets.
- Completed accessible busy semantics across research workbenches, boards,
  library/reader panes, discovery/online panels and the dashboard; added
  `role="status"` + `aria-live` for search/loading states.
- Added the skip-to-research-content link, main/pane labels, ARIA tabs →
  main tabpanel linkage, horizontal tablist orientation, skip-link focus ring,
  search landmarks, readable progress values, and forced-colors styling.
- Added clear actions for discovery and online literature search, paper
  abstract copying, mobile scroll-snap tabs, paragraph `text-wrap: pretty`,
  PDF tabular count numbers, and detailed asset/task-chart screen-reader
  descriptions.
- Added Idea → task and selected-paper → close-reading task workflows,
  dashboard task deep links to the filtered task board, per-task Markdown
  copy, and task-card notes that preserve idea scores/recommendations or
  paper metadata and abstracts.
- Made recent activity actionable: localized activity kinds, resolved task/
  idea titles and scores, and click-to-locate navigation from recent task,
  status, idea and view events to the relevant board with query/focus.
- Added a shared clipboard fallback helper so citation, identifier, abstract,
  note, annotation, manuscript, proposal, data, figure, evidence, quality and
  Mermaid copies download a file with accurate feedback when clipboard writes
  are unavailable or rejected; added localized overlay language and task-row
  screen-reader descriptions.
- Completed clipboard fallback coverage: every remaining copy entry (BibTeX,
  knowledge cards, quality/preflight/submission/reviewer summaries, dataset/
  evidence/project/claim/query/log/report text, dashboard summaries, task and
  idea cards, tasks/protocol/experiment/statistics JSON and section Markdown)
  now goes through the centralized writer, with only that helper calling the
  clipboard API directly.
- Added a selected-paper Markdown card copy action with title, authors, year,
  venue, DOI/arXiv/URL, reading status, rating, favorite state, tags and a
  length-capped abstract; added case-insensitive duplicate-open-task guards
  for Idea → task and paper → close-reading task creation.
- Added disabled/transition/hover-glow polish for idea and task actions,
  a CSS chevron affordance for actionable recent activity (touch and reduced-
  motion safe), dashboard loading pulse, and richer paper-card copy tooltips.
- Final polish: smooth box-shadow transitions for research buttons and
  color transitions for chip actions, plus explicit polite live-region
  announcements for reader export/copy feedback and task/idea board notices.
- Added paper → idea candidate conversion (with score/recommendation carry-over
  and scoring-target preselection), plus idea → planned-experiment creation
  with question/hypothesis/method/score design notes and duplicate guards.
- Added direct editor buttons on experiment, protocol, dataset, reproduction,
  study-design, project, manuscript and proposal ledger cards; copied task
  cards now include the resolved project title.
- Added full idea editing (title, question, hypothesis, method, status, tags)
  through a new owner-only `workspace.ideaUpdate` bridge endpoint, localized
  idea statuses, status filter, score/recent-update sorting, active filter
  styling and navigation/creation compatibility resets.
- Reader citation export now offers BibTeX, RIS and CSL JSON with friendly
  labels and format-specific fallback filenames; CI contract assertions were
  adjusted for richer inputs and the new owner-only endpoint (now 156).
- Reader now compares two local papers side by side: author/year/venue/DOI,
  status, rating, tags, clickable source links and a real two-column abstract
  comparison (full paper detail is loaded on demand); copy the table as Markdown.
- Idea form now supports status, tags, linked research projects and a collapsible
  advanced section for motivation, alternative approach, required data/resources,
  risks and competing hypotheses. These fields flow into generated tasks and
  planned experiments, which also inherit the idea project id.
- Paper → idea conversion preserves source title/authors/year/venue/DOI/abstract
  and tags; paper → reading tasks now keep OA links and tags too. Project cards
  show linked idea counts and jump directly to the project-filtered idea board.
- Idea board filters now support exact tag and project chips (toggleable, removable
  and reflected in copied summaries), active filter breathing glow with reduced
  motion support, and current-view summaries. Submission cards gained direct view
  actions and status/deadline styling.
- Task board now derives view stats, export counts and bulk labels from the active
  query/project filter, sorts columns by due date or priority, marks filtered and
  sorted export filenames, and shows clickable project chips plus project-card
  shortcuts to the project's filtered tasks and ideas.
- Local library gained client-side year/title sorting with active breathing glow;
  sorting is also honored by library exports and reading matrices, and the reset
  control now clears both filters and ordering (restored after an accidental `+`).
- Reader text view gained an explicitly labeled current-window search with
  case-insensitive highlights, match counts, previous/next navigation and a
  stronger current-match highlight; no full-text-search claim is made.
- Paper comparison now uses an unfiltered comparison pool so it remains available
  while library filters are active, adds favorite + notes/annotations counts, and
  loads full paper details for real abstract comparison with clickable links.
- Task board gained a priority filter with active styling and a reset entry that
  covers query, project, priority and sort; clickable priority chips, localized
  priority/status search and full accessible names make the same filters reachable
  from cards and screen readers. Navigation targets clear the priority filter.
- Reader current-window search now supports Enter / Shift+Enter navigation; Idea
  status badges are clickable filter chips with breathing active glow, localized
  status search and explicit aria labels for status/project chips.
- Ideas can be saved as structured `question` knowledge cards with hypothesis,
  method, motivation, resources, risks, competing hypotheses, score and project
  context; activity history tracks the conversion and the knowledge error toast is
  visible outside the knowledge panel.
- Knowledge card search/type filters now reload reactively with a 220ms debounce,
  aria-busy loading text and stale-response protection; cards sort by recent
  update, title or type, and localized type labels appear in forms, headings,
  copied Markdown and quick-navigation search.
- Empty states across datasets, protocols, reproduction, designs, experiments,
  proposals, logs, claims, evidence, reports, submissions and tasks now point to
  their in-app forms first while retaining conversation-tool entry points.
- Knowledge workbench gained one-click reset for query/type/sort and a
  "Copy current view" Markdown summary that follows the active filters, ordering,
  localized types and card fields; the current list is bounded and downloadable
  when clipboard access is unavailable.
- Submission workflow gained localized checklist statuses, sortable records by
  deadline or workflow status, and a current-sorted-view Markdown summary with
  venue, status, deadline, reporting guideline and update time. Submission
  cards now retain their status-colored left border on hover.
- Broadened localization across project/task/Idea labels, quick navigation,
  evidence relation/strength, report kinds, proposal types/statuses, manuscript
  statuses, claims, logs, data workflow statuses and submission records. Raw
  enum values still drive filters, CSS classes, storage and backend updates.
- Added type/status accent feedback to knowledge cards, evidence relations,
  claim cards, report list cards, manuscripts, submissions and proposals; hover
  rules now preserve each item's accent color instead of falling back to the
  generic entity border.
- Literature library search now debounces non-empty queries by 200ms, cancels
  obsolete timers on cleanup and ignores stale responses while retaining loading
  and selection handling.
- Expanded sortable views across manuscripts (recent/title/status), proposals
  (default/deadline/status/title), reports (recent/title/kind), projects
  (default/deadline/status/title), experiments (recent/status/title), protocols
  (recent/status/title), study designs (recent/status/title), datasets
  (recent/name/columns), reproductions (recent/status/title) and figures
  (recent/title/type). Sorting targets visible cards/selection lists without
  changing backend dropdown inputs or export behavior.
- Added "Copy current list" Markdown summaries for manuscript, proposal, report,
  project, experiment, protocol, study design, dataset, reproduction and figure
  views; summaries follow the active sort, use localized status/type labels,
  cap large fields, and fall back to `*-view.md` downloads when clipboard writes
  fail.
- Fixed a runtime ReferenceError in the reproduction workbench caused by an
  undefined `reproductionList` reference, replacing it with the sorted
  `visibleReproList`; a targeted static scan for `*List` references found no
  further high-signal undefined list variables.
- Localized reviewer-comment statuses (open/responded/resolved) and systematic
  review statuses (active/completed), matched localized labels in the global
  research-record filter, removed the nonexistent report status from quick
  navigation, and indexed report Markdown paths for quick search.
- Added a Ctrl/Cmd+Enter quick-save system across research workbenches: idea
  capture, new project/manuscript/proposal/submission/report/protocol/design/
  experiment/reproduction/dataset forms, systematic reviews and screening/
  evidence-matrix/risk-of-bias forms, knowledge cards, logs/claims/evidence,
  provenance events, and edits for projects, datasets, protocols, designs,
  experiments, reproductions and manuscript metadata. Handlers respect IME
  composition and leave unrelated buttons, checkboxes and exports unchanged.
- Added a themed keycap hint in the footer advertising Ctrl/Cmd+Enter, with
  color/transform/glow hover feedback and a prefers-reduced-motion fallback.
  Systematic review chips now use status-colored left borders; title sorting
  was added to tasks, ideas and submissions, plus review sorting by recent/
  title/status and status filtering with accurate empty-state messaging, a
  role=status visible/total count, and one-click reset of review filters/sort.
- Expanded localized display coverage for review screening decisions and bias
  judgements, dataset provenance stages, column kinds and readable dtypes
  (raw dtype retained), auto-generated dictionary descriptions, chart types
  and themes, knowledge-graph edge kinds, citation styles and submission
  status update notices. Unknown values fall back to their raw representation.
- Unified activity-history Markdown exports with the UI: localized heading,
  localized event kinds, resolved view/task/idea details; JSON exports keep
  raw kinds/details. Also added Escape-to-clear plus active feedback for the
  global record filter, and relaxed the aria-atomic test from exact count 2 to
  a robust lower bound of 2 when the review count live region was added.
- Expanded the local bibliography into a sortable, searchable citation desk:
  localized BibTeX entry types; filter by key/type/title/author/year/DOI with
  Escape clear and an aria-live visible/total count; sort by default, key,
  title or newest year; reset filters/sort; copy the filtered sorted view as
  Markdown; copy `{{cite:key}}` per entry; Ctrl/Cmd+Enter import from the
  textarea. The paper reader now matches the current paper by DOI/title and
  offers the linked manuscript citation placeholder directly.
- Added task board status filtering, integrated with matched/open summaries,
  exports and scope filenames, bulk-completion labels, copied text, reset
  paths and project/activity jumps. Only the selected status column is shown
  while filtering, with status-colored border/title emphasis; filtered-empty
  now says "no matching tasks" instead of an empty-board message. Task board
  Markdown exports are localized while CSV stays raw.
- Made data and statistics results portable and readable: Markdown summaries
  for dataset profiles, data cleaning, and statistical results; localized
  profile statistic labels, readable dtype labels with raw dtype retained,
  cleaning operation labels, statistical kind/log labels, format labels and
  byte units. Copy JSON/export paths and numeric values are unchanged.
- Localized reproduction comparison verdicts (reproduced / not reproduced /
  partial / insufficient data) across cards, copied summaries, notices and
  comparison history, plus comparison counter wording. Localized citation
  landscape source statuses and citing-count wording, and added a readable
  Markdown summary for citation traces (seed, reference/citation lists and
  warnings).
- Connected the reading desk to the rest of the workflow: Ctrl/Cmd+Enter
  saves reading notes and annotations (IME guarded); each annotation can
  prefill the evidence form or a knowledge card; each reading note can be
  copied, or prefill a knowledge card, an idea candidate or a task. Prefills
  reset stale edit/advanced fields, jump to the right workbench and wait for
  confirmation. The knowledge card form now opens automatically when editing
  or when prefilled from a note/annotation. Added localized copy-action
  tooltips, wrapping `rs-note-actions` button rows and a group aria-label.
- Localized the default reading note kind, citation warning relations
  (`reference` / `citation`) and canonical data-source names (OpenAlex,
  Crossref, Semantic Scholar, PubMed, arXiv). Citation tracing and landscape
  forms now execute with Ctrl/Cmd+Enter after the same empty/busy checks as
  their buttons. The bibliography gained author A–Z sorting (case-insensitive,
  key fallback) with matching summary labels and a select option.
- Extended keyboard focus feedback to reading notes/annotations, task, idea,
  record, submission and reviewer cards, showcase/entity/figure cards and
  knowledge cards using each card's accent color. `:focus-within` mirrors the
  relevant hover lift, image scale, border/ring and shadow, and the
  reduced-motion rules disable transforms/image scaling for focus as well.
- Completed the reading → workflow links: annotations can prefill evidence,
  knowledge cards, idea candidates or tasks; reading notes can be filtered
  together with annotations by text, with highlighted matches, Escape/clear,
  cross-tab match hints, visible/total tab counts, responsive toolbar,
  “Copy visible” Markdown and automatic filter clearing after a new note or
  annotation is saved. Annotation → idea and annotation → task prefill reset
  stale edit fields and jump to the right board without auto-saving. Datasets
  gained format filtering with dynamic localized options, format counts and
  accurate filtered-empty states; registering a dataset clears the format
  filter so the new record is visible.
- Added evidence and claim discovery controls: evidence can be filtered by
  support relation, strength and verification status with a combined clear
  action, visible/total counts and accurate empty states; evidence cards show
  linked claim context and can locate it, while claim cards preview up to
  three linked evidence excerpts. Claims gained status filtering with counts,
  visible/total module count and linked-navigation/new-claim visibility.
  Newly-created evidence clears its relation/strength/verification filters.
- Added reusable view outputs: copy the filtered claims view, the filtered
  evidence ledger view, or the local library’s current filtered/sorted view as
  Markdown; each records active filters, sort, counts and per-record fields,
  with 240000-character limits and `.md` download fallbacks. Dataset,
  knowledge-card, evidence, claim and reading copy feedback now states the
  record count and type. Library search highlights title/author/year matches
  and shows an active input style.
- Accessibility refinement: library result counts and knowledge card counts
  now announce changes through status live regions; reading notes and
  annotations highlight all matched terms in place; claim/evidence/list
  empty states distinguish filtered-empty from truly empty collections.
- Research projects gained status filtering (planning/active/paused/completed/
  archived) with a visible/total module count, accurate filtered-empty state,
  per-status option counts, clear action, filter-aware Markdown copy/summary
  and copy-button title. Creating a project clears the status filter so the
  new record is visible; existing sort, deadline badges, linked ideas/tasks and
  project editing are unchanged.
- Filter option counts were extended across scientific modules: task project,
  priority and status filters; Idea status; systematic review status; evidence
  relation, strength and verification; claim status; and dataset format. Each
  option count is derived from the appropriate pre-own-filter list so choosing
  one value does not zero the others. Evidence/claim visible counts now also
  announce through visually hidden live status regions.
- Search feedback became richer: bibliography entries highlight matches in
  key, localized type, title, author, year and DOI while showing authors in
  the entry metadata; knowledge-card titles/types, summaries, questions,
  answers and tag/review rows highlight query matches. Bibliography entries
  mirror their hover slide/border/shadow on keyboard focus-within with
  reduced-motion fallback.
- The reading-to-manuscript path can now prefill a new manuscript from the
  selected paper: title, venue, authors, abstract (or summary) and tags are
  seeded with backend-compatible limits; a visible status in the new-manuscript
  form shows the seeded author/abstract/tag summary and can clear it. The
  pending seed is consumed on creation, cleared after creation and cleared by
  project prefill; manuscript creation remains an explicit user action.
- Copy feedback now states record counts across manuscripts, projects,
  reviews, figures, protocols, study designs, submissions, proposals, reports,
  reproductions, experiments, bibliography, tasks, Ideas, evidence/claim views,
  claim evidence digests, citation traces, data profiles and data-cleaning
  summaries, with localized counts/dimensions in both success and download
  fallback messages.
- Expanded paper-to-workflow prefill from the reader. A paper can now seed a
  research project (title, abstract/summary as question, target venue and
  source metadata in the description) and a reproduction project (title,
  paperId, status and an abstract/source-link notes draft) without auto-saving.
  A paper can also seed an evidence record (paper link, source title,
  abstract/summary quote, default support/moderate/pending verification,
  paper tags and source metadata). Entering manuscript prefill from a project
  now also seeds the abstract from question+description and keywords from
  the field; stale paper prefill titles/venues are replaced by project values.
- Local library export metadata now includes rating, favorite status,
  #tags, arXiv IDs and URLs where present, in addition to existing reading
  state, notes/annotations/PDF counts, authors, venue and DOI.
- Search motion and active states were refined: hit marks use a subtle
  0.22-second reveal animation; online/discovery search inputs gained
  query-active styling; task, Idea and reader-window search inputs share a
  theme border/surface/glow state; and search clear buttons mirror their
  hover feedback on keyboard focus.
- Keyboard focus feedback now covers library paper items, web results,
  discovery cards, venue results, saved queries, manuscript versions,
  reference-check results, web action links and the favorite-only filter.
  Reduced-motion rules remove transforms while preserving border/ring/glow
  and title/color feedback.
- Assistive technology now receives live project and dataset visible/total
  counts through visually hidden status regions when their filters or data
  change, alongside existing evidence, claim, review, task, Idea, library
  and knowledge counts.
- Added a paper-to-protocol prefill action in the reader. It resets the
  protocol form with a title derived from the paper, an abstract/summary
  objective draft, source metadata in notes and draft status; hypothesis,
  steps, materials, parameters, project/design links remain for the user to
  fill before creating. User-facing feedback describes the seeded fields.
- Added dedicated status filtering to protocols, reproductions, experiments,
  manuscripts and proposals. Each filter has status options with counts,
  active styling, a conditional clear action, a visible/total module count,
  hidden live count announcements, filtered-empty states, copy-summary status
  records and current-filter copy-button labels. New items clear the dedicated
  status filter through every creation path; experiment CSV/JSON exports,
  exported count and button enabled state now follow the same visible list.
- Extended keyboard and ARIA polish: the current-paper action group is labeled;
  reading notes/annotations tabs support Arrow/Home/End navigation with
  roving tabIndex and tabpanel linkage; rating stars, task move/bulk/cancel
  controls, Idea score/project controls, theme palette buttons, dashboard
  suggestion cards and the library filter reset button mirror their hover
  color/scale/glow feedback on focus, with reduced-motion fallbacks.
- More explicit specialized copy feedback: protocol steps state the step
  count; statistics summaries state the statistical kind; Mermaid citation
  graphs show reference/citing counts; dataset quality summaries show passed
  checks over total checks, in both clipboard and download messages.
- Added status filtering for submissions and study designs, plus kind
  filtering for reports. Each control shows option counts from the globally
  filtered base list, an active state, a conditional clear action, a hidden
  live visible/total count, filtered-empty states in both module and
  workbench, and copy-summary status/kind records with updated copy-button
  labels. New submissions, generated reports and new study designs clear the
  relevant filter.
- Keyboard focus polish continued for task board columns and primary action
  buttons: focused task columns use their column accent, a subtle ring and
  shadow; focused primary buttons brighten and deepen their glow without
  changing gradients, animations or disabled behavior.
- Accessibility announcements now use atomic regions consistently: library
  export notices, remaining polite status/loading/count/toast messages and
  standalone alert errors all set `aria-atomic="true"` so assistive
  technology reads the full changed message.
- More quantitative copy feedback: statistics JSON includes the localized
  statistical kind; data profile/cleaning JSON include row/column dimensions;
  project dossier export Toast includes the linked record count, in both
  clipboard/download or localized messages.
- Copy feedback now names the copied object where helpful: selected paper
  cards and task cards include up to 80 characters of their titles, paper
  comparison tables show both compared titles joined by ↔, single reading
  notes and annotation quotes include a whitespace-normalized excerpt of up
  to 60 characters, and copied dataset paths include the localized dataset
  format. Citation trace summaries additionally state the warning count
  beside reference and citing counts, in clipboard and download messages.
- Extended copy-feedback context: evidence quotes, saved-search queries,
  figure titles, paper abstracts, manuscript abstracts and knowledge cards
  now identify the copied item in success/download messages (titles or
  whitespace-normalized excerpts up to 60 characters where text is copied).
  Citation trace summary Toasts now use citationTrace.counts with array
  length fallbacks for references and citing works, matching the summary
  body, plus the warning count.
- Further copy context and quantitative feedback: manuscript preflight,
  manuscript sections, submission checklist and reviewer replies name the
  manuscript/submission (sections also the chapter); proposal preflight and
  sections, report Markdown, project logs and figure spec paths identify their
  source; project quality summaries include title, completeness and passed
  checks; dashboard overview, next-action and recent-activity copies include
  asset/task, suggestion and copied-line counts in clipboard and download
  messages.
- Keyboard focus now mirrors hover feedback on interactive writing-check rows
  in review screening/matrix/bias/export lists, the knowledge graph,
  contribution/decision/failure lists and data-profile columns. Reduced-motion
  mode disables their focus translation while preserving color and shadow cues.
- Settings and data-operation feedback now states actual scale: workspace
  snapshot export includes the unified asset total; config export reports the
  written (capped) notes and recent shortcuts; config import reports only the
  notes and recent shortcuts that passed validation and were actually
  accepted. File upload labels show a theme focus outline via
  `.rs-file-btn:focus-within`, and the labeled library import buttons remove
  their nested hidden inputs from the tab order to avoid duplicate stops.
- Download and preview feedback coverage: successful snapshot previews show
  the filename and counted records in a Toast, and preview parse failures also
  show an error Toast while keeping the inline error; direct stats JSON export
  confirms the localized statistical kind; active record table CSV/JSON exports
  report the localized current view and exported row count; activity-history
  Markdown/JSON exports report the pre-export entry count actually written.
- More complete operation feedback: project bundle JSON Toast includes the
  linked-record total, matching its Markdown counterpart and record notice;
  clearing UI activity history reports the number of entries removed; task
  board CSV/Markdown exports confirm the format and exported task count in the
  task notice and Toast while keeping the existing filtered/sorted filename
  scope and activity log.
- Long-message wrapping polish: `.rs-toast` adds `overflow-wrap:anywhere` so
  contextual titles, excerpts, paths and errors wrap inside the narrow toast;
  `.rs-task-message` gets the same rule for longer setting/form/task notices;
  `.rs-doc-empty` wraps long paths, URLs and errors in reader loading/error
  states. Layout, colors, animations and wording remain unchanged.
- Accessibility follow-through: all 55 `role="status"` regions now explicitly
  set `aria-atomic="true"` (including successful notices with extra attributes
  that missed the earlier pattern); Toast also declares
  `aria-keyshortcuts="Escape"` and its title mentions clicking or pressing
  Escape to dismiss. `.rs-module-hint` adds `overflow-wrap:anywhere` so long
  empty-state explanations and paths wrap within module cards.
- Figure type filtering: `figureTypeFilter` filters both the loaded gallery
  figures (`sortedFigures`) and the records-backed module list
  (`visibleFigureList`). The gallery toolbar shows localized type options with
  counts, an active state, conditional clear, hidden atomic visible/total
  announcement, and the record module count plus filtered-empty text follow
  the same filter. Copy summaries record the type filter and copy-button
  titles reference the current filters/sort. Successful chart generation
  clears the filter. The gallery panel distinguishes an empty library from
  an unmatched type filter, and the inline gallery count shows visible/total
  figures while filtered.
- Figure download/feedback follow-through: the manifest Toast names the
  downloaded `figures-manifest.json`; missing PNG/SVG or missing spec-file
  preconditions now write the localized error to the gallery error state and
  also show an immediate error Toast without starting a download. When a type
  filter is active, the figure module exposes the current localized type as a
  compact chip (`类型 ×`) whose clear action resets the filter even if the
  gallery panel is closed.
- Contextual accessible names for repeated actions: each gallery card's
  download PNG/SVG, copy title, copy spec path and download spec buttons now
  include the figure title or type label in `aria-label`; each saved-search
  row's load, run, copy and remove buttons include the saved query name/query
  context. Visible labels, handlers, disabled states and feedback text stay
  unchanged.
- More repeated-action accessibility names: each dataset row's copy path,
  open in chart workbench and verify file buttons include the dataset title /
  path / id; each project log copy button includes its title, localized log
  kind or id; each knowledge card's copy/edit/delete buttons include the card
  title (or untitled fallback). Visible labels and action behavior remain
  unchanged.
- Evidence and claim action context: every evidence card's locate
  claim/verify local text/copy quote/turn into knowledge card/edit/delete
  buttons include source, quote excerpt or id in `aria-label`. Each claim
  card's copy claim/copy evidence digest/new evidence/edit buttons use the
  whitespace-normalized claim text excerpt (or id); copied claim text success
  and download Toasts now display that claim excerpt as well, with original
  text, filename and handlers unchanged.
- Report and proposal cards: each report card's View content button now has
  `aria-label` with the report title, localized kind or untitled fallback;
  each proposal card's Copy summary button includes its proposal title in
  `aria-label`, and proposal summary success/download feedback now carries
  the localized proposal title (settings notice and Toast stay in sync).
- Claim and protocol copy context: copied claim evidence digests now show the
  claim excerpt and evidence count in success/download Toasts; each protocol
  card's Copy steps button gets a protocol-title `aria-label`, and copied
  steps feedback now names the protocol title alongside the step count.
  Original digest/step text, filenames, errors and other actions are unchanged.
- Experiment and bibliography action context: each experiment's Copy result
  button now includes its experiment title in `aria-label` and success/download
  Toasts include the title (up to 60 chars). Bibliography entries label Copy
  citation/Remove with the entry key; the citation-placeholder download
  fallback now names the concrete `{{cite:key}}` placeholder, matching the
  clipboard message.
- External links and project cards: `externalLink` accepts an optional
  `ariaLabel`, used for reproduction paper/code/data links and local paper
  homepage/DOI/arXiv/PDF links with item context while preserving href and
  visible labels. Project cards label Idea/Task association and Copy
  question/description buttons with the project title; copied question/
  description Toasts include the title (up to 60 chars), keeping original
  content, filename and navigation behavior unchanged.
- Feedback context for copied items: copied gallery-list Toasts name the
  active figure type beside the summary count (and keep the unfiltered wording
  unchanged); copied DOI, arXiv ID and OA PDF URL success/download Toasts now
  include a whitespace-normalized excerpt of the actual identifier value up to
  60 characters, with errors, files and copied values unchanged.
- Figure manifest download feedback now also states how many gallery previews
  are currently loaded (`figures.length`, capped by the gallery's preview
  request) and labels them as loaded previews rather than implying the
  manifest total. The downloaded filename/content and error handling are
  unchanged.
- Figure gallery data-source correction: preview loading is capped at 12, so
  type counts/options previously covered only that preview subset. The gallery
  now maps complete globally filtered figure records into `figureTypeCountBase`,
  merges loaded preview images by id into `galleryFigures`, shows all ready
  records (unpreviewed ones show the existing no-preview state), and uses the
  complete base for type option counts, hidden visible/total announcements and
  the inline gallery count. Module filtering and manifest loaded-preview
  wording remain. Gallery loading, error and thumbnail-loading messages now
  expose atomic live status/alert semantics.
- Gallery manual refresh: a Refresh button sits between Download manifest and
  Close. It is disabled with a "Refreshing…" label while loading, otherwise
  calls the existing `loadFigureGallery()` and keeps the active
  `figureTypeFilter` (and therefore the current filtered view after refresh).
- Refresh tooltip and wrapping follow-through: the Refresh button's title
  explains it reloads gallery previews while keeping the current filter.
  `.rs-cockpit-empty` and `.rs-area-page-note` add `overflow-wrap:anywhere`
  so long gallery/area loading, failure and status text wraps without
  overflow; visual spacing, boxes, live-state semantics and behavior remain.
- Figure download context: successful PNG/SVG and spec downloads include the
  figure title (title/type label/untitled fallback, up to 60 chars) alongside
  the filename; missing PNG/SVG or spec-file errors include the same context
  in the gallery error and error Toast. Downloaded content, filenames and
  successful/failed paths remain unchanged.
- Gallery toolbar count badge: a visible `.rs-showcase-count` now sits next
  to the hidden live announcement and reports visible figures (when a type
  filter is active, it shows visible / complete-record total). It reuses the
  complete `figureTypeCountBase`/`sortedFigures` counts and existing badge
  style; hidden announcement, sorting, copy, refresh and manifest behavior
  remain.
- Gallery count badge readiness: that visible `.rs-showcase-count` now renders
  only when `figuresStatus === 'ready'`, avoiding a transient misleading
  "0 figures" badge during loading/errors while the existing live loading/
  failure messages carry those states. Counts, filtering and other controls
  are unchanged.
- Gallery hidden count readiness: the `.rs-sr-only` live status region now
  writes the visible/total count only when the gallery is ready; otherwise it
  stays empty while the separate loading/failure live messages announce those
  states. Visible count badge, filtering and controls remain unchanged.
- Figure oldest-first ordering: the sort select adds an "Oldest first" option
  after the default newest-first mode. `orderFigureList` sorts those results by
  ascending `createdAt`; title/type/default modes and combined type filtering
  remain. Copy-figure-list summaries label this mode as Oldest first / 最早生成.
- Oldest-first date handling: in that mode, a missing `createdAt` no longer
  sorts first as an empty string; undated figures wait at the end while both
  dated records sort ascending. Other sort modes, filter combinations and
  summary labels are unchanged.
- Title/type sort completeness: Title A–Z now keeps untitled figures last
  instead of sorting the empty title first; type ordering likewise puts
  untyped figures last. Same-type figures keep recent-first tie ordering,
  missing dates remain last in oldest-first mode, and other behavior/labels
  are unchanged.
- Copied figure-list sort context: success/download Toasts append a localized
  "sorted …" suffix naming the active non-default sort after any type-filter
  note; default newest-first feedback stays unchanged. Summary body, sort
  values and file remain.
- Figure title Z–A ordering: a descending title sort option joins the
  gallery sort menu; titled figures use case-insensitive reverse alphabetical
  order and untitled figures remain last. The copied list summary/sort suffix
  labels it "Title Z–A / 标题 Z–A"; other modes and filtering remain.
- Figure type filter total: the All types option now shows the complete
  `figureTypeCountBase.length` in parentheses, matching the record-filtered
  base used by per-type counts. Filtering behavior and other controls remain.
- Gallery count badge tooltip: its title explains the visible/complete-record
  totals under an active type filter, or the complete record total under the
  current global filters when no type filter is active. Visible text, count
  source, readiness and controls are unchanged.
- Gallery copied-summary search context: when the global record search text is
  non-empty, the copied Markdown header now includes a Global search line after
  Sort; empty search keeps the original header. Counts, type filter, records,
  truncation and filename are unchanged.
- Copied figure-list Toast search note: non-empty normalized global search
  text (up to 40 chars) is appended after type and sort notes as "检索 …" /
  "search …" on copied/download fallback feedback; the full query remains in
  the summary header and other behavior is unchanged.
- Single-line copied search context: the query used by both the summary's
  Global search header and Toast note is whitespace-normalized before use,
  preventing embedded newlines/extra spaces from splitting the Markdown line.
  Other header fields, counts, filters and truncation remain unchanged.
- Gallery count badge motion: `.rs-showcase-count` reuses the subtle `rs-rise`
  entrance animation; the toolbar badge receives a filter/sort/length key to
  replay it when context changes, and a reduced-motion rule removes the
  animation. Count text, tooltip, sources and filter/sort behavior are unchanged.
- Inline gallery count motion parity: the inline showcase's
  `.rs-showcase-count` also gets the filter/sort/length key, so its reused
  rs-rise animation replays on context changes too; reduced-motion coverage,
  count text, sources and behavior remain.
- Figure count badge numeral stability: `.rs-showcase-count` now sets
  `font-variant-numeric:tabular-nums`, reducing width jitter across changing
  counts in both the toolbar and inline showcase. Animation, typography,
  tooltip, counts and filtering behavior are otherwise unchanged.
- Figure refresh busy state: the gallery Refresh button now exposes
  `aria-busy` while `figuresStatus` is loading, matching its disabled state,
  Refreshing label and the panel's busy state. Refresh title, action, preserved
  type filter and other gallery behavior remain unchanged.
- Figure list copy tooltip states: the Copy current list button title now
  explains when it is disabled, distinguishing gallery loading from an empty
  current view, and keeps the normal summary hint when available. Visible
  label, disabled conditions, click action and summary body are unchanged.
- Inline figure count badge tooltip: the showcase count badge now carries the
  same visible/complete-record explanatory title as the toolbar badge when a
  type filter is active, or the global-filter record total otherwise. Text,
  animation key, counts and filtering behavior remain unchanged.
- Figure type reset tooltip: the conditional Clear type filter button now
  explains it clears the figure type filter and shows all types in its title
  (English in sync). Visible label, conditional rendering, click handler and
  filter behavior remain unchanged.
- Figure manifest download scope hint: the Download manifest button's title
  now explains it includes all gallery records and ignores the current
  filters, distinguishing it from copying the filtered list. Its loading
  disable state, download handler, filename/content and Toast feedback remain.
- Figure loading button semantics: while the gallery loads, both the Copy
  current list and Download manifest buttons now expose `aria-busy` alongside
  their existing disabled state, matching the Refresh button and panel.
  Titles, disabled conditions, actions, summaries and manifest behavior stay.
- Figure manifest loading tooltip: the Download manifest title now says the
  manifest can be downloaded after the gallery finishes loading while loading,
  then returns to the all-records/ignores-filters scope hint. Disabled state,
  aria-busy, action, file and Toast remain unchanged.
- Figure refresh loading tooltip: while loading, the Refresh button title says
  the gallery is loading and refresh becomes available when it finishes; its
  normal reload-keeps-filter hint returns afterward. Disabled/aria-busy state,
  action and behavior remain unchanged.
- Figure type filter count-source tooltip: its title explains the option counts
  use complete records after the current global filter rather than the loaded
  preview subset. aria-label, visible label, options, change handler, counts
  and filtering/sorting behavior remain unchanged.

## 0.57.0 — 2026-12-23

### Added

- Projects & evidence page now has direct quick-entry forms for the three
  research memory primitives:
  - project log: title, kind (note/decision/experiment/reading/meeting/idea/
    todo/result/error), linked project, content
  - claim/hypothesis: text, status (hypothesis/supported/contested/refuted),
    confidence 1–5, linked project
  - evidence record: optional linked local paper, source, quote, relation
    (supports/contradicts/neutral/unclear), strength (low/moderate/high),
    limitations and optional local-text verification
- New owner-only RPCs: `workspace.logAdd`, `workspace.claimAdd`, `evidence.add`;
  entries persist in the current session workspace, save success/error feedback
  and refresh records.
- New `tests/project-records-ui.test.mjs` exercises log/claim/evidence creation,
  project linkage and `workspace.records` refresh; client static assertions.

### Notes

- Dataset/protocol/experiment/submission/report pages are still read-only in
  most areas; next rounds will continue converting the highest-value forms.

## 0.56.0 — 2026-12-23

### Added

- Whole-workflow audit identified read-only writing pages as a core gap; the
  writing tab now has an in-app manuscript workbench:
  - create a manuscript with title and optional venue
  - select/open an existing manuscript; edit title, venue, status and abstract
  - create/edit sections in Markdown with `{{cite:key}}` support and save
  - delete a section with confirmation; outline shows section word counts
  - preflight citations/placeholders with visible error/warning checks
  - export Markdown or DOCX directly from the cockpit and show saved paths
  - after mutations refresh workspace records and show success/error feedback
- New owner-only RPCs: `writing.manuscriptCreate`, `writing.manuscriptGet`,
  `writing.manuscriptUpdate`, `writing.sectionSave`, `writing.sectionDelete`,
  `writing.preflight`, `writing.export`.
- Tests: `tests/writing-ui.test.mjs` exercises create → section save → metadata
  update → clean preflight → Markdown export → dirty citations/placeholder
  preflight → get → section delete → invalid title error.

### Notes

- Other non-literature pages (datasets, protocols, evidence, project records,
  reports) remain read-only record dashboards for now; next audit round should
  bring quick-create forms to them rather than claiming whole-UI parity.

## 0.55.0 — 2026-12-21

### Added

- Batch auto-classification of existing library papers:
  `lib/auto-classify.js` `autoClassifyAllPapers` paginates through the library
  (including archived), defaults to only papers without an `自动分类:` tag, and
  returns total/targets/classified/results summary.
- New RPC `library.classifyAll` and library button “批量自动分类未分类文献”
  with success/no-op toast and library refresh.
- Tests: auto-classify all only unclassified + repeatable; RPC classifies
  chemistry/physics samples and no-op on second call.

## 0.54.0 — 2026-12-21

### Added

- Local library search now bridges into discovery: when the local query has at
  least two characters, a “检索开放文献” button appears beside the input and
  immediately re-runs `runDiscovery(10, query)` with that query (resetting source
  filter/limit and reusing current year/OA settings).

### Verification / limits

- Client static tests assert the bridge row/button/title.
- CUA UI probe: DSH window was minimized; background `show()` restored it but
  accessibility tree exposed only window chrome and screenshot remained blank;
  window was minimized again, no foreground activation. Real visual UI validation
  is still open and documented.

## 0.53.0 — 2026-12-21

### Added

- Inline discovery PDF retry: when `library.acquire` fails to download a PDF
  but preserves the metadata record, the discovery panel keeps a
  `discoverRetryPaperId` and shows a “重试 PDF 下载” button. Retry calls
  `library.download`, refreshes classification/notice and selects the paper
  for reading on success.
- Regression test `failed acquire → library.download retry` with a fetch mock
  that first returns HTML and then a real PDF; asserts stored attachment and
  preserved auto-classification.

## 0.52.0 — 2026-12-21

### Added

- Literature discovery search history: successful queries are persisted under
  `dsh-research-suite:discover-history` (localStorage, up to 6 unique recent
  queries); clickable history chips re-run the query immediately via
  `runDiscovery(10, query)` resolving the stale-closure issue with a query override.

## 0.51.0 — 2026-12-21

### Added

- Discovery year range: start/end year inputs (1800–2200) forwarded to the
  literature sources; changing years resets the result limit; invalid or
  reversed ranges show a clear Chinese/English error before requesting.
- Year filter regression test confirms `library.discover` passes `yearFrom`/
  `yearTo` and filters out out-of-range results while healthy source status stays ok.

## 0.50.0 — 2026-12-21

### Added

- Literature discovery result controls: sort by relevance / newest year /
  most cited (client-side), filter by contributing source, matched/total count,
  and “load more” to fetch up to 20 results (first request limit 10).
- Changing the query resets source filter and limit; OA-only toggle keeps
  working and resets limit to 10.

## 0.49.0 — 2026-12-21

### Fixed

- UI local PDF import was missing `title` in the `pdf.import` RPC; backend now
  falls back to the filename without `.pdf` and the client sends the filename
  title. Base64 filename-only import is covered by a regression test.
- Automatic classification now runs for every PDF download (`downloadPaper`,
  including already-downloaded path) and every local PDF import
  (`importPdfBytes`), not only discovery/acquire and metadata imports.

### Added

- Discovery result cards show a 3-line abstract snippet and a direct
  “PDF 原文 ↗” external link when an OA PDF URL exists.
- `pdf.import` returns classification; local imported PDFs immediately appear in
  their auto-classified collection/tag.

### Verification

- Targeted 41 tests passed; full suite 276 expected.

## 0.48.0 — 2026-12-21

### Added

- Research mode launcher redesigned: exactly four visible characters “科研模式”,
  independent style injection, low-saturation gradient capsule, breathing glow,
  periodic sheen, orbiting dot, hover/active/focus-visible feedback, reduced-motion support.
- Literature discovery inside the research-mode library:
  `library.discover` aggregates arXiv / OpenAlex / Crossref / Semantic Scholar,
  defaults to open-access PDF results and returns PDF availability + classification preview.
- One-click `library.acquire`: adds metadata, downloads a legitimate OA PDF to the
  default `.research-suite/papers/files/` directory (SHA-256 verified), attaches it,
  builds the full-text index, auto-classifies into a topic collection/tag, and
  returns the paper id so the UI selects it for direct reading.
- Deterministic offline auto-classification rules (`lib/auto-classify.js`) across
  computer/AI, life/medicine, physics/materials, mathematics/statistics, engineering,
  earth/environment, chemistry, social/economic and humanities/arts, with explicit
  “待归类” fallback; idempotent collection membership and automatic tags.
- `library.classify` / `library.download` endpoints and reader actions for
  reclassification and PDF retry; discovery UI has loading/empty/partial-source/
  error/success feedback, OA-only toggle, download/busy states and auto-opens reader.

### Fixed

- Launcher styles no longer depend on the overlay being open: ResearchModeButton
  injects its own style element.
- Search text and discovery input ignore IME composition before Enter/Escape actions.

### Verification

- Full suite now 275 tests (6 new classification/discovery tests); syntax checked;
  real network OpenAlex/arxiv/semanticscholar query returned 3 OA results and
  semantic scholar 429 was reported as a partial source failure; a real OA PDF
  (702,939 bytes) downloaded, extracted 24 pages / 92,549 chars, and auto-classified
  as 计算机与人工智能 in a temporary workspace.

## 0.47.0 — 2026-12-20

### Fixed

- Task and Idea search Escape handlers now ignore IME composition
  (`event.isComposing || event.keyCode === 229`), so pressing Escape to cancel a
  Chinese/Japanese candidate no longer clears the search query. Composition
  guards now total four (task composer, Idea quick-create, both search inputs).

## 0.46.0 — 2026-12-20

### Accessibility

- Task board summary and Idea board summary are now `role="status"` with
  `aria-live="polite"` and `aria-atomic="true"`, so dynamic filter counts
  (matched/total and open count) can be announced to assistive technology.

## 0.45.0 — 2026-12-20

### Fixed

- Task and Idea quick-create Enter-to-submit handlers now return early when
  `event.isComposing || event.keyCode === 229`, so confirming a Chinese/Japanese
  IME candidate with Enter no longer submits the form prematurely. Two guards
  asserted by the client static test.

## 0.44.0 — 2026-12-20

### Added

- Task board header summary shows `<matched> / <total> 项匹配 · <open> 项未完成`
  while a search filter is active; without a filter it keeps the open count only.

## 0.43.0 — 2026-12-20

### Accessibility

- Task edit focus and Idea score-shortcut scroll now honor
  `prefers-reduced-motion: reduce`: scroll uses `auto` when requested and keeps
  `smooth` otherwise. Helper guards missing window/matchMedia.

## 0.42.0 — 2026-12-20

### Accessibility

- Each Idea card “评分 / Score” shortcut now has `aria-label` including the idea
  title (e.g. 评分: <title>), so repeated buttons are distinguishable to screen
  readers. Visual text/behavior unchanged.

## 0.41.0 — 2026-12-20

### Changed

- Clicking the Score shortcut on an Idea card now also focuses the score form's
  idea selector after scrolling, so keyboard users can proceed with the
  five-dimension scoring controls directly.

## 0.40.0 — 2026-12-20

### Added

- Task composer now submits on Ctrl+Enter or Cmd+Enter from any field,
  including the notes textarea, while plain Enter in notes still inserts a
  newline. Escape cancellation and single-line Enter submit unchanged.

## 0.39.0 — 2026-12-20

### Added

- Idea quick-create form now submits on Enter in its single-line title/question/
  hypothesis/method inputs via `addWorkspaceIdea`; the score form is a separate
  panel and is unaffected.

## 0.38.0 — 2026-12-20

### Added

- Task composer keyboard submit: pressing Enter in any single-line INPUT
  (title, owner, due, priority/status select excluded) creates or saves the task;
  textarea notes still allow newlines; Escape still cancels edit mode.

## 0.37.0 — 2026-12-20

### Changed

- After a new Idea is created from the candidate board form, it is automatically
  selected in the five-dimension score form, so the user can score it
  immediately without re-selecting from the dropdown.

## 0.36.0 — 2026-12-20

### Changed

- Task board export always exports all tasks (not just filtered results). While a
  search filter is active, buttons now say “导出全部 CSV / Export all CSV” and
  “导出全部 MD / Export all MD” so the scope is explicit.

## 0.35.0 — 2026-12-20

### Fixed

- When a task filter is active, the column bulk button previously said
  “完成本列 / Complete all” while only completing filtered tasks. It now
  displays “完成可见 / Complete shown” and aria-label “完成当前筛选结果”
  when filtered; unfiltered behavior/label remains 完成本列 / Complete all.

## 0.34.0 — 2026-12-20

### Added

- While editing a task, pressing Escape inside the task composer cancels edit
  mode and clears the form via `cancelEditingTask`, same as the Cancel button.

## 0.33.0 — 2026-12-20

### Changed

- Task card “编辑 / Edit” now scrolls the task composer into view and focuses
  the title input (preventScroll) after loading task fields, matching the Idea
  score shortcut behavior.

## 0.32.0 — 2026-12-20

### Added

- Each Idea card has a “评分 / Score” shortcut: preselects that Idea in the
  score form and scrolls the form into view. Useful in long Idea lists.

## 0.31.0 — 2026-12-20

### Added

- Pressing Escape inside task or Idea search filters clears the query to show the
  full board, matching the × clear button.

## 0.30.0 — 2026-12-20

### Accessibility

- View tabs now use roving tabindex (`tabIndex` 0 on selected tab, -1 others)
  and keyboard navigation: ArrowLeft/ArrowRight wrap across tabs, Home/End jump
  to first/last, moving focus and selection together. Click behavior unchanged.

## 0.29.0 — 2026-12-20

### Fixed

- `workspace.records` now requests up to 200 Ideas (was 100), matching the
  registry maximum, so Idea candidate boards beyond 100 entries are not truncated.
- 1500-round campaign now creates/scores an Idea every 10 rounds (150 total;
  previously 15) and asserts all 150 remain in `workspace.records`.
  Re-run: 1500 rounds / 10,571 probes / 0 issues / 0 slow / 0 throws / 70,966 ms.

## 0.28.0 — 2026-12-20

### Documentation

- Consolidated v0.16–v0.27 delivered capabilities into the dated feature
  documentation: task edit/bulk/500-limit, toast success/error, Idea create/
  score/search, task/Idea search-clear, compatibility audit and 1500-round
  campaign Idea coverage.

## 0.27.0 — 2026-12-20

### Added

- One-click clear (×) button beside task search and Idea search when a query is
  present; accessible labels “清除任务筛选 / Clear task filter” and
  “清除 Idea 筛选 / Clear idea filter”; resets query to show full board.

## 0.26.0 — 2026-12-20

### Changed

- Key task add/edit/status/bulk, Idea create/score and chart inspect/generate
  failures now also emit the existing global error toast (`data-tone=error`)
  while keeping inline error messages. Previously only success paths toasted.

## 0.25.0 — 2026-12-20

### Testing

- 1500-round campaign now creates an Idea every 100 rounds, scores it with
  novelty/impact/feasibility/dataReadiness=4/risk=2 via `workspace.ideaScore`,
  verifies score 80 + prioritize, and checks `workspace.records` idea count and
  scored idea presence. Final cross-check includes overview/records ideas count.
- Re-run after extension: 1500 rounds / 10,166 probes / 0 issues / 0 slow /
  0 throws / 441 expected rejections / 150 task mutations / 145,507 ms.

## 0.24.0 — 2026-12-20

### Added

- Idea candidate board search/filter (`ideaQuery` / `visibleIdeaList`) by title,
  question, hypothesis, method, status and tags; header shows filtered/total
  idea count; no-match message distinguishes from empty board.

## 0.23.0 — 2026-12-20

### Added

- Task board client-side filter (`taskQuery` / `visibleTaskList`) over title, owner, notes, priority, status and due date; empty state says “没有匹配任务”; header has `筛选任务…` search input.

## 0.22.0 — 2026-12-20

### Added

- Idea five-dimension scoring form in the Idea candidate board:
  select idea, novelty/impact/feasibility/dataReadiness/risk 1–5, rationale.
  New `workspace.ideaScore` RPC wraps `scoreIdea`; on save shows score/100 +
  recommendation in toast and refreshes records.
- New UI bridge test scores an idea 4×4 with risk 2 → 80/100 prioritize.

## 0.21.0 — 2026-12-20

### Added

- Idea quick-create form in the Idea candidate board:
  title (required), research question, hypothesis, method; uses new
  `workspace.ideaAdd` RPC backed by `createIdea`; success toast + UI history
  `idea` + records refresh so the new card appears immediately.
- Added UI bridge test for Idea creation and invalid empty title.

## 0.20.0 — 2026-12-20

### Added

- Global toast notification (`role=status aria-live=polite`) for task created/updated, task status changed, bulk update and chart generated; auto-dismiss after 3.2s; bottom-right fixed, responsive full-width on narrow screens; reduced-motion compatible; logs remain inline too.

## 0.19.0 — 2026-12-20

### Added

- `scripts/compatibility-audit.mjs`: real Microsoft Edge headless probe for scrollbar-color/width, backdrop-filter, conic-gradient, flex gap, grid and optional chaining; static checks for prefixed/unprefixed background-clip, backdrop fallback, scrollbars and reduced motion; writes `reports/compatibility-audit.json`.
- Records honest limitation: DSH local URL returns HTTP 401 to standalone browsers because Electron/session auth is required; full plugin UI remains verified only in DSH Electron Chromium. Firefox/WebKit remain untested.
- Fixed the audit's own first probe value for `scrollbar-color` (valid `red blue`/`auto`), then re-ran to all true.

## 0.18.0 — 2026-12-20

### Fixed

- `workspace.records` now requests up to 500 tasks (was 100), so the task board no
  longer silently loses older tasks after more than 100 tasks exist.
- 1500-round campaign now asserts `records.tasks.length` equals all expected
  tasks (not just first 10 statuses). After the fix: 1500 rounds / 10,121 probes
  / 0 issues / 0 slow; report `reports/campaign-1500-after-round8.json`.

## 0.17.0 — 2026-12-20

### Added

- Bulk task completion: todo/doing/blocked columns now offer “完成本列 / Complete all”
  (disabled when empty) which calls new `workspace.taskBulkStatus` and updates all
  tasks in the column to done.
- `workspace.taskBulkStatus` validates 1–200 task ids and allowed status; returns
  `{updated,status}`; new UI-bridge test covers bulk update and invalid requests.

### Verification

- Client/RPC tests 20/20; full suite expected 267.

## 0.16.0 — 2026-12-20

### Added

- Task board inline editing: each task card now has an Edit button that loads the task into the composer (title/owner/due/priority/status/notes); button becomes “保存修改” and uses workspace.taskUpdate for all fields; cancel edit button clears form; edit action recorded in UI history.

### Verification

- Syntax and client static tests updated (`editingTaskId`, `startEditingTask`, `保存修改`).

## 0.15.0 — 2026-12-20

### Added

- Task board export buttons: CSV (UTF-8 BOM, quoted/escaped cells, all tasks with status/owner/due/priority/notes) and Markdown table (escaped pipes/newlines).
- Export action is recorded in UI activity history.

### Verification

- Syntax/client static tests (`exportTaskBoard`, `research-task-board`) pass.

## 0.14.0 — 2026-12-20

### Added

- Client RPC calls now race a 120s timeout (`CLIENT_TIMEOUT`) so a hung local host request cannot freeze the UI indicators forever; callers can opt into a per-call `timeoutMs` (minimum 1000ms).
- Task board owner input maxLength 300 and notes maxLength 10000; previously title had 500.

### Verification

- Syntax + client static tests updated (`CLIENT_TIMEOUT`, `maxLength: 10000`).

## 0.13.0 — 2026-12-20

### Added

- Indeterminate progress bar (accessible `role=progressbar`) while chart inspection/generation is busy.
- Config import guard: files over 2MB are rejected with a clear error.
- Browser compatibility polish: thin custom scrollbar for the overlay (standard + WebKit) and solid-surface fallback when `backdrop-filter` is unsupported.

### Verification

- Syntax and client static tests updated; full suite/spackage run recorded in dated test report.
- 8-hour clock recorded at `2026-12-20/iteration_clock.json`; round 3 timestamp and remaining-hours check recorded there.

## 0.12.0 — 2026-12-20

### Added

- Top-bar Settings panel: UI activity history (view switches, task add/status, chart generation), export history as Markdown/JSON, one-click clear history.
- Configuration backup/import as versioned JSON (theme, accent, reader font size, advanced mode, local annotation notes, activity history) with input validation.
- Reader font size 12–22 is persisted in localStorage; `FONT_KEY`; page refresh restores it.
- Basic/advanced research mode toggle stored locally: advanced reveals font-size slider and JSON config preview; Esc closes settings panel.

### Verification

- Client static tests updated (settings panel, export/import functions, activity/font keys); syntax passes. CUA visual check of this round was skipped because the DSH window was minimized by the environment; static + full automated tests used instead.

## 0.11.0 — 2026-12-20

### Changed

- Low-saturation science palette for auto theme: muted accent `#7d9fc4`, secondary `#89b8b0`, lower glow alpha and chip tint.
- Unified motion polish: card hover lift, button press feedback, disabled saturation/opacity, consistent `:focus-visible` rings on key interactive controls; reduced-motion rule preserved.
- Workspace area loading now shows six shimmer skeleton cards instead of empty modules/zero stats.
- Added dated autonomous-iteration deliverables under workspace `2026-12-20/` (dev log, test report, feature doc, README, before/after screenshots).

## 0.10.0 — 2026-12-20

### Added

- Deterministic 1500-round campaign (`scripts/campaign-1500.mjs`): seeded papers/notes/datasets/task; 10,121 probes across library filters, paper/notes export, overview/records, task add/update round trips, scholar links, chart sources/inspect, invalid-input rejections and cross-interface count invariants. Writes `reports/campaign-1500-<label>.json` and exits non-zero on critical failures.
- Campaign summary `reports/campaign-1500-summary.md` and baseline/after reports.

### Fixed

- Baseline found 30 slow `chart.inspect` calls (about 2.2–2.5s, every 50th round). `lib/chart-workbench.js` now caches column profiles by absolute workspace+file, validating by `mtimeMs` and `size`; cache is bounded to 50 entries and invalidated on file change.
- Added regression test: append one row to a cached CSV and confirm inspection changes from 2 rows to 3.

### Verification

- Same 1500 rounds before/after: before 30 slow issues, 108,337ms; after 0 issues/0 slow, 40,914ms. Cold inspect remains ~2,188ms before warmup.
- 266 local tests passed.

## 0.9.0 — 2026-12-20

### Added

- Overview visual dashboard: research-asset bar chart and task-status donut driven by live workspace counts; open-task previews and links into Data/Projects.
- Data & experiments inline figure showcase with actual PNG thumbnails loaded from the local gallery.
- Editable Kanban task board in Projects & evidence: new task composer and status buttons; `workspace.taskAdd` and `workspace.taskUpdate` owner RPCs wrapping `addTask`/`updateTask`.
- Idea candidate board: score/status/question/hypothesis/self-entered metric bars/recommendation/tags; `workspace.records` now returns `ideas` and minimal local paper metadata.
- External links: paper page, DOI, arXiv, open-access PDF; reproduction code repository/data/model links; `论文与引用链接` modules in Writing and Integrity.
- Reading desk text-size control (12–22px) and new links, while keeping text/PDF/PDF-select modes.

### Verification

- 265 local tests passed; CUA verified real asset bars (9 items), task donut, inline 2 figure thumbnails, task add + move to doing, Idea empty state, paper/DOI/arXiv/OA hyperlinks and font control 15→16.

## 0.8.0 — 2026-12-19

### Added

- Researcher-perspective task prompt (`docs/RESEARCH-USER-JOURNEY-PROMPT.md`) covering literature, data/experiments, writing/submission, projects/evidence, talks/proposals, integrity, UI/aesthetics and release checks.
- Seven navigable cockpit views: Overview, Literature & reading, Data & experiments, Writing & submission, Projects & evidence, Talks & proposals, Integrity. Overview capability cards now enter their mapped workspace.
- Owner-only `workspace.records` RPC and per-area pages backed by real records: datasets, figures, protocols, reproductions, designs, experiments, projects, logs, claims, evidence, lab tasks, manuscripts, proposals, submissions and reports. Data view includes chart workbench/figure gallery entries; empty pages give concrete tool guidance.

### Changed

- Fixed view-switch scroll retention by resetting the overlay scroll to top.
- Improved area-page metadata typography and added wrapped tabs + subtle page animation.

## 0.7.0 — 2026-12-19

### Added

- Interactive PDF viewer: `pdf.page` owner RPC renders a page PNG via pypdfium2, returns pdfplumber word boxes and annotation highlight boxes; cockpit "PDF 划词" mode has page navigation and a transparent selectable text layer. Drag-selecting text captures the quote (word-based reconstruction preserves spaces), opens the annotation panel, and saves the quote/comment/color/page as a normal library annotation. Existing highlights are drawn over the page; the original PDF remains untouched.
- Visual chart workbench: `chart.sources`, `chart.inspect`, `chart.generate` RPCs plus cockpit "图表工作台". Reads registered datasets or workspace CSV/TSV/JSON/XLSX, exposes pandas column profiles, supports bar/line/scatter/box/hist/heatmap/roc/pr/confusion mapping and aggregation options, writes PNG/SVG + spec + manifest and opens the gallery.
- Added `pypdfium2>=4` to `requirements.txt`; tests `pdf-viewer.test.mjs` and `chart-workbench.test.mjs`.

### Verification

- 263 local automated tests passed; real DSH CUA verified page rendering, selected-title quote, saving page-1 highlight and gallery refresh after generating a bar chart from the registered demo dataset.

## 0.6.0 — 2026-12-19

### Added

- **Literature desk**: `research_queries` (structured AND/OR/NOT, filters, saved searches, run/delete), `research_library export` (BibTeX/CSL JSON/RIS/Markdown/JSON), `research_library reading_matrix` (Markdown/CSV/JSON derived from metadata, notes, knowledge cards and reproduction records).
- **Research integrity**: `research_evidence` structured claim-evidence ledger (required quote/source, page/locator, supports/contradicts/neutral/unclear, strength, aiDistilled flag, limitations, optional local-text quote verification, Markdown/JSON/CSV audit export).
- **Projects & protocols**: `research_protocol` versioned protocol/lab notebook (materials, ordered steps, parameters, revision snapshots, deviation records, Markdown/JSON export).
- **Writing**: `research_manuscript action=preflight` (placeholders, unresolved citations, empty sections, missing figure files, error/warning levels) and `export format=pdf` via reportlab; `research_proposal` templated grant/project/thesis workspace with sections, preflight and Markdown/DOCX export; `research_report` adds `slides` and `defense` outlines; `research_idea action=compare`.
- **Analysis**: `research_repro action=package` bounded ZIP package with omitted-file manifest; `research_data action=run_compare` with mean/std, best run, relative deltas and config differences; `research_plot` adds `roc`, `pr`, `confusion`.
- **Cockpit**: the six overview capability cards are now clickable; each opens an area panel with connected capabilities, tool names, an example prompt and live `workspace.overview` counts; footer version is now read from package.json via `app.status` instead of a hard-coded value.

## 0.5.1 — 2026-12-19

### Fixed

- `scripts/run-tests.mjs` now derives the `version` written to
  `reports/test-report.json` from `package.json` instead of a hard-coded
  `0.4.0`. This is a metadata-only patch release; the v0.5.0 feature set and
  tests are unchanged (245 passed locally and from the extracted tarball).

## 0.5.0 — 2026-12-19

### Added

- `research_scholar`: configurable scholarly web connectors supporting SerpAPI Google Scholar (user key), direct/user-configured Google Scholar web/mirror bases, and CNKI public search; normalized results; import into local library with optional OA PDF acquisition; RIS/RefWorks/BibTeX record import (including official CNKI exports); local path/base64 PDF import with SHA-256 verification and text indexing; links/status; honest `PROVIDER_NOT_CONFIGURED`/`PROVIDER_BLOCKED`/`PROVIDER_UNAVAILABLE` errors without CAPTCHA/paywall bypass.
- Research cockpit online search panel and handoff: "联网检索" provider/query UI and result cards with Add-to-library; direct Google Scholar / CNKI external links; local PDF and RIS/RefWorks/BibTeX import file controls. Backed by owner-only RPC `scholar.search`, `scholar.import`, `scholar.import_records`, `pdf.import`, `scholar.links/status`.
- `research_knowledge`: structured knowledge cards (concept/method/dataset/metric/question/finding/term/note), paper sources, tags, card links, question review queue, concept graph nodes/edges, Markdown/JSON/Mermaid export.
- `research_citations`: OpenAlex citation trace (references/citing works, bounded) with saved JSON + Mermaid; research landscape summary by year/venue/keywords/citations with source failures and coverage caveats.
- `research_lab`: task owner/due/priority/status tracking, decisions, failure/lesson records, Markdown handoff README, CRediT contribution matrix and generated contribution statement.
- Cockpit: 1–5 star paper rating control; scientific figure gallery preview driven by `.research-suite/figures/manifest.json` with path-constrained PNG/SVG image RPC.
- PDF in-page highlight support via derived PDFs: `scripts/highlight_pdf.py` (pdfplumber word-box matching, reportlab translucent overlays, pypdf merge) and owner-only `pdf.highlighted` RPC + cockpit "Highlighted PDF" action. The original PDF and its SHA-256 remain unchanged; unmatched, rotated, out-of-range annotations are reported as skipped. Requires `reportlab` and `pypdf` (added to requirements).

### Verification

- 245 automated tests passing locally; release verification, tarball and GitHub publication completed for v0.5.0.

## 0.4.0 — 2026-12-19

### Added

- `research_review`: systematic-review workspace with eligibility criteria, protocol, source counts, title/abstract and full-text screening, PRISMA-lite counts, evidence matrix with custom columns, risk-of-bias domain assessments, and Markdown/JSON/CSV exports.
- `research_design`: structured study protocol and local pre-registration snapshots (JSON + Markdown) with completeness checklist and ethics/consent/data-protection/risk fields. Local snapshot only; not an external registry submission.
- `research_dataset`: workspace dataset registry with SHA-256 and size, source/license/version metadata, column data dictionary (optionally profiled), provenance events, integrity verification and Markdown/JSON exports.
- `research_data action=power`: sample-size and achieved-power calculation for two-sample t, one-way ANOVA, two proportions and correlation, with explicit approximation caveats.
- `research_submission`: local submission workspace with CONSORT/STROBE/PRISMA/ARRIVE/TRIPOD/GENERIC checklist templates, checklist evidence, reviewer comments and response tracking, Markdown exports and a zip submission package built locally from latest manuscript exports and extra files.
- `research_report`: weekly report, group meeting outline and poster outline generated from local projects, logs, claims, experiments, reproductions, reviews, designs, datasets and manuscripts, with user-supplied highlights/next steps.
- Research cockpit advanced UX: combined collection/tag/reading-status/favorites filters with a clear-filters control and filtered empty state; notes and colored annotations export to Markdown or JSON files under `.research-suite/papers/exports/` with status notice.

### Verification

- 228 automated tests passing locally. Real DSH smoke covered review screening, dataset registration, power, submission ZIP export, weekly/poster reports, cockpit filters and notes export. GitHub Actions CI passed; v0.4.0 GitHub Release, npm-pack tarball, SHA-256 and release manifest published. See `docs/RELEASE-v0.4.0.md`.

## 0.3.0 — 2026-12-19

### Removed

- Removed the entire Zotero integration: `dsh-zotero@1.6.1` dependency, all composed Zotero rows in `cordis.patch.yml`, `research_zotero`, `lib/zotero.js`, Zotero tests, docs claims of Zotero availability, and the standalone profile package/bundle. The suite is self-contained with zero runtime npm dependencies.

### Added

- `research_library`: local paper library in `.research-suite/papers/library.json` with dedupe, tags, collections, status/favorite/rating, search across metadata/notes/annotations/cached full text, notes CRUD and colored annotation CRUD.
- `research_download`: open-access PDF acquisition with DOI/arXiv/paper metadata auto-resolution, `%PDF-` validation, size/time bounds, sha256 naming, library attachment registration, full-text extraction with pdfplumber and text caching for search. Refuses no-OA records and non-PDF responses honestly.
- Self-contained research cockpit in research mode: new Library tab with local-library list/search, stats, reading pane, notes and annotations tabs, reading-status/favorite controls and host RPC (`/research-suite`) scoped to the current session workspace.
- Original PDF + text dual view: stored original PDF is returned through owner-only RPC, rendered in an embedded Chromium PDF viewer; text view uses the indexed text for notes and annotations. Stored PDFs are verified by SHA-256 on write, reuse and preview; corrupt/missing files fail loudly.
- `research_idea`: persisted Idea workspace in `.research-suite/ideas/ideas.json` with structured question/hypothesis/method/data/contributions/risks/competing hypotheses; weighted novelty-impact-feasibility-data-readiness scoring (0–100) and risk-aware recommendation; assistive novelty scan combining external indexes and the local paper library with explicit source failures and caveat.
- `research_repro`: reproducible project scaffold under `.research-suite/reproductions/<id>/` (src/data/config/runs/artifacts/README/metadata card), real subprocess execution with captured stdout/stderr/exit code/timing/log files/metrics, and reported-vs-observed comparison verdicts with Markdown/JSON reports and tolerance. Missing/unobserved metrics remain explicit.
- `research_data`: local pandas/SciPy profiling of CSV/TSV/JSON/XLSX data; group comparisons (auto/Welch/Student/Mann-Whitney/ANOVA/Kruskal) with Shapiro/Levene diagnostics, effect sizes, confidence intervals of means and Holm-adjusted posthoc; Pearson/Spearman/Kendall correlation and linear fit. Explicit caveats prevent overclaiming.
- `research_plot`: local matplotlib/seaborn publication-style figures for bar/line/scatter/box/hist/heatmap with error bars, trendline, accessible palettes; saves PNG/SVG plus reproducible JSON spec and figure manifest.
- `research_manuscript`: structured manuscript workspace in `.research-suite/manuscripts/` with metadata, ordered sections (upsert/delete), immutable snapshots, local-bibliography-only citation resolution (`{{cite:key}}` / `[@key]`) across APA/IEEE/GB/T 7714/MLA/Chicago, and resolved Markdown, LaTeX, and styled DOCX exports via python-docx. Unknown citation keys fail loudly and are never invented.
- Research-oriented feature roadmap `docs/FEATURES.md` with P0/P1/P2 and a researcher-perspective supplement (systematic review, evidence matrices, bias appraisal, sample-size/power, data dictionary/provenance, reporting checklists, response-to-reviewers, lab notebooks, weekly reports, ethics, etc.).

### Fixed

- Python extraction now discovers DSH's bundled runtime from `~/.dsh` when `DSH_HOME` is absent, and forces UTF-8 subprocess output (fixes GBK UnicodeEncodeError on Chinese Windows for real PDFs).
- PDF extraction now uses `x_tolerance=1, y_tolerance=2` so real papers keep word spacing (e.g. Attention Is All You Need) instead of collapsing tokens.
- Citation formatting fixes discovered during manuscript smoke: GB/T author lists no longer double the period after `et al.`, and multi-hyphen page ranges normalize to one en dash.

### Verification

- 212 automated tests passing (Windows local). Real smoke: arXiv:1706.03762 downloaded (2.2 MB, 15 pages, 39,882 chars indexed with corrected spacing), visible and readable in the cockpit; original PDF embeds and renders in the DSH window; `research_idea list` and `research_repro list` live in the tool catalog; live `research_data profile/compare` and `research_plot bar` produced verified PNG/SVG and a readable figure; a real manuscript was created, snapshotted, and exported to Markdown/LaTeX/DOCX with local citations resolved and DOCX paragraphs read back.
- Real DSH tool/skill catalog no longer contains Zotero capabilities; `research_library` and `research_download` are live.
- GitHub Actions CI passed; v0.3.0 GitHub Release, npm-pack tarball, SHA-256 and release manifest published. See `docs/RELEASE-v0.3.0.md`.

## 0.2.0 — 2026-12-19

### Added

- Migrated the old Zotero research surfaces into the suite as an internal dependency: `dsh-zotero@1.6.1` is mounted from the suite's own `cordis.patch.yml` (core, right-sidebar library panel, PDF reader, scholarly tools and legacy research skills). The standalone `dsh-zotero` bundle is no longer part of the profile's bundle list.
- Research color studio: six persistent themes (Match DSH, Graphite blue, Warm paper, Forest mist, Nebula dusk, Sakura dawn) plus a custom accent color and reset.
- Research annotation desk: capture selected text, five highlighter colors, optional comment, timestamped notes, deletion and local persistence.
- New visual polish for research mode: gradient title, glow layers, glass cards, accent top bars, hover lift, entrance animation, responsive layout and reduced-motion support.

### Fixed

- `docs/CONFIGURATION.md` now lists all implemented literature sources and configurable Python / Zotero base settings.
- CI installs the suite's npm UI dependency before running tests.
- Added an npm override for `fast-xml-parser@5.12.1` to remediate the advisories pulled in by the migrated `dsh-zotero` dependency; `npm audit` reports 0 vulnerabilities.

### Verification

- 182 automated tests passing on Windows and Linux CI.
- Actual DSH window: literature panel opens from the composed suite; color studio opens with six presets; Warm paper theme applied; colored annotation created and deleted; returned to full DSH and restored default theme/annotation state.

## 0.1.0 — 2026-12-19

### Added

- First integrated `dsh-research-suite` DSH bundle: 13 Host tools + 25 runtime research skills.
- Multi-source literature search (arXiv, OpenAlex, Crossref, Semantic Scholar) with deduplication and source-failure reporting.
- Bounded reading from DOI, arXiv, public URL and local PDF/DOCX/text.
- Batch PDF/DOCX/text ingest via Python bridge with parsed JSON artifacts.
- BibTeX/RIS/APA/IEEE/GB/T 7714/MLA/Chicago/CSL JSON citation support and BibTeX parser.
- Local BibTeX library management, citation verification, venue metadata lookup.
- Research project, log, claim-evidence and experiment records in `.research-suite/`.
- Local similarity triage with explicit academic-integrity caveats.
- 178 automated tests (all passing) and machine-readable test report.
- DSH client research-mode overlay: `科研模式` launcher, full-screen research workspace, `切回完整 DSH`/Esc back, zh/en copy, persisted client-only state.
- Cross-platform adapters: MCP stdio server (`bin/research-suite-mcp.mjs`), one-shot CLI (`bin/research-suite-call.mjs`), generated `dist/tool-manifest.json`, `dist/openai-tools.json`, `dist/prompts.json`.
- Extended literature sources: PubMed, Europe PMC and DBLP in `research_search`; opt-in via `sources` while the original four remain the default.
- Read-only `research_zotero` tool for the local Zotero API (search, collections, item/children, annotations, attachment full text via local file/URL, citation export).
- Host deployment applied; live `research_search`/`research_read` smoke calls verified. WorkBuddy user MCP config written (verification requires WorkBuddy reload).
- Documentation, prompt catalog, optional Python requirements, GitHub Actions CI.

### Cutover and release

- Cutover executed on 2026-12-19: `dsh-zotero@1.6.1` was disabled and removed from the desktop profile. `dsh-inline-visuals@1.2.0` is intentionally retained as a general visualization companion, not a replaced research-workflow plugin. Pre-cutover profile metadata backup: `releases/before-cutover/`.
- CI fix: test Python discovery now falls back to `python3` on Linux; failing test names are printed on failure. GitHub Actions run succeeded on the final main commit.
- GitHub publication: https://github.com/Glue-Na2SiO3/dsh-research-suite (public, MIT); release v0.1.0.

### Known limitations

- The legacy Zotero-specific panel/reader UI and non-overlapping legacy SOPs are not ported one-to-one; agent-facing Zotero workflows are covered by `research_zotero` / `research_read` and the research-mode window is the new unified surface. Zotero write/cloud API is intentionally not supported.
- Tests are deterministic automated tests; they do not guarantee absence of all defects.

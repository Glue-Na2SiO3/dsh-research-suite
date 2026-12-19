# dsh-research-suite v0.7.0 — Interactive PDF and visual chart workbench

Release date: 2026-12-19

## Summary

v0.7.0 implements the two capabilities previously listed as future work:
drag-selecting text on PDF pages to save real highlights/comments, and a
visual dataset-to-chart workbench. Runtime npm dependencies remain zero; the
new Python dependency is `pypdfium2` for local PDF page rendering.

## Interactive PDF annotation

- New owner-only RPC `pdf.page` (`lib/pdf-viewer.js` + `scripts/pdf_view.py`):
  - renders one PDF page to PNG with pypdfium2
  - returns PDF point width/height, word boxes from pdfplumber, and existing
    annotation highlight rectangles for that page
  - verifies the stored original PDF SHA-256 before rendering
- Cockpit "PDF 划词" mode:
  - page toolbar with previous/next, numeric page jump and total pages
  - page image plus a transparent selectable `.rs-pdf-text-layer` built from
    word boxes
  - dragging over the page captures selected words with spaces reconstructed
    from the word spans, sets the current page, and opens the
    annotation panel
  - the existing color swatches/comment box save the selection as a normal
    annotation with `page`, `quote`, `comment`, `color`; the page is reloaded
    and the new highlight is drawn over the page image
  - existing highlight boxes come from the same local quote locator; comments
    appear as tooltips
- The original PDF is never modified. "带高亮 PDF" still produces a separate
  derived copy for export/download.
- Scanned PDFs without a text layer cannot be word-selected; OCR is not included.

## Visual chart workbench

- New owner-only RPCs:
  - `chart.sources`: registered `.research-suite/datasets/` entries with paths
  - `chart.inspect`: pandas column profile (rows, column kinds, missing,
    unique, examples, numeric summaries)
  - `chart.generate`: validates columns, maps a selected chart type to the
    existing `research_plot` data contract, generates PNG/SVG, writes the
    reproducible spec and appends to `.research-suite/figures/manifest.json`
- Supported workbench chart types:
  - bar/line: category column + one or more numeric value columns, aggregate
    mean/sum/median/count/none, optional SD error bars for means
  - scatter: numeric X/Y, optional group
  - box: category + numeric value
  - hist: numeric value, optional bins
  - heatmap: row/column variables + numeric value, mean pivot
  - ROC/PR: numeric 0/1 label + score column
  - confusion: true/predicted label columns
- Cockpit "图表工作台" panel:
  - dataset picker or arbitrary workspace data path
  - "读取列" shows rows/columns and column kinds
  - chart type/column selectors change with the type
  - theme/title controls and "生成图表并加入图库"
  - generated chart is immediately opened in the gallery
- Explicit limits: only registered datasets/workspace paths (no upload path),
  column choices must match the chart type, missing rows are dropped, sparse
  heatmap cells are filled with zero and reported, aggregate means do not
  imply uncertainty modelling; use `research_data` for inference.

## Tests and verification

- Local automated tests: **263 passed / 0 failed**.
- Extracted release tarball: syntax OK and **263 passed / 0 failed**.
- New regression tests:
  - `tests/pdf-viewer.test.mjs`: real rendered page image, word boxes,
    annotation boxes on two pages, out-of-range pages, missing/corrupt PDFs.
  - `tests/chart-workbench.test.mjs`: local CSV inspection; all nine chart
    types generated through the workbench; manifest count; invalid column and
    path rejection; registered source listing.
- Real DSH CUA checks:
  - opened "PDF 划词" on the 15-page Attention paper; page 1 rendered with
    toolbar (1/15, previous disabled, next enabled, 1 highlight, 396 words)
  - dragged across "Attention Is All You Need"; captured quote preserved
    spaces; saved with page 1; page reloaded and showed `2 处高亮` and the title
    highlighted on the page image; library showed 2 annotations
  - opened "图表工作台"; default registered dataset
    `.research-suite/demo/scores.csv` selected; "读取列" returned 6 rows / 2
    columns (group categorical, value numeric); generated bar chart
    `plot_mxul9651_f25cc65e`; gallery showed the new `bar · scores.csv` preview
    alongside the existing smoke figure
- Release artifact: `dsh-research-suite-0.7.0.tgz` with SHA-256 in
  `release-manifest.json`; verify checksum before installing.

## Upgrade

- No runtime npm dependencies; existing data directories continue to work.
- Python: run `python -m pip install -r requirements.txt` to add
  `pypdfium2>=4` (Pillow, pdfplumber, reportlab, pypdf already required).
- After updating the bundle in DSH, refresh the Web GUI with `Ctrl+Shift+R`.

## Known limits

- Text selection uses extracted word boxes, not OCR or character-level
  kerning; rotated pages and scanned PDFs may render without selectable words.
- Annotations save the whole words crossed by the drag; partial-word selection
  is not guaranteed. Rectangle/ink drawing is not implemented.
- Chart workbench supports the listed tabular chart types only; it is not a
  full spreadsheet or statistical modelling UI. It requires a local Python
  runtime with pandas/matplotlib/seaborn.

## Repository

- <https://github.com/Glue-Na2SiO3/dsh-research-suite>
- License: MIT

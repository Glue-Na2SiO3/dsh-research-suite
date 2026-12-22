# dsh-research-suite v0.53.0 — Inline retry for failed discovery PDF downloads

Release date: 2026-12-21

## Added

- After a failed `library.acquire` PDF download (metadata still preserved),
  the discovery panel shows a direct “重试 PDF 下载 / Retry PDF download” button
  next to the failure notice. It calls `library.download` for the saved record,
  refreshes the notice/classification and selects the paper for reading on
  success.
- `discoverRetryPaperId` is cleared on new acquire attempts and after success;
  failures keep it to allow another retry. Reader-level “下载 / 重试 PDF”
  continues to work as before.

## Verification

- New RPC regression mock: first fetch returns HTML (acquire fails but record
  remains + classified), second fetch returns a valid PDF; `library.download`
  succeeds, stores the PDF attachment and keeps the classification.
- Targeted 36 tests passed; full suite expected 277.

## Remaining

- Retry uses stored open-access URL again; sources that permanently block or
  rate-limit need manual alternate URL/search. Firefox/WebKit/manual desktop
  visual checks remain open.

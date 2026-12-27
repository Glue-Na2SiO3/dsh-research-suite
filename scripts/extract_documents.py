#!/usr/bin/env python3
"""JSON stdin/stdout bridge for PDF and DOCX text extraction.

Input:  JSON array of absolute file paths
Output: JSON array of {path, ok, pageCount?, pages?, text?, error?}
"""
import json
import sys


def extract_pdf(path: str):
    import pdfplumber

    pages = []
    with pdfplumber.open(path) as pdf:
        if len(pdf.pages) > 1000:
            return {
                "path": path,
                "ok": False,
                "error": {"code": "TOO_MANY_PAGES", "message": "PDF has more than 1000 pages."},
            }
        for page in pdf.pages:
            # x_tolerance=1 keeps word spacing in two-column/math-heavy PDFs;
            # pdfplumber's default can collapse "Attention Is All You Need"
            # into one unreadable token on certain font metrics.
            text = page.extract_text(layout=False, x_tolerance=1, y_tolerance=2) or ""
            pages.append(text.strip())
        metadata = {k: str(v) for k, v in (pdf.metadata or {}).items() if v is not None}
    return {"path": path, "ok": True, "pageCount": len(pages), "pages": pages, "metadata": metadata}


def extract_docx(path: str):
    import docx

    document = docx.Document(path)
    blocks = [p.text.strip() for p in document.paragraphs if p.text and p.text.strip()]
    for table in document.tables:
        for row in table.rows:
            values = [" ".join(cell.text.split()) for cell in row.cells]
            if any(values):
                blocks.append(" | ".join(values))
    return {"path": path, "ok": True, "text": "\n\n".join(blocks)}


def process_paths(paths):
    if not isinstance(paths, list) or any(not isinstance(p, str) for p in paths):
        raise ValueError("input must be a JSON array of paths")
    results = []
    for path in paths:
        try:
            lower = path.lower()
            if lower.endswith(".pdf"):
                results.append(extract_pdf(path))
            elif lower.endswith(".docx"):
                results.append(extract_docx(path))
            else:
                results.append({"path": path, "ok": False, "error": {"code": "UNSUPPORTED_FORMAT", "message": "Expected .pdf or .docx."}})
        except ImportError as exc:
            results.append({"path": path, "ok": False, "error": {"code": "PYTHON_DEPENDENCY_MISSING", "message": str(exc)}})
        except Exception as exc:
            results.append({"path": path, "ok": False, "error": {"code": "EXTRACTION_FAILED", "message": str(exc)[:500]}})
    return results


def run_worker():
    for raw in sys.stdin.buffer:
        if not raw.strip():
            continue
        try:
            payload = json.dumps(process_paths(json.loads(raw.decode("utf-8"))), ensure_ascii=False)
        except Exception as exc:
            payload = json.dumps({"error": {"code": "INVALID_INPUT", "message": str(exc)}})
        sys.stdout.write(payload + "\n")
        sys.stdout.flush()
    return 0


def main():
    if "--worker" in sys.argv[1:]:
        return run_worker()
    try:
        paths = json.load(sys.stdin)
        results = process_paths(paths)
    except Exception as exc:
        print(json.dumps({"error": {"code": "INVALID_INPUT", "message": str(exc)}}))
        return 2
    print(json.dumps(results, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())

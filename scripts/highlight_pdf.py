#!/usr/bin/env python3
"""Create a derived PDF with visible highlights for saved annotation quotes.

The input PDF is never modified. pdfplumber locates matches, reportlab draws
the translucent rectangles, and pypdf merges those overlays into a new file.
Ambiguous, unmatched, rotated or out-of-range annotations are reported as
skipped rather than silently drawn at guessed locations.
"""

import json
import os
import re
import sys
import tempfile

TOKEN_RE = re.compile(r"[A-Za-z0-9]+|[\u4e00-\u9fff]")

WORKER_MODE = False


class WorkerReply(BaseException):
    def __init__(self, code=0):
        self.code = code


def emit(payload, code=0):
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + ("\n" if WORKER_MODE else ""))
    sys.stdout.flush()
    if WORKER_MODE:
        raise WorkerReply(code)
    raise SystemExit(code)


def tokens(value):
    return [match.group(0).lower() for match in TOKEN_RE.finditer(str(value or ""))]


def rgb(value):
    if isinstance(value, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", value):
        return tuple(int(value[i:i + 2], 16) / 255.0 for i in (1, 3, 5))
    return (1.0, 0.83, 0.37)


def line_rects(boxes):
    """Merge token boxes into one rectangle per text line."""
    lines = []
    for box in boxes:
        if lines and abs(lines[-1]["top"] - box["top"]) < 2.5 and abs(lines[-1]["bottom"] - box["bottom"]) < 2.5:
            lines[-1]["x0"] = min(lines[-1]["x0"], box["x0"])
            lines[-1]["x1"] = max(lines[-1]["x1"], box["x1"])
        else:
            lines.append({"x0": box["x0"], "x1": box["x1"], "top": box["top"], "bottom": box["bottom"]})
    return lines


def find_rects(page, quote):
    wanted = tokens(quote)
    if not wanted:
        return []
    words = page.extract_words(x_tolerance=2, y_tolerance=2, keep_blank_chars=False, use_text_flow=False)
    tokens_flat, boxes_flat = [], []
    for word in words:
        for token in tokens(word.get("text", "")):
            tokens_flat.append(token)
            boxes_flat.append(word)
    matches = []
    count = len(wanted)
    for index in range(0, len(tokens_flat) - count + 1):
        if tokens_flat[index:index + count] == wanted:
            matches.extend(line_rects(boxes_flat[index:index + count]))
    if matches:
        return matches
    # Fall back to pdfplumber's exact search for text that tokenizes unusually.
    try:
        for found in page.search(quote, regex=False, case=False):
            matches.append({"x0": found["x0"], "x1": found["x1"], "top": found["top"], "bottom": found["bottom"]})
    except Exception:
        pass
    return matches


def main(argv=None):
    if argv is None:
        argv = sys.argv[1:]
    if len(argv) != 3:
        emit({"ok": False, "error": {"code": "INVALID_INPUT", "message": "Usage: highlight_pdf.py input.pdf annotations.json output.pdf"}}, 2)
    try:
        import pdfplumber
        from reportlab.pdfgen import canvas
        from pypdf import PdfReader, PdfWriter
    except Exception as error:
        emit({"ok": False, "error": {"code": "PYTHON_DEPENDENCY_MISSING", "message": f"pypdf/pdfplumber/reportlab unavailable: {error}"}}, 2)
    input_pdf, annotations_file, output_pdf = argv[0], argv[1], argv[2]
    try:
        with open(annotations_file, "r", encoding="utf-8") as handle:
            annotations = json.load(handle)
    except Exception as error:
        emit({"ok": False, "error": {"code": "ANNOTATIONS_UNREADABLE", "message": str(error)}}, 2)
    if not isinstance(annotations, list):
        emit({"ok": False, "error": {"code": "INVALID_INPUT", "message": "annotations JSON must be an array"}}, 2)

    rectangles = {}
    skipped = []
    matched = 0
    page_sizes = []
    try:
        with pdfplumber.open(input_pdf) as pdf:
            page_count = len(pdf.pages)
            page_sizes = [(float(page.width), float(page.height)) for page in pdf.pages]
            for index, annotation in enumerate(annotations):
                quote = str((annotation or {}).get("quote", "")).strip()
                if not quote:
                    skipped.append({"index": index, "reason": "empty quote"})
                    continue
                raw_page = (annotation or {}).get("page")
                try:
                    numeric_page = int(raw_page) if raw_page is not None else 0
                except (TypeError, ValueError):
                    numeric_page = 0
                page_numbers = [numeric_page] if numeric_page >= 1 else list(range(1, min(page_count, 60) + 1))
                found = False
                for page_number in page_numbers:
                    if page_number < 1 or page_number > page_count:
                        skipped.append({"index": index, "reason": f"page {page_number} is outside 1..{page_count}"})
                        found = True
                        break
                    page = pdf.pages[page_number - 1]
                    if abs(float(page.rotation or 0)) > 0.01:
                        skipped.append({"index": index, "page": page_number, "reason": "rotated pages are not auto-highlighted"})
                        found = True
                        break
                    rects = find_rects(page, quote)
                    if rects:
                        color = rgb((annotation or {}).get("color"))
                        for rect in rects:
                            rectangles.setdefault(page_number - 1, []).append({"x0": rect["x0"], "x1": rect["x1"], "top": rect["top"], "bottom": rect["bottom"], "color": color})
                        matched += 1
                        found = True
                        break
                if not found:
                    skipped.append({"index": index, "page": raw_page, "reason": "quote text was not located on the requested page(s)"})
    except Exception as error:
        emit({"ok": False, "error": {"code": "PDF_HIGHLIGHT_FAILED", "message": str(error)}}, 3)

    if matched == 0:
        emit({"ok": False, "error": {"code": "NO_HIGHLIGHTS_MATCHED", "message": "No annotation quote could be located; the original PDF was not changed.", "details": {"skipped": skipped}}}, 4)

    overlay_pdf = None
    try:
        handle, overlay_pdf = tempfile.mkstemp(prefix="dsh-highlight-", suffix=".pdf")
        os.close(handle)
        canvas_obj = canvas.Canvas(overlay_pdf)
        for page_index, (width, height) in enumerate(page_sizes):
            canvas_obj.setPageSize((width, height))
            for rect in rectangles.get(page_index, []):
                r, g, b = rect["color"]
                canvas_obj.saveState()
                try:
                    canvas_obj.setFillAlpha(0.32)
                except Exception:
                    pass
                canvas_obj.setFillColorRGB(r, g, b)
                canvas_obj.rect(rect["x0"], height - rect["bottom"], max(0.5, rect["x1"] - rect["x0"]), max(0.5, rect["bottom"] - rect["top"]), stroke=0, fill=1)
                canvas_obj.restoreState()
            canvas_obj.showPage()
        canvas_obj.save()
        writer = PdfWriter(clone_from=input_pdf)
        overlay = PdfReader(overlay_pdf)
        for page_index, page in enumerate(writer.pages):
            overlay_page = overlay.pages[page_index]
            page.merge_page(overlay_page, over=True)
        with open(output_pdf, "wb") as handle:
            writer.write(handle)
    except Exception as error:
        emit({"ok": False, "error": {"code": "PDF_HIGHLIGHT_WRITE_FAILED", "message": str(error)}}, 5)
    finally:
        if overlay_pdf:
            try:
                os.remove(overlay_pdf)
            except OSError:
                pass
    emit({"ok": True, "pageCount": len(page_sizes), "matchedAnnotations": matched, "skippedAnnotations": len(skipped), "skipped": skipped, "highlightRectangles": sum(len(value) for value in rectangles.values())})


def run_worker():
    global WORKER_MODE
    WORKER_MODE = True
    for raw in sys.stdin.buffer:
        if not raw.strip():
            continue
        try:
            argv = json.loads(raw.decode("utf-8"))
            if not isinstance(argv, list) or any(not isinstance(value, str) for value in argv):
                try:
                    emit({"ok": False, "error": {"code": "INVALID_INPUT", "message": "worker input must be a JSON array of three path strings"}}, 2)
                except WorkerReply:
                    pass
                continue
            main(argv)
        except WorkerReply:
            pass
        except Exception as error:
            try:
                emit({"ok": False, "error": {"code": "PDF_HIGHLIGHT_FAILED", "message": str(error)[:1500]}}, 3)
            except WorkerReply:
                pass
    return 0


if __name__ == "__main__":
    if "--worker" in sys.argv[1:]:
        raise SystemExit(run_worker())
    main()

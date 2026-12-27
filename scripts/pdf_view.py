#!/usr/bin/env python3
"""Render one PDF page for the interactive cockpit viewer.

Reads a JSON request from stdin, writes JSON to stdout. Returns a PNG page
image plus word boxes (PDF points) and existing annotation highlight boxes.
The interactive UI overlays a transparent, selectable text layer using these
word boxes; selecting text then saves a normal library annotation.
"""
import base64
import io
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

WORKER_MODE = False


class WorkerReply(BaseException):
    def __init__(self, code=0):
        self.code = code


def emit(payload, code=0):
    suffix = b"\n" if WORKER_MODE else b""
    sys.stdout.buffer.write(json.dumps(payload, ensure_ascii=False).encode("utf-8") + suffix)
    sys.stdout.flush()
    if WORKER_MODE:
        raise WorkerReply(code)
    raise SystemExit(code)


def main(request=None):
    try:
        if request is None:
            request = json.loads(sys.stdin.buffer.read().decode("utf-8"))
        pdf_path = request["path"]
        page_number = int(request.get("page", 1))
        scale = max(0.5, min(float(request.get("scale", 1.6)), 3.0))
        annotations = request.get("annotations") or []
    except Exception as error:
        emit({"ok": False, "error": {"code": "INVALID_INPUT", "message": f"Invalid viewer request: {error}"}}, 2)
    try:
        import pypdfium2 as pdfium
        import pdfplumber
        from highlight_pdf import find_rects
    except Exception as error:
        emit({"ok": False, "error": {"code": "PYTHON_DEPENDENCY_MISSING", "message": f"PDF page viewer dependencies unavailable: {error}"}}, 2)
    document = None
    try:
        document = pdfium.PdfDocument(pdf_path)
        page_count = len(document)
        if page_number < 1 or page_number > page_count:
            emit({"ok": False, "error": {"code": "PAGE_OUT_OF_RANGE", "message": f"page must be between 1 and {page_count}."}}, 3)
        rendered = document[page_number - 1].render(scale=scale)
        image = rendered.to_pil()
        buffer = io.BytesIO()
        image.save(buffer, format="PNG", optimize=True)
        image_base64 = base64.b64encode(buffer.getvalue()).decode("ascii")
        with pdfplumber.open(pdf_path) as pdf:
            page = pdf.pages[page_number - 1]
            width, height = float(page.width), float(page.height)
            raw_words = page.extract_words(x_tolerance=2, y_tolerance=2, keep_blank_chars=False, use_text_flow=False)
            words = []
            for word in raw_words:
                text = str(word.get("text") or "").strip()
                if not text:
                    continue
                words.append({
                    "text": text[:120],
                    "x0": round(float(word["x0"]), 2), "x1": round(float(word["x1"]), 2),
                    "top": round(float(word["top"]), 2), "bottom": round(float(word["bottom"]), 2),
                })
            highlights = []
            for annotation in annotations:
                quote = str((annotation or {}).get("quote") or "").strip()
                if not quote:
                    continue
                annotation_page = (annotation or {}).get("page")
                try:
                    annotation_page = int(annotation_page) if annotation_page not in (None, "") else None
                except (TypeError, ValueError):
                    annotation_page = None
                if annotation_page is not None and annotation_page != page_number:
                    continue
                rects = find_rects(page, quote)
                if not rects:
                    continue
                highlights.append({
                    "id": annotation.get("id") or "",
                    "quote": quote[:400], "comment": str(annotation.get("comment") or "")[:1000],
                    "color": annotation.get("color") or "#f4d35e", "page": page_number,
                    "boxes": [{"x0": round(r["x0"], 2), "x1": round(r["x1"], 2), "top": round(r["top"], 2), "bottom": round(r["bottom"], 2)} for r in rects],
                })
        emit({"ok": True, "page": page_number, "pageCount": page_count, "width": width, "height": height, "scale": scale, "imageBase64": image_base64, "mime": "image/png", "words": words, "highlights": highlights, "wordCount": len(words)})
    except SystemExit:
        raise
    except Exception as error:
        emit({"ok": False, "error": {"code": "PDF_VIEWFAILED", "message": str(error)[:1500]}}, 3)
    finally:
        try:
            if document is not None:
                document.close()
        except Exception:
            pass


def run_worker():
    global WORKER_MODE
    WORKER_MODE = True
    for raw in sys.stdin.buffer:
        if not raw.strip():
            continue
        try:
            request = json.loads(raw.decode("utf-8"))
        except Exception as error:
            try:
                emit({"ok": False, "error": {"code": "INVALID_INPUT", "message": f"Invalid viewer request: {error}"}}, 2)
            except WorkerReply:
                pass
            continue
        try:
            main(request)
        except WorkerReply:
            pass
    return 0


if __name__ == "__main__":
    if "--worker" in sys.argv[1:]:
        raise SystemExit(run_worker())
    main()

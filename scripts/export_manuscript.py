#!/usr/bin/env python3
"""Export a resolved manuscript as a styled DOCX using python-docx (local only)."""
import json
import os
import re
import sys
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor


INLINE = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)")


def add_inline(paragraph, text, italic=False, bold=False):
    for part in INLINE.split(str(text)):
        if not part:
            continue
        is_bold, is_italic, is_code = bold, italic, False
        value = part
        if part.startswith("**") and part.endswith("**") and len(part) > 4:
            value, is_bold = part[2:-2], True
        elif part.startswith("*") and part.endswith("*") and len(part) > 2:
            value, is_italic = part[1:-1], True
        elif part.startswith("`") and part.endswith("`") and len(part) > 2:
            value, is_code = part[1:-1], True
        run = paragraph.add_run(value)
        run.bold = is_bold
        run.italic = is_italic
        if is_code:
            run.font.name = "Consolas"


def add_blocks(doc, content):
    lines = str(content or "").replace("\r\n", "\n").split("\n")
    buffer = []

    def flush():
        if buffer:
            paragraph = doc.add_paragraph()
            add_inline(paragraph, " ".join(buffer))
            buffer.clear()

    for raw in lines:
        line = raw.rstrip()
        if not line.strip():
            flush()
            continue
        heading = re.match(r"^(#{1,6})\s+(.+)$", line)
        if heading:
            flush()
            doc.add_heading(heading.group(2), level=min(3, max(2, len(heading.group(1)))))
            continue
        bullet = re.match(r"^\s*[-*]\s+(.+)$", line)
        if bullet:
            flush()
            paragraph = doc.add_paragraph(style="List Bullet")
            add_inline(paragraph, bullet.group(1))
            continue
        buffer.append(line.strip())
    flush()


def add_hanging_reference(doc, text, prefix=None):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Inches(0.32)
    paragraph.paragraph_format.first_line_indent = Inches(-0.32)
    paragraph.paragraph_format.space_after = Pt(4)
    if prefix:
        paragraph.add_run(prefix).bold = True
    add_inline(paragraph, text, italic=False)


def build_docx(request):
    doc = Document()
    section = doc.sections[0]
    section.top_margin = section.bottom_margin = Inches(1)
    section.left_margin = section.right_margin = Inches(1)
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.line_spacing = 1.15
    normal.paragraph_format.space_after = Pt(6)
    for style_name in ("Title", "Heading 1", "Heading 2", "Heading 3"):
        try:
            doc.styles[style_name].font.color.rgb = RGBColor(0x1F, 0x3A, 0x5F)
        except Exception:
            pass
    title = str(request.get("title") or "").strip()
    if title:
        doc.add_heading(title, level=0)
    if request.get("subtitle"):
        paragraph = doc.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        add_inline(paragraph, request["subtitle"], italic=True)
    authors = request.get("authors") or []
    if authors:
        paragraph = doc.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        add_inline(paragraph, ", ".join(str(author) for author in authors))
    if request.get("venue"):
        paragraph = doc.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        add_inline(paragraph, request["venue"], italic=True)
    abstract = str(request.get("abstract") or "").strip()
    if abstract:
        doc.add_heading("Abstract", level=1)
        add_blocks(doc, abstract)
    keywords = request.get("keywords") or []
    if keywords:
        paragraph = doc.add_paragraph()
        paragraph.add_run("Keywords: ").bold = True
        add_inline(paragraph, ", ".join(str(keyword) for keyword in keywords))
    for section_item in request.get("sections") or []:
        doc.add_heading(str(section_item.get("title") or "Section"), level=1)
        add_blocks(doc, section_item.get("content") or "")
    references = request.get("references") or []
    if references:
        doc.add_heading("References", level=1)
        numeric = bool(request.get("numericReferences"))
        for index, reference in enumerate(references):
            add_hanging_reference(doc, str(reference), prefix=f"{index + 1}. " if numeric else None)
    properties = doc.core_properties
    properties.title = title
    properties.author = ", ".join(str(author) for author in authors)
    properties.keywords = "; ".join(str(keyword) for keyword in keywords)
    if request.get("venue"):
        properties.subject = str(request["venue"])
    output = request["output"]
    os.makedirs(os.path.dirname(output), exist_ok=True)
    doc.save(output)
    return {"path": output, "bytes": os.path.getsize(output)}


def _pdf_inline(text):
    from xml.sax.saxutils import escape

    value = escape(str(text or ""))
    value = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", value)
    value = re.sub(r"\*([^*]+)\*", r"<i>\1</i>", value)
    value = re.sub(r"`([^`]+)`", r'<font name="Courier">\1</font>', value)
    return value


def _pdf_blocks(story, styles, content):
    from reportlab.platypus import Paragraph, Spacer

    paragraph = []

    def flush():
        if paragraph:
            story.append(Paragraph(_pdf_inline(" ".join(paragraph)), styles["BodyText"]))
            paragraph.clear()

    for raw in str(content or "").replace("\r\n", "\n").split("\n"):
        line = raw.rstrip()
        if not line.strip():
            flush()
            continue
        heading = re.match(r"^(#{1,6})\s+(.+)$", line)
        if heading:
            flush()
            level = min(3, max(2, len(heading.group(1))))
            story.append(Paragraph(_pdf_inline(heading.group(2)), styles[f"Heading{level}"]))
            continue
        bullet = re.match(r"^\s*[-*]\s+(.+)$", line)
        if bullet:
            flush()
            story.append(Paragraph(_pdf_inline(bullet.group(1)), styles["BodyText"], bulletText="•"))
            continue
        paragraph.append(line.strip())
    flush()


def build_pdf(request):
    from reportlab.lib import colors
    from reportlab.lib.enums import TA_CENTER
    from reportlab.lib.pagesizes import LETTER
    from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
    from reportlab.lib.units import inch
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

    output = request["output"]
    os.makedirs(os.path.dirname(output), exist_ok=True)
    styles = getSampleStyleSheet()
    normal = ParagraphStyle("ResearchBody", parent=styles["BodyText"], fontName="Times-Roman", fontSize=10.5, leading=15, spaceAfter=7)
    title_style = ParagraphStyle("ResearchTitle", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=20, leading=25, textColor=colors.HexColor("#1f3a5f"), spaceAfter=12)
    center_small = ParagraphStyle("ResearchCenter", parent=normal, alignment=TA_CENTER, textColor=colors.HexColor("#334155"), spaceAfter=8)
    heading1 = ParagraphStyle("ResearchH1", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=14, leading=19, textColor=colors.HexColor("#1f3a5f"), spaceBefore=12, spaceAfter=7)
    heading2 = ParagraphStyle("ResearchH2", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=11.5, leading=16, textColor=colors.HexColor("#274c72"), spaceBefore=9, spaceAfter=5)
    heading3 = ParagraphStyle("ResearchH3", parent=styles["Heading3"], fontName="Helvetica-Bold", fontSize=10.5, leading=15, textColor=colors.HexColor("#274c72"), spaceBefore=7, spaceAfter=4)
    styles.add(normal); styles.add(title_style); styles.add(center_small); styles.add(heading1); styles.add(heading2); styles.add(heading3)
    local_styles = {"BodyText": normal, "Heading1": heading1, "Heading2": heading2, "Heading3": heading3}
    story = []
    title = str(request.get("title") or "").strip()
    if title:
        story.append(Paragraph(_pdf_inline(title), title_style))
    if request.get("subtitle"):
        story.append(Paragraph(_pdf_inline(request["subtitle"]), center_small))
    if request.get("authors"):
        story.append(Paragraph(_pdf_inline(", ".join(str(author) for author in request["authors"])), center_small))
    if request.get("venue"):
        story.append(Paragraph(_pdf_inline(request["venue"]), center_small))
    abstract = str(request.get("abstract") or "").strip()
    if abstract:
        story.append(Paragraph("Abstract", heading1)); _pdf_blocks(story, local_styles, abstract)
    keywords = request.get("keywords") or []
    if keywords:
        story.append(Paragraph("<b>Keywords:</b> " + _pdf_inline(", ".join(str(keyword) for keyword in keywords)), normal))
    for section_item in request.get("sections") or []:
        story.append(Paragraph(_pdf_inline(section_item.get("title") or "Section"), heading1))
        _pdf_blocks(story, local_styles, section_item.get("content") or "")
    references = request.get("references") or []
    if references:
        story.append(Paragraph("References", heading1))
        numeric = bool(request.get("numericReferences"))
        for index, reference in enumerate(references):
            prefix = f"{index + 1}. " if numeric else ""
            ref_style = ParagraphStyle(f"Ref{index}", parent=normal, leftIndent=0.28 * inch, firstLineIndent=-0.28 * inch, spaceAfter=4, fontSize=9.5, leading=13)
            story.append(Paragraph(_pdf_inline(prefix + str(reference)), ref_style))
    document = SimpleDocTemplate(output, pagesize=LETTER, leftMargin=inch, rightMargin=inch, topMargin=inch, bottomMargin=inch, title=title, author=", ".join(str(author) for author in request.get("authors") or []))
    document.build(story)
    return {"path": output, "bytes": os.path.getsize(output)}


def encode_response(request):
    mode = "pdf" if request.get("format") == "pdf" or str(request.get("output", "")).lower().endswith(".pdf") else "docx"
    try:
        result = build_pdf(request) if mode == "pdf" else build_docx(request)
        payload = json.dumps({"ok": True, "result": result}, ensure_ascii=False)
        return payload, 0
    except Exception as exc:
        payload = json.dumps({"ok": False, "error": {"code": "PDF_EXPORT_FAILED" if mode == "pdf" else "DOCX_EXPORT_FAILED", "message": str(exc)[:1500]}}, ensure_ascii=False)
        return payload, 1


def run_worker():
    for raw in sys.stdin.buffer:
        if not raw.strip():
            continue
        try:
            request = json.loads(raw.decode("utf-8"))
            payload, _ = encode_response(request)
        except Exception as exc:
            payload = json.dumps({"ok": False, "error": {"code": "DOCX_EXPORT_FAILED", "message": str(exc)[:1500]}}, ensure_ascii=False)
        sys.stdout.buffer.write(payload.encode("utf-8") + b"\n")
        sys.stdout.buffer.flush()
    return 0


def main():
    if "--worker" in sys.argv[1:]:
        return run_worker()
    try:
        request = json.loads(sys.stdin.buffer.read().decode("utf-8"))
        payload, code = encode_response(request)
        sys.stdout.buffer.write(payload.encode("utf-8"))
        return code
    except Exception as exc:
        payload = json.dumps({"ok": False, "error": {"code": "DOCX_EXPORT_FAILED", "message": str(exc)[:1500]}}, ensure_ascii=False)
        sys.stdout.buffer.write(payload.encode("utf-8"))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

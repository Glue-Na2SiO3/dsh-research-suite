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


def build(request):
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


def main():
    try:
        request = json.loads(sys.stdin.buffer.read().decode("utf-8"))
        result = build(request)
        payload = json.dumps({"ok": True, "result": result}, ensure_ascii=False)
        sys.stdout.buffer.write(payload.encode("utf-8"))
        return 0
    except Exception as exc:
        payload = json.dumps({"ok": False, "error": {"code": "DOCX_EXPORT_FAILED", "message": str(exc)[:1500]}}, ensure_ascii=False)
        sys.stdout.buffer.write(payload.encode("utf-8"))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

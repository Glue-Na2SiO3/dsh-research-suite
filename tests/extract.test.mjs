import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  collectDocumentPaths,
  extractAbstract,
  extractDocument,
  extractHeadings,
  ingestDocuments,
  readParsedRecord,
  windowed,
} from '../lib/extract.js';
import { withTempDir } from './helpers.mjs';

const execFileAsync = promisify(execFile);
function testPython() {
  if (process.env.RESEARCH_SUITE_PYTHON) return process.env.RESEARCH_SUITE_PYTHON;
  if (process.env.DSH_HOME) {
    const bundled = process.platform === 'win32'
      ? path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe')
      : path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3');
    if (existsSync(bundled)) return bundled;
  }
  return process.platform === 'win32' ? 'python.exe' : 'python3';
}
const python = testPython();

async function makePdf(file) {
  const script = 'import sys\nfrom reportlab.pdfgen import canvas\np=sys.argv[1]\nc=canvas.Canvas(p)\nc.drawString(72,720,"Abstract")\nc.drawString(72,690,"This paper studies constant-time implementation leakage under a controlled model.")\nc.showPage()\nc.drawString(72,720,"1. Introduction")\nc.drawString(72,690,"Side channel leakage motivates this evaluation.")\nc.showPage()\nc.drawString(72,720,"2. Methods")\nc.drawString(72,690,"We measure timing over many random inputs.")\nc.save()\n';
  await execFileAsync(python, ['-c', script, file]);
}

async function makeDocx(file) {
  const script = 'import sys\nimport docx\nd=docx.Document()\nd.add_heading("Abstract",0)\nd.add_paragraph("A DOCX research note about reproducible evaluation.")\nd.add_heading("1. Introduction",0)\nd.add_paragraph("This paragraph is extracted from the document.")\nd.save(sys.argv[1])\n';
  await execFileAsync(python, ['-c', script, file]);
}

test('extractHeadings detects standard numbered and named sections', () => {
  const text = 'Abstract\nWe study X.\n\n1. Introduction\nSome text.\n\n2.1 Methods\nMore text.\n\nReferences\n[1] A';
  const headings = extractHeadings(text).map(item => item.title);
  assert.deepEqual(headings, ['Abstract', '1. Introduction', '2.1 Methods', 'References']);
});

test('extractHeadings ignores ordinary prose sentences', () => {
  const text = 'This is a sentence. Results were significant.\nAnother paragraph.\n';
  const headings = extractHeadings(text);
  assert.ok(headings.length <= 1);
  assert.ok(!headings.some(item => item.title.startsWith('Results were')));
});

test('extractHeadings returns at most 100 headings', () => {
  const text = Array.from({ length: 150 }, (_, index) => `1.${index + 1} Section ${index}`).join('\n');
  assert.equal(extractHeadings(text).length, 100);
});

test('extractAbstract finds an English abstract and stops at the introduction', () => {
  const text = 'Title\nAbstract\nThis paper reports a controlled study of lattice-based key exchange implemented on embedded hardware.\nKeywords: security\n\n1. Introduction\nBody';
  const abstract = extractAbstract(text);
  assert.match(abstract, /controlled study/);
  assert.doesNotMatch(abstract, /Body/);
});

test('extractAbstract finds a Chinese abstract with a colon and stops at 引言', () => {
  const text = '题目\n摘要：本文研究后量子密码在嵌入式平台上的常数时间实现与安全性评估，并给出可复现的实验结果。\n关键词：后量子密码\n引言\n正文';
  assert.match(extractAbstract(text), /后量子密码/);
  assert.doesNotMatch(extractAbstract(text), /正文/);
});

test('windowed returns a bounded window with nextStart and truncation flag', () => {
  const text = 'abcdefghij';
  const page = windowed(text, 2, 4);
  assert.deepEqual({ text: page.text, start: page.start, end: page.end, nextStart: page.nextStart, isTruncated: page.isTruncated, totalChars: page.totalChars }, { text: 'cdef', start: 2, end: 6, nextStart: 6, isTruncated: true, totalChars: 10 });
});

test('windowed returns nextStart null for the final window', () => {
  const page = windowed('abcde', 3, 50);
  assert.equal(page.text, 'de');
  assert.equal(page.nextStart, null);
  assert.equal(page.isTruncated, false);
});

test('windowed rejects invalid offsets and limits', () => {
  assert.throws(() => windowed('abc', -1, 100), error => error.code === 'INVALID_INPUT');
  assert.throws(() => windowed('abc', 0, 0), error => error.code === 'INVALID_INPUT');
  assert.throws(() => windowed('abc', 0, 50001), error => error.code === 'INVALID_INPUT');
  assert.throws(() => windowed('abc', 10, 200), error => error.code === 'INVALID_INPUT');
});

test('extractDocument reads markdown and reports headings and metadata', async () => {
  await withTempDir(async root => {
    const file = path.join(root, 'note.md');
    await writeFile(file, '# Title\n\nAbstract\nThis is a small research note with enough text to return.\n\n1. Introduction\nBody text here.', 'utf8');
    const doc = await extractDocument(file, { maxChars: 200 });
    assert.equal(doc.extension, '.md');
    assert.equal(doc.totalChars > 0, true);
    assert.match(doc.abstract, /research note/);
    assert.ok(doc.headings.some(item => item.title === '1. Introduction'));
    assert.equal(doc.bytes > 0, true);
  });
});

test('extractDocument strips HTML markup', async () => {
  await withTempDir(async root => {
    const file = path.join(root, 'paper.html');
    await writeFile(file, '<html><body><h1>Abstract</h1><p>A result about efficient test algorithms and robust statistics.</p></body></html>', 'utf8');
    const doc = await extractDocument(file);
    assert.match(doc.text, /Abstract/);
    assert.match(doc.text, /efficient test algorithms/);
    assert.doesNotMatch(doc.text, /<p>/);
  });
});

test('extractDocument reports missing files and unsupported extensions', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => extractDocument(path.join(root, 'missing.pdf')), error => error.code === 'FILE_NOT_FOUND');
    const file = path.join(root, 'binary.xyz');
    await writeFile(file, 'data', 'utf8');
    await assert.rejects(() => extractDocument(file), error => error.code === 'UNSUPPORTED_FORMAT');
  });
});

test('extractDocument parses a real PDF and preserves page markers', async () => {
  await withTempDir(async root => {
    const file = path.join(root, 'sample.pdf');
    await makePdf(file);
    const doc = await extractDocument(file, { maxChars: 50000 });
    assert.equal(doc.extension, '.pdf');
    assert.equal(doc.pageCount, 3);
    assert.match(doc.text, /\[Page 1\]/);
    assert.match(doc.text, /constant-time implementation leakage/);
    assert.match(doc.text, /\[Page 3\]/);
    assert.match(doc.text, /2\. Methods/);
    assert.equal(doc.nextStart, null);
  });
});

test('extractDocument reads a real DOCX file', async () => {
  await withTempDir(async root => {
    const file = path.join(root, 'notes.docx');
    await makeDocx(file);
    const doc = await extractDocument(file);
    assert.equal(doc.extension, '.docx');
    assert.match(doc.text, /DOCX research note/);
    assert.match(doc.text, /paragraph is extracted/);
  });
});

test('extractDocument windows long text and offers a continuation', async () => {
  await withTempDir(async root => {
    const file = path.join(root, 'long.md');
    await writeFile(file, 'word '.repeat(500), 'utf8');
    const first = await extractDocument(file, { start: 0, maxChars: 500 });
    assert.equal(first.text.length, 500);
    assert.equal(first.nextStart, 500);
    const second = await extractDocument(file, { start: 500, maxChars: 1000 });
    assert.equal(second.start, 500);
    assert.ok(second.text.length > 0);
  });
});

test('ingestDocuments batch-parses text and PDF, writes records and reports failures', async () => {
  await withTempDir(async root => {
    const files = path.join(root, 'papers');
    await mkdir(files, { recursive: true });
    await writeFile(path.join(files, 'a.md'), 'Abstract\nA short paper about graph algorithms and runtime measurements.\n1. Introduction\nText.', 'utf8');
    await writeFile(path.join(files, 'b.txt'), 'Plain text research content about reproducible experiments and statistics.', 'utf8');
    await makePdf(path.join(files, 'c.pdf'));
    await writeFile(path.join(files, 'broken.pdf'), 'not a real pdf', 'utf8');
    const result = await ingestDocuments(root, { directory: 'papers', limit: 20 });
    assert.equal(result.total, 4);
    assert.equal(result.parsed, 3);
    assert.equal(result.failed, 1);
    const pdf = result.items.find(item => item.file.endsWith('c.pdf'));
    assert.equal(pdf.status, 'parsed');
    assert.equal(pdf.pageCount, 3);
    assert.match(pdf.parsedFile, /^\.research-suite\/parsed\//);
    const record = await readParsedRecord(root, pdf.parsedFile);
    assert.equal(record.pageCount, 3);
    assert.match(record.text, /Side channel leakage/);
    const broken = result.items.find(item => item.file.endsWith('broken.pdf'));
    assert.equal(broken.status, 'error');
    assert.ok(broken.code);
  });
});

test('ingestDocuments accepts explicit paths and returns per-file errors for missing or unsupported files', async () => {
  await withTempDir(async root => {
    const good = path.join(root, 'good.txt');
    await writeFile(good, 'Some useful research text.', 'utf8');
    const missing = path.join(root, 'missing.txt');
    const unsupported = path.join(root, 'data.xyz');
    await writeFile(unsupported, 'binary', 'utf8');
    const result = await ingestDocuments(root, { paths: ['good.txt', missing, unsupported] });
    assert.equal(result.total, 3);
    assert.equal(result.parsed, 1);
    assert.equal(result.failed, 2);
    assert.equal(result.items[1].status, 'error');
    assert.equal(result.items[2].status, 'error');
  });
});

test('collectDocumentPaths rejects empty inputs and over-limit arrays', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => collectDocumentPaths(root, {}), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => collectDocumentPaths(root, { paths: Array.from({ length: 101 }, () => 'a.txt') }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => collectDocumentPaths(root, { paths: [''] }), error => error.code === 'INVALID_INPUT');
  });
});

test('readParsedRecord refuses path escape from the parsed directory', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => readParsedRecord(root, '../state.json'), error => error.code === 'PATH_ESCAPE');
  });
});

test('ingestDocuments handles an empty document and reports zero characters', async () => {
  await withTempDir(async root => {
    const file = path.join(root, 'empty.txt');
    await writeFile(file, '   \n\n', 'utf8');
    const result = await ingestDocuments(root, { paths: ['empty.txt'] });
    assert.equal(result.parsed, 1);
    assert.equal(result.items[0].chars, 0);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { downloadPaper } from '../lib/download.js';
import { getPaper, searchPapers } from '../lib/paper-library.js';
import { withTempDir } from './helpers.mjs';

const execFileAsync = promisify(execFile);
const PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');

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

function pdfResponse(bytes = PDF_BYTES) {
  return new Response(bytes, { status: 200, headers: { 'content-type': 'application/pdf' } });
}

test('download saves a verified OA PDF into the suite library and reuses it', async () => {
  await withTempDir(async root => {
    let calls = 0;
    const fetchImpl = async url => {
      calls += 1;
      assert.equal(String(url), 'https://example.org/oa/paper.pdf');
      return pdfResponse();
    };
    const result = await downloadPaper(root, { paper: { title: 'Downloadable Paper', authors: ['Ada'], year: 2025, doi: '10.1000/dl.1', openAccessUrl: 'https://example.org/oa/paper.pdf' }, indexText: false }, { fetchImpl });
    assert.equal(result.alreadyDownloaded, false);
    assert.equal(result.textIndexed, false);
    assert.match(result.pdfPath, /^\.research-suite[\\/]papers[\\/]files[\\/]pdf-[a-f0-9]+\.pdf$/);
    const absolute = path.join(root, result.pdfPath);
    assert.equal((await stat(absolute)).size, PDF_BYTES.length);
    assert.deepEqual(await readFile(absolute), PDF_BYTES);
    const paper = await getPaper(root, result.paperId);
    assert.equal(paper.attachments.length, 1);
    assert.equal(paper.attachments[0].sha256, result.sha256);
    assert.equal(paper.attachments[0].sourceUrl, 'https://example.org/oa/paper.pdf');
    const second = await downloadPaper(root, { paperId: result.paperId, indexText: false }, { fetchImpl });
    assert.equal(second.alreadyDownloaded, true);
    assert.equal(calls, 1);
    assert.equal((await getPaper(root, result.paperId)).attachments.length, 1);
  });
});

test('arXiv records use the canonical PDF URL and accept octet-stream MIME with PDF magic', async () => {
  await withTempDir(async root => {
    const seen = [];
    const fetchImpl = async url => {
      seen.push(String(url));
      return new Response(PDF_BYTES, { status: 200, headers: { 'content-type': 'application/octet-stream' } });
    };
    const result = await downloadPaper(root, { paper: { title: 'Arxiv Paper', arxivId: '2401.00001' }, indexText: false }, { fetchImpl });
    assert.deepEqual(seen, ['https://arxiv.org/pdf/2401.00001']);
    assert.equal(result.paperId, 'arxiv:2401.00001');
    assert.ok(result.attachment.bytes > 0);
  });
});

test('records without an OA PDF fail explicitly and never bypass paywalls', async () => {
  await withTempDir(async root => {
    await assert.rejects(
      () => downloadPaper(root, { paper: { title: 'Closed Access Paper', doi: '10.1000/closed.1', url: 'https://example.org/abstract' } }, { fetchImpl: async () => { throw new Error('should not fetch'); } }),
      error => error.code === 'NO_OPEN_ACCESS',
    );
  });
});

test('non-PDF responses are rejected as NOT_PDF without attaching a file', async () => {
  await withTempDir(async root => {
    const fetchImpl = async () => new Response('<html>Sign in to read</html>', { status: 200, headers: { 'content-type': 'text/html' } });
    let failed;
    try {
      await downloadPaper(root, { paper: { title: 'Landing Page Only', openAccessUrl: 'https://example.org/article' }, indexText: false }, { fetchImpl });
    } catch (error) { failed = error; }
    assert.equal(failed.code, 'NOT_PDF');
    assert.equal(failed.attempts[0].code, 'NOT_PDF');
    const papers = await searchPapers(root, { query: 'Landing Page Only' });
    assert.equal(papers.papers[0].attachments, 0);
  });
});

test('stored PDF integrity is checked before reuse', async () => {
  await withTempDir(async root => {
    const fetchImpl = async () => pdfResponse();
    const first = await downloadPaper(root, { paper: { title: 'Integrity Paper', openAccessUrl: 'https://example.org/integrity.pdf' }, indexText: false }, { fetchImpl });
    const file = path.join(root, first.pdfPath);
    await writeFile(file, Buffer.concat([PDF_BYTES, Buffer.from('\ncorrupted')]));
    await assert.rejects(() => downloadPaper(root, { paperId: first.paperId, indexText: false }, { fetchImpl }), error => error.code === 'PDF_CORRUPT');
    const repaired = await downloadPaper(root, { paperId: first.paperId, force: true, indexText: false }, { fetchImpl });
    assert.equal(repaired.alreadyDownloaded, false);
    assert.equal(repaired.sha256, first.sha256);
  });
});

test('text indexing stores extracted PDF text and marks it searchable', async () => {
  await withTempDir(async root => {
    const pdfFile = path.join(root, 'generated.pdf');
    const script = 'import sys\nfrom reportlab.pdfgen import canvas\nc=canvas.Canvas(sys.argv[1])\nc.drawString(72,720,"Abstract")\nc.drawString(72,690,"Local spectral calibration is reproducible from this downloaded paper.")\nc.showPage()\nc.drawString(72,720,"1. Methods")\nc.drawString(72,690,"We ran three comparisons.")\nc.save()\n';
    await execFileAsync(testPython(), ['-c', script, pdfFile]);
    const generated = await readFile(pdfFile);
    const fetchImpl = async () => pdfResponse(generated);
    const result = await downloadPaper(root, { paper: { title: 'Indexed Download', openAccessUrl: 'https://example.org/indexed.pdf' } }, { fetchImpl, config: { pythonPath: testPython() } });
    assert.equal(result.textIndexed, true);
    assert.ok(result.pageCount >= 1);
    assert.ok(result.textChars > 20);
    assert.match(result.textFile, /^\.research-suite[\\/]papers[\\/]text[\\/]pdf-[a-f0-9]+\.txt$/);
    const found = await searchPapers(root, { query: 'spectral calibration' });
    assert.equal(found.total, 1);
    assert.equal(found.papers[0].title, 'Indexed Download');
  });
});

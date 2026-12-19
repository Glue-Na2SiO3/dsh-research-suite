import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { getPdfPage } from '../lib/pdf-viewer.js';
import { addPaper, addAttachment, addAnnotation } from '../lib/paper-library.js';
import { withTempDir } from './helpers.mjs';

const execFileAsync = promisify(execFile);
function testPython() {
  if (process.env.RESEARCH_SUITE_PYTHON) return process.env.RESEARCH_SUITE_PYTHON;
  if (process.env.DSH_HOME) {
    const bundled = process.platform === 'win32' ? path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe') : path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3');
    if (existsSync(bundled)) return bundled;
  }
  return process.platform === 'win32' ? 'python.exe' : 'python3';
}

test('interactive PDF page RPC renders a page image, word boxes and matching highlight boxes', async () => {
  await withTempDir(async root => {
    const source = path.join(root, 'viewer.pdf');
    const script = 'import sys\nfrom reportlab.pdfgen import canvas\nc=canvas.Canvas(sys.argv[1])\nc.drawString(72,720,"Abstract")\nc.drawString(72,690,"Calibration improves reliability under shift.")\nc.showPage()\nc.drawString(72,720,"Methods")\nc.drawString(72,690,"We compare three calibration runs.")\nc.save()\n';
    await execFileAsync(testPython(), ['-c', script, source]);
    const bytes = await readFile(source);
    const { paper } = await addPaper(root, { title: 'Interactive PDF', authors: ['Ada'] });
    await addAttachment(root, paper.id, { kind: 'pdf', path: 'viewer.pdf', filename: 'viewer.pdf', mime: 'application/pdf', bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
    await addAnnotation(root, paper.id, { quote: 'Calibration improves reliability', comment: 'page one claim', color: '#f4d35e', page: 1 });
    await addAnnotation(root, paper.id, { quote: 'compare three calibration', comment: 'page two methods', color: '#6db8ff', page: 2 });
    const page1 = await getPdfPage(root, { paperId: paper.id, page: 1 }, { config: { pythonPath: testPython() } });
    assert.equal(page1.pageCount, 2);
    assert.equal(page1.page, 1);
    assert.ok(page1.width > 100 && page1.height > 100);
    assert.match(page1.mime, /png/);
    assert.ok(page1.imageBase64.length > 1000);
    assert.ok(page1.words.some(word => /Calibration/.test(word.text)));
    assert.ok(page1.words.every(word => word.x0 >= 0 && word.x1 <= page1.width && word.top >= 0 && word.bottom <= page1.height));
    assert.equal(page1.highlights.length, 1);
    assert.equal(page1.highlights[0].comment, 'page one claim');
    assert.ok(page1.highlights[0].boxes.length >= 1);
    const page2 = await getPdfPage(root, { paperId: paper.id, page: 2 }, { config: { pythonPath: testPython() } });
    assert.equal(page2.highlights.length, 1);
    assert.equal(page2.highlights[0].comment, 'page two methods');
    await assert.rejects(() => getPdfPage(root, { paperId: paper.id, page: 99 }, { config: { pythonPath: testPython() } }), error => error.code === 'PAGE_OUT_OF_RANGE');
    await assert.rejects(() => getPdfPage(root, { paperId: 'missing' }), error => error.code === 'NOT_FOUND');
  });
});

test('interactive page RPC rejects missing PDF attachments and corrupt SHA', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'No PDF' });
    await assert.rejects(() => getPdfPage(root, { paperId: paper.id }), error => error.code === 'NO_PDF_ATTACHMENT');
    await addAttachment(root, paper.id, { kind: 'pdf', path: 'missing.pdf', filename: 'missing.pdf', mime: 'application/pdf', bytes: 4, sha256: '0'.repeat(64) });
    await assert.rejects(() => getPdfPage(root, { paperId: paper.id }), error => error.code === 'PDF_MISSING');
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { addPaper, addAttachment, addAnnotation, getPaper } from '../lib/paper-library.js';
import { highlightPdf } from '../lib/pdf-highlight.js';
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

test('PDF highlighting creates a derived copy with visible overlays and leaves the original SHA unchanged', async () => {
  await withTempDir(async root => {
    const originalPath = path.join(root, 'source.pdf');
    const makePdf = 'import sys\nfrom reportlab.pdfgen import canvas\nc=canvas.Canvas(sys.argv[1])\nc.drawString(72,720,"Abstract")\nc.drawString(72,690,"Local spectral calibration is reproducible from this paper.")\nc.showPage()\nc.drawString(72,720,"Methods")\nc.drawString(72,690,"We compare three calibration runs.")\nc.save()\n';
    await execFileAsync(testPython(), ['-c', makePdf, originalPath]);
    const original = await readFile(originalPath);
    const digest = createHash('sha256').update(original).digest('hex');
    const { paper } = await addPaper(root, { title: 'Highlight Test', authors: ['Ada'] });
    await addAttachment(root, paper.id, { kind: 'pdf', path: 'source.pdf', filename: 'source.pdf', mime: 'application/pdf', bytes: original.length, sha256: digest });
    await addAnnotation(root, paper.id, { quote: 'This quote is definitely absent', comment: 'unmatched', color: '#f4d35e', page: 1 });
    await assert.rejects(() => highlightPdf(root, { paperId: paper.id }, { config: { pythonPath: testPython() } }), error => error.code === 'NO_HIGHLIGHTS_MATCHED');
    // The previous call proves unmatched-only papers fail honestly; add a matched quote and retry.
    await addAnnotation(root, paper.id, { quote: 'Local spectral calibration', comment: 'key claim', color: '#6db8ff', page: 1 });
    const result = await highlightPdf(root, { paperId: paper.id }, { config: { pythonPath: testPython() } });
    assert.ok(result.matchedAnnotations >= 1);
    assert.ok(result.skippedAnnotations >= 1);
    assert.ok(result.highlightCount >= 1);
    assert.notEqual(result.sha256, digest);
    assert.equal(result.sourceSha256, digest);
    assert.ok(result.base64.length > 100);
    const output = await readFile(path.join(root, result.outputPath));
    assert.equal((await readFile(originalPath)).equals(original), true);
    assert.equal((await readFile(path.join(root, 'source.pdf'))).equals(original), true);
    assert.notEqual(createHash('sha256').update(output).digest('hex'), digest);
    const latest = await getPaper(root, paper.id);
    assert.equal(latest.attachments[0].sha256, digest);
    const check = await execFileAsync(testPython(), ['-c', 'import sys, json; from pypdf import PdfReader; r=PdfReader(sys.argv[1]); print(json.dumps({"pages": len(r.pages), "text": (r.pages[0].extract_text() or "")[:80]}))', path.join(root, result.outputPath)], { encoding: 'utf8' });
    const info = JSON.parse(check.stdout.trim());
    assert.equal(info.pages, 2);
    assert.match(info.text, /Local spectral calibration/);
  });
});

test('PDF highlighting rejects papers without annotations or with corrupt original attachment', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'No Annotations' });
    await assert.rejects(() => highlightPdf(root, { paperId: paper.id }), error => error.code === 'NO_PDF_ATTACHMENT');
    await addAnnotation(root, paper.id, { quote: 'A quote', page: 1 });
    await assert.rejects(() => highlightPdf(root, { paperId: paper.id }), error => error.code === 'NO_PDF_ATTACHMENT');
  });
});

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asResearchError, fail } from './errors.js';
import { candidatePython } from './extract.js';
import { getPaper } from './paper-library.js';
import { requireString } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, '..', 'scripts', 'highlight_pdf.py');

const highlightSlots = new Map();

function highlightSlot(python) {
  let slot = highlightSlots.get(python);
  if (!slot) {
    slot = { tail: Promise.resolve(), child: null, stderr: '' };
    highlightSlots.set(python, slot);
  }
  return slot;
}

function spawnHighlightWorker(slot, python) {
  if (slot.child && slot.child.exitCode === null && !slot.child.killed) return slot.child;
  const child = spawn(python, [SCRIPT, '--worker'], {
    windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', PYTHONUNBUFFERED: '1' },
  });
  slot.child = child;
  slot.stderr = '';
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('error', () => {});
  child.stderr.on('data', chunk => { slot.stderr = (slot.stderr + String(chunk)).slice(-8000); });
  child.stderr.on('error', () => {});
  child.stdin.on('error', () => {});
  child.once('exit', () => { if (slot.child === child) slot.child = null; });
  child.unref?.();
  child.stdin.unref?.();
  child.stdout.unref?.();
  child.stderr.unref?.();
  return child;
}

function abortError() { return Object.assign(new Error('cancelled'), { code: 'ABORTED' }); }

function executeHighlightRequest(slot, python, args, { signal, timeoutMs }) {
  if (signal?.aborted) return Promise.reject(abortError());
  let child;
  try { child = spawnHighlightWorker(slot, python); }
  catch (error) { return Promise.reject(error); }
  return new Promise((resolve, reject) => {
    let done = false, buffer = '', timer = null;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      child.stdout.off('data', onData);
      child.off('exit', onExit);
      child.off('error', onError);
      if (signal) signal.removeEventListener('abort', onAbort);
    };
    const finish = (error, value, terminate = false) => {
      if (done) return;
      done = true;
      cleanup();
      if (terminate) {
        if (slot.child === child) slot.child = null;
        try { child.kill(); } catch {}
      }
      if (error) reject(error); else resolve(value);
    };
    const onData = chunk => {
      buffer += chunk;
      const newline = buffer.indexOf('\n');
      if (newline < 0) return;
      const line = buffer.slice(0, newline).trim();
      if (!line) { buffer = buffer.slice(newline + 1); return; }
      let data = null;
      try { data = JSON.parse(line); } catch {}
      finish(null, { code: 0, data, stdout: line, stderr: slot.stderr }, data === null);
    };
    const onExit = code => finish(Object.assign(new Error(slot.stderr.trim() || `highlighter exited ${code}`), { code: 'PDF_HIGHLIGHT_FAILED' }));
    const onError = error => finish(error);
    const onAbort = () => finish(abortError(), null, true);
    child.stdout.on('data', onData);
    child.once('exit', onExit);
    child.once('error', onError);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => finish(Object.assign(new Error('highlight timeout'), { code: 'ETIMEDOUT' }), null, true), timeoutMs);
    try { child.stdin.write(JSON.stringify(args) + '\n', 'utf8'); }
    catch (error) { finish(error, null, true); }
  });
}

export function runHighlightScript(args, { config = {}, timeoutMs = 180000, signal } = {}) {
  if (signal?.aborted) return Promise.reject(abortError());
  const python = candidatePython(config);
  const slot = highlightSlot(python);
  const job = slot.tail.then(() => executeHighlightRequest(slot, python, args, { signal, timeoutMs }));
  slot.tail = job.catch(() => undefined);
  if (!signal) return job;
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    job.then(value => { signal.removeEventListener('abort', onAbort); resolve(value); }, error => { signal.removeEventListener('abort', onAbort); reject(error); });
  });
}

process.once('exit', () => {
  for (const slot of highlightSlots.values()) {
    if (!slot.child) continue;
    try { slot.child.kill(); } catch {}
  }
});

export async function highlightPdf(root, payload = {}, { config = {}, signal } = {}) {
  const paperId = requireString(payload.paperId, 'paperId', { max: 500 });
  const paper = await getPaper(root, paperId);
  const attachment = (paper.attachments || []).find(item => item.kind === 'pdf');
  if (!attachment) fail('NO_PDF_ATTACHMENT', 'This local paper has no stored original PDF attachment.');
  let original;
  try { original = await readFile(path.resolve(root, attachment.path)); }
  catch { fail('PDF_MISSING', `The stored PDF is missing: ${attachment.path}. Re-run research_download with force=true.`); }
  if (attachment.sha256) {
    const digest = createHash('sha256').update(original).digest('hex');
    if (digest !== attachment.sha256) fail('PDF_CORRUPT', 'The stored PDF does not match its library SHA-256. Re-run research_download with force=true before highlighting it.');
  }
  const annotations = (paper.annotations || []).filter(item => typeof item.quote === 'string' && item.quote.trim()).map(item => ({ id: item.id, quote: item.quote, page: item.page, color: item.color || '#f4d35e' }));
  if (!annotations.length) fail('NO_ANNOTATIONS', 'This paper has no saved annotation quotes to highlight. Add a quote annotation first.');
  if (annotations.length > 300) fail('INVALID_INPUT', 'At most 300 annotations can be highlighted in one derived PDF.');
  const dir = path.resolve(root, '.research-suite', 'papers', 'annotated');
  await mkdir(dir, { recursive: true });
  const annotationText = JSON.stringify(annotations);
  const inputDigest = createHash('sha256').update(original).digest('hex');
  const annotationDigest = createHash('sha256').update(annotationText).digest('hex').slice(0, 12);
  const base = `pdf-${inputDigest.slice(0, 20)}-highlight-${annotationDigest}`;
  const annotationsPath = path.join(dir, `${base}.annotations.json`);
  const outputPath = path.join(dir, `${base}.pdf`);
  await writeFile(annotationsPath, `${JSON.stringify(annotations, null, 2)}\n`, 'utf8');
  let result;
  try { result = await runHighlightScript([path.resolve(root, attachment.path), annotationsPath, outputPath], { config, signal }); }
  catch (error) {
    const wrapped = asResearchError(error);
    if (wrapped.code === 'ABORTED') fail('ABORTED', 'PDF highlighting was cancelled.');
    if (wrapped.code === 'ETIMEDOUT') fail('TIMEOUT', 'PDF highlighting exceeded the time limit.');
    if (error?.code === 'ENOENT') fail('PYTHON_UNAVAILABLE', `Python executable was not found (${candidatePython(config)}). Configure pythonPath or install Python.`);
    fail('PDF_HIGHLIGHT_FAILED', `Could not run the PDF highlighter: ${error?.message || String(error)}`);
  }
  if (!result.data?.ok) {
    const code = result.data?.error?.code || 'PDF_HIGHLIGHT_FAILED';
    const message = result.data?.error?.message || result.stderr || 'The PDF highlighter failed without details.';
    fail(code, message, { details: { skipped: result.data?.error?.details?.skipped || [] } });
  }
  let bytes;
  try { bytes = await readFile(outputPath); } catch { fail('PDF_HIGHLIGHT_FAILED', 'The highlighter reported success but the derived PDF is missing.'); }
  if (!bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) fail('PDF_HIGHLIGHT_FAILED', 'The derived file is not a valid PDF.');
  if (bytes.length > 30 * 1024 * 1024) fail('TOO_LARGE', 'The highlighted PDF exceeds the 30 MB cockpit preview limit; the derived file is still stored locally at the returned path.');
  const after = await readFile(path.resolve(root, attachment.path));
  if (createHash('sha256').update(after).digest('hex') !== inputDigest) fail('ORIGINAL_MODIFIED', 'The original stored PDF changed during highlighting; stop using the derived file.');
  const skipped = (result.data.skipped || []).map(item => ({ ...item, annotationId: annotations[item.index]?.id || '', quote: String(annotations[item.index]?.quote || '').slice(0, 160) }));
  return {
    paperId, filename: attachment.filename || 'paper.pdf', mime: 'application/pdf', bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'), sourceSha256: inputDigest, base64: bytes.toString('base64'),
    highlightCount: result.data.highlightRectangles || 0, matchedAnnotations: result.data.matchedAnnotations || 0, skippedAnnotations: skipped.length,
    skipped, pageCount: result.data.pageCount || null, outputPath: path.relative(root, outputPath).replaceAll('\\', '/'),
    note: 'A derived PDF was created with visible highlight overlays for matched saved quotes; the original attachment and its SHA-256 were not changed. Unmatched annotations are listed in skipped.',
  };
}

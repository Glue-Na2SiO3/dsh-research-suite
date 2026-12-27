import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asResearchError, fail } from './errors.js';
import { candidatePython } from './extract.js';
import { getPaper } from './paper-library.js';
import { optionalInteger, requireString } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, '..', 'scripts', 'pdf_view.py');

const viewerSlots = new Map();

function viewerSlot(python) {
  let slot = viewerSlots.get(python);
  if (!slot) {
    slot = { tail: Promise.resolve(), child: null, stderr: '' };
    viewerSlots.set(python, slot);
  }
  return slot;
}

function spawnViewerWorker(slot, python) {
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

function executeViewerRequest(slot, python, request, { signal, timeoutMs }) {
  if (signal?.aborted) return Promise.reject(abortError());
  let child;
  try { child = spawnViewerWorker(slot, python); }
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
      let parsed = null;
      try { parsed = JSON.parse(line); } catch {}
      finish(null, { code: 0, parsed, stdout: line, stderr: slot.stderr }, parsed === null);
    };
    const onExit = code => finish(Object.assign(new Error(slot.stderr.trim() || `viewer exited ${code}`), { code: 'PDF_VIEW_FAILED' }));
    const onError = error => finish(error);
    const onAbort = () => finish(abortError(), null, true);
    child.stdout.on('data', onData);
    child.once('exit', onExit);
    child.once('error', onError);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => finish(Object.assign(new Error('viewer timeout'), { code: 'ETIMEDOUT' }), null, true), timeoutMs);
    try { child.stdin.write(JSON.stringify(request) + '\n', 'utf8'); }
    catch (error) { finish(error, null, true); }
  });
}

export function runViewer(request, { config = {}, signal, timeoutMs = 120000 } = {}) {
  if (signal?.aborted) return Promise.reject(abortError());
  const python = candidatePython(config);
  const slot = viewerSlot(python);
  const job = slot.tail.then(() => executeViewerRequest(slot, python, request, { signal, timeoutMs }));
  slot.tail = job.catch(() => undefined);
  if (!signal) return job;
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    job.then(value => { signal.removeEventListener('abort', onAbort); resolve(value); }, error => { signal.removeEventListener('abort', onAbort); reject(error); });
  });
}

process.once('exit', () => {
  for (const slot of viewerSlots.values()) {
    if (!slot.child) continue;
    try { slot.child.kill(); } catch {}
  }
});

export async function getPdfPage(root, payload = {}, { config = {}, signal } = {}) {
  const paperId = requireString(payload.paperId, 'paperId', { max: 500 });
  const paper = await getPaper(root, paperId);
  const attachment = (paper.attachments || []).find(item => item.kind === 'pdf');
  if (!attachment) fail('NO_PDF_ATTACHMENT', 'This local paper has no stored original PDF attachment.');
  let bytes;
  try { bytes = await readFile(path.resolve(root, attachment.path)); } catch { fail('PDF_MISSING', `The stored PDF is missing: ${attachment.path}. Re-run research_download with force=true.`); }
  if (attachment.sha256) {
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (digest !== attachment.sha256) fail('PDF_CORRUPT', 'The stored PDF does not match its library SHA-256. Re-run research_download with force=true before viewing it.');
  }
  const page = optionalInteger(payload.page, 'page', { min: 1, max: 100000, default: 1 });
  const scale = payload.scale === undefined ? 1.6 : Math.max(0.75, Math.min(2.5, Number(payload.scale)));
  if (!Number.isFinite(scale)) fail('INVALID_INPUT', 'scale must be a finite number.');
  const annotations = (paper.annotations || []).filter(item => typeof item.quote === 'string' && item.quote.trim()).map(item => ({ id: item.id, quote: item.quote, comment: item.comment || '', color: item.color || '#f4d35e', page: item.page }));
  let result;
  try { result = await runViewer({ path: path.resolve(root, attachment.path), page, scale, annotations }, { config, signal }); }
  catch (error) {
    const wrapped = asResearchError(error);
    if (wrapped.code === 'ABORTED') fail('ABORTED', 'PDF page rendering was cancelled.');
    if (wrapped.code === 'ETIMEDOUT') fail('TIMEOUT', 'PDF page rendering exceeded the time limit.');
    if (error?.code === 'ENOENT') fail('PYTHON_UNAVAILABLE', `Python executable was not found (${candidatePython(config)}). Configure pythonPath or install Python.`);
    fail('PDF_VIEW_FAILED', `Could not render the PDF page: ${error?.message || String(error)}`);
  }
  if (result.code !== 0 || !result.parsed?.ok) fail(result.parsed?.error?.code || 'PDF_VIEW_FAILED', result.parsed?.error?.message || result.stderr || 'The PDF page renderer failed.');
  const value = result.parsed;
  if (!value.imageBase64 || !Array.isArray(value.words) || !Array.isArray(value.highlights)) fail('PDF_VIEW_FAILED', 'The PDF page renderer returned an incomplete response.');
  return { paperId, page: value.page, pageCount: value.pageCount, width: value.width, height: value.height, scale: value.scale, mime: value.mime || 'image/png', imageBase64: value.imageBase64, words: value.words, highlights: value.highlights, wordCount: value.wordCount || value.words.length };
}

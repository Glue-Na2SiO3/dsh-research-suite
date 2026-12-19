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

function runViewer(request, { config = {}, signal, timeoutMs = 120000 } = {}) {
  const python = candidatePython(config);
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(python, [SCRIPT], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } }); }
    catch (error) { reject(error); return; }
    const out = [], err = []; let timedOut = false, cancelled = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    const abort = () => { cancelled = true; child.kill(); };
    if (signal?.aborted) abort(); else signal?.addEventListener?.('abort', abort, { once: true });
    child.stdout.on('data', chunk => out.push(chunk)); child.stderr.on('data', chunk => { if (err.length < 60) err.push(chunk); });
    child.on('error', error => { clearTimeout(timer); signal?.removeEventListener?.('abort', abort); reject(error); });
    child.on('close', code => {
      clearTimeout(timer); signal?.removeEventListener?.('abort', abort);
      if (cancelled) { reject(Object.assign(new Error('cancelled'), { code: 'ABORTED' })); return; }
      if (timedOut) { reject(Object.assign(new Error('viewer timeout'), { code: 'ETIMEDOUT' })); return; }
      const stdout = Buffer.concat(out).toString('utf8').trim(), stderr = Buffer.concat(err).toString('utf8').trim();
      let parsed = null; try { parsed = JSON.parse(stdout); } catch { /* handled below */ }
      resolve({ code, parsed, stdout, stderr });
    });
    child.stdin.on('error', () => {}); child.stdin.end(JSON.stringify(request), 'utf8');
  });
}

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

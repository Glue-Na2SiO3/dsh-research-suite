import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { candidatePython } from './extract.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, '..', 'scripts', 'export_manuscript.py');
const slots = new Map();

function exportSlot(python) {
  let slot = slots.get(python);
  if (!slot) {
    slot = { tail: Promise.resolve(), child: null, stderr: '' };
    slots.set(python, slot);
  }
  return slot;
}

function spawnExportWorker(slot, python) {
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

function executeExportRequest(slot, python, request, { signal, timeoutMs, timeoutMessage }) {
  if (signal?.aborted) return Promise.reject(abortError());
  let child;
  try { child = spawnExportWorker(slot, python); }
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
      let parsed;
      try { parsed = JSON.parse(line); }
      catch {
        finish(Object.assign(new Error(slot.stderr.trim() || line.slice(-800) || 'Invalid DOCX exporter response.'), { code: 'PYTHON_FAILED' }), null, true);
        return;
      }
      if (!parsed.ok) {
        finish(Object.assign(new Error(parsed.error?.message || 'DOCX export failed.'), { code: parsed.error?.code || 'DOCX_EXPORT_FAILED' }));
        return;
      }
      finish(null, parsed.result);
    };
    const onExit = code => finish(Object.assign(new Error(slot.stderr.trim() || `DOCX export failed with exit code ${code}.`), { code: 'PYTHON_FAILED' }));
    const onError = error => finish(error);
    const onAbort = () => finish(abortError(), null, true);
    child.stdout.on('data', onData);
    child.once('exit', onExit);
    child.once('error', onError);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => finish(Object.assign(new Error(timeoutMessage), { code: 'TIMEOUT' }), null, true), timeoutMs);
    try { child.stdin.write(JSON.stringify(request) + '\n', 'utf8'); }
    catch (error) { finish(error, null, true); }
  });
}

export function runDocxExport(request, { config = {}, signal, timeoutMs = 120000, timeoutMessage = 'DOCX export exceeded its time limit.' } = {}) {
  if (signal?.aborted) return Promise.reject(abortError());
  const python = candidatePython(config);
  const slot = exportSlot(python);
  const job = slot.tail.then(() => executeExportRequest(slot, python, request, { signal, timeoutMs, timeoutMessage }));
  slot.tail = job.catch(() => undefined);
  if (!signal) return job;
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    job.then(value => { signal.removeEventListener('abort', onAbort); resolve(value); }, error => { signal.removeEventListener('abort', onAbort); reject(error); });
  });
}

process.once('exit', () => {
  for (const slot of slots.values()) {
    if (!slot.child) continue;
    try { slot.child.kill(); } catch {}
  }
});

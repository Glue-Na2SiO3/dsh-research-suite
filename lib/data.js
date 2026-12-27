import { spawn } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail } from './errors.js';
import { candidatePython } from './extract.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, optionalString, randomId, requireString, slugify } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_SCRIPT = path.join(HERE, '..', 'scripts', 'data_analysis.py');

export function inputPath(root, value, field = 'path') {
  const raw = requireString(value, field, { max: 2000 });
  const absolute = path.resolve(root, raw);
  ensureUnder(root, absolute);
  return absolute;
}

const dataSlots = new Map();

function dataSlot(python) {
  let slot = dataSlots.get(python);
  if (!slot) {
    slot = { tail: Promise.resolve(), child: null, stderr: '' };
    dataSlots.set(python, slot);
  }
  return slot;
}

function spawnDataWorker(slot, python) {
  if (slot.child && slot.child.exitCode === null && !slot.child.killed) return slot.child;
  const child = spawn(python, [DATA_SCRIPT, '--worker'], {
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

function executeDataRequest(slot, python, request, { signal, timeoutMs }) {
  if (signal?.aborted) return Promise.reject(cancelledDataError());
  let child;
  try { child = spawnDataWorker(slot, python); } catch (error) { return Promise.reject(error); }
  return new Promise((resolve, reject) => {
    let done = false, buffer = '', timer = null;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      child.stdout.off('data', onData);
      child.off('exit', onExit);
      child.off('error', onError);
      if (signal) signal.removeEventListener('abort', onAbort);
    };
    const stop = (error, terminate = false) => {
      if (done) return;
      done = true;
      cleanup();
      if (terminate) {
        if (slot.child === child) slot.child = null;
        try { child.kill(); } catch {}
      }
      reject(error);
    };
    const onData = chunk => {
      buffer += chunk;
      const newline = buffer.indexOf('\n');
      if (newline < 0) return;
      const line = buffer.slice(0, newline).trim();
      if (!line) { buffer = buffer.slice(newline + 1); return; }
      done = true;
      cleanup();
      let parsed;
      try { parsed = JSON.parse(line); }
      catch {
        try { child.kill(); } catch {}
        if (slot.child === child) slot.child = null;
        reject(Object.assign(new Error(slot.stderr.trim().slice(-800) || line.slice(-800) || 'Invalid data analysis response.'), { code: 'PYTHON_FAILED' }));
        return;
      }
      if (!parsed.ok) {
        const error = parsed.error || {};
        reject(Object.assign(new Error(error.message || 'Data analysis failed.'), { code: error.code || 'DATA_ANALYSIS_ERROR' }));
        return;
      }
      resolve(parsed.result);
    };
    const onExit = code => {
      if (slot.child === child) slot.child = null;
      stop(Object.assign(new Error(slot.stderr.trim() || `data analysis exited with code ${code}.`), { code: 'PYTHON_FAILED' }));
    };
    const onError = error => {
      if (slot.child === child) slot.child = null;
      stop(error);
    };
    const onAbort = () => stop(Object.assign(new Error('Data analysis command was cancelled.'), { code: 'ABORTED' }), true);
    child.stdout.on('data', onData);
    child.once('exit', onExit);
    child.once('error', onError);
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => stop(Object.assign(new Error('Data analysis command exceeded its time limit.'), { code: 'TIMEOUT' }), true), timeoutMs);
    try { child.stdin.write(JSON.stringify(request) + '\n', 'utf8'); }
    catch (error) { stop(Object.assign(error, { code: 'PYTHON_FAILED' }), true); }
  });
}

function cancelledDataError() {
  return Object.assign(new Error('Data analysis command was cancelled.'), { code: 'ABORTED' });
}

export function runDataScript(request, { config = {}, signal, timeoutMs = 180000 } = {}) {
  if (signal?.aborted) return Promise.reject(cancelledDataError());
  const python = candidatePython(config);
  const slot = dataSlot(python);
  const job = slot.tail.then(() => executeDataRequest(slot, python, request, { signal, timeoutMs }));
  slot.tail = job.catch(() => undefined);
  if (!signal) return job;
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(cancelledDataError());
    signal.addEventListener('abort', onAbort, { once: true });
    job.then(value => { signal.removeEventListener('abort', onAbort); resolve(value); }, error => { signal.removeEventListener('abort', onAbort); reject(error); });
  });
}

process.once('exit', () => {
  for (const slot of dataSlots.values()) {
    if (!slot.child) continue;
    try { slot.child.kill(); } catch {}
  }
});

export async function profileData(root, args, { config = {}, signal } = {}) {
  const file = inputPath(root, args.path);
  const result = await runDataScript({ action: 'profile', path: file, previewRows: args.previewRows || 5 }, { config, signal, timeoutMs: 120000 });
  await stat(file);
  return { path: path.relative(root, file).replaceAll('\\', '/'), ...result };
}

export async function cleanData(root, args, { config = {}, signal } = {}) {
  const file = inputPath(root, args.path);
  await stat(file);
  const outputDir = path.join(storeDir(root, 'data'), 'cleaned');
  await mkdir(outputDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const stem = slugify(path.basename(file, path.extname(file)), 'dataset', 60);
  const output = path.join(outputDir, `${stem}-${stamp}.csv`);
  const result = await runDataScript({
    action: 'clean', path: file, output,
    selectColumns: Array.isArray(args.selectColumns) ? args.selectColumns : undefined,
    requireColumns: Array.isArray(args.requireColumns) ? args.requireColumns : undefined,
    dropDuplicates: args.dropDuplicates === true, dropAllEmptyRows: args.dropAllEmptyRows === true,
    dropEmptyColumns: args.dropEmptyColumns === true, trimText: args.trimText === true,
    fillNumeric: args.fillNumeric || '',
  }, { config, signal, timeoutMs: 120000 });
  return { ...result, input: path.relative(root, file).replaceAll('\\', '/'), outputPath: path.relative(root, output).replaceAll('\\', '/') };
}

export async function compareData(root, args, { config = {}, signal } = {}) {
  const payload = { action: 'compare', test: args.test || 'auto' };
  if (args.groups !== undefined) payload.groups = args.groups;
  if (args.path !== undefined) {
    payload.path = inputPath(root, args.path);
    payload.valueColumn = args.valueColumn;
    payload.groupColumn = args.groupColumn;
  }
  const result = await runDataScript(payload, { config, signal });
  return result;
}

export async function correlateData(root, args, { config = {}, signal } = {}) {
  const payload = { action: 'correlate', method: args.method || 'auto' };
  if (args.path !== undefined) {
    payload.path = inputPath(root, args.path);
    payload.xColumn = args.xColumn;
    payload.yColumn = args.yColumn;
  }
  if (args.x !== undefined) payload.x = args.x;
  if (args.y !== undefined) payload.y = args.y;
  return runDataScript(payload, { config, signal });
}

export async function powerAnalysis(root, args, { config = {}, signal } = {}) {
  const payload = {
    action: 'power', design: requireString(args.design, 'design', { max: 60 }),
    alpha: args.alpha ?? 0.05, desiredPower: args.desiredPower ?? 0.8,
  };
  for (const field of ['effectSize', 'p1', 'p2', 'nPerGroup', 'kGroups']) if (args[field] !== undefined) payload[field] = args[field];
  return runDataScript(payload, { config, signal });
}

function figureManifestPath(root) {
  return path.join(storeDir(root, 'figures'), 'manifest.json');
}

export async function plotFigure(root, args, { config = {}, signal } = {}) {
  const type = requireString(args.type, 'type', { max: 40 });
  if (!['bar', 'line', 'scatter', 'box', 'hist', 'heatmap', 'roc', 'pr', 'confusion'].includes(type)) fail('INVALID_INPUT', 'type must be bar, line, scatter, box, hist, heatmap, roc, pr or confusion.');
  if (!args.data || typeof args.data !== 'object' || Array.isArray(args.data)) fail('INVALID_INPUT', 'data must be an object.');
  const width = Number(args.width ?? 9), height = Number(args.height ?? 5.5), dpi = args.dpi ?? 180;
  if (!Number.isFinite(width) || width < 3 || width > 20) fail('INVALID_INPUT', 'width must be between 3 and 20 inches.');
  if (!Number.isFinite(height) || height < 2.5 || height > 16) fail('INVALID_INPUT', 'height must be between 2.5 and 16 inches.');
  if (!Number.isInteger(dpi) || dpi < 72 || dpi > 600) fail('INVALID_INPUT', 'dpi must be an integer between 72 and 600.');
  const theme = args.theme || 'colorblind';
  if (!['colorblind', 'ocean', 'warm', 'forest'].includes(theme)) fail('INVALID_INPUT', 'theme must be colorblind, ocean, warm or forest.');
  const cmap = args.cmap ? requireString(args.cmap, 'cmap', { max: 60 }) : 'viridis';
  if (!/^[A-Za-z0-9_]+$/.test(cmap)) fail('INVALID_INPUT', 'cmap must be a matplotlib colormap name.');
  let formats = Array.isArray(args.formats) ? args.formats.map(String) : undefined;
  if (!formats && typeof args.output === 'string' && /\.(png|svg)$/i.test(args.output)) formats = [args.output.slice(-3).toLowerCase()];
  if (!formats) formats = ['png'];
  if (!formats.length || formats.some(item => !['png', 'svg'].includes(item)) || new Set(formats).size !== formats.length) fail('INVALID_INPUT', 'formats must be a non-empty list of png/svg without duplicates.');
  const id = randomId('plot');
  const figuresDir = storeDir(root, 'figures');
  const title = typeof args.title === 'string' ? args.title.trim().slice(0, 500) : '';
  let baseRel;
  if (args.output) {
    const requested = requireString(args.output, 'output', { max: 1000 }).replaceAll('\\', '/');
    baseRel = requested.replace(/\.(png|svg)$/i, '');
    const absoluteBase = ensureUnder(root, path.resolve(root, baseRel));
    ensureUnder(root, absoluteBase);
  } else {
    baseRel = `.research-suite/figures/${slugify(title || type, 'figure', 48)}-${id}`;
  }
  const outputs = formats.map(format => {
    const abs = ensureUnder(root, path.resolve(root, `${baseRel}.${format}`));
    return { format, absolute: abs, relative: path.relative(root, abs).replaceAll('\\', '/') };
  });
  for (const output of outputs) await mkdir(path.dirname(output.absolute), { recursive: true });
  const spec = {
    action: 'plot', type, data: args.data, title, xLabel: args.xLabel || '', yLabel: args.yLabel || '',
    width, height, dpi, theme, cmap, trendline: Boolean(args.trendline), outputs: outputs.map(output => output.absolute),
  };
  const drawn = await runDataScript(spec, { config, signal, timeoutMs: 180000 });
  const files = [];
  for (const output of outputs) {
    const info = await stat(output.absolute);
    files.push({ format: output.format, path: output.relative, bytes: info.size });
  }
  const specRel = path.relative(root, path.resolve(root, `${baseRel}.json`)).replaceAll('\\', '/');
  await writeJsonFile(path.resolve(root, specRel), { id, createdAt: new Date().toISOString(), ...spec, outputs: files.map(file => file.path), result: { width: drawn.width, height: drawn.height, dpi: drawn.dpi, theme: drawn.theme } });
  const manifestPath = figureManifestPath(root);
  await withFileLock(manifestPath, async () => {
    const manifest = await readJsonFile(manifestPath, { version: 1, figures: [] });
    if (!Array.isArray(manifest.figures)) manifest.figures = [];
    manifest.version = 1;
    manifest.figures.push({ id, type, title, createdAt: new Date().toISOString(), files, specFile: specRel });
    await writeJsonFile(manifestPath, manifest);
  });
  return { id, type, title, files, specFile: specRel, manifest: '.research-suite/figures/manifest.json', width: drawn.width, height: drawn.height, dpi: drawn.dpi, theme: drawn.theme };
}

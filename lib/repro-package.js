import { spawn } from 'node:child_process';
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asResearchError, fail } from './errors.js';
import { candidatePython } from './extract.js';
import { getReproduction } from './reproduction.js';
import { optionalInteger, requireString } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, '..', 'scripts', 'build_package.py');

function runPackageBuilder(request, { config = {}, signal, timeoutMs = 120000 } = {}) {
  const python = candidatePython(config);
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(python, [SCRIPT], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } }); }
    catch (error) { reject(error); return; }
    let stdout = '', stderr = '', timedOut = false, cancelled = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    const abort = () => { cancelled = true; child.kill(); };
    if (signal?.aborted) abort(); else signal?.addEventListener?.('abort', abort, { once: true });
    child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => { stdout += chunk; }); child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', error => { clearTimeout(timer); signal?.removeEventListener?.('abort', abort); reject(error); });
    child.on('close', code => {
      clearTimeout(timer); signal?.removeEventListener?.('abort', abort);
      if (cancelled) { reject(Object.assign(new Error('cancelled'), { code: 'ABORTED' })); return; }
      if (timedOut) { reject(Object.assign(new Error('package timeout'), { code: 'ETIMEDOUT' })); return; }
      let parsed = null; try { parsed = JSON.parse(stdout); } catch { /* handled below */ }
      resolve({ code, parsed, stdout, stderr });
    });
    child.stdin.on('error', () => {}); child.stdin.end(JSON.stringify(request), 'utf8');
  });
}

async function walk(dir, prefix = '') {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, entry.name); const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await walk(absolute, rel));
    else if (entry.isFile()) files.push({ absolute, rel });
  }
  return files;
}

export async function exportReproductionPackage(root, id, args = {}, { config = {}, signal } = {}) {
  const reproId = requireString(id, 'reproId', { max: 200 });
  const project = await getReproduction(root, reproId);
  const maxFileBytes = optionalInteger(args.maxFileBytes, 'maxFileBytes', { min: 1024, max: 50 * 1024 * 1024, default: 5 * 1024 * 1024 });
  const maxTotalBytes = optionalInteger(args.maxTotalBytes, 'maxTotalBytes', { min: 1024, max: 200 * 1024 * 1024, default: 50 * 1024 * 1024 });
  const sourceDir = path.join(root, '.research-suite', 'reproductions', reproId);
  const files = await walk(sourceDir);
  const included = [], omitted = []; let total = 0;
  for (const file of files) {
    const info = await stat(file.absolute);
    if (info.size > maxFileBytes) { omitted.push({ path: file.rel, bytes: info.size, reason: `exceeds per-file limit ${maxFileBytes}` }); continue; }
    if (total + info.size > maxTotalBytes) { omitted.push({ path: file.rel, bytes: info.size, reason: `exceeds total package budget ${maxTotalBytes}` }); continue; }
    total += info.size; included.push({ arcname: `${reproId}/${file.rel}`, path: path.relative(root, file.absolute).replaceAll('\\', '/'), bytes: info.size });
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.resolve(root, '.research-suite/reproductions/exports'); await mkdir(outDir, { recursive: true });
  const output = path.join(outDir, `${reproId}-${stamp}.zip`);
  const manifest = { reproId, title: project.title, status: project.status, exportedAt: new Date().toISOString(), maxFileBytes, maxTotalBytes, includedFiles: included.length, omitted, notes: 'Large data/weights are not forced into the package; add external storage locations and checksums in the reproduction records.' };
  const entries = [...included.map(item => ({ arcname: item.arcname, path: item.path })), { arcname: `${reproId}/package-manifest.json`, content: `${JSON.stringify(manifest, null, 2)}\n` }];
  let run;
  try { run = await runPackageBuilder({ root, output, entries }, { config, signal }); }
  catch (error) {
    const wrapped = asResearchError(error);
    if (wrapped.code === 'ABORTED') fail('ABORTED', 'Reproduction packaging was cancelled.');
    if (wrapped.code === 'ETIMEDOUT') fail('TIMEOUT', 'Reproduction packaging exceeded the time limit.');
    if (error?.code === 'ENOENT') fail('PYTHON_UNAVAILABLE', `Python executable was not found (${candidatePython(config)}). Configure pythonPath or install Python.`);
    fail('REPRO_PACKAGE_FAILED', `Could not run the package builder: ${error?.message || String(error)}`);
  }
  if (run.code !== 0 || !run.parsed?.ok) fail(run.parsed?.error?.code || 'REPRO_PACKAGE_FAILED', run.parsed?.error?.message || run.stderr || 'Reproduction package builder failed.');
  return { reproId, zipFile: path.relative(root, output).replaceAll('\\', '/'), bytes: run.parsed.result.bytes, entries: run.parsed.result.entries, includedFiles: included.length, omitted, manifest };
}

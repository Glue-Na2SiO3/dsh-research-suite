import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { optionalInteger, randomId, requireString, stringArray } from './util.js';

const STATUSES = ['planning', 'in_progress', 'completed', 'failed', 'abandoned'];

function registryFile(root) {
  return path.join(storeDir(root, 'reproductions'), 'reproductions.json');
}

function reproDir(root, id) {
  return path.join(storeDir(root, 'reproductions'), id);
}

function emptyRegistry() {
  return { version: 1, updatedAt: null, reproductions: [] };
}

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.reproductions)) fail('STORE_CORRUPT', 'reproductions/reproductions.json must contain a reproductions array.');
  return data;
}

async function save(root, data) {
  data.version = 1;
  data.updatedAt = new Date().toISOString();
  await writeJsonFile(registryFile(root), data);
}

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) fail('INVALID_INPUT', `${field} is required.`);
    return '';
  }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim();
  if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`);
  return text;
}

function plainObject(value, field) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', `${field} must be an object.`);
  try { return JSON.parse(JSON.stringify(value)); } catch { fail('INVALID_INPUT', `${field} must be JSON-serializable.`); }
}

function metricsOf(value, field) {
  const object = plainObject(value, field);
  if (!object) return undefined;
  const out = {};
  for (const [key, raw] of Object.entries(object)) {
    if (!/^[A-Za-z0-9_.\- ]{1,80}$/.test(key)) fail('INVALID_INPUT', `${field} metric names must be short identifier-like strings.`);
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw)) fail('INVALID_INPUT', `${field}.${key} must be a finite number.`);
      out[key] = raw;
    } else if (typeof raw === 'string') out[key] = raw.slice(0, 500);
    else fail('INVALID_INPUT', `${field}.${key} must be a number or string.`);
  }
  return out;
}

function statusOf(value) {
  if (!STATUSES.includes(value)) fail('INVALID_INPUT', `status must be one of: ${STATUSES.join(', ')}.`);
  return value;
}

async function scaffold(root, id, project) {
  const dir = reproDir(root, id);
  for (const sub of ['src', 'data', 'config', 'runs', 'artifacts']) await mkdir(path.join(dir, sub), { recursive: true });
  const card = {
    id, title: project.title, paperId: project.paperId, paperTitle: project.paperTitle, paperUrl: project.paperUrl,
    codeUrl: project.codeUrl, dataUrl: project.dataUrl, projectId: project.projectId, reportedMetrics: project.reportedMetrics,
    environment: project.environment, seeds: project.seeds, createdAt: project.createdAt,
  };
  await writeJsonFile(path.join(dir, 'config', 'reproduction.json'), card);
  await writeJsonFile(path.join(dir, 'environment.json'), project.environment || {});
  await writeFile(path.join(dir, 'README.md'), [
    `# Reproduction: ${project.title}`,
    '',
    `- Paper: ${project.paperTitle || project.paperId || 'not linked'}`,
    `- Paper URL: ${project.paperUrl || '—'}`,
    `- Code URL: ${project.codeUrl || '—'}`,
    `- Data URL: ${project.dataUrl || '—'}`,
    '',
    'Layout: `src/` implementation, `data/` local data manifests, `config/` experiment configuration, `runs/` execution logs, `artifacts/` generated outputs.',
    '',
    'Use `research_repro run` to execute commands in this directory. Results are compared with `reportedMetrics` using `research_repro compare`. Unreported or missing values must stay explicit; do not invent results.',
    '',
    `Created: ${project.createdAt}`,
    '',
  ].join('\n'), 'utf8');
}

export async function createReproduction(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const title = textOf(input.title, 'title', 500, { required: true });
    const id = randomId('repro');
    const now = new Date().toISOString();
    const project = {
      id, title, paperId: textOf(input.paperId, 'paperId', 500), paperTitle: textOf(input.paperTitle, 'paperTitle', 1000),
      paperUrl: textOf(input.paperUrl, 'paperUrl', 2000), codeUrl: textOf(input.codeUrl, 'codeUrl', 2000), dataUrl: textOf(input.dataUrl, 'dataUrl', 2000),
      projectId: textOf(input.projectId, 'projectId', 200),
      status: input.status === undefined ? 'planning' : statusOf(input.status),
      notes: textOf(input.notes, 'notes', 20000),
      reportedMetrics: metricsOf(input.reportedMetrics, 'reportedMetrics') || {},
      environment: plainObject(input.environment, 'environment') || { node: process.version, platform: process.platform, arch: process.arch },
      seeds: Array.isArray(input.seeds) ? input.seeds.slice(0, 100).map(seed => typeof seed === 'number' || typeof seed === 'string' ? seed : fail('INVALID_INPUT', 'seeds must contain numbers or strings.')) : [],
      metricsDefinitions: Array.isArray(input.metricsDefinitions) ? input.metricsDefinitions.slice(0, 100).map(item => plainObject(item, 'metricsDefinitions[]')) : [],
      runs: [], comparisons: [], createdAt: now, updatedAt: now,
    };
    await scaffold(root, id, project);
    registry.reproductions.push(project);
    await save(root, registry);
    return { created: true, reproduction: project, dir: path.relative(root, reproDir(root, id)).replaceAll('\\', '/') };
  });
}

function locate(registry, id) {
  const project = registry.reproductions.find(item => item.id === id);
  if (!project) fail('NOT_FOUND', `No reproduction with id ${JSON.stringify(id)}.`);
  return project;
}

export async function getReproduction(root, id) {
  return locate(await load(root), requireString(id, 'reproId', { max: 200 }));
}

export async function listReproductions(root, { query = '', status, projectId, limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const list = registry.reproductions.filter(item => {
    if (status && item.status !== status) return false;
    if (projectId && item.projectId !== projectId) return false;
    if (!terms.length) return true;
    const hay = [item.title, item.paperTitle, item.paperId, item.notes, item.codeUrl, item.dataUrl].join(' ').toLowerCase();
    return terms.every(term => hay.includes(term));
  }).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: list.length, reproductions: list.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })) };
}

export async function updateReproduction(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const project = locate(registry, requireString(id, 'reproId', { max: 200 }));
    for (const field of ['title', 'paperId', 'paperTitle', 'paperUrl', 'codeUrl', 'dataUrl', 'projectId', 'notes']) {
      if (patch[field] === undefined) continue;
      project[field] = textOf(patch[field], field, field === 'notes' ? 20000 : field === 'paperUrl' || field === 'codeUrl' || field === 'dataUrl' ? 2000 : field === 'paperTitle' ? 1000 : 500, { required: field === 'title' });
    }
    if (patch.status !== undefined) project.status = statusOf(patch.status);
    if (patch.reportedMetrics !== undefined) project.reportedMetrics = metricsOf(patch.reportedMetrics, 'reportedMetrics') || {};
    if (patch.environment !== undefined) project.environment = plainObject(patch.environment, 'environment') || {};
    if (patch.seeds !== undefined) project.seeds = Array.isArray(patch.seeds) ? patch.seeds.slice(0, 100) : fail('INVALID_INPUT', 'seeds must be an array.');
    if (patch.metricsDefinitions !== undefined) project.metricsDefinitions = Array.isArray(patch.metricsDefinitions) ? patch.metricsDefinitions.map(item => plainObject(item, 'metricsDefinitions[]')) : fail('INVALID_INPUT', 'metricsDefinitions must be an array.');
    project.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { reproduction: project };
  });
}

function tail(text, max = 4000) {
  if (!text) return '';
  return text.length > max ? `…[${text.length - max} earlier chars omitted]\n${text.slice(-max)}` : text;
}

function runCommand(command, args, cwd, env, timeoutMs) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, { cwd, env: { ...process.env, ...env }, shell: args.length === 0, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      resolve({ exitCode: null, signal: null, timedOut: false, stdout: '', stderr: '', spawnError: error.message }); return;
    }
    let stdout = '', stderr = '', stdoutBytes = 0, stderrBytes = 0, timedOut = false;
    const maxCapture = 6 * 1024 * 1024;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    child.stdout.on('data', chunk => { stdoutBytes += chunk.length; if (stdout.length < maxCapture) stdout += chunk.toString('utf8').slice(0, maxCapture - stdout.length); });
    child.stderr.on('data', chunk => { stderrBytes += chunk.length; if (stderr.length < maxCapture) stderr += chunk.toString('utf8').slice(0, maxCapture - stderr.length); });
    child.on('error', error => { clearTimeout(timer); resolve({ exitCode: null, signal: null, timedOut, stdout, stderr, stdoutBytes, stderrBytes, spawnError: error.message }); });
    child.on('close', (code, signal) => { clearTimeout(timer); resolve({ exitCode: code, signal, timedOut, stdout, stderr, stdoutBytes, stderrBytes }); });
  });
}

export async function runReproduction(root, id, args = {}) {
  const project = await getReproduction(root, requireString(id, 'reproId', { max: 200 }));
  const command = requireString(args.command, 'command', { max: 2000 });
  const argv = args.args === undefined ? [] : stringArray(args.args, 'args', { max: 200, itemMax: 2000 });
  const timeoutMs = optionalInteger(args.timeoutMs, 'timeoutMs', { min: 100, max: 1800000, default: 300000 });
  const env = {};
  const providedEnv = plainObject(args.env, 'env');
  for (const [key, value] of Object.entries(providedEnv || {})) {
    if (typeof value !== 'string') fail('INVALID_INPUT', `env.${key} must be a string.`);
    env[key] = value;
  }
  const metrics = metricsOf(args.metrics, 'metrics') || {};
  const label = textOf(args.label, 'label', 300);
  const note = textOf(args.note, 'note', 4000);
  const runId = randomId('run');
  const runDirAbs = path.join(reproDir(root, project.id), 'runs', runId);
  await mkdir(runDirAbs, { recursive: true });
  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  const executed = await runCommand(command, argv, reproDir(root, project.id), env, timeoutMs);
  const durationMs = Date.now() - t0;
  const stdoutFileAbs = path.join(runDirAbs, 'stdout.log');
  const stderrFileAbs = path.join(runDirAbs, 'stderr.log');
  await writeFile(stdoutFileAbs, executed.stdout || '', 'utf8');
  await writeFile(stderrFileAbs, executed.stderr || '', 'utf8');
  const run = {
    id: runId, label, note, command, args: argv, timeoutMs, metrics, startedAt, finishedAt: new Date().toISOString(), durationMs,
    exitCode: executed.exitCode, signal: executed.signal || null, timedOut: executed.timedOut,
    spawnError: executed.spawnError || null, stdoutBytes: executed.stdoutBytes || 0, stderrBytes: executed.stderrBytes || 0,
    stdoutTail: tail(executed.stdout), stderrTail: tail(executed.stderr),
    stdoutFile: path.relative(root, stdoutFileAbs).replaceAll('\\', '/'), stderrFile: path.relative(root, stderrFileAbs).replaceAll('\\', '/'),
  };
  await writeJsonFile(path.join(runDirAbs, 'run.json'), run);
  const file = registryFile(root);
  await withFileLock(file, async () => {
    const registry = await load(root);
    const current = locate(registry, project.id);
    current.runs.push(run);
    if (current.status === 'planning') current.status = executed.exitCode === 0 && !executed.timedOut ? 'in_progress' : 'failed';
    current.updatedAt = new Date().toISOString();
    await save(root, registry);
  });
  return { reproductionId: project.id, run };
}

function compareMetrics(reported, observed, tolerancePct) {
  const keys = [...new Set([...Object.keys(reported), ...Object.keys(observed)])];
  let matched = 0, comparable = 0, missing = 0;
  const rows = keys.map(name => {
    const hasReported = Object.prototype.hasOwnProperty.call(reported, name);
    const hasObserved = Object.prototype.hasOwnProperty.call(observed, name);
    const r = reported[name], o = observed[name];
    if (!hasReported) return { metric: name, reported: null, observed: o, status: 'no_baseline' };
    if (!hasObserved) { missing += 1; return { metric: name, reported: r, observed: null, status: 'missing_observed' }; }
    if (typeof r === 'number' && typeof o === 'number') {
      comparable += 1;
      const absDiff = o - r;
      const pctDiff = r !== 0 ? (absDiff / Math.abs(r)) * 100 : (absDiff === 0 ? 0 : null);
      const within = pctDiff !== null ? Math.abs(pctDiff) <= tolerancePct : Math.abs(absDiff) <= 1e-12;
      if (within) matched += 1;
      return { metric: name, reported: r, observed: o, absoluteDiff: absDiff, percentDiff: pctDiff === null ? null : Math.round(pctDiff * 1000) / 1000, status: within ? 'matched' : 'not_matched' };
    }
    comparable += 1;
    const same = String(r).trim().toLowerCase() === String(o).trim().toLowerCase();
    if (same) matched += 1;
    return { metric: name, reported: r, observed: o, status: same ? 'matched' : 'not_matched' };
  });
  let verdict = comparable === 0 ? 'insufficient_data' : missing > 0 ? 'partial' : matched === comparable ? 'reproduced' : matched > 0 ? 'partial' : 'not_reproduced';
  return { rows, verdict, matched, comparable, missing };
}

function markdownReport(project, comparison) {
  const lines = [
    `# Reproduction comparison: ${project.title}`, '',
    `- Verdict: **${comparison.verdict}**`,
    `- Matched: ${comparison.matched}/${comparison.comparable}; missing observed: ${comparison.missing}; tolerance: ±${comparison.tolerancePct}%`,
    `- Run: ${comparison.runId || 'manual observed values'}`, '',
    '| Metric | Reported | Observed | Difference | Status |', '| --- | --- | --- | --- | --- |',
  ];
  for (const row of comparison.rows) {
    const diff = row.percentDiff !== undefined && row.percentDiff !== null ? `${row.percentDiff}%` : (row.absoluteDiff !== undefined ? String(row.absoluteDiff) : '—');
    lines.push(`| ${row.metric} | ${row.reported ?? '—'} | ${row.observed ?? '—'} | ${diff} | ${row.status} |`);
  }
  lines.push('', 'Note: verdict covers only supplied metrics and tolerance; it is not a full reproduction certification. Report missing data, seeds, code/data availability and deviations explicitly.');
  return `${lines.join('\n')}\n`;
}

export async function compareReproduction(root, id, args = {}) {
  const project = await getReproduction(root, requireString(id, 'reproId', { max: 200 }));
  const tolerancePct = optionalInteger(args.tolerancePct, 'tolerancePct', { min: 0, max: 10000, default: 1 });
  let run;
  if (args.runId !== undefined) run = project.runs.find(item => item.id === requireString(args.runId, 'runId', { max: 200 }));
  else run = project.runs[project.runs.length - 1];
  if (args.runId !== undefined && !run) fail('NOT_FOUND', `No run ${args.runId} in reproduction ${project.id}.`);
  const reportedOverride = metricsOf(args.reported, 'reported');
  const observedOverride = metricsOf(args.observed, 'observed');
  const reported = reportedOverride || project.reportedMetrics || {};
  const observed = observedOverride || (run && run.metrics) || {};
  if (Object.keys(reported).length === 0) fail('INVALID_INPUT', 'No reportedMetrics were set on the reproduction and no reported override was supplied.');
  if (Object.keys(observed).length === 0) fail('INVALID_INPUT', 'No observed metrics on the selected run and no observed override was supplied.');
  const compared = compareMetrics(reported, observed, tolerancePct);
  const comparisonId = randomId('cmp');
  const comparison = {
    id: comparisonId, createdAt: new Date().toISOString(), runId: run ? run.id : null, tolerancePct,
    reported, observed, ...compared,
  };
  const dir = reproDir(root, project.id);
  const reportJsonRel = `.research-suite/reproductions/${project.id}/artifacts/${comparisonId}.json`;
  const reportMdRel = `.research-suite/reproductions/${project.id}/report.md`;
  const reportJsonAbs = path.join(dir, 'artifacts', `${comparisonId}.json`);
  const reportMdAbs = path.join(dir, 'report.md');
  await writeJsonFile(reportJsonAbs, comparison);
  await writeFile(reportMdAbs, markdownReport(project, comparison), 'utf8');
  await withFileLock(registryFile(root), async () => {
    const registry = await load(root);
    const current = locate(registry, project.id);
    current.comparisons.push({ id: comparisonId, createdAt: comparison.createdAt, runId: comparison.runId, verdict: comparison.verdict, matched: comparison.matched, comparable: comparison.comparable, missing: comparison.missing, report: reportJsonRel });
    current.updatedAt = new Date().toISOString();
    await save(root, registry);
  });
  return { reproductionId: project.id, comparison, reportJson: reportJsonRel, reportMarkdown: reportMdRel };
}

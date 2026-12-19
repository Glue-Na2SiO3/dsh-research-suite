import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { profileData } from './data.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify } from './util.js';

const STAGES = ['collected', 'cleaned', 'transformed', 'validated', 'analyzed', 'exported', 'other'];

function registryFile(root) { return path.join(storeDir(root, 'datasets'), 'datasets.json'); }
function datasetDir(root, id) { return path.join(storeDir(root, 'datasets'), id); }
function emptyRegistry() { return { version: 1, updatedAt: null, datasets: [] }; }

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.datasets)) fail('STORE_CORRUPT', 'datasets/datasets.json must contain a datasets array.');
  return data;
}
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(registryFile(root), data); }

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) { if (required) fail('INVALID_INPUT', `${field} is required.`); return ''; }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim();
  if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`);
  return text;
}

function stringsOf(value, field, max = 100, itemMax = 1000) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  if (value.length > max) fail('INVALID_INPUT', `${field} has too many items.`);
  return value.map(item => item.trim().slice(0, itemMax)).filter(Boolean);
}

function workspacePath(root, value) {
  const raw = requireString(value, 'path', { max: 2000 });
  const abs = path.resolve(root, raw);
  ensureUnder(root, abs);
  return abs;
}

function hashBytes(bytes) { return createHash('sha256').update(bytes).digest('hex'); }

function normalizeColumn(column, index) {
  if (!column || typeof column !== 'object' || Array.isArray(column)) fail('INVALID_INPUT', `columns[${index}] must be an object.`);
  const name = textOf(column.name, `columns[${index}].name`, 200, { required: true });
  const out = { name };
  for (const [field, max] of [['type', 200], ['description', 3000], ['unit', 200], ['role', 500], ['missingPolicy', 2000], ['notes', 3000]]) if (column[field] !== undefined) out[field] = textOf(column[field], `columns[${index}].${field}`, max);
  return out;
}

function mergeDictionary(existing, incoming) {
  const byName = new Map((existing || []).map(column => [column.name, column]));
  for (const column of incoming) byName.set(column.name, { ...(byName.get(column.name) || {}), ...column });
  return [...byName.values()];
}

function locate(registry, id) { const dataset = registry.datasets.find(item => item.id === id); if (!dataset) fail('NOT_FOUND', `No dataset with id ${JSON.stringify(id)}.`); return dataset; }
function view(dataset) { return { ...dataset, columnCount: dataset.dictionary.length, provenanceCount: dataset.provenance.length }; }
function summary(dataset) { return { id: dataset.id, title: dataset.title, path: dataset.path, format: dataset.format, bytes: dataset.bytes, sha256: dataset.sha256, updatedAt: dataset.updatedAt, columnCount: dataset.dictionary.length, provenanceCount: dataset.provenance.length }; }

export async function registerDataset(root, input = {}, { config = {}, signal } = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const now = new Date().toISOString();
    const title = textOf(input.title, 'title', 500, { required: true });
    const pathValue = textOf(input.path, 'path', 2000);
    let abs = null, sha256 = '', bytes = null, format = '';
    if (pathValue) {
      abs = workspacePath(root, pathValue);
      const info = await stat(abs);
      if (!info.isFile()) fail('INVALID_INPUT', 'path must point to a file, not a directory.');
      const content = await readFile(abs);
      bytes = info.size; sha256 = hashBytes(content); format = path.extname(abs).toLowerCase().replace('.', '');
    }
    const dataset = {
      id: randomId('dataset'), title, description: textOf(input.description, 'description', 10000), path: pathValue,
      format: input.format !== undefined ? textOf(input.format, 'format', 200) : format, bytes, sha256,
      source: textOf(input.source, 'source', 500), sourceUrl: textOf(input.sourceUrl, 'sourceUrl', 2000), license: textOf(input.license, 'license', 500),
      accession: textOf(input.accession, 'accession', 500), version: textOf(input.version, 'version', 200), owner: textOf(input.owner, 'owner', 500),
      accessDate: textOf(input.accessDate, 'accessDate', 100), notes: textOf(input.notes, 'notes', 20000),
      dictionary: Array.isArray(input.columns) ? input.columns.map(normalizeColumn) : [], provenance: [], createdAt: now, updatedAt: now,
    };
    if (input.profile === true && pathValue) {
      const profile = await profileData(root, { path: pathValue, previewRows: 1 }, { config, signal });
      const auto = profile.columnProfiles.map(column => ({ name: column.name, type: column.dtype, description: column.kind === 'numeric' ? 'Numeric column discovered by profile.' : 'Categorical/text column discovered by profile.' }));
      dataset.dictionary = mergeDictionary(auto, dataset.dictionary);
      dataset.profile = { rows: profile.rows, columns: profile.columns, duplicateRows: profile.duplicateRows, columnProfiles: profile.columnProfiles };
    }
    dataset.provenance.push({ id: randomId('prov'), stage: 'collected', description: `Dataset registered locally${pathValue ? ` from ${pathValue}` : ''}.`, at: now, artifacts: pathValue ? [pathValue] : [] });
    await mkdir(datasetDir(root, dataset.id), { recursive: true });
    registry.datasets.push(dataset);
    await save(root, registry);
    return { created: true, dataset: view(dataset), dir: path.relative(root, datasetDir(root, dataset.id)).replaceAll('\\', '/') };
  });
}

export async function getDataset(root, id) { return view(locate(await load(root), requireString(id, 'datasetId', { max: 200 }))); }

export async function listDatasets(root, { query = '', limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = registry.datasets.filter(dataset => !terms.length || terms.every(term => [dataset.title, dataset.description, dataset.source, dataset.license, dataset.notes].join(' ').toLowerCase().includes(term))).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, datasets: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })).map(summary) };
}

export async function updateDataset(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const dataset = locate(registry, requireString(id, 'datasetId', { max: 200 }));
    for (const field of ['title', 'description', 'source', 'sourceUrl', 'license', 'accession', 'version', 'owner', 'accessDate', 'notes']) if (patch[field] !== undefined) dataset[field] = textOf(patch[field], field, field === 'description' || field === 'notes' ? 20000 : 2000, { required: field === 'title' });
    if (patch.path !== undefined) {
      const pathValue = textOf(patch.path, 'path', 2000); const abs = workspacePath(root, pathValue); const info = await stat(abs); if (!info.isFile()) fail('INVALID_INPUT', 'path must point to a file.'); const content = await readFile(abs); dataset.path = pathValue; dataset.bytes = info.size; dataset.sha256 = hashBytes(content); dataset.format = path.extname(abs).toLowerCase().replace('.', '');
    }
    dataset.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { dataset: view(dataset) };
  });
}

export async function setDictionary(root, id, columns) {
  if (!Array.isArray(columns)) fail('INVALID_INPUT', 'columns must be an array.');
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const dataset = locate(registry, requireString(id, 'datasetId', { max: 200 }));
    dataset.dictionary = mergeDictionary(dataset.dictionary, columns.slice(0, 500).map(normalizeColumn));
    dataset.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { dataset: view(dataset) };
  });
}

export async function addProvenance(root, id, input = {}) {
  const stage = input.stage || 'other';
  if (!STAGES.includes(stage)) fail('INVALID_INPUT', `stage must be one of: ${STAGES.join(', ')}.`);
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const dataset = locate(registry, requireString(id, 'datasetId', { max: 200 }));
    const event = {
      id: randomId('prov'), stage, description: textOf(input.description, 'description', 5000, { required: true }), by: textOf(input.by, 'by', 500),
      at: textOf(input.at, 'at', 100) || new Date().toISOString(), command: textOf(input.command, 'command', 4000), artifacts: stringsOf(input.artifacts, 'artifacts', 100, 2000),
      notes: textOf(input.notes, 'notes', 10000),
    };
    dataset.provenance.push(event);
    dataset.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { dataset: view(dataset), event };
  });
}

export async function verifyDataset(root, id) {
  const dataset = await getDataset(root, id);
  if (!dataset.path || !dataset.sha256) return { datasetId: dataset.id, verified: null, reason: 'NO_LOCAL_FILE_OR_HASH', message: 'Register a local path to verify byte integrity.' };
  try {
    const abs = workspacePath(root, dataset.path); const info = await stat(abs); const content = await readFile(abs); const actual = hashBytes(content);
    const matches = actual === dataset.sha256 && info.size === dataset.bytes;
    return { datasetId: dataset.id, verified: matches, reason: matches ? 'MATCH' : 'HASH_OR_SIZE_MISMATCH', expectedSha256: dataset.sha256, actualSha256: actual, expectedBytes: dataset.bytes, actualBytes: info.size };
  } catch (error) {
    return { datasetId: dataset.id, verified: false, reason: 'FILE_MISSING_OR_UNREADABLE', message: error.message };
  }
}

export async function exportDataset(root, id, args = {}) {
  const dataset = await getDataset(root, id);
  const formats = args.formats || (args.format ? [args.format] : ['markdown']);
  if (!Array.isArray(formats) || !formats.length || formats.some(format => !['markdown', 'json'].includes(format))) fail('INVALID_INPUT', 'formats must be markdown and/or json.');
  let base;
  if (args.output) { const raw = requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|json)$/i, ''); base = ensureUnder(root, path.resolve(root, raw)); }
  else base = path.resolve(root, `.research-suite/datasets/${dataset.id}/exports/${slugify(dataset.title, 'dataset', 48)}`);
  await mkdir(path.dirname(base), { recursive: true });
  const files = [];
  if (formats.includes('markdown')) {
    const lines = [`# Data dictionary: ${dataset.title}`, '', dataset.description || '', '', `- Path: ${dataset.path || '—'}`, `- SHA-256: ${dataset.sha256 || '—'}`, `- Bytes: ${dataset.bytes ?? '—'}`, `- Source: ${dataset.source || '—'} ${dataset.sourceUrl || ''}`, `- License: ${dataset.license || '—'}`, `- Accession/version: ${dataset.accession || '—'} / ${dataset.version || '—'}`, '', '## Data dictionary', '', '| Column | Type | Description | Unit | Role | Missing policy | Notes |', '| --- | --- | --- | --- | --- | --- | --- |', ...dataset.dictionary.map(column => `| ${column.name} | ${column.type || ''} | ${(column.description || '').replace(/\|/g, '\\|')} | ${column.unit || ''} | ${column.role || ''} | ${(column.missingPolicy || '').replace(/\|/g, '\\|')} | ${(column.notes || '').replace(/\|/g, '\\|')} |`), '', '## Provenance', '', ...dataset.provenance.map(event => `- ${event.at} · **${event.stage}** · ${event.description}${event.command ? ` \`${event.command}\`` : ''}`), '', 'Provenance is a local record supplied by the researcher/agent; verify original data-source and license terms before redistribution.', ''];
    const file = `${base}.md`; await writeFile(file, lines.join('\n'), 'utf8'); files.push({ format: 'markdown', path: path.relative(root, file).replaceAll('\\', '/') });
  }
  if (formats.includes('json')) {
    const file = `${base}.json`; await writeJsonFile(file, dataset); files.push({ format: 'json', path: path.relative(root, file).replaceAll('\\', '/') });
  }
  return { datasetId: dataset.id, files, dictionaryCount: dataset.dictionary.length, provenanceCount: dataset.provenance.length };
}

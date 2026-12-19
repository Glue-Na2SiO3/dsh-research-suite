import path from 'node:path';
import { fail } from './errors.js';
import { searchLiterature, LITERATURE_SOURCES } from './literature.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { optionalBoolean, optionalInteger, randomId, requireString, stringArray } from './util.js';

function fileOf(root) { return path.join(storeDir(root, 'queries'), 'queries.json'); }
function empty() { return { version: 1, updatedAt: null, queries: [] }; }
async function load(root) { const data = await readJsonFile(fileOf(root), empty); if (!data || !Array.isArray(data.queries)) fail('STORE_CORRUPT', 'queries/queries.json must contain a queries array.'); return data; }
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(fileOf(root), data); }

function cleanTerm(value, field, max = 120) { const text = requireString(value, field, { max }).replace(/\s+/g, ' ').trim(); if (text.length > max) fail('INVALID_INPUT', `${field} is too long.`); return text; }
function terms(value, field, max = 20) { if (value === undefined || value === null) return []; if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) fail('INVALID_INPUT', `${field} must be an array of strings.`); return value.map((item, index) => cleanTerm(item, `${field}[${index}]`, 120)).filter(Boolean).slice(0, max); }
function quoteTerm(value) { return `"${String(value).replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim()}"`; }

function planFrom(input = {}) {
  const all = terms(input.all, 'all'), any = terms(input.any, 'any'), none = terms(input.none, 'none');
  const title = terms(input.title, 'title', 10), author = terms(input.author, 'author', 10);
  const yearFrom = input.yearFrom === undefined || input.yearFrom === null ? undefined : optionalInteger(input.yearFrom, 'yearFrom', { min: 1800, max: 2200 });
  const yearTo = input.yearTo === undefined || input.yearTo === null ? undefined : optionalInteger(input.yearTo, 'yearTo', { min: 1800, max: 2200 });
  if (yearFrom !== undefined && yearTo !== undefined && yearFrom > yearTo) fail('INVALID_INPUT', 'yearFrom must not exceed yearTo.');
  const openAccessOnly = optionalBoolean(input.openAccessOnly, 'openAccessOnly', { default: false });
  const language = input.language === undefined || input.language === '' ? '' : requireString(input.language, 'language', { max: 12 }).toLowerCase();
  if (language && !['en', 'zh'].includes(language)) fail('INVALID_INPUT', 'language must be en, zh or empty (approximate title/abstract filter after retrieval).');
  let sources;
  if (input.sources !== undefined && input.sources !== null) {
    if (!Array.isArray(input.sources) || !input.sources.length || input.sources.some(source => !LITERATURE_SOURCES.includes(source))) fail('INVALID_INPUT', `sources must use: ${LITERATURE_SOURCES.join(', ')}.`);
    if (new Set(input.sources).size !== input.sources.length) fail('INVALID_INPUT', 'sources must not contain duplicates.');
    sources = [...input.sources];
  }
  return { all, any, none, title, author, yearFrom, yearTo, openAccessOnly, language, sources };
}

export function buildSearchQuery(input = {}) {
  const plan = planFrom(input);
  const parts = [...plan.all.map(quoteTerm)];
  if (plan.any.length) parts.push(`(${plan.any.map(quoteTerm).join(' OR ')})`);
  for (const term of plan.none) parts.push(`NOT ${quoteTerm(term)}`);
  if (!parts.length) fail('INVALID_INPUT', 'Provide at least one keyword in all, any or none (or supply a raw query for save/run).');
  const query = parts.join(' ').trim();
  if (query.length > 500) fail('INVALID_INPUT', 'The built query exceeds the 500-character search limit; shorten the terms.');
  return { query, plan, note: 'Boolean operators are passed to the selected sources; not every source implements fielded/Boolean syntax identically. title/author/language are also applied as approximate post-filters on returned results.' };
}

export async function saveSearchQuery(root, input = {}) {
  const name = requireString(input.name, 'name', { max: 200 });
  const built = input.query ? { query: cleanTerm(input.query, 'query', 500), plan: planFrom(input), note: 'Raw query saved with structured post-filters.' } : buildSearchQuery(input);
  if (input.query) { if (built.query.length > 500) fail('INVALID_INPUT', 'query must contain at most 500 characters.'); if (!built.plan.all.length && !built.plan.any.length && !built.plan.none.length) built.plan.rawQuery = built.query; }
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const now = new Date().toISOString();
    const existing = data.queries.find(item => item.name.toLowerCase() === name.toLowerCase());
    if (existing) { existing.query = built.query; existing.plan = built.plan; existing.updatedAt = now; await save(root, data); return { created: false, query: existing, total: data.queries.length }; }
    const record = { id: randomId('query'), name, query: built.query, plan: built.plan, createdAt: now, updatedAt: now, lastRunAt: null, lastResultCount: null };
    data.queries.push(record); await save(root, data); return { created: true, query: record, total: data.queries.length };
  });
}

export async function listSearchQueries(root, { query = '', limit = 100 } = {}) {
  const data = await load(root); const needle = String(query || '').toLowerCase();
  const rows = data.queries.filter(item => !needle || [item.name, item.query].join(' ').toLowerCase().includes(needle)).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, queries: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 })) };
}

export async function getSearchQuery(root, id) { const data = await load(root); const record = data.queries.find(item => item.id === requireString(id, 'queryId', { max: 200 })); if (!record) fail('NOT_FOUND', `No saved query ${id}.`); return { query: record }; }

export async function removeSearchQuery(root, id) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const index = data.queries.findIndex(item => item.id === id);
    if (index < 0) fail('NOT_FOUND', `No saved query ${id}.`);
    const [removed] = data.queries.splice(index, 1); await save(root, data); return { removed, total: data.queries.length };
  });
}

function languageMatch(paper, language) {
  if (!language) return true;
  const text = `${paper.title || ''} ${paper.abstract || ''}`; const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length; const ratio = text.length ? cjk / text.length : 0;
  return language === 'zh' ? ratio >= 0.12 : ratio < 0.15;
}
function filterResults(rows, plan) {
  const contains = (value, needles) => { const hay = String(value || '').toLowerCase(); return needles.every(needle => hay.includes(needle.toLowerCase())); };
  return rows.filter(paper => (!plan.title.length || contains(paper.title, plan.title)) && (!plan.author.length || contains((paper.authors || []).join(' '), plan.author)) && languageMatch(paper, plan.language));
}

export async function runSearchQuery(root, args = {}, { fetchImpl = globalThis.fetch, signal, mailto } = {}) {
  let record = null; let plan; let query;
  if (args.queryId) {
    record = (await getSearchQuery(root, args.queryId)).query; plan = planFrom(record.plan); query = record.query;
  } else if (args.query) {
    query = requireString(args.query, 'query', { max: 500 }); plan = planFrom(args);
  } else {
    const built = buildSearchQuery(args); query = built.query; plan = built.plan;
  }
  const result = await searchLiterature({ query, limit: args.limit ?? 10, yearFrom: plan.yearFrom, yearTo: plan.yearTo, openAccessOnly: plan.openAccessOnly, sources: plan.sources, fetchImpl, signal, mailto });
  const filtered = filterResults(result.results, plan);
  const runAt = new Date().toISOString();
  if (record) {
    const file = fileOf(root);
    await withFileLock(file, async () => { const data = await load(root); const saved = data.queries.find(item => item.id === record.id); if (saved) { saved.lastRunAt = runAt; saved.lastResultCount = filtered.length; saved.updatedAt = runAt; await save(root, data); } });
  }
  return { queryId: record?.id || null, name: record?.name || null, query, plan, results: filtered, count: filtered.length, returnedBeforePostFilters: result.count, sources: result.sources, ranAt: runAt, note: 'Search results are a candidate set; inspect source failures and verify metadata before citing. title/author/language post-filters are approximate.' };
}

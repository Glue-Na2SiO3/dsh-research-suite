import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { getPaper } from './paper-library.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const STAGES = ['title_abstract', 'full_text'];
const DECISIONS = ['pending', 'include', 'exclude', 'maybe'];
const JUDGEMENTS = ['low', 'some_concerns', 'high', 'unclear'];
const FORMATS = ['markdown', 'csv', 'json'];

function registryFile(root) {
  return path.join(storeDir(root, 'reviews'), 'reviews.json');
}

function reviewDir(root, id) {
  return path.join(storeDir(root, 'reviews'), id);
}

function emptyRegistry() {
  return { version: 1, updatedAt: null, reviews: [] };
}

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.reviews)) fail('STORE_CORRUPT', 'reviews/reviews.json must contain a reviews array.');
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

function stringsOf(value, field, { max = 100, itemMax = 300 } = {}) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  return stringArray(value, field, { max, itemMax }).map(item => item.trim()).filter(Boolean);
}

function stageOf(value) {
  if (!STAGES.includes(value)) fail('INVALID_INPUT', `stage must be one of: ${STAGES.join(', ')}.`);
  return value;
}

function decisionOf(value) {
  if (!DECISIONS.includes(value)) fail('INVALID_INPUT', `decision must be one of: ${DECISIONS.join(', ')}.`);
  return value;
}

function criteriaOf(value) {
  if (value === undefined || value === null) return { include: [], exclude: [] };
  if (typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', 'criteria must be an object.');
  return { include: stringsOf(value.include, 'criteria.include', { max: 100, itemMax: 2000 }), exclude: stringsOf(value.exclude, 'criteria.exclude', { max: 100, itemMax: 2000 }) };
}

function sourcesOf(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) fail('INVALID_INPUT', 'sources must be an array.');
  return value.slice(0, 100).map((item, index) => {
    if (!item || typeof item !== 'object') fail('INVALID_INPUT', `sources[${index}] must be an object.`);
    return {
      name: textOf(item.name, `sources[${index}].name`, 200),
      records: optionalInteger(item.records, `sources[${index}].records`, { min: 0, max: 10000000, default: 0 }),
      note: textOf(item.note, `sources[${index}].note`, 1000),
    };
  });
}

async function recordFromInput(root, input, existing = null) {
  const paperId = input.paperId !== undefined ? textOf(input.paperId, 'paperId', 500) : existing?.paperId || '';
  let paper = null;
  if (paperId) paper = await getPaper(root, paperId);
  const title = textOf(input.title, 'title', 1000) || paper?.title || existing?.title || '';
  if (!title) fail('INVALID_INPUT', 'A screening record needs paperId or title.');
  const now = new Date().toISOString();
  const record = existing || { id: randomId('scr'), createdAt: now };
  Object.assign(record, {
    paperId: paperId || existing?.paperId || '',
    title,
    authors: input.authors !== undefined ? stringsOf(input.authors, 'authors', { max: 200, itemMax: 200 }) : paper?.authors || existing?.authors || [],
    year: input.year !== undefined ? optionalInteger(input.year, 'year', { min: 0, max: 9999, default: null }) : paper?.year ?? existing?.year ?? null,
    venue: input.venue !== undefined ? textOf(input.venue, 'venue', 500) : paper?.venue || existing?.venue || '',
    doi: input.doi !== undefined ? textOf(input.doi, 'doi', 300) : paper?.doi || existing?.doi || '',
    source: input.source !== undefined ? textOf(input.source, 'source', 200) : existing?.source || '',
    stage: input.stage !== undefined ? stageOf(input.stage) : existing?.stage || 'title_abstract',
    decision: input.decision !== undefined ? decisionOf(input.decision) : existing?.decision || 'pending',
    reason: input.reason !== undefined ? textOf(input.reason, 'reason', 2000) : existing?.reason || '',
    notes: input.notes !== undefined ? textOf(input.notes, 'notes', 10000) : existing?.notes || '',
    tags: input.tags !== undefined ? stringsOf(input.tags, 'tags', { max: 50, itemMax: 100 }) : existing?.tags || [],
    duplicate: input.duplicate !== undefined ? Boolean(input.duplicate) : Boolean(existing?.duplicate),
    updatedAt: now,
  });
  return record;
}

function locate(registry, id) {
  const review = registry.reviews.find(item => item.id === id);
  if (!review) fail('NOT_FOUND', `No review with id ${JSON.stringify(id)}.`);
  return review;
}

export async function createReview(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const now = new Date().toISOString();
    const title = textOf(input.title, 'title', 500, { required: true });
    const review = {
      id: randomId('rev'), title, question: textOf(input.question, 'question', 5000), protocol: textOf(input.protocol, 'protocol', 30000),
      criteria: criteriaOf(input.criteria), sources: sourcesOf(input.sources), status: input.status === 'completed' ? 'completed' : 'active',
      screening: [], matrix: [], bias: [], createdAt: now, updatedAt: now,
    };
    await mkdir(reviewDir(root, review.id), { recursive: true });
    registry.reviews.push(review);
    await save(root, registry);
    return { created: true, review: view(review), dir: path.relative(root, reviewDir(root, review.id)).replaceAll('\\', '/') };
  });
}

function prismaCounts(review) {
  const records = review.screening || [];
  const sourceTotal = (review.sources || []).reduce((sum, source) => sum + (source.records || 0), 0);
  const identified = sourceTotal || records.length;
  const duplicatesRemoved = records.filter(record => record.duplicate).length;
  const recordsScreened = Math.max(0, identified - duplicatesRemoved);
  const titleAbstractExcluded = records.filter(record => !record.duplicate && record.stage === 'title_abstract' && record.decision === 'exclude').length;
  const fullTextSought = records.filter(record => !record.duplicate && (record.stage === 'full_text' || record.decision === 'include')).length;
  const fullTextAssessed = records.filter(record => !record.duplicate && record.stage === 'full_text').length;
  const fullTextExcluded = records.filter(record => !record.duplicate && record.stage === 'full_text' && record.decision === 'exclude').length;
  const included = records.filter(record => !record.duplicate && record.decision === 'include').length;
  const pending = records.filter(record => !record.duplicate && (record.decision === 'pending' || record.decision === 'maybe')).length;
  return {
    identified, duplicatesRemoved, recordsScreened, titleAbstractExcluded, fullTextSought, fullTextAssessed, fullTextExcluded, included, pending,
    recordsTracked: records.length,
    caveat: 'PRISMA counts are derived from the review records and sources stored locally. Add every source total and screening record; this is not an automatic export of the original database search logs.',
  };
}

function view(review) {
  return { ...review, prisma: prismaCounts(review), screeningCount: review.screening.length, matrixCount: review.matrix.length, biasCount: review.bias.length };
}

function summary(review) {
  const prisma = prismaCounts(review);
  return { id: review.id, title: review.title, status: review.status, updatedAt: review.updatedAt, screeningCount: review.screening.length, matrixCount: review.matrix.length, biasCount: review.bias.length, included: prisma.included, pending: prisma.pending };
}

export async function getReview(root, id) {
  return view(locate(await load(root), requireString(id, 'reviewId', { max: 200 })));
}

export async function listReviews(root, { query = '', status, limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = registry.reviews.filter(review => {
    if (status && review.status !== status) return false;
    if (!terms.length) return true;
    return terms.every(term => [review.title, review.question, review.protocol, ...(review.criteria?.include || []), ...(review.criteria?.exclude || [])].join(' ').toLowerCase().includes(term));
  }).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, reviews: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })).map(summary) };
}

export async function updateReview(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const review = locate(registry, requireString(id, 'reviewId', { max: 200 }));
    for (const field of ['title', 'question', 'protocol']) {
      if (patch[field] === undefined) continue;
      review[field] = textOf(patch[field], field, field === 'protocol' ? 30000 : field === 'question' ? 5000 : 500, { required: field === 'title' });
    }
    if (patch.criteria !== undefined) review.criteria = criteriaOf(patch.criteria);
    if (patch.sources !== undefined) review.sources = sourcesOf(patch.sources);
    if (patch.status !== undefined) {
      if (!['active', 'completed'].includes(patch.status)) fail('INVALID_INPUT', 'status must be active or completed.');
      review.status = patch.status;
    }
    review.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { review: view(review) };
  });
}

export async function screenReview(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const review = locate(registry, requireString(id, 'reviewId', { max: 200 }));
    let record = null;
    if (input.recordId) record = review.screening.find(item => item.id === input.recordId);
    if (!record && input.paperId) record = review.screening.find(item => item.paperId === input.paperId);
    if (!record && input.title) record = review.screening.find(item => item.title.toLowerCase() === String(input.title).trim().toLowerCase());
    if (!record) {
      record = await recordFromInput(root, input);
      if (review.screening.some(item => item.paperId && item.paperId === record.paperId)) fail('DUPLICATE_RECORD', 'A screening record for this paperId already exists; update it by recordId.');
      review.screening.push(record);
    } else {
      await recordFromInput(root, input, record);
    }
    review.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { review: view(review), record };
  });
}

export async function removeScreening(root, id, recordId) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const review = locate(registry, requireString(id, 'reviewId', { max: 200 }));
    const index = review.screening.findIndex(item => item.id === recordId);
    if (index < 0) fail('NOT_FOUND', 'No such screening record.');
    const [removed] = review.screening.splice(index, 1);
    review.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { review: view(review), removed };
  });
}

function columnValue(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value.slice(0, 30000);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(item => String(item)).join('; ').slice(0, 30000);
  return JSON.stringify(value).slice(0, 30000);
}

export async function upsertMatrix(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const review = locate(registry, requireString(id, 'reviewId', { max: 200 }));
    const paperId = input.paperId !== undefined ? textOf(input.paperId, 'paperId', 500) : '';
    let paper = null;
    if (paperId) paper = await getPaper(root, paperId);
    let row = input.rowId ? review.matrix.find(item => item.id === input.rowId) : null;
    if (!row && paperId) row = review.matrix.find(item => item.paperId === paperId);
    if (!row && input.title) row = review.matrix.find(item => item.title.toLowerCase() === String(input.title).trim().toLowerCase());
    const title = textOf(input.title, 'title', 1000) || paper?.title || row?.title || '';
    if (!title) fail('INVALID_INPUT', 'A matrix row needs paperId or title.');
    const now = new Date().toISOString();
    if (!row) { row = { id: randomId('mx'), paperId: paperId || '', title, columns: {}, createdAt: now }; review.matrix.push(row); }
    if (input.columns !== undefined) {
      if (!input.columns || typeof input.columns !== 'object' || Array.isArray(input.columns)) fail('INVALID_INPUT', 'columns must be an object.');
      for (const [key, value] of Object.entries(input.columns)) {
        if (!/^[A-Za-z0-9_\-\u4e00-\u9fff ]{1,80}$/.test(key)) fail('INVALID_INPUT', `Invalid matrix column name: ${key}`);
        row.columns[key] = columnValue(value);
      }
    }
    if (input.notes !== undefined) row.notes = textOf(input.notes, 'notes', 10000);
    if (paper) {
      row.authors = paper.authors || [];
      row.year = paper.year ?? null;
      row.venue = paper.venue || '';
      row.doi = paper.doi || '';
    }
    if (input.title !== undefined) row.title = title;
    row.paperId = paperId || row.paperId || '';
    row.updatedAt = now;
    review.updatedAt = now;
    await save(root, registry);
    return { review: view(review), row };
  });
}

export async function upsertBias(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const review = locate(registry, requireString(id, 'reviewId', { max: 200 }));
    const paperId = input.paperId !== undefined ? textOf(input.paperId, 'paperId', 500) : '';
    let paper = null;
    if (paperId) paper = await getPaper(root, paperId);
    let row = input.biasId ? review.bias.find(item => item.id === input.biasId) : null;
    if (!row && paperId) row = review.bias.find(item => item.paperId === paperId);
    if (!row && input.title) row = review.bias.find(item => item.title.toLowerCase() === String(input.title).trim().toLowerCase());
    const title = textOf(input.title, 'title', 1000) || paper?.title || row?.title || '';
    if (!title) fail('INVALID_INPUT', 'A risk-of-bias assessment needs paperId or title.');
    const now = new Date().toISOString();
    if (!row) { row = { id: randomId('rob'), paperId: paperId || '', title, tool: '', domains: {}, createdAt: now }; review.bias.push(row); }
    if (input.tool !== undefined) row.tool = textOf(input.tool, 'tool', 200);
    if (input.domains !== undefined) {
      if (!input.domains || typeof input.domains !== 'object' || Array.isArray(input.domains)) fail('INVALID_INPUT', 'domains must be an object.');
      for (const [name, raw] of Object.entries(input.domains)) {
        const domain = typeof raw === 'string' ? { judgement: raw, rationale: '' } : raw;
        if (!domain || typeof domain !== 'object') fail('INVALID_INPUT', `domains.${name} must be an object or judgement string.`);
        if (!JUDGEMENTS.includes(domain.judgement)) fail('INVALID_INPUT', `domains.${name}.judgement must be one of: ${JUDGEMENTS.join(', ')}.`);
        row.domains[name.slice(0, 120)] = { judgement: domain.judgement, rationale: textOf(domain.rationale, `domains.${name}.rationale`, 3000) };
      }
    }
    if (input.overall !== undefined) row.overall = textOf(input.overall, 'overall', 100);
    if (input.notes !== undefined) row.notes = textOf(input.notes, 'notes', 10000);
    row.paperId = paperId || row.paperId || '';
    if (input.title !== undefined) row.title = title;
    row.updatedAt = now;
    review.updatedAt = now;
    await save(root, registry);
    return { review: view(review), assessment: row };
  });
}

function csvEscape(value) {
  const text = value === undefined || value === null ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows) {
  return `${rows.map(row => row.map(csvEscape).join(',')).join('\r\n')}\r\n`;
}

function matrixColumns(review) {
  const keys = [];
  for (const row of review.matrix) for (const key of Object.keys(row.columns || {})) if (!keys.includes(key)) keys.push(key);
  return keys;
}

export function renderReviewTables(review) {
  const screening = review.screening.map(record => ({ id: record.id, paperId: record.paperId, title: record.title, authors: (record.authors || []).join('; '), year: record.year, stage: record.stage, decision: record.decision, reason: record.reason, tags: (record.tags || []).join('; '), duplicate: record.duplicate, notes: record.notes }));
  const matrixCols = matrixColumns(review);
  const matrix = review.matrix.map(row => ({ id: row.id, paperId: row.paperId, title: row.title, ...Object.fromEntries(matrixCols.map(key => [key, row.columns?.[key] || ''])), notes: row.notes || '' }));
  const domainNames = [];
  for (const row of review.bias) for (const name of Object.keys(row.domains || {})) if (!domainNames.includes(name)) domainNames.push(name);
  const bias = review.bias.map(row => {
    const out = { id: row.id, paperId: row.paperId, title: row.title, tool: row.tool, overall: row.overall || '', notes: row.notes || '' };
    for (const name of domainNames) { const domain = row.domains?.[name]; out[name] = domain ? `${domain.judgement}${domain.rationale ? `: ${domain.rationale}` : ''}` : ''; }
    return out;
  });
  return { screening, matrix, matrixCols, bias, domainNames, prisma: prismaCounts(review) };
}

function markdownTable(headers, rows) {
  const clean = value => String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  return [`| ${headers.map(clean).join(' | ')} |`, `| ${headers.map(() => '---').join(' | ')} |`, ...rows.map(row => `| ${row.map(clean).join(' | ')} |`)].join('\n');
}

function reviewMarkdown(review) {
  const tables = renderReviewTables(review);
  const p = tables.prisma;
  const lines = [`# ${review.title}`, '', `**Question:** ${review.question || '—'}`, '', `**Status:** ${review.status}`, ''];
  if (review.protocol) lines.push('## Protocol', '', review.protocol, '');
  lines.push('## Eligibility criteria', '', '**Include:**', ...(review.criteria?.include?.length ? review.criteria.include.map(item => `- ${item}`) : ['- —']), '', '**Exclude:**', ...(review.criteria?.exclude?.length ? review.criteria.exclude.map(item => `- ${item}`) : ['- —']), '', '**Sources (records):**', ...(review.sources?.length ? review.sources.map(item => `- ${item.name}: ${item.records}`) : ['- —']), '');
  lines.push('## PRISMA-lite flow', '', markdownTable(['Stage', 'Count'], [
    ['Records identified', p.identified], ['Duplicates removed', p.duplicatesRemoved], ['Records screened', p.recordsScreened], ['Title/abstract excluded', p.titleAbstractExcluded],
    ['Reports sought/full text', p.fullTextSought], ['Full text assessed', p.fullTextAssessed], ['Full text excluded', p.fullTextExcluded], ['Included', p.included], ['Pending/maybe', p.pending],
  ]), '', `> ${p.caveat}`, '');
  lines.push('## Screening', '', tables.screening.length ? markdownTable(['ID', 'Paper', 'Title', 'Stage', 'Decision', 'Reason', 'Tags', 'Duplicate', 'Notes'], tables.screening.map(row => [row.id, row.paperId, row.title, row.stage, row.decision, row.reason, row.tags, row.duplicate ? 'yes' : '', row.notes])) : '_No screening records._', '');
  lines.push('## Evidence matrix', '', tables.matrix.length ? markdownTable(['ID', 'Paper', 'Title', ...tables.matrixCols, 'Notes'], tables.matrix.map(row => [row.id, row.paperId, row.title, ...tables.matrixCols.map(key => row[key]), row.notes])) : '_No evidence matrix rows._', '');
  lines.push('## Risk of bias', '', tables.bias.length ? markdownTable(['ID', 'Paper', 'Title', 'Tool', 'Overall', ...tables.domainNames, 'Notes'], tables.bias.map(row => [row.id, row.paperId, row.title, row.tool, row.overall, ...tables.domainNames.map(name => row[name]), row.notes])) : '_No risk-of-bias assessments._', '');
  lines.push('', 'Screening and appraisal are human/agent-entered local records. Automated suggestions must be checked against the source papers; absence of a record is not evidence of low risk.', '');
  return lines.join('\n');
}

export async function exportReview(root, id, args = {}) {
  const review = await getReview(root, id);
  const formats = args.formats || (args.format ? [args.format] : ['markdown']);
  if (!Array.isArray(formats) || !formats.length || formats.some(format => !FORMATS.includes(format)) || new Set(formats).size !== formats.length) fail('INVALID_INPUT', 'formats must be a non-empty unique list of markdown, csv, json.');
  let base;
  if (args.output) {
    const raw = requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|markdown|json|csv)$/i, '');
    base = ensureUnder(root, path.resolve(root, raw));
  } else {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    base = path.resolve(root, `.research-suite/reviews/${review.id}/exports/${slugify(review.title, 'review', 48)}-${stamp}`);
  }
  await mkdir(path.dirname(base), { recursive: true });
  const tables = renderReviewTables(review);
  const files = [];
  const pushFile = async (file, content) => { await writeFile(file, content, 'utf8'); files.push({ path: path.relative(root, file).replaceAll('\\', '/'), format: path.extname(file).slice(1) }); };
  for (const format of formats) {
    if (format === 'markdown') await pushFile(`${base}.md`, reviewMarkdown(review));
    else if (format === 'json') await pushFile(`${base}.json`, `${JSON.stringify({ ...review, exportedTables: tables }, null, 2)}\n`);
    else {
      await pushFile(`${base}-prisma.csv`, toCsv([['stage', 'count'], ['records_identified', tables.prisma.identified], ['duplicates_removed', tables.prisma.duplicatesRemoved], ['records_screened', tables.prisma.recordsScreened], ['title_abstract_excluded', tables.prisma.titleAbstractExcluded], ['reports_sought', tables.prisma.fullTextSought], ['full_text_assessed', tables.prisma.fullTextAssessed], ['full_text_excluded', tables.prisma.fullTextExcluded], ['included', tables.prisma.included], ['pending_or_maybe', tables.prisma.pending]]));
      const screenHeaders = ['id', 'paperId', 'title', 'authors', 'year', 'stage', 'decision', 'reason', 'tags', 'duplicate', 'notes'];
      await pushFile(`${base}-screening.csv`, toCsv([screenHeaders, ...tables.screening.map(row => screenHeaders.map(key => row[key] ?? ''))]));
      const matrixHeaders = ['id', 'paperId', 'title', ...tables.matrixCols, 'notes'];
      await pushFile(`${base}-evidence-matrix.csv`, toCsv([matrixHeaders, ...tables.matrix.map(row => matrixHeaders.map(key => row[key] ?? ''))]));
      const biasHeaders = ['id', 'paperId', 'title', 'tool', 'overall', ...tables.domainNames, 'notes'];
      await pushFile(`${base}-risk-of-bias.csv`, toCsv([biasHeaders, ...tables.bias.map(row => biasHeaders.map(key => row[key] ?? ''))]));
    }
  }
  return { reviewId: review.id, files, prisma: view(review).prisma };
}

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { getPaper } from './paper-library.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, stringArray } from './util.js';

const RELATIONS = ['supports', 'contradicts', 'neutral', 'unclear'];
const STRENGTHS = ['low', 'moderate', 'high'];
function fileOf(root) { return path.join(storeDir(root, 'evidence'), 'evidence.json'); }
function empty() { return { version: 1, updatedAt: null, records: [] }; }
async function load(root) { const data = await readJsonFile(fileOf(root), empty); if (!data || !Array.isArray(data.records)) fail('STORE_CORRUPT', 'evidence/evidence.json must contain a records array.'); return data; }
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(fileOf(root), data); }

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) { if (required) fail('INVALID_INPUT', `${field} is required.`); return ''; }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim(); if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`); return text;
}
function enumOf(value, field, allowed, fallback) { const v = value === undefined ? fallback : value; if (!allowed.includes(v)) fail('INVALID_INPUT', `${field} must be one of: ${allowed.join(', ')}.`); return v; }
function normalizeText(value) { return String(value || '').toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim(); }

async function verifyAgainstLocalText(root, paperId, quote) {
  if (!paperId) return { verified: false, verification: { method: 'none', found: false, note: 'No local paper linked; quote could not be checked against a local text index.' } };
  const paper = await getPaper(root, paperId);
  if (!paper.textFile) return { verified: false, verification: { method: 'none', found: false, note: 'The linked paper has no text index yet; run research_download/indexText or ingest to enable quote verification.' } };
  let text; try { text = await readFile(path.resolve(root, paper.textFile), 'utf8'); } catch { return { verified: false, verification: { method: 'local-text', found: false, note: 'The linked paper text index is missing; quote was not checked.' } }; }
  const wanted = normalizeText(quote), hay = normalizeText(text);
  if (hay.includes(wanted)) return { verified: true, verification: { method: 'local-text', found: true, note: 'Quote found verbatim in the local text index (whitespace/case normalized); page number still requires human confirmation.' } };
  const compactHay = hay.replace(/\s+/g, ''), compactWanted = wanted.replace(/\s+/g, '');
  if (compactWanted.length >= 8 && compactHay.includes(compactWanted)) return { verified: true, verification: { method: 'local-text-whitespace-insensitive', found: true, note: 'Quote found in the local text after ignoring whitespace; verify page and punctuation against the PDF.' } };
  return { verified: false, verification: { method: 'local-text', found: false, note: 'Quote not found in the local text index; it may be a paraphrase, a PDF extraction gap, a different edition, or unsupported by this source.' } };
}

function publicRecord(record) { return record; }
function locate(data, id) { const record = data.records.find(item => item.id === id); if (!record) fail('NOT_FOUND', `No evidence record ${id}.`); return record; }

export async function addEvidence(root, input = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root);
    const paperId = textOf(input.paperId, 'paperId', 500);
    const paper = paperId ? await getPaper(root, paperId) : null;
    const source = textOf(input.source, 'source', 2000) || (paper ? paper.title : '');
    if (!source) fail('INVALID_INPUT', 'Provide source or a paperId linked to a local paper.');
    const quote = textOf(input.quote, 'quote', 10000, { required: true });
    const relation = enumOf(input.relation, 'relation', RELATIONS, 'unclear');
    const strength = enumOf(input.strength, 'strength', STRENGTHS, 'moderate');
    let verified = false, verification = { method: 'none', found: false, note: 'Not checked against local text.' };
    if (input.verify === true) ({ verified, verification } = await verifyAgainstLocalText(root, paperId, quote));
    const now = new Date().toISOString();
    const record = {
      id: randomId('evd'), paperId, source, quote, locator: textOf(input.locator, 'locator', 500), page: input.page === undefined || input.page === null ? null : optionalInteger(input.page, 'page', { min: 0, max: 100000 }),
      relation, strength, claimId: textOf(input.claimId, 'claimId', 200), projectId: textOf(input.projectId, 'projectId', 200), tags: stringArray(input.tags || [], 'tags', { max: 30, itemMax: 80 }),
      aiDistilled: input.aiDistilled === true, limitations: textOf(input.limitations, 'limitations', 5000), notes: textOf(input.notes, 'notes', 10000), verified, verification, createdAt: now, updatedAt: now,
    };
    data.records.push(record); await save(root, data);
    return { evidence: publicRecord(record), total: data.records.length };
  });
}

export async function listEvidence(root, { projectId, paperId, claimId, relation, tag, query = '', limit = 100 } = {}) {
  const data = await load(root); const needle = String(query || '').toLowerCase();
  const rows = data.records.filter(record => (!projectId || record.projectId === projectId) && (!paperId || record.paperId === paperId) && (!claimId || record.claimId === claimId) && (!relation || record.relation === relation) && (!tag || record.tags.some(item => item.toLowerCase() === String(tag).toLowerCase())) && (!needle || [record.quote, record.source, record.locator, record.notes, record.limitations].join(' ').toLowerCase().includes(needle))).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 }));
  return { total: rows.length, records: rows };
}

export async function getEvidence(root, id) { return { evidence: locate(await load(root), requireString(id, 'evidenceId', { max: 200 })) }; }

export async function updateEvidence(root, id, patch = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const record = locate(data, requireString(id, 'evidenceId', { max: 200 }));
    for (const [field, max] of [['quote', 10000], ['source', 2000], ['locator', 500], ['claimId', 200], ['projectId', 200], ['limitations', 5000], ['notes', 10000]]) if (patch[field] !== undefined) record[field] = textOf(patch[field], field, max, { required: field === 'quote' });
    if (patch.page !== undefined) record.page = patch.page === null ? null : optionalInteger(patch.page, 'page', { min: 0, max: 100000 });
    if (patch.relation !== undefined) record.relation = enumOf(patch.relation, 'relation', RELATIONS);
    if (patch.strength !== undefined) record.strength = enumOf(patch.strength, 'strength', STRENGTHS);
    if (patch.tags !== undefined) record.tags = stringArray(patch.tags, 'tags', { max: 30, itemMax: 80 });
    if (patch.aiDistilled !== undefined) record.aiDistilled = patch.aiDistilled === true;
    if (patch.paperId !== undefined) { record.paperId = textOf(patch.paperId, 'paperId', 500); if (record.paperId) await getPaper(root, record.paperId); }
    record.updatedAt = new Date().toISOString();
    if (patch.verify === true) ({ verified: record.verified, verification: record.verification } = await verifyAgainstLocalText(root, record.paperId, record.quote));
    await save(root, data); return { evidence: publicRecord(record) };
  });
}

export async function verifyEvidence(root, args = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const targets = args.evidenceId ? [locate(data, requireString(args.evidenceId, 'evidenceId', { max: 200 }))] : data.records.filter(record => !args.paperId || record.paperId === args.paperId);
    if (args.evidenceId === undefined && !targets.length) fail('NOT_FOUND', 'No evidence records match the verification scope.');
    for (const record of targets) { const result = await verifyAgainstLocalText(root, record.paperId, record.quote); record.verified = result.verified; record.verification = result.verification; record.updatedAt = new Date().toISOString(); }
    await save(root, data); return { checked: targets.length, verified: targets.filter(record => record.verified).length, unverified: targets.filter(record => !record.verified).length, records: targets };
  });
}

export async function deleteEvidence(root, id) {
  const file = fileOf(root);
  return withFileLock(file, async () => { const data = await load(root); const index = data.records.findIndex(record => record.id === requireString(id, 'evidenceId', { max: 200 })); if (index < 0) fail('NOT_FOUND', `No evidence record ${id}.`); const [removed] = data.records.splice(index, 1); await save(root, data); return { removed, total: data.records.length }; });
}

export async function evidenceSummary(root) {
  const data = await load(root); const byRelation = Object.fromEntries(RELATIONS.map(relation => [relation, data.records.filter(record => record.relation === relation).length]));
  return { total: data.records.length, byRelation, verified: data.records.filter(record => record.verified).length, unverified: data.records.filter(record => !record.verified).length, aiDistilled: data.records.filter(record => record.aiDistilled).length };
}

function csvCell(value) { const text = value === undefined || value === null ? '' : String(value); return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text; }
export async function exportEvidence(root, args = {}) {
  const format = args.format || 'markdown'; if (!['markdown', 'json', 'csv'].includes(format)) fail('INVALID_INPUT', 'format must be markdown, json or csv.');
  const listed = await listEvidence(root, { projectId: args.projectId, paperId: args.paperId, claimId: args.claimId, relation: args.relation, tag: args.tag, query: args.query, limit: 500 });
  if (!listed.records.length) fail('NOT_FOUND', 'No evidence records match the export filters.');
  const columns = ['id', 'source', 'paperId', 'quote', 'locator', 'page', 'relation', 'strength', 'verified', 'aiDistilled', 'limitations', 'claimId', 'projectId', 'tags', 'notes', 'updatedAt'];
  let ext, content;
  if (format === 'json') { ext = 'json'; content = `${JSON.stringify({ exportedAt: new Date().toISOString(), summary: await evidenceSummary(root), records: listed.records }, null, 2)}\n`; }
  else if (format === 'csv') { ext = 'csv'; content = `${columns.map(csvCell).join(',')}\n${listed.records.map(record => columns.map(column => csvCell(Array.isArray(record[column]) ? record[column].join('; ') : record[column])).join(',')).join('\n')}\n`; }
  else { ext = 'md'; content = `# Evidence ledger\n\nExported: ${new Date().toISOString()}\nRecords: ${listed.records.length}\n\n${listed.records.map(record => `## ${record.id} · ${record.relation} (${record.strength})\n\n- Source: ${record.source}${record.paperId ? ` (\`${record.paperId}\`)` : ''}\n- Locator: ${record.locator || 'not recorded'}${record.page !== null ? `; page ${record.page}` : ''}\n- Verified: ${record.verified ? 'yes' : 'no'} — ${record.verification?.note || ''}\n- AI-distilled: ${record.aiDistilled ? 'yes' : 'no'}\n- Limitations: ${record.limitations || 'none recorded'}\n\n> ${String(record.quote).replace(/\n/g, ' ')}\n\n${record.notes ? `Notes: ${record.notes}\n\n` : ''}`).join('')}`; }
  const abs = args.output ? ensureUnder(root, path.resolve(root, requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|json|csv)$/i, '') + `.${ext}`)) : path.resolve(root, `.research-suite/evidence/exports/evidence-${new Date().toISOString().replace(/[:.]/g, '-')}.${ext}`);
  await mkdir(path.dirname(abs), { recursive: true }); await writeFile(abs, content, 'utf8');
  return { format, count: listed.records.length, path: path.relative(root, abs).replaceAll('\\', '/'), bytes: Buffer.byteLength(content, 'utf8'), caveat: 'Local researcher-entered evidence; verified means the quote was found in a local text index, not that the claim is true or the source quality is sufficient.' };
}

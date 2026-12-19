import { spawn } from 'node:child_process';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail } from './errors.js';
import { candidatePython } from './extract.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCX_SCRIPT = path.join(HERE, '..', 'scripts', 'export_manuscript.py');
const TYPES = ['grant', 'project', 'thesis', 'other'];
const STATUSES = ['idea', 'draft', 'internal_review', 'submitted', 'funded', 'rejected', 'archived'];
const DEFAULT_SECTIONS = ['摘要', '研究背景与意义', '研究目标', '研究内容与方法', '创新点', '年度计划与时间线', '预期成果', '风险与应对', '经费预算', '参考文献'];
function fileOf(root) { return path.join(storeDir(root, 'proposals'), 'proposals.json'); }
function empty() { return { version: 1, updatedAt: null, proposals: [] }; }
async function load(root) { const data = await readJsonFile(fileOf(root), empty); if (!data || !Array.isArray(data.proposals)) fail('STORE_CORRUPT', 'proposals/proposals.json must contain a proposals array.'); return data; }
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(fileOf(root), data); }
function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) { if (required) fail('INVALID_INPUT', `${field} is required.`); return ''; }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`); const text = value.trim(); if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`); if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`); return text;
}
function enumOf(value, field, allowed, fallback) { const v = value === undefined ? fallback : value; if (!allowed.includes(v)) fail('INVALID_INPUT', `${field} must be one of: ${allowed.join(', ')}.`); return v; }
function normalizeSections(value) {
  if (value === undefined || value === null) return DEFAULT_SECTIONS.map(title => ({ id: randomId('ps'), title, content: '' }));
  if (!Array.isArray(value)) fail('INVALID_INPUT', 'sections must be an array of {title, content}.'); if (value.length > 80) fail('INVALID_INPUT', 'At most 80 sections are allowed.');
  return value.map((item, index) => { if (!item || typeof item !== 'object') fail('INVALID_INPUT', `sections[${index}] must be an object.`); return { id: randomId('ps'), title: textOf(item.title, `sections[${index}].title`, 500, { required: true }), content: textOf(item.content, `sections[${index}].content`, 100000) }; });
}
function locate(data, id) { const proposal = data.proposals.find(item => item.id === id); if (!proposal) fail('NOT_FOUND', `No proposal ${id}.`); return proposal; }
function view(proposal) { return { ...proposal, sectionCount: proposal.sections.length, wordCount: proposal.sections.reduce((sum, section) => sum + String(section.content || '').split(/\s+/).filter(Boolean).length, 0) + String(proposal.summary || '').split(/\s+/).filter(Boolean).length }; }
function applyMeta(proposal, input) {
  for (const [field, max] of [['title', 500], ['subtitle', 1000], ['funder', 500], ['call', 500], ['deadline', 100], ['amount', 200], ['duration', 200], ['summary', 50000], ['notes', 50000], ['projectId', 200], ['designId', 200]]) if (input[field] !== undefined) proposal[field] = textOf(input[field], field, max, { required: field === 'title' });
  if (input.type !== undefined) proposal.type = enumOf(input.type, 'type', TYPES);
  if (input.status !== undefined) proposal.status = enumOf(input.status, 'status', STATUSES);
  if (input.keywords !== undefined) proposal.keywords = stringArray(input.keywords, 'keywords', { max: 100, itemMax: 100 });
}

export async function createProposal(root, input = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const now = new Date().toISOString();
    const proposal = { id: randomId('proposal'), title: textOf(input.title, 'title', 500, { required: true }), subtitle: '', type: enumOf(input.type, 'type', TYPES, 'grant'), status: enumOf(input.status, 'status', STATUSES, 'draft'), funder: '', call: '', deadline: '', amount: '', duration: '', projectId: '', designId: '', summary: '', keywords: [], notes: '', sections: normalizeSections(input.sections), createdAt: now, updatedAt: now };
    applyMeta(proposal, input); data.proposals.push(proposal); await save(root, data); return { proposal: view(proposal), total: data.proposals.length };
  });
}
export async function getProposal(root, id) { return { proposal: view(locate(await load(root), requireString(id, 'proposalId', { max: 200 }))) }; }
export async function listProposals(root, { query = '', projectId, status, limit = 100 } = {}) {
  const data = await load(root); const needle = String(query || '').toLowerCase();
  const rows = data.proposals.filter(item => (!projectId || item.projectId === projectId) && (!status || item.status === status) && (!needle || [item.title, item.subtitle, item.funder, item.call, item.summary, item.notes, ...item.sections.map(section => `${section.title} ${section.content}`)].join(' ').toLowerCase().includes(needle))).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, proposals: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 })).map(view) };
}
export async function updateProposal(root, id, patch = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => { const data = await load(root); const proposal = locate(data, requireString(id, 'proposalId', { max: 200 })); applyMeta(proposal, patch); proposal.updatedAt = new Date().toISOString(); await save(root, data); return { proposal: view(proposal) }; });
}
export async function upsertProposalSection(root, id, input = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const proposal = locate(data, requireString(id, 'proposalId', { max: 200 }));
    let section = input.sectionId ? proposal.sections.find(item => item.id === input.sectionId) : null;
    if (!section && !input.sectionId && input.title) section = proposal.sections.find(item => item.title.toLowerCase() === String(input.title).trim().toLowerCase());
    if (!section) { section = { id: randomId('ps'), title: textOf(input.title, 'title', 500, { required: true }), content: textOf(input.content, 'content', 100000) }; const position = input.position === undefined ? proposal.sections.length + 1 : optionalInteger(input.position, 'position', { min: 1, max: proposal.sections.length + 1 }); proposal.sections.splice(position - 1, 0, section); }
    else { if (input.title !== undefined) section.title = textOf(input.title, 'title', 500, { required: true }); if (input.content !== undefined) section.content = textOf(input.content, 'content', 100000); }
    proposal.updatedAt = new Date().toISOString(); await save(root, data); return { proposal: view(proposal), section };
  });
}
export async function deleteProposalSection(root, id, sectionId) {
  const file = fileOf(root);
  return withFileLock(file, async () => { const data = await load(root); const proposal = locate(data, requireString(id, 'proposalId', { max: 200 })); const index = proposal.sections.findIndex(item => item.id === sectionId); if (index < 0) fail('NOT_FOUND', `No proposal section ${sectionId}.`); const [removed] = proposal.sections.splice(index, 1); proposal.updatedAt = new Date().toISOString(); await save(root, data); return { removed, proposal: view(proposal) }; });
}
export async function preflightProposal(root, id) {
  const proposal = (await getProposal(root, id)).proposal; const checks = [];
  if (!proposal.summary?.trim()) checks.push({ code: 'MISSING_SUMMARY', severity: 'warning', message: 'No brief summary has been written.' });
  for (const section of proposal.sections) {
    if (!section.content?.trim()) checks.push({ code: 'EMPTY_SECTION', severity: 'warning', message: `Section ${section.title} is empty.`, sectionId: section.id });
    for (const match of section.content.matchAll(/(TODO|TBD|FIXME|\bXXX\b|\[\s*(?:insert|placeholder|待补|待填)[^\]]*\])/gi)) checks.push({ code: 'PLACEHOLDER', severity: 'error', message: `Unresolved placeholder ${match[0]} in ${section.title}.`, sectionId: section.id });
  }
  if (!proposal.funder && !proposal.call) checks.push({ code: 'MISSING_CALL', severity: 'warning', message: 'Funder/call is not recorded.' });
  if (!proposal.deadline) checks.push({ code: 'MISSING_DEADLINE', severity: 'warning', message: 'Deadline is not recorded.' });
  return { proposalId: id, ready: !checks.some(check => check.severity === 'error'), issueCount: checks.length, checks, sectionCount: proposal.sections.length, wordCount: proposal.wordCount };
}

function markdownProposal(proposal) {
  const lines = [`# ${proposal.title}`, ''];
  if (proposal.subtitle) lines.push(`## ${proposal.subtitle}`, '');
  for (const [label, value] of [['Type', proposal.type], ['Status', proposal.status], ['Funder', proposal.funder], ['Call', proposal.call], ['Deadline', proposal.deadline], ['Amount', proposal.amount], ['Duration', proposal.duration]]) if (value) lines.push(`- **${label}:** ${value}`);
  if (proposal.keywords?.length) lines.push(`- **Keywords:** ${proposal.keywords.join(', ')}`); lines.push('', '## Summary', '', proposal.summary || '_No summary._', '');
  for (const section of proposal.sections) lines.push(`## ${section.title}`, '', section.content || '_Empty._', '');
  if (proposal.notes) lines.push('## Internal notes', '', proposal.notes, '');
  lines.push('_Draft proposal generated from local records. Confirm eligibility, budget rules and deadlines with the funder; no external submission was made._', ''); return lines.join('\n');
}
function runDocx(request, { config = {}, signal, timeoutMs = 120000 } = {}) {
  const python = candidatePython(config);
  return new Promise((resolve, reject) => {
    let child; try { child = spawn(python, [DOCX_SCRIPT], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } }); } catch (error) { reject(error); return; }
    const out = [], err = []; let timedOut = false; const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    if (signal) signal.addEventListener('abort', () => child.kill(), { once: true });
    child.stdout.on('data', chunk => out.push(chunk)); child.stderr.on('data', chunk => { if (err.length < 60) err.push(chunk); });
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => { clearTimeout(timer); try { if (timedOut) throw Object.assign(new Error('Proposal export exceeded its time limit.'), { code: 'TIMEOUT' }); const parsed = JSON.parse(Buffer.concat(out).toString('utf8').trim()); if (!parsed.ok) throw Object.assign(new Error(parsed.error?.message || 'Proposal export failed.'), { code: parsed.error?.code || 'PROPOSAL_EXPORT_FAILED' }); resolve(parsed.result); } catch (error) { reject(error); } });
    child.stdin.on('error', () => {}); child.stdin.end(JSON.stringify(request), 'utf8');
  });
}
export async function exportProposal(root, id, args = {}, { config = {}, signal } = {}) {
  const proposal = (await getProposal(root, id)).proposal; const format = args.format || 'markdown'; if (!['markdown', 'docx'].includes(format)) fail('INVALID_INPUT', 'format must be markdown or docx.');
  const ext = format === 'docx' ? 'docx' : 'md'; const raw = args.output ? requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|docx)$/i, '') : `.research-suite/proposals/exports/${slugify(proposal.title, 'proposal', 48)}-${proposal.status}`;
  const abs = ensureUnder(root, path.resolve(root, `${raw}.${ext}`)); await mkdir(path.dirname(abs), { recursive: true });
  if (format === 'markdown') await writeFile(abs, markdownProposal(proposal), 'utf8');
  else await runDocx({ output: abs, title: proposal.title, subtitle: proposal.subtitle, authors: proposal.funder ? [proposal.funder] : [], abstract: proposal.summary, keywords: proposal.keywords, venue: [proposal.call, proposal.deadline].filter(Boolean).join(' · '), sections: proposal.sections.map(section => ({ title: section.title, content: section.content })), references: [] }, { config, signal });
  return { format, path: path.relative(root, abs).replaceAll('\\', '/'), bytes: (await stat(abs)).size, proposalId: id, note: 'Draft export only; no external submission was made.' };
}

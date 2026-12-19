import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { getProject } from './workspace.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const STATUSES = ['draft', 'active', 'completed', 'archived'];
function fileOf(root) { return path.join(storeDir(root, 'protocols'), 'protocols.json'); }
function empty() { return { version: 1, updatedAt: null, protocols: [] }; }
async function load(root) { const data = await readJsonFile(fileOf(root), empty); if (!data || !Array.isArray(data.protocols)) fail('STORE_CORRUPT', 'protocols/protocols.json must contain a protocols array.'); return data; }
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(fileOf(root), data); }

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) { if (required) fail('INVALID_INPUT', `${field} is required.`); return ''; }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim(); if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`); if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`); return text;
}
function enumOf(value, field, allowed, fallback) { const v = value === undefined ? fallback : value; if (!allowed.includes(v)) fail('INVALID_INPUT', `${field} must be one of: ${allowed.join(', ')}.`); return v; }
function arrays(value, field, max = 100) { if (value === undefined || value === null) return []; if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) fail('INVALID_INPUT', `${field} must be an array of strings.`); return [...new Set(value.map(item => item.trim()).filter(Boolean))].slice(0, max); }
function snapshot(protocol) { return { title: protocol.title, status: protocol.status, objective: protocol.objective, hypothesis: protocol.hypothesis, materials: protocol.materials, steps: protocol.steps, parameters: protocol.parameters, notes: protocol.notes }; }
async function checkProject(root, id) { if (!id) return ''; await getProject(root, id); return id; }
function locate(data, id) { const protocol = data.protocols.find(item => item.id === id); if (!protocol) fail('NOT_FOUND', `No protocol ${id}.`); return protocol; }

export async function createProtocol(root, input = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const now = new Date().toISOString();
    const protocol = {
      id: randomId('protocol'), title: textOf(input.title, 'title', 500, { required: true }), projectId: await checkProject(root, textOf(input.projectId, 'projectId', 200)), designId: textOf(input.designId, 'designId', 200),
      status: enumOf(input.status, 'status', STATUSES, 'draft'), objective: textOf(input.objective, 'objective', 20000), hypothesis: textOf(input.hypothesis, 'hypothesis', 20000),
      materials: arrays(input.materials, 'materials', 200), steps: arrays(input.steps, 'steps', 200), parameters: input.parameters && typeof input.parameters === 'object' && !Array.isArray(input.parameters) ? input.parameters : {}, notes: textOf(input.notes, 'notes', 20000),
      version: 1, deviations: [], revisions: [], createdAt: now, updatedAt: now,
    };
    data.protocols.push(protocol); await save(root, data); return { protocol, total: data.protocols.length };
  });
}

export async function getProtocol(root, id) { return { protocol: locate(await load(root), requireString(id, 'protocolId', { max: 200 })) }; }
export async function listProtocols(root, { query = '', projectId, status, limit = 100 } = {}) {
  const data = await load(root); const needle = String(query || '').toLowerCase();
  const rows = data.protocols.filter(item => (!projectId || item.projectId === projectId) && (!status || item.status === status) && (!needle || [item.title, item.objective, item.hypothesis, item.notes, ...item.materials, ...item.steps].join(' ').toLowerCase().includes(needle))).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, protocols: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 })) };
}

export async function updateProtocol(root, id, patch = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const protocol = locate(data, requireString(id, 'protocolId', { max: 200 }));
    const before = snapshot(protocol);
    for (const [field, max] of [['title', 500], ['objective', 20000], ['hypothesis', 20000], ['notes', 20000], ['designId', 200]]) if (patch[field] !== undefined) protocol[field] = textOf(patch[field], field, max, { required: field === 'title' });
    if (patch.projectId !== undefined) protocol.projectId = await checkProject(root, textOf(patch.projectId, 'projectId', 200));
    if (patch.status !== undefined) protocol.status = enumOf(patch.status, 'status', STATUSES);
    if (patch.materials !== undefined) protocol.materials = arrays(patch.materials, 'materials', 200);
    if (patch.steps !== undefined) protocol.steps = arrays(patch.steps, 'steps', 200);
    if (patch.parameters !== undefined) { if (!patch.parameters || typeof patch.parameters !== 'object' || Array.isArray(patch.parameters)) fail('INVALID_INPUT', 'parameters must be an object.'); protocol.parameters = patch.parameters; }
    const now = new Date().toISOString(); protocol.revisions.unshift({ version: protocol.version, savedAt: now, note: textOf(patch.note || patch.revisionNote, 'note', 500), snapshot: before });
    protocol.revisions = protocol.revisions.slice(0, 50); protocol.version += 1; protocol.updatedAt = now;
    await save(root, data); return { protocol };
  });
}

export async function addDeviation(root, id, input = {}) {
  const file = fileOf(root);
  return withFileLock(file, async () => {
    const data = await load(root); const protocol = locate(data, requireString(id, 'protocolId', { max: 200 }));
    const deviation = { id: randomId('dev'), description: textOf(input.description, 'description', 10000, { required: true }), reason: textOf(input.reason, 'reason', 5000), impact: textOf(input.impact, 'impact', 5000), action: textOf(input.action, 'action', 5000), recordedBy: textOf(input.recordedBy, 'recordedBy', 300), occurredAt: textOf(input.occurredAt, 'occurredAt', 80) || new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString() };
    protocol.deviations.push(deviation); protocol.updatedAt = new Date().toISOString(); await save(root, data); return { deviation, protocolVersion: protocol.version, total: protocol.deviations.length };
  });
}

function exportText(protocol) {
  const lines = [`# Protocol: ${protocol.title}`, '', `Version: ${protocol.version} · Status: ${protocol.status} · Updated: ${protocol.updatedAt}`, ''];
  for (const [label, value] of [['Objective', protocol.objective], ['Hypothesis', protocol.hypothesis], ['Notes', protocol.notes]]) if (value) lines.push(`## ${label}`, '', value, '');
  if (protocol.parameters && Object.keys(protocol.parameters).length) lines.push('## Parameters', '', '```json', JSON.stringify(protocol.parameters, null, 2), '```', '');
  lines.push(`## Materials (${protocol.materials.length})`, '', ...(protocol.materials.length ? protocol.materials.map(item => `- ${item}`) : ['- None recorded.']), '');
  lines.push(`## Steps (${protocol.steps.length})`, '', ...(protocol.steps.length ? protocol.steps.map((item, index) => `${index + 1}. ${item}`) : ['1. None recorded.']), '');
  lines.push(`## Deviations (${protocol.deviations.length})`, '');
  if (!protocol.deviations.length) lines.push('No deviations recorded.');
  for (const item of protocol.deviations) lines.push(`- **${item.occurredAt}** — ${item.description}${item.reason ? `; reason: ${item.reason}` : ''}${item.impact ? `; impact: ${item.impact}` : ''}${item.action ? `; action: ${item.action}` : ''}${item.recordedBy ? `; recorded by: ${item.recordedBy}` : ''}`);
  lines.push('', `_Revision history: ${protocol.revisions.length} snapshot(s). Protocol records are local researcher-entered documents, not certified compliance records._`, '');
  return lines.join('\n');
}

export async function exportProtocol(root, id, args = {}) {
  const { protocol } = await getProtocol(root, id); const format = args.format || 'markdown'; if (!['markdown', 'json'].includes(format)) fail('INVALID_INPUT', 'format must be markdown or json.');
  const ext = format === 'json' ? 'json' : 'md'; const content = format === 'json' ? `${JSON.stringify(protocol, null, 2)}\n` : exportText(protocol);
  const raw = args.output ? requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|json)$/i, '') : `.research-suite/protocols/exports/${slugify(protocol.title, 'protocol', 48)}-v${protocol.version}`;
  const abs = ensureUnder(root, path.resolve(root, `${raw}.${ext}`)); await mkdir(path.dirname(abs), { recursive: true }); await writeFile(abs, content, 'utf8');
  return { format, path: path.relative(root, abs).replaceAll('\\', '/'), bytes: Buffer.byteLength(content, 'utf8'), version: protocol.version };
}

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { getProject, listLogs, listProjects } from './workspace.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const TASK_STATUSES = ['todo', 'doing', 'blocked', 'done'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const CREDIT_ROLES = [
  'conceptualization', 'data_curation', 'formal_analysis', 'funding_acquisition', 'investigation', 'methodology',
  'project_administration', 'resources', 'software', 'supervision', 'validation', 'visualization', 'writing_original_draft', 'writing_review_editing',
];
const ROLE_LABELS = {
  conceptualization: 'Conceptualization', data_curation: 'Data curation', formal_analysis: 'Formal analysis', funding_acquisition: 'Funding acquisition', investigation: 'Investigation',
  methodology: 'Methodology', project_administration: 'Project administration', resources: 'Resources', software: 'Software', supervision: 'Supervision', validation: 'Validation', visualization: 'Visualization',
  writing_original_draft: 'Writing – original draft', writing_review_editing: 'Writing – review & editing',
};

function registryFile(root) { return path.join(storeDir(root, 'lab'), 'lab.json'); }
function empty() { return { version: 1, updatedAt: null, tasks: [], decisions: [], failures: [], contributions: [] }; }

async function load(root) {
  const data = await readJsonFile(registryFile(root), empty);
  if (!data || !Array.isArray(data.tasks)) fail('STORE_CORRUPT', 'lab/lab.json must contain a tasks array.');
  for (const key of ['decisions', 'failures', 'contributions']) if (!Array.isArray(data[key])) data[key] = [];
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
function arrayOf(value, field, max = 100, itemMax = 1000) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  return [...new Set(value.map(item => item.trim()).filter(Boolean))].slice(0, max).map(item => item.slice(0, itemMax));
}
function enumOf(value, field, allowed, fallback) { const v = value === undefined ? fallback : value; if (!allowed.includes(v)) fail('INVALID_INPUT', `${field} must be one of: ${allowed.join(', ')}.`); return v; }
async function checkProject(root, id) { if (!id) return ''; await getProject(root, id); return id; }

export async function addTask(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const data = await load(root);
    const projectId = await checkProject(root, textOf(input.projectId, 'projectId', 200));
    const now = new Date().toISOString();
    const task = { id: randomId('task'), title: textOf(input.title, 'title', 500, { required: true }), projectId, owner: textOf(input.owner, 'owner', 300), due: textOf(input.due, 'due', 60), priority: enumOf(input.priority, 'priority', PRIORITIES, 'normal'), status: enumOf(input.status, 'status', TASK_STATUSES, 'todo'), notes: textOf(input.notes, 'notes', 10000), links: arrayOf(input.links, 'links', 30, 2000), createdAt: now, updatedAt: now };
    data.tasks.push(task); await save(root, data);
    return { task, total: data.tasks.length };
  });
}

export async function updateTask(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const data = await load(root);
    const task = data.tasks.find(item => item.id === requireString(id, 'taskId', { max: 200 }));
    if (!task) fail('NOT_FOUND', `No task ${id}.`);
    for (const [field, max] of [['title', 500], ['owner', 300], ['due', 60], ['notes', 10000]]) if (patch[field] !== undefined) task[field] = textOf(patch[field], field, max, { required: field === 'title' });
    if (patch.priority !== undefined) task.priority = enumOf(patch.priority, 'priority', PRIORITIES);
    if (patch.status !== undefined) task.status = enumOf(patch.status, 'status', TASK_STATUSES);
    if (patch.projectId !== undefined) task.projectId = await checkProject(root, textOf(patch.projectId, 'projectId', 200));
    if (patch.links !== undefined) task.links = arrayOf(patch.links, 'links', 30, 2000);
    task.updatedAt = new Date().toISOString(); await save(root, data);
    return { task };
  });
}

export async function listTasks(root, { projectId, status, owner, limit = 100 } = {}) {
  const data = await load(root);
  const rows = data.tasks.filter(task => (!projectId || task.projectId === projectId) && (!status || task.status === status) && (!owner || task.owner.toLowerCase() === String(owner).toLowerCase())).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 }));
  return { total: rows.length, tasks: rows };
}

export async function addDecision(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const data = await load(root);
    const decision = { id: randomId('dec'), projectId: await checkProject(root, textOf(input.projectId, 'projectId', 200)), title: textOf(input.title, 'title', 500, { required: true }), rationale: textOf(input.rationale, 'rationale', 20000, { required: true }), alternatives: arrayOf(input.alternatives, 'alternatives', 30, 2000), impact: textOf(input.impact, 'impact', 10000), decidedBy: textOf(input.decidedBy, 'decidedBy', 500), date: textOf(input.date, 'date', 60) || new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString() };
    data.decisions.push(decision); await save(root, data);
    return { decision, total: data.decisions.length };
  });
}

export async function addFailure(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const data = await load(root);
    const failure = { id: randomId('fail'), projectId: await checkProject(root, textOf(input.projectId, 'projectId', 200)), title: textOf(input.title, 'title', 500, { required: true }), whatTried: textOf(input.whatTried, 'whatTried', 20000), symptom: textOf(input.symptom, 'symptom', 10000), cause: textOf(input.cause, 'cause', 10000), resolution: textOf(input.resolution, 'resolution', 10000), lesson: textOf(input.lesson, 'lesson', 10000), tags: arrayOf(input.tags, 'tags', 30, 80), createdAt: new Date().toISOString() };
    data.failures.push(failure); await save(root, data);
    return { failure, total: data.failures.length };
  });
}

export async function listDecisions(root, { projectId } = {}) {
  const data = await load(root);
  const decisions = data.decisions
    .filter(item => !projectId || item.projectId === projectId)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return { total: decisions.length, decisions };
}

export async function listFailures(root, { projectId } = {}) {
  const data = await load(root);
  const failures = data.failures
    .filter(item => !projectId || item.projectId === projectId)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return { total: failures.length, failures };
}

function taskLine(task) { return `- [${task.status}] **${task.title}** — owner: ${task.owner || 'unassigned'}; due: ${task.due || '—'}; priority: ${task.priority}${task.notes ? `; notes: ${task.notes.replace(/\s+/g, ' ').slice(0, 500)}` : ''}`; }

export async function generateHandoff(root, args = {}) {
  const registry = await load(root);
  const projectId = textOf(args.projectId, 'projectId', 200);
  let project = null;
  if (projectId) project = await getProject(root, projectId);
  const projects = projectId ? [project] : await listProjects(root, { limit: 100 });
  const projectsById = new Map(projects.map(item => [item.id, item]));
  const tasks = registry.tasks.filter(task => !projectId || task.projectId === projectId);
  const decisions = registry.decisions.filter(item => !projectId || item.projectId === projectId);
  const failures = registry.failures.filter(item => !projectId || item.projectId === projectId);
  const logs = await listLogs(root, { projectId: projectId || undefined, limit: 30 });
  const title = args.title ? requireString(args.title, 'title', { max: 500 }) : `${project ? project.title : 'Lab'} handoff`;
  const lines = [`# ${title}`, '', `Generated: ${new Date().toISOString()}`, '', '## Project context', ''];
  if (!projects.length) lines.push('- No projects registered in this workspace.');
  for (const item of projects) lines.push(`### ${item.title} (\`${item.id}\`)`, '', `- Status: ${item.status}`, `- Question: ${item.question || '—'}`, `- Target venue: ${item.targetVenue || '—'}`, `- Deadline: ${item.deadline || '—'}`, item.description ? `- Description: ${item.description}` : '', '');
  lines.push('## Open and blocked tasks', '', ...(tasks.filter(task => task.status !== 'done').length ? tasks.filter(task => task.status !== 'done').map(taskLine) : ['- No open tasks.']), '', '## Completed tasks', '', ...(tasks.filter(task => task.status === 'done').length ? tasks.filter(task => task.status === 'done').map(taskLine) : ['- No completed task records.']), '');
  lines.push('## Decisions', '', ...(decisions.length ? decisions.map(item => `- **${item.title}** (${item.date}) — rationale: ${item.rationale}${item.alternatives?.length ? ` | alternatives: ${item.alternatives.join('; ')}` : ''}${item.impact ? ` | impact: ${item.impact}` : ''}`) : ['- No decision records.']), '');
  lines.push('## Failures and lessons', '', ...(failures.length ? failures.map(item => `- **${item.title}** — tried: ${item.whatTried || '—'}; symptom: ${item.symptom || '—'}; cause: ${item.cause || '—'}; resolution: ${item.resolution || '—'}; lesson: ${item.lesson || '—'}`) : ['- No failure records.']), '');
  lines.push('## Recent project logs', '', ...(logs.length ? logs.map(log => `- ${log.createdAt || log.at || ''} · ${log.kind || 'log'} · ${log.title || ''}${log.content ? ` — ${String(log.content).replace(/\s+/g, ' ').slice(0, 350)}` : ''}`) : ['- No logs in this scope.']), '');
  lines.push('## Before you continue', '', '- Verify project status, datasets, notebook entries and artifact locations against the workspace.', '- Check unresolved claims and approvals before writing or sharing.', '- Record new decisions and failures as you work.', '', 'This handoff was generated from local workspace records; it may omit context that was never recorded.', '');
  const markdown = lines.join('\n');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  let output;
  if (args.output) { const raw = requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.md$/i, ''); output = `${ensureUnder(root, path.resolve(root, raw))}.md`; }
  else output = path.resolve(root, `.research-suite/lab/exports/${slugify(title, 'handoff', 48)}-${stamp}.md`);
  await mkdir(path.dirname(output), { recursive: true }); await writeFile(output, markdown, 'utf8');
  return { projectIds: projects.map(item => item.id), tasks: tasks.length, openTasks: tasks.filter(task => task.status !== 'done').length, decisions: decisions.length, failures: failures.length, logs: logs.length, handoffFile: path.relative(root, output).replaceAll('\\', '/') };
}

function normalizeContributors(value) {
  if (!Array.isArray(value) || !value.length) fail('INVALID_INPUT', 'contributors must be a non-empty array.');
  return value.slice(0, 100).map((item, index) => {
    if (!item || typeof item !== 'object') fail('INVALID_INPUT', `contributors[${index}] must be an object.`);
    const roles = arrayOf(item.roles, `contributors[${index}].roles`, 20, 80).map(role => role.toLowerCase().replace(/[-\s]+/g, '_'));
    for (const role of roles) if (!CREDIT_ROLES.includes(role)) fail('INVALID_INPUT', `contributors[${index}].roles contains unknown CRediT role ${role}.`);
    return { name: textOf(item.name, `contributors[${index}].name`, 300, { required: true }), roles, affiliation: textOf(item.affiliation, `contributors[${index}].affiliation`, 500), notes: textOf(item.notes, `contributors[${index}].notes`, 2000) };
  });
}

export async function setContributions(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const data = await load(root);
    const projectId = textOf(input.projectId, 'projectId', 200);
    const manuscriptId = textOf(input.manuscriptId, 'manuscriptId', 200);
    if (!projectId && !manuscriptId) fail('INVALID_INPUT', 'Provide projectId or manuscriptId for the contribution matrix.');
    if (projectId) await checkProject(root, projectId);
    const scope = projectId ? `project:${projectId}` : `manuscript:${manuscriptId}`;
    const contributors = normalizeContributors(input.contributors);
    const record = { id: data.contributions.find(item => item.scope === scope)?.id || randomId('contrib'), scope, projectId, manuscriptId, title: textOf(input.title, 'title', 700), contributors, updatedAt: new Date().toISOString() };
    data.contributions = data.contributions.filter(item => item.scope !== scope);
    data.contributions.push(record);
    await save(root, data);
    return { contribution: record, roles: CREDIT_ROLES };
  });
}

export async function listContributions(root, { projectId, manuscriptId } = {}) {
  const data = await load(root);
  const rows = data.contributions.filter(item => (!projectId || item.projectId === projectId) && (!manuscriptId || item.manuscriptId === manuscriptId));
  return { total: rows.length, contributions: rows };
}

export async function exportContributions(root, args = {}) {
  const data = await load(root);
  const rows = data.contributions.filter(item => (!args.projectId || item.projectId === args.projectId) && (!args.manuscriptId || item.manuscriptId === args.manuscriptId));
  if (!rows.length) fail('NOT_FOUND', 'No contribution matrix found for the requested scope.');
  const record = rows[rows.length - 1];
  const usedRoles = CREDIT_ROLES.filter(role => record.contributors.some(person => person.roles.includes(role)));
  const lines = [`# Author contributions${record.title ? `: ${record.title}` : ''}`, '', '| Contributor | ' + usedRoles.map(role => ROLE_LABELS[role]).join(' | ') + ' |', '| --- | ' + usedRoles.map(() => '---').join(' | ') + ' |'];
  for (const person of record.contributors) lines.push(`| ${person.name} | ${usedRoles.map(role => person.roles.includes(role) ? '✓' : '').join(' | ')} |`);
  lines.push('', '## CRediT statement', '');
  for (const role of usedRoles) lines.push(`- **${ROLE_LABELS[role]}:** ${record.contributors.filter(person => person.roles.includes(role)).map(person => person.name).join(', ')}`);
  lines.push('', 'Roles use the CRediT taxonomy. Confirm each contribution and any authorship/acknowledgement obligations with all contributors before submission.', '');
  const markdown = lines.join('\n');
  let base;
  if (args.output) { const raw = requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|json)$/i, ''); base = ensureUnder(root, path.resolve(root, raw)); }
  else base = path.resolve(root, `.research-suite/lab/exports/contributions-${slugify(record.title || record.scope, 'contribution', 48)}`);
  await mkdir(path.dirname(base), { recursive: true });
  const mdFile = `${base}.md`, jsonFile = `${base}.json`;
  await writeFile(mdFile, markdown, 'utf8'); await writeJsonFile(jsonFile, record);
  return { contributionId: record.id, files: [{ path: path.relative(root, mdFile).replaceAll('\\', '/'), format: 'markdown' }, { path: path.relative(root, jsonFile).replaceAll('\\', '/'), format: 'json' }], roles: usedRoles };
}

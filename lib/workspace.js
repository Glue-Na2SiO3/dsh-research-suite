import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fail } from './errors.js';
import { appendLineFile, readJsonFile, withFileLock, writeJsonFile } from './store.js';
import {
  cleanText,
  isPlainObject,
  oneLine,
  optionalInteger,
  randomId,
  requireString,
  slugify,
  stringArray,
} from './util.js';

const PROJECT_STATUSES = ['planning', 'active', 'paused', 'completed', 'archived'];
const LOG_KINDS = ['note', 'decision', 'experiment', 'reading', 'meeting', 'idea', 'todo', 'result', 'error'];
const CLAIM_STATUSES = ['hypothesis', 'supported', 'contested', 'refuted'];
const EXPERIMENT_STATUSES = ['planned', 'running', 'completed', 'failed', 'abandoned'];

export const RESEARCH_ENUMS = Object.freeze({
  PROJECT_STATUSES,
  LOG_KINDS,
  CLAIM_STATUSES,
  EXPERIMENT_STATUSES,
});

function stateFile(root) {
  return path.join(root, '.research-suite', 'state.json');
}

function logsFile(root) {
  return path.join(root, '.research-suite', 'logs.jsonl');
}

function emptyState() {
  return { version: 1, updatedAt: null, projects: [], claims: [], experiments: [] };
}

async function loadState(root) {
  const state = await readJsonFile(stateFile(root), emptyState);
  if (!state || !Array.isArray(state.projects) || !Array.isArray(state.claims) || !Array.isArray(state.experiments)) {
    fail('STORE_CORRUPT', 'state.json has an unsupported shape.');
  }
  return state;
}

async function saveState(root, state) {
  state.version = 1;
  state.updatedAt = new Date().toISOString();
  await writeJsonFile(stateFile(root), state);
}

function validateEnum(value, field, allowed, fallback) {
  if (value === undefined && fallback !== undefined) return fallback;
  if (typeof value !== 'string' || !allowed.includes(value)) fail('INVALID_INPUT', `${field} must be one of: ${allowed.join(', ')}.`);
  return value;
}

function validateTags(tags) {
  if (tags === undefined) return [];
  return stringArray(tags, 'tags', { min: 0, max: 30, itemMax: 60, unique: true });
}

function validateId(value, field = 'id') {
  return requireString(value, field, { min: 1, max: 100 }).replace(/[^a-zA-Z0-9_.:-]/g, '-');
}

function touch(record) {
  return { ...record, updatedAt: new Date().toISOString() };
}

export async function createProject(root, args = {}) {
  const title = requireString(args.title, 'title', { min: 2, max: 300 });
  const providedId = args.id === undefined ? undefined : validateId(args.id, 'id');
  const id = providedId || `${slugify(title, 'project', 32)}-${Date.now().toString(36).slice(-5)}`;
  return withFileLock(stateFile(root), async () => {
    const state = await loadState(root);
    if (state.projects.some(project => project.id === id)) fail('PROJECT_EXISTS', `Project ${id} already exists.`);
    const now = new Date().toISOString();
    const project = {
      id,
      title,
      question: args.question === undefined ? '' : requireString(args.question, 'question', { min: 0, max: 2000, trim: true }),
      description: args.description === undefined ? '' : requireString(args.description, 'description', { max: 10000 }),
      field: args.field === undefined ? '' : requireString(args.field, 'field', { max: 200 }),
      targetVenue: args.targetVenue === undefined ? '' : requireString(args.targetVenue, 'targetVenue', { max: 300 }),
      deadline: args.deadline === undefined ? null : requireString(args.deadline, 'deadline', { min: 4, max: 40 }),
      status: validateEnum(args.status, 'status', PROJECT_STATUSES, 'planning'),
      tags: validateTags(args.tags),
      createdAt: now,
      updatedAt: now,
    };
    state.projects.push(project);
    await saveState(root, state);
    return project;
  });
}

export async function listProjects(root, { status, limit = 100 } = {}) {
  const n = optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 });
  const state = await loadState(root);
  return state.projects
    .filter(project => status === undefined || project.status === status)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, n);
}

export async function getProject(root, id) {
  validateId(id, 'projectId');
  const state = await loadState(root);
  const project = state.projects.find(item => item.id === id);
  if (!project) fail('NOT_FOUND', `Project ${id} was not found.`);
  return project;
}

const PROJECT_FIELDS = ['title', 'question', 'description', 'field', 'targetVenue', 'deadline', 'status', 'tags'];

export async function updateProject(root, id, patch = {}) {
  validateId(id, 'projectId');
  if (!isPlainObject(patch)) fail('INVALID_INPUT', 'patch must be an object.');
  return withFileLock(stateFile(root), async () => {
    const state = await loadState(root);
    const index = state.projects.findIndex(item => item.id === id);
    if (index < 0) fail('NOT_FOUND', `Project ${id} was not found.`);
    const next = { ...state.projects[index] };
    for (const field of PROJECT_FIELDS) {
      if (patch[field] === undefined) continue;
      if (field === 'tags') next.tags = validateTags(patch.tags);
      else if (field === 'status') next.status = validateEnum(patch.status, 'status', PROJECT_STATUSES);
      else if (field === 'title') next.title = requireString(patch.title, 'title', { min: 2, max: 300 });
      else next[field] = patch[field] === null ? null : requireString(patch[field], field, { min: 0, max: field === 'description' ? 10000 : 2000 });
    }
    state.projects[index] = touch(next);
    await saveState(root, state);
    return state.projects[index];
  });
}

export async function addLog(root, args = {}) {
  const title = requireString(args.title, 'title', { min: 2, max: 300 });
  const content = stringToText(args.content, 'content', { max: 50000, required: false });
  const kind = validateEnum(args.kind, 'kind', LOG_KINDS, 'note');
  const projectId = args.projectId === undefined ? undefined : validateId(args.projectId, 'projectId');
  if (projectId) await getProject(root, projectId);
  const entry = {
    id: randomId('log'),
    projectId: projectId || null,
    kind,
    title,
    content,
    tags: validateTags(args.tags),
    createdAt: new Date().toISOString(),
  };
  await withFileLock(logsFile(root), async () => {
    await appendLineFile(logsFile(root), JSON.stringify(entry));
  });
  return entry;
}

function stringToText(value, field, { max = 50000, required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) fail('INVALID_INPUT', `${field} is required.`);
    return '';
  }
  return requireString(value, field, { min: 0, max });
}

async function readLogs(root) {
  let raw;
  try {
    raw = await readFile(logsFile(root), 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    fail('STORE_READ_FAILED', `Could not read research logs: ${error.message}`);
  }
  const lines = raw.split(/\r?\n/).filter(line => line.trim());
  return lines.map((line, index) => {
    try { return JSON.parse(line); } catch (error) { fail('STORE_CORRUPT', `logs.jsonl line ${index + 1} is malformed JSON.`, { cause: error }); }
  });
}

export async function listLogs(root, { projectId, kind, limit = 20, offset = 0 } = {}) {
  const n = optionalInteger(limit, 'limit', { min: 1, max: 200, default: 20 });
  const start = optionalInteger(offset, 'offset', { min: 0, max: 100000, default: 0 });
  if (kind !== undefined) validateEnum(kind, 'kind', LOG_KINDS);
  const logs = await readLogs(root);
  return logs
    .filter(entry => (projectId === undefined || entry.projectId === projectId) && (kind === undefined || entry.kind === kind))
    .reverse()
    .slice(start, start + n);
}

export async function searchLogs(root, { query, projectId, kind, limit = 20 } = {}) {
  const n = optionalInteger(limit, 'limit', { min: 1, max: 100, default: 20 });
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) fail('INVALID_INPUT', 'query must be a non-empty search string.');
  if (kind !== undefined) validateEnum(kind, 'kind', LOG_KINDS);
  const logs = await readLogs(root);
  return logs
    .filter(entry => (projectId === undefined || entry.projectId === projectId) && (kind === undefined || entry.kind === kind))
    .map(entry => ({ entry, haystack: `${entry.title}\n${entry.content}\n${(entry.tags || []).join(' ')}`.toLowerCase() }))
    .filter(item => terms.every(term => item.haystack.includes(term)))
    .slice(-n)
    .reverse()
    .map(item => item.entry);
}

function normalizeEvidence(evidence) {
  if (evidence === undefined) return [];
  if (!Array.isArray(evidence) || evidence.length > 50) fail('INVALID_INPUT', 'evidence must be an array of at most 50 items.');
  return evidence.map((item, index) => {
    if (!isPlainObject(item)) fail('INVALID_INPUT', `evidence[${index}] must be an object.`);
    const stance = item.stance === undefined ? 'context' : item.stance;
    if (!['support', 'contra', 'context'].includes(stance)) fail('INVALID_INPUT', `evidence[${index}].stance must be support, contra or context.`);
    return {
      ...(item.sourceId === undefined ? {} : { sourceId: requireString(item.sourceId, `evidence[${index}].sourceId`, { max: 500 }) }),
      ...(item.quote === undefined ? {} : { quote: requireString(item.quote, `evidence[${index}].quote`, { max: 5000 }) }),
      ...(item.locator === undefined ? {} : { locator: requireString(item.locator, `evidence[${index}].locator`, { max: 300 }) }),
      stance,
    };
  });
}

export async function addClaim(root, args = {}) {
  const text = requireString(args.text, 'text', { min: 4, max: 5000 });
  const status = validateEnum(args.status, 'status', CLAIM_STATUSES, 'hypothesis');
  const confidence = optionalInteger(args.confidence, 'confidence', { min: 1, max: 5, default: 3 });
  const projectId = args.projectId === undefined ? undefined : validateId(args.projectId, 'projectId');
  if (projectId) await getProject(root, projectId);
  const claim = {
    id: randomId('claim'),
    projectId: projectId || null,
    text,
    status,
    confidence,
    evidence: normalizeEvidence(args.evidence),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return withFileLock(stateFile(root), async () => {
    const state = await loadState(root);
    state.claims.push(claim);
    await saveState(root, state);
    return claim;
  });
}

export async function updateClaim(root, id, patch = {}) {
  const claimId = requireString(id, 'claimId', { max: 200 });
  return withFileLock(stateFile(root), async () => {
    const state = await loadState(root);
    const claim = state.claims.find(item => item.id === claimId);
    if (!claim) fail('NOT_FOUND', `No claim with id ${JSON.stringify(claimId)}.`);
    if (patch.text !== undefined) claim.text = requireString(patch.text, 'text', { min: 4, max: 5000 });
    if (patch.status !== undefined) claim.status = validateEnum(patch.status, 'status', CLAIM_STATUSES);
    if (patch.confidence !== undefined) claim.confidence = optionalInteger(patch.confidence, 'confidence', { min: 1, max: 5 });
    if (patch.projectId !== undefined) {
      if (patch.projectId === '' || patch.projectId === null) claim.projectId = null;
      else { const projectId = validateId(patch.projectId, 'projectId'); await getProject(root, projectId); claim.projectId = projectId; }
    }
    claim.updatedAt = new Date().toISOString();
    await saveState(root, state);
    return claim;
  });
}

export async function listClaims(root, { projectId, status, limit = 100 } = {}) {
  const n = optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 });
  if (status !== undefined) validateEnum(status, 'status', CLAIM_STATUSES);
  const state = await loadState(root);
  return state.claims
    .filter(claim => (projectId === undefined || claim.projectId === projectId) && (status === undefined || claim.status === status))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, n);
}

export async function addExperiment(root, args = {}) {
  const title = requireString(args.title, 'title', { min: 2, max: 300 });
  const projectId = args.projectId === undefined ? undefined : validateId(args.projectId, 'projectId');
  if (projectId) await getProject(root, projectId);
  const now = new Date().toISOString();
  const experiment = {
    id: randomId('exp'),
    projectId: projectId || null,
    title,
    hypothesis: stringToText(args.hypothesis, 'hypothesis', { max: 10000 }),
    design: stringToText(args.design, 'design', { max: 20000 }),
    variables: args.variables === undefined ? [] : stringArray(args.variables, 'variables', { max: 50, itemMax: 500 }),
    metrics: args.metrics === undefined ? [] : stringArray(args.metrics, 'metrics', { max: 50, itemMax: 500 }),
    status: validateEnum(args.status, 'status', EXPERIMENT_STATUSES, 'planned'),
    results: stringToText(args.results, 'results', { max: 20000 }),
    conclusion: stringToText(args.conclusion, 'conclusion', { max: 10000 }),
    createdAt: now,
    updatedAt: now,
  };
  return withFileLock(stateFile(root), async () => {
    const state = await loadState(root);
    state.experiments.push(experiment);
    await saveState(root, state);
    return experiment;
  });
}

const EXPERIMENT_FIELDS = ['title', 'hypothesis', 'design', 'variables', 'metrics', 'status', 'results', 'conclusion'];

export async function updateExperiment(root, id, patch = {}) {
  const experimentId = validateId(id, 'experimentId');
  if (!isPlainObject(patch)) fail('INVALID_INPUT', 'patch must be an object.');
  return withFileLock(stateFile(root), async () => {
    const state = await loadState(root);
    const index = state.experiments.findIndex(experiment => experiment.id === experimentId);
    if (index < 0) fail('NOT_FOUND', `Experiment ${experimentId} was not found.`);
    const next = { ...state.experiments[index] };
    for (const field of EXPERIMENT_FIELDS) {
      if (patch[field] === undefined) continue;
      if (field === 'status') next.status = validateEnum(patch.status, 'status', EXPERIMENT_STATUSES);
      else if (field === 'variables' || field === 'metrics') next[field] = stringArray(patch[field], field, { max: 50, itemMax: 500 });
      else if (field === 'title') next.title = requireString(patch.title, 'title', { min: 2, max: 300 });
      else next[field] = stringToText(patch[field], field, { max: field === 'design' ? 20000 : 10000 });
    }
    state.experiments[index] = touch(next);
    await saveState(root, state);
    return state.experiments[index];
  });
}

export async function listExperiments(root, { projectId, status, limit = 100 } = {}) {
  const n = optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 });
  if (status !== undefined) validateEnum(status, 'status', EXPERIMENT_STATUSES);
  const state = await loadState(root);
  return state.experiments
    .filter(item => (projectId === undefined || item.projectId === projectId) && (status === undefined || item.status === status))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, n);
}

export function summarizeProject(project) {
  return `${project.id} — ${oneLine(project.title, 100)} [${project.status}]`;
}

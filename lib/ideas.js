import path from 'node:path';
import { fail } from './errors.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { optionalInteger, randomId, requireString, stringArray } from './util.js';

const STATUSES = ['seed', 'exploring', 'validated', 'parked', 'rejected'];
const METRIC_KEYS = ['novelty', 'impact', 'feasibility', 'dataReadiness', 'risk'];
const EDITABLE = ['title', 'question', 'hypothesis', 'motivation', 'method', 'alternativeApproach', 'requiredData', 'requiredResources', 'contributions', 'risks', 'competingHypotheses', 'keywords', 'tags', 'projectId', 'status'];

function ideasFile(root) {
  return path.join(storeDir(root, 'ideas'), 'ideas.json');
}

function empty() {
  return { version: 1, updatedAt: null, ideas: [] };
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

function arrayOf(value, field, max = 30, itemMax = 300) {
  if (value === undefined || value === null) return [];
  return stringArray(value, field, { max, itemMax });
}

function statusOf(value) {
  if (!STATUSES.includes(value)) fail('INVALID_INPUT', `status must be one of: ${STATUSES.join(', ')}.`);
  return value;
}

function normalizedMetrics(input, previous = {}) {
  const metrics = { ...previous };
  for (const key of METRIC_KEYS) {
    if (input && input[key] !== undefined) metrics[key] = optionalInteger(input[key], `metrics.${key}`, { min: 1, max: 5 });
  }
  const score = ['novelty', 'impact', 'feasibility', 'dataReadiness'].every(key => Number.isInteger(metrics[key]))
    ? Math.round((metrics.novelty * 0.25 + metrics.impact * 0.30 + metrics.feasibility * 0.25 + metrics.dataReadiness * 0.20) * 20 * 10) / 10
    : null;
  const risk = Number.isInteger(metrics.risk) ? metrics.risk : null;
  const recommendation = score === null ? 'unscored' : risk !== null && risk >= 4 ? 'park-or-de-risk' : score >= 70 ? 'prioritize' : score >= 45 ? 'explore' : 'park';
  return { metrics, score, recommendation };
}

async function load(root) {
  const data = await readJsonFile(ideasFile(root), empty);
  if (!data || !Array.isArray(data.ideas)) fail('STORE_CORRUPT', 'ideas/ideas.json must contain an ideas array.');
  return data;
}

async function save(root, store) {
  store.version = 1;
  store.updatedAt = new Date().toISOString();
  await writeJsonFile(ideasFile(root), store);
}

function ideaView(idea) {
  const scored = normalizedMetrics(idea.metrics || {}, idea.metrics || {});
  return { ...idea, metrics: scored.metrics, score: scored.score === null ? idea.score ?? null : scored.score, recommendation: scored.recommendation };
}

function find(store, id) {
  const idea = store.ideas.find(item => item.id === id);
  if (!idea) fail('NOT_FOUND', `No idea with id ${JSON.stringify(id)}.`);
  return idea;
}

function newIdea(input) {
  const title = textOf(input.title, 'title', 500, { required: true });
  return {
    id: randomId('idea'), title, question: textOf(input.question, 'question', 5000), hypothesis: textOf(input.hypothesis, 'hypothesis', 10000),
    motivation: textOf(input.motivation, 'motivation', 10000), method: textOf(input.method, 'method', 20000), alternativeApproach: textOf(input.alternativeApproach, 'alternativeApproach', 10000),
    requiredData: textOf(input.requiredData, 'requiredData', 10000), requiredResources: textOf(input.requiredResources, 'requiredResources', 10000),
    contributions: arrayOf(input.contributions, 'contributions'), risks: arrayOf(input.risks, 'risks'), competingHypotheses: arrayOf(input.competingHypotheses, 'competingHypotheses'),
    keywords: arrayOf(input.keywords, 'keywords', 30, 120), tags: arrayOf(input.tags, 'tags', 30, 80), projectId: textOf(input.projectId, 'projectId', 200),
    status: input.status === undefined ? 'seed' : statusOf(input.status), metrics: {}, score: null, recommendation: 'unscored', noveltyCheck: null, notes: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
}

export async function createIdea(root, input) {
  const file = ideasFile(root);
  return withFileLock(file, async () => {
    const store = await load(root);
    const idea = newIdea(input || {});
    store.ideas.push(idea);
    await save(root, store);
    return { idea: ideaView(idea), total: store.ideas.length };
  });
}

export async function getIdea(root, id) {
  const store = await load(root);
  return ideaView(find(store, requireString(id, 'ideaId', { max: 200 })));
}

export async function listIdeas(root, { query = '', status, tag, projectId, limit = 50 } = {}) {
  const store = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = store.ideas.map(ideaView).filter(idea => {
    if (status && idea.status !== status) return false;
    if (tag && !idea.tags.some(item => item.toLowerCase() === String(tag).toLowerCase())) return false;
    if (projectId && idea.projectId !== projectId) return false;
    if (!terms.length) return true;
    const haystack = [idea.title, idea.question, idea.hypothesis, idea.motivation, idea.method, idea.requiredData, ...idea.keywords, ...idea.tags, ...idea.contributions].join(' ').toLowerCase();
    return terms.every(term => haystack.includes(term));
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, ideas: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 50 })) };
}

export async function updateIdea(root, id, patch = {}) {
  const file = ideasFile(root);
  return withFileLock(file, async () => {
    const store = await load(root);
    const idea = find(store, requireString(id, 'ideaId', { max: 200 }));
    for (const field of EDITABLE) {
      if (patch[field] === undefined) continue;
      if (['title', 'question', 'hypothesis', 'motivation', 'method', 'alternativeApproach', 'requiredData', 'requiredResources', 'projectId'].includes(field)) {
        idea[field] = textOf(patch[field], field, field === 'title' ? 500 : field === 'method' ? 20000 : 10000, { required: field === 'title' });
      } else if (['contributions', 'risks', 'competingHypotheses', 'keywords', 'tags'].includes(field)) {
        idea[field] = arrayOf(patch[field], field, field === 'keywords' || field === 'tags' ? 30 : 100, field === 'tags' ? 80 : 300);
      } else if (field === 'status') idea.status = statusOf(patch.status);
    }
    if (patch.metrics && typeof patch.metrics === 'object') {
      const scored = normalizedMetrics(patch.metrics, idea.metrics || {});
      idea.metrics = scored.metrics; idea.score = scored.score; idea.recommendation = scored.recommendation;
    }
    if (patch.rationale !== undefined) idea.rationale = textOf(patch.rationale, 'rationale', 20000);
    idea.updatedAt = new Date().toISOString();
    await save(root, store);
    return { idea: ideaView(idea) };
  });
}

export async function scoreIdea(root, id, metrics, rationale = '') {
  return updateIdea(root, id, { metrics, rationale });
}

export async function recordNoveltyCheck(root, id, { query, external = [], local = [], sources = [], caveat } = {}) {
  const file = ideasFile(root);
  return withFileLock(file, async () => {
    const store = await load(root);
    const idea = find(store, requireString(id, 'ideaId', { max: 200 }));
    idea.noveltyCheck = {
      checkedAt: new Date().toISOString(), query: String(query || '').slice(0, 500), sources,
      external: external.slice(0, 12).map(item => ({ title: item.title, year: item.year ?? null, venue: item.venue || '', doi: item.doi || '', url: item.url || '', arxivId: item.arxivId || '', sources: item.sources || [] })),
      local: local.slice(0, 12).map(item => ({ id: item.id, title: item.title, year: item.year ?? null, note: item.note || 'Matched in the local library.' })),
      caveat: caveat || 'Assistive novelty scan only: it covers the reported sources and query, may miss related work, and is not a formal novelty determination or patent search.',
    };
    idea.updatedAt = new Date().toISOString();
    await save(root, store);
    return { idea: ideaView(idea), report: idea.noveltyCheck };
  });
}

export async function compareIdeas(root, ideaIds) {
  if (!Array.isArray(ideaIds) || ideaIds.length < 2) fail('INVALID_INPUT', 'Provide at least two ideaIds to compare.');
  if (ideaIds.length > 50) fail('INVALID_INPUT', 'At most 50 ideas can be compared.');
  const ideas = [];
  for (const id of [...new Set(ideaIds)]) ideas.push(await getIdea(root, requireString(id, 'ideaIds[]', { max: 200 })));
  if (ideas.length < 2) fail('INVALID_INPUT', 'Provide at least two distinct ideaIds to compare.');
  const rows = ideas.map(idea => ({ id: idea.id, title: idea.title, status: idea.status, metrics: idea.metrics || {}, score: idea.score ?? null, recommendation: idea.recommendation || 'unscored', hasNoveltyCheck: Boolean(idea.noveltyCheck), updatedAt: idea.updatedAt })).sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || String(a.title).localeCompare(String(b.title)));
  const metricNames = ['novelty', 'impact', 'feasibility', 'dataReadiness', 'risk'];
  const leaders = metricNames.map(metric => {
    const scored = rows.filter(row => Number.isFinite(row.metrics[metric]));
    if (!scored.length) return { metric, leader: null, value: null };
    const best = [...scored].sort((a, b) => metric === 'risk' ? a.metrics[metric] - b.metrics[metric] : b.metrics[metric] - a.metrics[metric])[0];
    return { metric, leader: best.id, leaderTitle: best.title, value: best.metrics[metric], lowerIsBetter: metric === 'risk' };
  });
  return { count: rows.length, rows, leaders, unscored: rows.filter(row => row.score === null).map(row => row.id), withoutNoveltyCheck: rows.filter(row => !row.hasNoveltyCheck).map(row => row.id), caveat: 'Comparison uses researcher-entered metrics only; risk is lower-is-better and other metrics are higher-is-better. A novelty check is assistive, not a formal novelty determination.' };
}

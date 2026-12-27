#!/usr/bin/env node
// Deterministic 1500-round researcher-workflow campaign.
// One round = several independent UI RPC probes against a seeded local workspace.
// Writes a JSON report; exit code is 1 when any valid probe fails or an invariant breaks.
import { mkdtemp, rm, writeFile, readFile, mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { addNote, addPaper } from '../lib/paper-library.js';
import { registerDataset } from '../lib/dataset.js';
import { addTask } from '../lib/lab.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OWNER = { principal: { kind: 'owner' } };
const SESSION = 'session-campaign-1500';
function envInteger(name, fallback, { min, max }) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  if (!/^\d+$/.test(raw)) throw new Error(`${name} must be a non-negative integer.`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(`${name} must be between ${min} and ${max}.`);
  return value;
}
const ROUNDS = envInteger('CAMPAIGN_ROUNDS', 1500, { min: 1, max: 100000 });
const SEED = envInteger('CAMPAIGN_SEED', 0x1500c0de, { min: 0, max: 0xffffffff });
const SLOW_MS = envInteger('CAMPAIGN_SLOW_MS', 2000, { min: 1, max: 3600000 });
const label = process.argv[2] || process.env.CAMPAIGN_LABEL || 'latest';

function ctxFor(root) {
  const session = { id: SESSION };
  return { get(name) {
    if (name === 'sessions') return { get: id => id === SESSION ? session : undefined };
    if (name === 'workingDirectory') return { get: () => root };
    return undefined;
  } };
}

function makeRng(seed) {
  let state = seed >>> 0;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 0x100000000; };
}

const STATUSES = ['todo', 'doing', 'blocked', 'done'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const rng = makeRng(SEED);
const pick = list => list[Math.floor(rng() * list.length)];

const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'dsh-research-campaign-1500-'));
const startedAt = new Date().toISOString();
const issues = [];
const stats = { label, rounds: ROUNDS, probes: 0, throws: 0, slow: 0, expectedRejections: 0, mutations: 0, byProbe: {}, errorCodes: {} };
let handler;
let seeded;

function issue(round, probe, kind, detail) { issues.push({ round, probe, kind, detail: String(detail).slice(0, 1200) }); }
function bump(map, key) { map[key] = (map[key] || 0) + 1; }

async function probe(round, name, payload, verify) {
  stats.probes++;
  bump(stats.byProbe, name);
  const t0 = performance.now();
  let result;
  try { result = await handler(name, { sessionId: SESSION, ...payload }, undefined, OWNER); }
  catch (error) { stats.throws++; issue(round, name, 'THREW', error?.stack || error); return null; }
  const ms = Math.round(performance.now() - t0);
  if (ms > SLOW_MS) { stats.slow++; issue(round, name, 'SLOW', `${ms}ms`); }
  try { JSON.stringify(result); } catch (error) { issue(round, name, 'NON_JSON', error?.message || error); return result; }
  if (!verify) return result;
  try { verify(result); } catch (error) { issue(round, name, 'INVARIANT', error?.message || error); }
  return result;
}
function expectOk(result) { if (!result?.ok) throw new Error(`expected ok, got ${JSON.stringify(result?.error || result)}`); }
function expectFail(result, code) {
  if (result?.ok) throw new Error('expected rejection but got ok');
  stats.expectedRejections++;
  if (code && result?.error?.code !== code) throw new Error(`expected ${code}, got ${result?.error?.code}`);
  if (result?.error?.code) bump(stats.errorCodes, result.error.code);
}
function expectArray(value) { if (!Array.isArray(value)) throw new Error('expected array'); return value; }

try {
  await mkdir(path.join(tempRoot, 'data'), { recursive: true });
  await writeFile(path.join(tempRoot, 'data', 'campaign.csv'), 'group,value\nA,1\nA,2\nB,3\nB,4\n', 'utf8');
  await writeFile(path.join(tempRoot, 'data', 'campaign.tsv'), 'group\tvalue\nA\t1\nA\t2\nB\t3\nB\t4\n', 'utf8');
  const p1 = await addPaper(tempRoot, { title: 'Campaign calibration paper', authors: ['Ada Lovelace'], year: 2024, venue: 'Campaign Notes', status: 'reading', tags: ['campaign', 'calibration'], favorite: true, doi: '10.1000/campaign.1' });
  const p2 = await addPaper(tempRoot, { title: 'Campaign baseline paper', authors: ['Alan Turing'], year: 1950, venue: 'Campaign Notes', status: 'unread', tags: ['baseline'] });
  const p3 = await addPaper(tempRoot, { title: 'Campaign retrieval paper', authors: ['Grace Hopper'], year: 2025, venue: 'Campaign Notes', status: 'read', tags: ['campaign', 'retrieval'] });
  await addNote(tempRoot, p1.paper.id, 'Campaign note for export.', { kind: 'reading', tags: ['campaign'] });
  await addNote(tempRoot, p2.paper.id, 'Second campaign note.', { kind: 'note' });
  await registerDataset(tempRoot, { title: 'Campaign measurements', path: 'data/campaign.csv', profile: true, license: 'CC0' });
  await registerDataset(tempRoot, { title: 'Campaign measurements TSV', path: 'data/campaign.tsv', profile: true });
  await addTask(tempRoot, { title: 'Campaign seeded task', owner: 'Ada', due: '2026-12-31', priority: 'high', status: 'todo', notes: 'Seed task.' });
  seeded = { papers: [p1.paper.id, p2.paper.id, p3.paper.id], notes: 2 };
  handler = createResearchUiRpcHandler(ctxFor(tempRoot));
  const coldInspectStart = performance.now();
  const coldInspect = await handler('chart.inspect', { sessionId: SESSION, path: 'data/campaign.csv' }, undefined, OWNER);
  stats.coldInspectMs = Math.round(performance.now() - coldInspectStart);
  if (!coldInspect?.ok) throw new Error(`chart warmup failed: ${JSON.stringify(coldInspect?.error || coldInspect)}`);
  const pkgVersion = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')).version;
  const customTaskIds = [];
  const customIdeaIds = [];
  const queries = ['', 'Campaign', 'calibration', 'retrieval', 'no-such-campaign-paper'];
  const statuses = [undefined, 'unread', 'reading', 'read'];
  const tags = [undefined, 'campaign', 'baseline', 'missing-tag'];
  const limits = [1, 2, 3, 10, 100];
  for (let round = 1; round <= ROUNDS; round++) {
    stats.rounds = round;
    const roll = rng();

    await probe(round, 'app.status', {}, r => { expectOk(r); if (r.value?.version !== pkgVersion) throw new Error(`version ${r.value?.version} != ${pkgVersion}`); });

    const query = pick(queries), status = pick(statuses), tag = pick(tags), limit = pick(limits);
    await probe(round, 'library', { query, ...(status ? { status } : {}), ...(tag ? { tag } : {}), limit }, r => {
      expectOk(r); const papers = expectArray(r.value?.papers);
      if (papers.length > limit) throw new Error(`limit ${limit} exceeded by ${papers.length}`);
      if (query === 'no-such-campaign-paper' && papers.length) throw new Error('impossible query returned papers');
      if (query === 'Campaign' && !status && !tag && papers.length === 0) throw new Error('known campaign query returned no papers');
      if (!Number.isFinite(r.value?.stats?.total)) throw new Error('stats.total missing');
      if (r.value?.papers?.some(p => typeof p.title !== 'string')) throw new Error('paper title missing');
    });

    await probe(round, 'workspace.overview', {}, r => {
      expectOk(r); for (const key of ['papers', 'knowledgeCards', 'evidence', 'protocols', 'proposals', 'manuscripts', 'figures', 'datasets', 'projects']) if (!Number.isFinite(r.value?.[key]) || r.value[key] < 0) throw new Error(`bad overview count ${key}`);
    });

    await probe(round, 'workspace.records', {}, r => {
      expectOk(r); for (const key of ['datasets', 'figures', 'protocols', 'reproductions', 'designs', 'experiments', 'projects', 'logs', 'claims', 'evidence', 'tasks', 'manuscripts', 'proposals', 'submissions', 'reports', 'ideas', 'papers']) expectArray(r.value?.[key]);
      if (r.value.papers.length < seeded.papers.length) throw new Error('seeded papers missing from records');
      if (!r.value.papers.some(p => p.title === 'Campaign calibration paper')) throw new Error('calibration paper missing');
    });

    if (roll < 0.8) {
      const paperId = pick(seeded.papers);
      const format = pick(['markdown', 'json']);
      await probe(round, 'notes.export', { paperId, format }, r => { expectOk(r); const text = JSON.stringify(r.value); if (!text || text.length < 2) throw new Error('empty export'); });
    }
    if (roll < 0.5) await probe(round, 'paper', { paperId: pick(seeded.papers), start: 0, maxChars: pick([200, 500, 2000]) }, r => { expectOk(r); if (typeof r.value?.paper?.title !== 'string') throw new Error('paper missing'); });
    if (roll < 0.35) await probe(round, 'library', { query: 'Campaign', status: 'reading', tag: 'campaign', limit: 100 }, r => { expectOk(r); if (r.value.papers.length !== 1) throw new Error(`combined filter expected 1, got ${r.value.papers.length}`); });
    if (roll < 0.2) await probe(round, 'paper', { paperId: 'missing-paper-id' }, r => expectFail(r, 'NOT_FOUND'));

    if (round % 5 === 0) await probe(round, 'scholar.links', { query: pick(['calibration', 'retrieval', '本地检索']) }, r => { expectOk(r); if (!r.value || typeof r.value !== 'object') throw new Error('links missing'); });
    if (round % 7 === 0) await probe(round, 'chart.sources', {}, r => { expectOk(r); const ds = expectArray(r.value?.datasets); if (ds.length < 2) throw new Error(`expected seeded datasets, got ${ds.length}`); });
    if (round % 50 === 0) await probe(round, 'chart.inspect', { path: 'data/campaign.csv' }, r => { expectOk(r); if (r.value?.rows !== 4) throw new Error(`chart rows ${r.value?.rows}`); const cols = expectArray(r.value?.columns); if (!cols.some(c => c.name === 'value' && c.kind === 'numeric')) throw new Error('value numeric column missing'); });
    if (round % 50 === 0) await probe(round, 'chart.inspect', { path: '../outside.csv' }, r => expectFail(r));
    if (round % 40 === 0) await probe(round, 'workspace.taskUpdate', { taskId: 'missing-task-id', patch: { status: 'doing' } }, r => expectFail(r, 'NOT_FOUND'));
    if (round % 200 === 0) await probe(round, 'no.such.endpoint', {}, r => expectFail(r));
    if (round % 25 === 0) await probe(round, 'workspace.taskAdd', { title: '' }, r => expectFail(r));
    if (round % 10 === 0) {
      const title = `Campaign round ${round} task`;
      const created = await probe(round, 'workspace.taskAdd', { title, owner: pick(['Ada', 'Grace', 'Alan', '']), due: pick(['', '2026-12-31', '2027-01-15']), priority: pick(PRIORITIES), status: pick(STATUSES), notes: 'Campaign generated.' }, r => { expectOk(r); if (!r.value?.task?.id) throw new Error('task id missing'); });
      if (created?.ok && created.value?.task?.id) {
        const taskId = created.value.task.id; customTaskIds.push(taskId);
        const nextStatus = pick(STATUSES.filter(s => s !== created.value.task.status));
        await probe(round, 'workspace.taskUpdate', { taskId, patch: { status: nextStatus } }, r => { expectOk(r); if (r.value?.task?.status !== nextStatus) throw new Error(`status not updated to ${nextStatus}`); });
        const records = await probe(round, 'workspace.records', {}, r => { expectOk(r); if (!r.value.tasks.some(t => t.id === taskId && t.status === nextStatus)) throw new Error(`updated task ${taskId} missing from records`); });
        if (records?.ok) stats.mutations++;
      }
    }
    if (round % 10 === 0) {
      await probe(round, 'workspace.overview', {}, r => { expectOk(r); if (r.value.labTasks !== customTaskIds.length + 1) throw new Error(`overview tasks ${r.value.labTasks} != expected ${customTaskIds.length + 1}`); });
        await probe(round, 'workspace.records', {}, r => { expectOk(r); if (r.value.tasks.length !== customTaskIds.length + 1) throw new Error(`records tasks ${r.value.tasks.length} != expected ${customTaskIds.length + 1}`); for (const t of r.value.tasks) if (!STATUSES.includes(t.status)) throw new Error(`invalid task status ${t.status}`); });
    }
    if (round % 10 === 0) {
      const createdIdea = await probe(round, 'workspace.ideaAdd', { title: `Campaign idea ${round}`, question: 'Does the campaign verify Idea creation?', hypothesis: 'An automated idea is scoreable.', method: 'Create and score via UI RPC.' }, r => { expectOk(r); if (typeof r.value?.idea?.id !== 'string') throw new Error('idea id missing'); });
      if (createdIdea?.ok) {
        const ideaId = createdIdea.value.idea.id; customIdeaIds.push(ideaId);
        await probe(round, 'workspace.ideaScore', { ideaId, metrics: { novelty: 4, impact: 4, feasibility: 4, dataReadiness: 4, risk: 2 }, rationale: 'Campaign regression.' }, r => { expectOk(r); if (Math.round(r.value?.idea?.score) !== 80) throw new Error(`idea score ${r.value?.idea?.score}`); if (r.value?.idea?.recommendation !== 'prioritize') throw new Error(`idea recommendation ${r.value?.idea?.recommendation}`); });
        await probe(round, 'workspace.records', {}, r => {
          expectOk(r);
          const expectedIdeaCount = Math.min(customIdeaIds.length, 200);
          if (r.value.ideas.length !== expectedIdeaCount) throw new Error(`records ideas ${r.value.ideas.length} != expected ${expectedIdeaCount}`);
          if (!r.value.ideas.some(idea => idea.id === ideaId && idea.score === 80)) throw new Error('scored idea missing in records');
        });
      }
    }
  }
  // After the loop, compare invariant counts against the seeded independent overview.
  const ov = await handler('workspace.overview', { sessionId: SESSION }, undefined, OWNER);
  const rec = await handler('workspace.records', { sessionId: SESSION }, undefined, OWNER);
  if (ov.ok && rec.ok) {
  for (const key of ['papers', 'figures', 'datasets', 'protocols', 'proposals', 'manuscripts', 'evidence', 'projects', 'claims', 'experiments', 'ideas']) {
      const rk = key === 'papers' ? 'papers' : key;
      const expectedRecordsCount = key === 'ideas' ? Math.min(ov.value[key], 200) : ov.value[key];
      if (Array.isArray(rec.value[rk]) && Number.isFinite(ov.value[key]) && expectedRecordsCount !== rec.value[rk].length) issue(0, `${key}.count`, 'CROSS_CHECK', `overview=${ov.value[key]} records=${rec.value[rk].length} expected=${expectedRecordsCount}`);
    }
  }
  stats.durationMs = Date.now() - Date.parse(startedAt);
  stats.issues = issues.length;
  stats.critical = issues.filter(i => i.kind !== 'SLOW').length;
  const report = {
    label, version: JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')).version, seed: SEED, slowThresholdMs: SLOW_MS,
    startedAt, completedAt: new Date().toISOString(), durationMs: stats.durationMs, rounds: stats.rounds, probes: stats.probes,
    throws: stats.throws, slow: stats.slow, critical: stats.critical, coldInspectMs: stats.coldInspectMs, expectedRejections: stats.expectedRejections, taskMutations: stats.mutations,
    byProbe: stats.byProbe, errorCodes: stats.errorCodes, issues,
  };
  const outDir = path.join(ROOT, 'reports'); await mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, `campaign-1500-${label}.json`);
  await writeFile(outFile, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ outFile, seed: report.seed, slowThresholdMs: report.slowThresholdMs, rounds: report.rounds, probes: report.probes, throws: report.throws, slow: report.slow, issues: issues.length, critical: stats.critical, durationMs: stats.durationMs, expectedRejections: stats.expectedRejections, taskMutations: stats.mutations }, null, 2));
  if (issues.length) for (const item of issues.slice(0, 15)) console.log(`  issue r${item.round} ${item.probe} ${item.kind}: ${item.detail.slice(0, 240)}`);
  if (stats.critical) process.exitCode = 1;
} catch (error) {
  console.error('Campaign crashed:', error?.stack || error);
  process.exitCode = 1;
} finally {
  await rm(tempRoot, { recursive: true, force: true });
}

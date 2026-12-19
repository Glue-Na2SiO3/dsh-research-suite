import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  addClaim,
  addExperiment,
  addLog,
  createProject,
  getProject,
  listClaims,
  listExperiments,
  listLogs,
  listProjects,
  searchLogs,
  updateExperiment,
  updateProject,
} from '../lib/workspace.js';
import { withTempDir } from './helpers.mjs';

test('createProject fills defaults and persists a project', async () => {
  await withTempDir(async root => {
    const project = await createProject(root, { id: 'ml-kem', title: 'ML-KEM side-channel study', question: 'Is FO verification constant time?', tags: ['pqc', 'pqc'] });
    assert.equal(project.id, 'ml-kem');
    assert.equal(project.status, 'planning');
    assert.deepEqual(project.tags, ['pqc']);
    assert.equal(project.question, 'Is FO verification constant time?');
    assert.equal((await getProject(root, 'ml-kem')).title, project.title);
  });
});

test('createProject rejects duplicate IDs', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'dup', title: 'First project' });
    await assert.rejects(() => createProject(root, { id: 'dup', title: 'Second project' }), error => error.code === 'PROJECT_EXISTS');
  });
});

test('createProject validates titles and tags', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => createProject(root, { title: ' ' }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => createProject(root, { title: 'Valid', tags: 'not-array' }), error => error.code === 'INVALID_INPUT');
  });
});

test('createProject rejects invalid status and deadline types', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => createProject(root, { title: 'Valid', status: 'doing' }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => createProject(root, { title: 'Valid', deadline: 2025 }), error => error.code === 'INVALID_INPUT');
  });
});

test('listProjects filters by status and orders by recent update', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'a', title: 'Alpha', status: 'active' });
    await new Promise(resolve => setTimeout(resolve, 5));
    await createProject(root, { id: 'b', title: 'Beta', status: 'paused' });
    await updateProject(root, 'a', { description: 'updated' });
    const all = await listProjects(root);
    assert.equal(all[0].id, 'a');
    const active = await listProjects(root, { status: 'active' });
    assert.deepEqual(active.map(item => item.id), ['a']);
  });
});

test('getProject reports a missing project', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => getProject(root, 'missing'), error => error.code === 'NOT_FOUND');
  });
});

test('updateProject merges allowed fields and bumps updatedAt', async () => {
  await withTempDir(async root => {
    const original = await createProject(root, { id: 'p', title: 'Initial title' });
    const updated = await updateProject(root, 'p', { title: 'Final title', targetVenue: 'USENIX Security', tags: ['security'] });
    assert.equal(updated.title, 'Final title');
    assert.equal(updated.targetVenue, 'USENIX Security');
    assert.deepEqual(updated.tags, ['security']);
    assert.ok(updated.updatedAt >= original.updatedAt);
  });
});

test('updateProject rejects an invalid status', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'p', title: 'Project' });
    await assert.rejects(() => updateProject(root, 'p', { status: 'bogus' }), error => error.code === 'INVALID_INPUT');
  });
});

test('addLog appends an entry and listLogs returns newest first', async () => {
  await withTempDir(async root => {
    const first = await addLog(root, { title: 'First note', content: 'baseline result' });
    await new Promise(resolve => setTimeout(resolve, 3));
    const second = await addLog(root, { title: 'Second note', kind: 'decision', content: 'use exact test' });
    const logs = await listLogs(root, { limit: 10 });
    assert.equal(logs.length, 2);
    assert.equal(logs[0].id, second.id);
    assert.equal(logs[1].id, first.id);
  });
});

test('listLogs filters by project, kind, limit and offset', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'p1', title: 'Project one' });
    await addLog(root, { projectId: 'p1', kind: 'idea', title: 'Idea one' });
    await addLog(root, { projectId: 'p1', kind: 'idea', title: 'Idea two' });
    await addLog(root, { projectId: 'p1', kind: 'reading', title: 'Reading' });
    const ideas = await listLogs(root, { projectId: 'p1', kind: 'idea', limit: 1, offset: 1 });
    assert.equal(ideas.length, 1);
    assert.equal(ideas[0].title, 'Idea one');
  });
});

test('searchLogs uses all query terms and ignores case', async () => {
  await withTempDir(async root => {
    await addLog(root, { title: 'ML-KEM timing', content: 'Side-channel leakage in decapsulation' });
    await addLog(root, { title: 'Unrelated', content: 'something else' });
    const hits = await searchLogs(root, { query: 'ml-kem leak' });
    assert.equal(hits.length, 1);
    assert.equal(hits[0].title, 'ML-KEM timing');
  });
});

test('searchLogs rejects an empty query and invalid log kind', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => searchLogs(root, { query: '  ' }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => listLogs(root, { kind: 'nonsense' }), error => error.code === 'INVALID_INPUT');
  });
});

test('addLog validates unknown project and long titles', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => addLog(root, { projectId: 'missing', title: 'Note' }), error => error.code === 'NOT_FOUND');
    await assert.rejects(() => addLog(root, { title: 'x'.repeat(301) }), error => error.code === 'INVALID_INPUT');
  });
});

test('addClaim defaults status, confidence and evidence', async () => {
  await withTempDir(async root => {
    const claim = await addClaim(root, { text: 'The implementation leaks through timing.' });
    assert.equal(claim.status, 'hypothesis');
    assert.equal(claim.confidence, 3);
    assert.deepEqual(claim.evidence, []);
    const listed = await listClaims(root);
    assert.equal(listed.length, 1);
  });
});

test('addClaim validates evidence stance and confidence bounds', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => addClaim(root, { text: 'Valid claim', confidence: 0 }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => addClaim(root, { text: 'Valid claim', confidence: 6 }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => addClaim(root, { text: 'Valid claim', evidence: [{ quote: 'x', stance: 'maybe' }] }), error => error.code === 'INVALID_INPUT');
    const claim = await addClaim(root, { text: 'Supported claim', status: 'supported', confidence: 5, evidence: [{ sourceId: 'doi:10.1/x', quote: 'text', stance: 'support' }] });
    assert.equal(claim.evidence[0].stance, 'support');
  });
});

test('listClaims filters by project and status', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'p', title: 'Project' });
    await addClaim(root, { projectId: 'p', text: 'Hypothesis A' });
    await addClaim(root, { projectId: 'p', text: 'Claim B supported', status: 'supported' });
    const supported = await listClaims(root, { projectId: 'p', status: 'supported' });
    assert.equal(supported.length, 1);
    assert.match(supported[0].text, /Claim B/);
  });
});

test('addExperiment fills defaults and stores variables and metrics', async () => {
  await withTempDir(async root => {
    const result = await addExperiment(root, { title: 'Timing sweep', hypothesis: 'Latency grows with sample count', design: 'Randomized blocks', variables: ['n'], metrics: ['median cycles'] });
    assert.equal(result.status, 'planned');
    assert.deepEqual(result.variables, ['n']);
    assert.deepEqual(result.metrics, ['median cycles']);
    assert.equal((await listExperiments(root)).length, 1);
  });
});

test('updateExperiment updates status and results', async () => {
  await withTempDir(async root => {
    const created = await addExperiment(root, { title: 'Run A', conclusion: '' });
    const updated = await updateExperiment(root, created.id, { status: 'completed', results: 'Leak observed at 1.2M traces', conclusion: 'Supports hypothesis' });
    assert.equal(updated.status, 'completed');
    assert.match(updated.results, /Leak observed/);
    const listed = await listExperiments(root, { status: 'completed' });
    assert.equal(listed.length, 1);
  });
});

test('updateExperiment rejects a missing experiment and invalid status', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => updateExperiment(root, 'missing', { status: 'completed' }), error => error.code === 'NOT_FOUND');
    const created = await addExperiment(root, { title: 'Run B' });
    await assert.rejects(() => updateExperiment(root, created.id, { status: 'maybe' }), error => error.code === 'INVALID_INPUT');
  });
});

test('experiment inputs reject invalid arrays', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => addExperiment(root, { title: 'Run', variables: 'n' }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => addExperiment(root, { title: 'Run', metrics: [1, 2] }), error => error.code === 'INVALID_INPUT');
  });
});

test('malformed state.json produces a typed corruption error', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, '.research-suite'), { recursive: true });
    await writeFile(path.join(root, '.research-suite', 'state.json'), '{broken', 'utf8');
    await assert.rejects(() => listProjects(root), error => error.code === 'STORE_CORRUPT');
  });
});

test('concurrent log writes are not lost', async () => {
  await withTempDir(async root => {
    const results = await Promise.all(Array.from({ length: 12 }, (_, index) => addLog(root, { title: `Concurrent ${index}`, content: 'x' })));
    assert.equal(new Set(results.map(item => item.id)).size, 12);
    const logs = await listLogs(root, { limit: 50 });
    assert.equal(logs.length, 12);
  });
});

test('concurrent claim writes preserve all claims', async () => {
  await withTempDir(async root => {
    await Promise.all(Array.from({ length: 8 }, (_, index) => addClaim(root, { text: `Concurrent claim ${index}` })));
    assert.equal((await listClaims(root, { limit: 50 })).length, 8);
  });
});

test('listLogs handles empty store and limit bounds', async () => {
  await withTempDir(async root => {
    assert.deepEqual(await listLogs(root), []);
    await assert.rejects(() => listLogs(root, { limit: 0 }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => listLogs(root, { limit: 201 }), error => error.code === 'INVALID_INPUT');
  });
});

test('addLog accepts empty content but not an omitted title', async () => {
  await withTempDir(async root => {
    const entry = await addLog(root, { title: 'Title only' });
    assert.equal(entry.content, '');
    await assert.rejects(() => addLog(root, { content: 'orphan text' }), error => error.code === 'INVALID_INPUT');
  });
});

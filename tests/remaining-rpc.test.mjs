import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { addPaper } from '../lib/paper-library.js';
import { addCard } from '../lib/knowledge.js';
import { withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };
const SESSION = 'session-remaining-rpc';

function makeCtx(root) {
  const session = { id: SESSION };
  return { get(name) {
    if (name === 'sessions') return { get: id => id === SESSION ? session : undefined };
    if (name === 'workingDirectory') return { get: () => root };
    return undefined;
  } };
}

function rpcFor(root, options) {
  const handler = createResearchUiRpcHandler(makeCtx(root), options);
  return (name, payload = {}) => handler(name, { sessionId: SESSION, ...payload }, undefined, OWNER);
}

function ok(result) {
  assert.equal(result.ok, true, JSON.stringify(result.error || result));
  return result.value;
}

test('evidence RPCs add, verify, update, export and delete', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Evidence RPC Paper', authors: ['Ada'], year: 2025 });
    const rpc = rpcFor(root);
    const added = ok(await rpc('evidence.add', { paperId: paper.id, quote: 'Calibration improved reliability.', relation: 'supports', strength: 'high', tags: ['calibration'], verify: false }));
    const evidenceId = added.evidence.id;
    assert.match(evidenceId, /^evd_/);
    assert.equal(added.evidence.verified, false);
    const updated = ok(await rpc('evidence.update', { evidenceId, patch: { relation: 'unclear', notes: 'Check the PDF.', aiDistilled: true } }));
    assert.equal(updated.evidence.relation, 'unclear');
    assert.equal(updated.evidence.aiDistilled, true);
    const verified = ok(await rpc('evidence.verify', { paperId: paper.id }));
    assert.equal(verified.checked, 1);
    assert.equal(verified.verified, 0);
    const exported = ok(await rpc('evidence.export', { format: 'json' }));
    assert.match(exported.path, /^\.research-suite\/evidence\/exports\//);
    assert.equal(JSON.parse(await readFile(path.join(root, exported.path), 'utf8')).records.length, 1);
    const removed = ok(await rpc('evidence.delete', { evidenceId }));
    assert.equal(removed.total, 0);
  });
});

test('knowledge RPCs add, list, update, review, mark reviewed, export and remove', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Knowledge RPC Paper', authors: ['Ada'], year: 2025 });
    const rpc = rpcFor(root);
    const first = ok(await rpc('knowledge.add', { title: 'Reliability gating', type: 'concept', summary: 'Gate by calibration.', tags: ['calibration', 'methods'], paperIds: [paper.id], links: ['Selective prediction'] }));
    const second = ok(await rpc('knowledge.add', { title: 'What is gating?', type: 'question', question: 'How does it decide?', answer: 'Calibration uncertainty.', tags: ['calibration'] }));
    assert.match(first.card.id, /^card_/);
    const listed = ok(await rpc('knowledge.list', { query: 'gating', includeGraph: true }));
    assert.equal(listed.total, 2);
    assert.ok(listed.graph && listed.graph.counts.cards === 2);
    const updated = ok(await rpc('knowledge.update', { cardId: first.card.id, patch: { summary: 'Updated summary.', links: ['Selective prediction', 'Expected calibration error'] } }));
    assert.equal(updated.card.summary, 'Updated summary.');
    const queue = ok(await rpc('knowledge.reviewQueue', { tag: 'calibration' }));
    assert.equal(queue.total, 1);
    const reviewed = ok(await rpc('knowledge.markReviewed', { cardId: second.card.id }));
    assert.equal(reviewed.card.reviewCount, 1);
    const exported = ok(await rpc('knowledge.export', { formats: ['markdown', 'json', 'mermaid'] }));
    assert.equal(exported.files.length, 3);
    assert.ok(await readFile(path.join(root, exported.files.find(file => file.path.endsWith('.md')).path), 'utf8'));
    const removed = ok(await rpc('knowledge.remove', { cardId: second.card.id }));
    assert.equal(removed.total, 1);
  });
});

test('chart RPCs list sources, inspect and generate a chart with figure spec/list', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, 'data'), { recursive: true });
    await writeFile(path.join(root, 'data', 'chart.csv'), 'group,y1,y2\nA,1,2\nB,3,4\nA,5,6\nB,7,8\n', 'utf8');
    const rpc = rpcFor(root);
    const registered = ok(await rpc('data.datasetRegister', { title: 'Chart RPC data', path: 'data/chart.csv', profile: false }));
    const sources = ok(await rpc('chart.sources'));
    assert.equal(sources.total, 1);
    assert.equal(sources.datasets[0].title, 'Chart RPC data');
    const inspected = ok(await rpc('chart.inspect', { path: 'data/chart.csv' }));
    assert.equal(inspected.rows, 4);
    assert.ok(inspected.columns.some(column => column.name === 'y1' && column.kind === 'numeric'));
    const generated = ok(await rpc('chart.generate', { path: 'data/chart.csv', type: 'bar', xColumn: 'group', valueColumns: ['y1'], aggregate: 'mean', title: 'RPC bar chart' }));
    assert.equal(generated.type, 'bar');
    assert.ok(generated.files.length > 0);
    const figureList = ok(await rpc('figures.list', { limit: 10 }));
    assert.equal(figureList.total, 1);
    assert.equal(figureList.figures[0].title, 'RPC bar chart');
    const spec = ok(await rpc('figures.spec', { path: generated.specFile }));
    assert.ok(spec.json);
    assert.equal(spec.json.type, 'bar');
    assert.ok(registered.dataset.id);
    const bad = await rpc('chart.inspect', { path: '../outside.csv' });
    assert.equal(bad.ok, false);
  });
});

test('library RPCs format citation, export and build a reading matrix', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Library RPC Paper', authors: ['Ada Lovelace', 'Grace Hopper'], year: 2024, venue: 'Journal of RPC', doi: '10.1000/lib-rpc', tags: ['reading'] });
    await addCard(root, { title: 'Q1', type: 'question', question: 'Does calibration transfer?', paperIds: [paper.id] });
    await addCard(root, { title: 'Method A', type: 'method', summary: 'Selective gating', paperIds: [paper.id] });
    const rpc = rpcFor(root);
    const citation = ok(await rpc('library.citation', { paperId: paper.id, style: 'apa' }));
    assert.equal(citation.style, 'apa');
    assert.match(citation.citation, /Library RPC Paper/);
    const exported = ok(await rpc('library.export', { format: 'json' }));
    assert.equal(exported.count, 1);
    assert.equal(JSON.parse(await readFile(path.join(root, exported.path), 'utf8')).papers[0].title, 'Library RPC Paper');
    const matrix = ok(await rpc('library.readingMatrix', { format: 'markdown' }));
    assert.equal(matrix.count, 1);
    assert.match(await readFile(path.join(root, matrix.path), 'utf8'), /Library RPC Paper/);
  });
});

test('note add/delete and pdf.highlighted error path execute through RPC', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Note RPC Paper', authors: ['Ada'], year: 2025 });
    const rpc = rpcFor(root);
    const added = ok(await rpc('note.add', { paperId: paper.id, text: 'A note created via RPC.', kind: 'reading', tags: ['rpc'] }));
    assert.equal(added.note.text, 'A note created via RPC.');
    const removed = ok(await rpc('note.delete', { paperId: paper.id, noteId: added.note.id }));
    assert.equal(removed.deleted, added.note.id);
    const highlighted = await rpc('pdf.highlighted', { paperId: paper.id });
    assert.equal(highlighted.ok, false);
    assert.equal(highlighted.error.code, 'NO_PDF_ATTACHMENT');
  });
});

test('review.get and workspace.projectUpdate complete the remaining RPC surface', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Project RPC Original', question: 'Original question?' }));
    const updated = ok(await rpc('workspace.projectUpdate', { projectId: project.id, patch: { title: 'Project RPC Updated', question: 'Updated question?', status: 'active' } }));
    assert.equal(updated.title, 'Project RPC Updated');
    assert.equal(updated.question, 'Updated question?');
    const review = ok(await rpc('review.create', { title: 'Review get RPC', question: 'What works?', criteria: { include: ['trials'], exclude: ['editorials'] }, sources: [{ name: 'Database', records: 5 }] }));
    const got = ok(await rpc('review.get', { reviewId: review.review.id }));
    assert.equal(got.title, 'Review get RPC');
    assert.equal(got.prisma.identified, 5);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler, registerResearchUiBridge } from '../lib/ui-bridge.js';
import { addAnnotation, addAttachment, addNote, addPaper, createCollection, getPaper, setCollectionMembership, setPaperTextIndex } from '../lib/paper-library.js';
import { addLog, createProject } from '../lib/workspace.js';
import { withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };

function makeCtx(root) {
  const session = { id: 'session-test' };
  return {
    get(name) {
      if (name === 'sessions') return { get: id => id === session.id ? session : undefined };
      if (name === 'workingDirectory') return { get: () => root };
      return undefined;
    },
  };
}

test('cockpit RPC lists local papers for the current session workspace', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Cockpit Paper', authors: ['Ada Lovelace'], year: 1843, venue: 'Notes', status: 'reading', tags: ['local'] });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const result = await handler('library', { sessionId: 'session-test', query: 'cockpit' }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.equal(result.value.total, 1);
    assert.equal(result.value.papers[0].id, paper.id);
    assert.equal(result.value.stats.total, 1);
    assert.equal(result.value.stats.byStatus.reading, 1);
    assert.equal(result.value.workspace, root);
  });
});

test('cockpit RPC applies collection, tag, reading-status and favorite filters together', async () => {
  await withTempDir(async root => {
    const { paper: first } = await addPaper(root, { title: 'Calibration for grounding', authors: ['Ada Lovelace'], year: 2024, status: 'reading', tags: ['nlp', 'calibration'], favorite: true });
    const { paper: second } = await addPaper(root, { title: 'Other paper', authors: ['Alan Turing'], year: 1950, status: 'unread', tags: ['other'] });
    const { collection } = await createCollection(root, 'Thesis', 'Main reading list');
    await setCollectionMembership(root, first.id, collection.id, true);
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const combined = await handler('library', { sessionId: 'session-test', tag: 'nlp', collection: collection.id, status: 'reading', favorite: true }, undefined, OWNER);
    assert.equal(combined.ok, true);
    assert.equal(combined.value.total, 1);
    assert.equal(combined.value.papers[0].id, first.id);
    assert.equal(combined.value.stats.collections[0].name, 'Thesis');
    const nonFavorite = await handler('library', { sessionId: 'session-test', favorite: false }, undefined, OWNER);
    assert.equal(nonFavorite.ok, true);
    assert.equal(nonFavorite.value.total, 1);
    assert.equal(nonFavorite.value.papers[0].id, second.id);
    const wrongTag = await handler('library', { sessionId: 'session-test', tag: 'does-not-exist' }, undefined, OWNER);
    assert.equal(wrongTag.value.total, 0);
  });
});

test('cockpit RPC exports a paper notes and annotations as Markdown or JSON', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Exportable Notes', authors: ['Grace Hopper'], year: 1952, doi: '10.1000/notes' });
    await addNote(root, paper.id, 'Key note from the reading desk.', { kind: 'note', tags: ['key'] });
    await addAnnotation(root, paper.id, { quote: 'Measurable claim.', comment: 'Check the appendix.', color: '#ffd166', page: 4, tags: ['claim'] });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const markdown = await handler('notes.export', { sessionId: 'session-test', paperId: paper.id, format: 'markdown' }, undefined, OWNER);
    assert.equal(markdown.ok, true);
    assert.equal(markdown.value.format, 'markdown');
    assert.match(markdown.value.path, /^\.research-suite\/papers\/exports\/exportable-notes-/);
    assert.equal(markdown.value.noteCount, 1);
    assert.equal(markdown.value.annotationCount, 1);
    const mdText = await readFile(path.join(root, markdown.value.path), 'utf8');
    assert.match(mdText, /# Notes and annotations — Exportable Notes/);
    assert.match(mdText, /Key note from the reading desk/);
    assert.match(mdText, /Measurable claim/);
    assert.match(mdText, /Check the appendix/);
    const json = await handler('notes.export', { sessionId: 'session-test', paperId: paper.id, format: 'json' }, undefined, OWNER);
    assert.equal(json.ok, true);
    const parsed = JSON.parse(await readFile(path.join(root, json.value.path), 'utf8'));
    assert.equal(parsed.paper.title, 'Exportable Notes');
    assert.equal(parsed.notes.length, 1);
    assert.equal(parsed.annotations.length, 1);
    assert.equal(parsed.annotations[0].page, 4);
  });
});

test('cockpit RPC exposes online scholar links, SerpAPI search, record import and local PDF import', async () => {
  await withTempDir(async root => {
    const fetchImpl = async url => {
      assert.match(String(url), /serpapi\.com\/search\.json/);
      return new Response(JSON.stringify({ search_information: { total_results: 1 }, organic_results: [{ position: 1, title: 'Cockpit Scholar Result', link: 'https://example.org/result', publication_info: { summary: 'A Tester - Venue, 2025' } }] }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const handler = createResearchUiRpcHandler(makeCtx(root), { config: { serpApiKey: 'test-key', fetchImpl } });
    const links = await handler('scholar.links', { sessionId: 'session-test', query: '本地检索' }, undefined, OWNER);
    assert.equal(links.ok, true);
    assert.match(links.value.googleScholar, /scholar\.google\.com/);
    assert.match(links.value.cnkiSearch, /kw=/);
    const status = await handler('scholar.status', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(status.value.serpApiConfigured, true);
    const result = await handler('scholar.search', { sessionId: 'session-test', query: 'cockpit search', provider: 'google_scholar', limit: 1 }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.equal(result.value.results[0].title, 'Cockpit Scholar Result');
    const imported = await handler('scholar.import_records', { sessionId: 'session-test', content: 'TY  - JOUR\nTI  - Imported CNKI-like record\nAU  - Zhang San\nPY  - 2025\nJO  - Journal\nER  - \n', format: 'ris' }, undefined, OWNER);
    assert.equal(imported.ok, true);
    assert.equal(imported.value.importedCount, 1);
    const bytes = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
    const local = await handler('pdf.import', { sessionId: 'session-test', base64: bytes.toString('base64'), filename: 'local.pdf', title: 'Local PDF Import', indexText: false }, undefined, OWNER);
    assert.equal(local.ok, true);
    assert.equal((await getPaper(root, local.value.paperId)).attachments[0].importedLocally, true);
  });
});

test('cockpit RPC lists scientific figures and returns bounded PNG previews safely', async () => {
  await withTempDir(async root => {
    const figuresDir = path.join(root, '.research-suite', 'figures');
    await mkdir(figuresDir, { recursive: true });
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z1xkAAAAASUVORK5CYII=', 'base64');
    await writeFile(path.join(figuresDir, 'sample.png'), png);
    await writeFile(path.join(figuresDir, 'manifest.json'), JSON.stringify({ version: 1, figures: [{ id: 'plot_test', type: 'bar', title: 'Sample figure', createdAt: '2026-12-19T00:00:00.000Z', files: [{ format: 'png', path: '.research-suite/figures/sample.png', bytes: png.length }], specFile: '.research-suite/figures/sample.json' }] }), 'utf8');
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const listed = await handler('figures.list', { sessionId: 'session-test', limit: 12 }, undefined, OWNER);
    assert.equal(listed.ok, true);
    assert.equal(listed.value.figures[0].title, 'Sample figure');
    assert.equal(listed.value.figures[0].previewPath, '.research-suite/figures/sample.png');
    const image = await handler('figures.image', { sessionId: 'session-test', path: '.research-suite/figures/sample.png' }, undefined, OWNER);
    assert.equal(image.ok, true);
    assert.equal(image.value.mime, 'image/png');
    assert.deepEqual(Buffer.from(image.value.base64, 'base64'), png);
    const escaped = await handler('figures.image', { sessionId: 'session-test', path: 'outside.png' }, undefined, OWNER);
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
  });
});

test('cockpit RPC reports package version and real workspace overview counts', async () => {
  await withTempDir(async root => {
    await addPaper(root, { title: 'Overview Paper', authors: ['Ada'], year: 2025 });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const status = await handler('app.status', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(status.ok, true);
    const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
    assert.equal(status.value.version, pkg.version);
    const overview = await handler('workspace.overview', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(overview.ok, true);
    assert.equal(overview.value.papers, 1);
    for (const key of ['queries', 'knowledgeCards', 'evidence', 'protocols', 'proposals', 'labTasks', 'ideas', 'manuscripts', 'reproductions', 'figures', 'datasets', 'designs', 'reviews', 'submissions', 'reports', 'citations', 'projects', 'logs', 'claims', 'experiments']) assert.ok(key in overview.value, `missing overview count ${key}`);
  });
});

test('cockpit RPC returns records for the data, writing, projects, communication and integrity views', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'records-proj', title: 'Records project', question: 'What should the cockpit show?' });
    await addLog(root, { projectId: 'records-proj', kind: 'note', title: 'First note', content: 'A real log entry.' });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const result = await handler('workspace.records', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(result.ok, true);
    for (const key of ['datasets', 'figures', 'protocols', 'reproductions', 'designs', 'experiments', 'projects', 'logs', 'claims', 'evidence', 'tasks', 'manuscripts', 'proposals', 'submissions', 'reports', 'ideas', 'papers']) assert.ok(Array.isArray(result.value[key]), `missing records array ${key}`);
    assert.equal(result.value.projects[0].title, 'Records project');
    assert.equal(result.value.logs[0].title, 'First note');
  });
});

test('cockpit RPC adds a task to the board and updates its status', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const created = await handler('workspace.taskAdd', { sessionId: 'session-test', title: 'Plan the pilot task', owner: 'A. Researcher', due: '2026-12-31', priority: 'high', status: 'todo', notes: 'Pilot task from cockpit board.' }, undefined, OWNER);
    assert.equal(created.ok, true);
    const taskId = created.value.task.id;
    assert.ok(taskId);
    const updated = await handler('workspace.taskUpdate', { sessionId: 'session-test', taskId, patch: { status: 'doing' } }, undefined, OWNER);
    assert.equal(updated.ok, true);
    assert.equal(updated.value.task.status, 'doing');
    const records = await handler('workspace.records', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(records.value.tasks.length, 1);
    assert.equal(records.value.tasks[0].title, 'Plan the pilot task');
    assert.equal(records.value.tasks[0].status, 'doing');
  });
});

test('cockpit RPC returns a bounded text window and reader metadata', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Readable Paper', authors: ['Grace Hopper'], year: 1952 });
    const dir = path.join(root, '.research-suite', 'papers', 'text');
    await mkdir(dir, { recursive: true });
    const textFile = path.join(dir, 'sample.txt');
    await writeFile(textFile, 'Abstract\nThis paper studies readable local text. '.repeat(20), 'utf8');
    await setPaperTextIndex(root, paper.id, { textFile: '.research-suite/papers/text/sample.txt', pageCount: 3, textChars: 900 });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const first = await handler('paper', { sessionId: 'session-test', paperId: paper.id, start: 0, maxChars: 200 }, undefined, OWNER);
    assert.equal(first.ok, true);
    assert.equal(first.value.reader.hasText, true);
    assert.equal(first.value.reader.start, 0);
    assert.equal(first.value.reader.isTruncated, true);
    assert.ok(first.value.reader.nextStart > 0);
    assert.match(first.value.reader.text, /readable local text/);
    const second = await handler('paper', { sessionId: 'session-test', paperId: paper.id, start: first.value.reader.nextStart, maxChars: 200 }, undefined, OWNER);
    assert.equal(second.ok, true);
    assert.equal(second.value.reader.start, first.value.reader.nextStart);
  });
});

test('cockpit RPC writes notes, annotations and reading status through the same local library', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Editable Paper', authors: ['Researcher'], year: 2024 });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const note = await handler('note.add', { sessionId: 'session-test', paperId: paper.id, text: 'A reading note from the cockpit.' }, undefined, OWNER);
    assert.equal(note.ok, true);
    const annotation = await handler('annotation.add', { sessionId: 'session-test', paperId: paper.id, quote: 'Important finding', comment: 'Compare later', color: '#ff8eaa' }, undefined, OWNER);
    assert.equal(annotation.ok, true);
    const updated = await handler('update', { sessionId: 'session-test', paperId: paper.id, patch: { status: 'read', favorite: true } }, undefined, OWNER);
    assert.equal(updated.ok, true);
    const loaded = await handler('paper', { sessionId: 'session-test', paperId: paper.id }, undefined, OWNER);
    assert.equal(loaded.value.paper.status, 'read');
    assert.equal(loaded.value.paper.favorite, true);
    assert.equal(loaded.value.paper.notes.length, 1);
    assert.equal(loaded.value.paper.annotations[0].color, '#ff8eaa');
    const deleted = await handler('annotation.delete', { sessionId: 'session-test', paperId: paper.id, annotationId: annotation.value.annotation.id }, undefined, OWNER);
    assert.equal(deleted.ok, true);
    assert.equal((await handler('paper', { sessionId: 'session-test', paperId: paper.id }, undefined, OWNER)).value.paper.annotations.length, 0);
  });
});

test('cockpit RPC rejects non-owner calls and reports unknown endpoints', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const denied = await handler('library', { sessionId: 'session-test' }, undefined, { principal: { kind: 'guest' } });
    assert.equal(denied.ok, false);
    assert.equal(denied.error.code, 'FORBIDDEN');
    const unknown = await handler('no-such-endpoint', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(unknown.ok, false);
    assert.equal(unknown.error.code, 'INVALID_INPUT');
  });
});

test('cockpit RPC can return the stored original PDF as verified base64', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'PDF Display Paper', authors: ['A'], year: 2024 });
    const dir = path.join(root, '.research-suite', 'papers', 'files');
    await mkdir(dir, { recursive: true });
    const bytes = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
    await writeFile(path.join(dir, 'sample.pdf'), bytes);
    await addAttachment(root, paper.id, { kind: 'pdf', path: '.research-suite/papers/files/sample.pdf', filename: 'sample.pdf', mime: 'application/pdf', bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), sourceUrl: 'https://example.org/sample.pdf' });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const result = await handler('pdf', { sessionId: 'session-test', paperId: paper.id }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.equal(result.value.mime, 'application/pdf');
    assert.equal(result.value.bytes, bytes.length);
    assert.deepEqual(Buffer.from(result.value.base64, 'base64'), bytes);
  });
});

test('ui bridge registers only when a Connection RPC service exists', () => {
  let channel;
  const ctx = { get: name => name === 'connection' ? { rpc: { handle(name, handler) { channel = { name, handler }; return async () => {}; } } } : undefined };
  const dispose = registerResearchUiBridge(ctx, { config: {} });
  assert.equal(typeof dispose, 'function');
  assert.equal(channel.name, '/research-suite');
  assert.equal(typeof channel.handler, 'function');
  const noConnection = registerResearchUiBridge({ get: () => undefined }, {});
  assert.equal(typeof noConnection, 'function');
});

test('ui bridge registers an owner-only exact /api fetch route for Desktop', async () => {
  await withTempDir(async root => {
    let route;
    const peer = { principal: { kind: 'owner' } };
    const connection = { fetch: { register(value) { route = value; return async () => {}; } }, browserPeer: peer };
    const base = makeCtx(root);
    const ctx = { get(name) { return name === 'connection' ? connection : base.get(name); } };
    const dispose = registerResearchUiBridge(ctx, { config: {} });
    assert.equal(typeof dispose, 'function');
    assert.equal(route.path, '/api/research-suite');
    assert.deepEqual(route.methods, ['POST']);
    assert.equal(route.requestBody, 'buffered');
    const bad = await route.fetch(new Request('http://local/api/research-suite', { method: 'POST', body: 'not json' }));
    assert.equal(bad.status, 400);
    assert.equal((await bad.json()).error.code, 'INVALID_INPUT');
    const response = await route.fetch(new Request('http://local/api/research-suite', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: 'app.status', payload: { sessionId: 'session-test' } }),
    }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.ok, true);
    assert.equal(typeof result.value.version, 'string');
  });
});

test('cockpit RPC bulk-updates task status and rejects invalid bulk input', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const one = await handler('workspace.taskAdd', { sessionId: 'session-test', title: 'Bulk one' }, undefined, OWNER);
    const two = await handler('workspace.taskAdd', { sessionId: 'session-test', title: 'Bulk two' }, undefined, OWNER);
    const ids = [one.value.task.id, two.value.task.id];
    const bulk = await handler('workspace.taskBulkStatus', { sessionId: 'session-test', taskIds: ids, status: 'done' }, undefined, OWNER);
    assert.equal(bulk.ok, true);
    assert.equal(bulk.value.updated, 2);
    const records = await handler('workspace.records', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(records.value.tasks.filter(task => task.status === 'done').length, 2);
    const empty = await handler('workspace.taskBulkStatus', { sessionId: 'session-test', taskIds: [], status: 'done' }, undefined, OWNER);
    assert.equal(empty.ok, false);
    const bad = await handler('workspace.taskBulkStatus', { sessionId: 'session-test', taskIds: ids, status: 'archived' }, undefined, OWNER);
    assert.equal(bad.ok, false);
  });
});

test('cockpit RPC creates an Idea visible in workspace.records', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const created = await handler('workspace.ideaAdd', { sessionId: 'session-test', title: 'Cockpit idea', question: 'Does calibration transfer?', hypothesis: 'It degrades under shift', method: 'Compare on shifted split' }, undefined, OWNER);
    assert.equal(created.ok, true);
    assert.equal(created.value.idea.title, 'Cockpit idea');
    assert.equal(created.value.idea.question, 'Does calibration transfer?');
    const records = await handler('workspace.records', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(records.value.ideas.length, 1);
    assert.equal(records.value.ideas[0].title, 'Cockpit idea');
    const bad = await handler('workspace.ideaAdd', { sessionId: 'session-test', title: '' }, undefined, OWNER);
    assert.equal(bad.ok, false);
  });
});

test('cockpit RPC scores an Idea and refreshes records score/recommendation', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const created = await handler('workspace.ideaAdd', { sessionId: 'session-test', title: 'Scoreable idea', question: 'Q?', hypothesis: 'H', method: 'M' }, undefined, OWNER);
    const id = created.value.idea.id;
    const scored = await handler('workspace.ideaScore', { sessionId: 'session-test', ideaId: id, metrics: { novelty: 4, impact: 4, feasibility: 4, dataReadiness: 4, risk: 2 }, rationale: 'Pilot evidence' }, undefined, OWNER);
    assert.equal(scored.ok, true);
    assert.equal(scored.value.idea.score, 80);
    assert.equal(scored.value.idea.recommendation, 'prioritize');
    assert.equal(scored.value.idea.metrics.novelty, 4);
    const records = await handler('workspace.records', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(records.value.ideas[0].score, 80);
  });
});

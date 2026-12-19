import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler, registerResearchUiBridge } from '../lib/ui-bridge.js';
import { addAttachment, addPaper, setPaperTextIndex } from '../lib/paper-library.js';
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

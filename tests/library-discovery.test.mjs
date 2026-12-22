import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { addPaper, getPaper, searchPapers } from '../lib/paper-library.js';
import { withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };
const PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');

function makeCtx(root) {
  return {
    get(name) {
      if (name === 'sessions') return { get: id => id === 'session-test' ? { id: 'session-test' } : undefined };
      if (name === 'workingDirectory') return { get: () => root };
      return undefined;
    },
  };
}

function json(value) {
  return new Response(JSON.stringify(value), { status: 200, headers: { 'content-type': 'application/json' } });
}

test('library.discover returns OA status and a classification preview', async () => {
  await withTempDir(async root => {
    const work = {
      id: 'https://openalex.org/W9', doi: 'https://doi.org/10.1000/discover.9', display_name: 'Deep learning for scientific imaging',
      publication_year: 2025, authorships: [{ author: { display_name: 'Ada Lovelace' } }],
      primary_location: { source: { display_name: 'Journal of Imaging' }, landing_page_url: 'https://example.org/discover' },
      open_access: { oa_url: 'https://example.org/discover.pdf' }, abstract_inverted_index: { neural: [0], network: [1] }, cited_by_count: 12,
    };
    const fetchImpl = async input => {
      const url = new URL(String(input));
      if (url.hostname === 'api.openalex.org') return json({ results: [work] });
      return new Response('not mocked', { status: 599 });
    };
    const handler = createResearchUiRpcHandler(makeCtx(root), { config: { fetchImpl } });
    const result = await handler('library.discover', { sessionId: 'session-test', query: 'deep learning imaging', sources: ['openalex'], limit: 3, openAccessOnly: true }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.equal(result.value.count, 1);
    assert.equal(result.value.results[0].pdfAvailable, true);
    assert.equal(result.value.results[0].classification.primary.id, 'computing-ai');
    assert.equal(result.value.results[0].openAccessUrl, 'https://example.org/discover.pdf');
    const filtered = await handler('library.discover', { sessionId: 'session-test', query: 'deep learning imaging', sources: ['openalex'], limit: 3, openAccessOnly: true, yearFrom: 2024, yearTo: 2024 }, undefined, OWNER);
    assert.equal(filtered.ok, true);
    assert.equal(filtered.value.results.length, 0);
    assert.equal(filtered.value.sources[0].status, 'ok');
  });
});

test('library.acquire downloads a legal OA PDF, stores it, indexes off, and auto-classifies', async () => {
  await withTempDir(async root => {
    const fetchImpl = async input => {
      assert.equal(String(input), 'https://example.org/acquire.pdf');
      return new Response(PDF_BYTES, { status: 200, headers: { 'content-type': 'application/pdf' } });
    };
    const handler = createResearchUiRpcHandler(makeCtx(root), { config: { fetchImpl } });
    const result = await handler('library.acquire', { sessionId: 'session-test', indexText: false, item: { title: 'Deep learning for scientific imaging', authors: ['Ada Lovelace'], year: 2025, openAccessUrl: 'https://example.org/acquire.pdf' } }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.ok(result.value.paperId);
    assert.ok(result.value.download.pdfPath);
    assert.equal(result.value.download.sha256.length, 64);
    assert.equal(result.value.classification.category.id, 'computing-ai');
    await access(path.join(root, result.value.download.pdfPath));
    const search = await searchPapers(root, { query: 'scientific imaging', limit: 10 });
    assert.equal(search.total, 1);
    assert.ok(search.papers[0].collections.length >= 1);
    assert.ok(search.papers[0].tags.includes('自动分类:计算机与人工智能'));
  });
});

test('library.classify is idempotent for an existing paper', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const item = { title: 'Gene therapy and cancer immunotherapy', authors: ['Ada'], year: 2024 };
    const acquired = await handler('library.acquire', { sessionId: 'session-test', item, acquire: true, indexText: false }, undefined, OWNER).catch(error => ({ ok: false, error }));
    // The metadata-only result should still create the paper even when no OA PDF is available.
    assert.equal(acquired.ok, true);
    assert.equal(acquired.value.downloadError.code, 'NO_OPEN_ACCESS');
    const again = await handler('library.classify', { sessionId: 'session-test', paperId: acquired.value.paperId }, undefined, OWNER);
    assert.equal(again.ok, true);
    assert.equal(again.value.category.id, 'life-medicine');
    assert.equal(again.value.category.name, '生命科学与医学');
    assert.equal(again.value.collection.created, false);
    const search = await searchPapers(root, { query: 'Gene therapy', limit: 10 });
    assert.equal(search.total, 1);
    assert.equal(search.papers[0].tags.filter(tag => tag.startsWith('自动分类:')).length, 1);
  });
});

test('pdf.import works from UI filename-only payload and auto-classifies', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const result = await handler('pdf.import', { sessionId: 'session-test', base64: PDF_BYTES.toString('base64'), filename: 'gene therapy cancer trial.pdf', indexText: false }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.equal(result.value.paper.title, 'gene therapy cancer trial');
    assert.equal(result.value.classification.category.id, 'life-medicine');
    assert.ok(result.value.paper.tags.includes('自动分类:生命科学与医学'));
    await access(path.join(root, result.value.pdfPath));
  });
});

test('library.download retries an OA PDF after a failed acquire and reuses the stored record', async () => {
  await withTempDir(async root => {
    let calls = 0;
    const fetchImpl = async input => {
      assert.equal(String(input), 'https://example.org/retry.pdf');
      calls += 1;
      if (calls === 1) return new Response('<html>temporary landing page</html>', { status: 200, headers: { 'content-type': 'text/html' } });
      return new Response(PDF_BYTES, { status: 200, headers: { 'content-type': 'application/pdf' } });
    };
    const handler = createResearchUiRpcHandler(makeCtx(root), { config: { fetchImpl } });
    const acquired = await handler('library.acquire', { sessionId: 'session-test', indexText: false, item: { title: 'Deep learning imaging retry', authors: ['Ada'], year: 2025, openAccessUrl: 'https://example.org/retry.pdf' } }, undefined, OWNER);
    assert.equal(acquired.ok, true);
    assert.equal(acquired.value.download, null);
    assert.ok(acquired.value.downloadError && acquired.value.downloadError.code);
    assert.ok(acquired.value.paperId);
    assert.equal(acquired.value.classification.category.id, 'computing-ai');
    const retried = await handler('library.download', { sessionId: 'session-test', paperId: acquired.value.paperId, indexText: false }, undefined, OWNER);
    assert.equal(retried.ok, true);
    assert.ok(retried.value.download.pdfPath);
    assert.equal(retried.value.download.sha256.length, 64);
    assert.equal(retried.value.classification.category.id, 'computing-ai');
    await access(path.join(root, retried.value.download.pdfPath));
    const search = await searchPapers(root, { query: 'deep learning imaging retry', limit: 5 });
    assert.equal(search.total, 1);
    const stored = await getPaper(root, acquired.value.paperId);
    assert.ok(stored.attachments.some(item => item.kind === 'pdf'));
  });
});

test('library.classifyAll classifies existing unclassified papers in one RPC', async () => {
  await withTempDir(async root => {
    await addPaper(root, { title: 'Organic chemistry synthesis', authors: ['Ada'] });
    await addPaper(root, { title: 'Quantum materials spectroscopy', authors: ['Ada'] });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const result = await handler('library.classifyAll', { sessionId: 'session-test', onlyUnclassified: true }, undefined, OWNER);
    assert.equal(result.ok, true);
    assert.equal(result.value.total, 2);
    assert.equal(result.value.classified, 2);
    assert.ok(result.value.results.some(item => item.categoryId === 'chemistry'));
    assert.ok(result.value.results.some(item => item.categoryId === 'physics-materials'));
    const noop = await handler('library.classifyAll', { sessionId: 'session-test', onlyUnclassified: true }, undefined, OWNER);
    assert.equal(noop.ok, true);
    assert.equal(noop.value.targets, 0);
  });
});

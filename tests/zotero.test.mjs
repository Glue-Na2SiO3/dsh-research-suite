import test from 'node:test';
import assert from 'node:assert/strict';
import { mapZoteroItem, zoteroRequest, DEFAULT_ZOTERO_BASE_URL } from '../lib/zotero.js';
import { jsonResponse, textResponse } from './helpers.mjs';

const ITEM = {
  key: 'ITEM1',
  data: {
    key: 'ITEM1', itemType: 'journalArticle', title: 'A Zotero Paper', creators: [{ firstName: 'Alice', lastName: 'Doe' }, { name: 'Research Consortium' }],
    date: '2024-05-01 2024', publicationTitle: 'Journal of Tests', DOI: 'https://doi.org/10.1000/zot.1', url: 'https://example.org',
    abstractNote: 'A useful abstract.', tags: [{ tag: 'pqc' }, { tag: 'security' }], collections: ['COL1'],
  },
};

test('mapZoteroItem maps creators, date, venue, identifiers, tags and collections', () => {
  const paper = mapZoteroItem(ITEM);
  assert.equal(paper.key, 'ITEM1');
  assert.equal(paper.itemType, 'journalArticle');
  assert.deepEqual(paper.authors, ['Alice Doe', 'Research Consortium']);
  assert.equal(paper.year, 2024);
  assert.equal(paper.venue, 'Journal of Tests');
  assert.equal(paper.doi, '10.1000/zot.1');
  assert.deepEqual(paper.tags, ['pqc', 'security']);
  assert.deepEqual(paper.collections, ['COL1']);
});

test('zotero search queries the official local API and maps items', async () => {
  let requested;
  const fetchImpl = async (input, init) => {
    requested = { url: new URL(String(input)), headers: init.headers };
    return jsonResponse([ITEM]);
  };
  const result = await zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'search', { query: 'zotero paper', limit: 5, offset: 10, tag: 'pqc' }, { fetchImpl });
  assert.equal(result.count, 1);
  assert.equal(result.items[0].title, 'A Zotero Paper');
  assert.equal(requested.url.origin, 'http://127.0.0.1:23119');
  assert.equal(requested.url.pathname, '/api/users/0/items/top');
  assert.equal(requested.url.searchParams.get('q'), 'zotero paper');
  assert.equal(requested.url.searchParams.get('qmode'), 'everything');
  assert.equal(requested.url.searchParams.get('limit'), '5');
  assert.equal(requested.url.searchParams.get('start'), '10');
  assert.equal(requested.url.searchParams.get('tag'), 'pqc');
  assert.equal(requested.headers.zoteroAllowed, 'true');
});

test('zotero search scopes to a collection key', async () => {
  let requested;
  const fetchImpl = async (input) => { requested = new URL(String(input)); return jsonResponse([]); };
  await zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'search', { collection: 'ABCD1234' }, { fetchImpl });
  assert.equal(requested.pathname, '/api/users/0/collections/ABCD1234/items/top');
});

test('zotero collections maps keys, names and item counts', async () => {
  const fetchImpl = async () => jsonResponse([{ key: 'C1', data: { key: 'C1', name: 'Reading list', parentCollection: false }, meta: { numItems: 7 } }]);
  const result = await zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'collections', {}, { fetchImpl });
  assert.deepEqual(result.collections, [{ key: 'C1', name: 'Reading list', parentCollection: false, items: 7 }]);
});

test('zotero item returns metadata and child attachments or notes', async () => {
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith('/children')) return jsonResponse([{ key: 'CHILD', data: { key: 'CHILD', itemType: 'attachment', title: 'Full Text PDF', contentType: 'application/pdf', parentItem: 'ITEM1' } }]);
    return jsonResponse(ITEM);
  };
  const result = await zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'item', { itemKey: 'ITEM1' }, { fetchImpl });
  assert.equal(result.item.title, 'A Zotero Paper');
  assert.equal(result.item.children.length, 1);
  assert.equal(result.item.children[0].contentType, 'application/pdf');
});

test('zotero item can skip children', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return jsonResponse(ITEM); };
  const result = await zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'item', { itemKey: 'ITEM1', includeChildren: false }, { fetchImpl });
  assert.equal(calls, 1);
  assert.equal(result.item.children, undefined);
});

test('zotero annotations reads child annotations with page labels', async () => {
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    assert.equal(url.searchParams.get('itemType'), 'annotation');
    return jsonResponse([{ key: 'ANN1', data: { key: 'ANN1', annotationType: 'highlight', annotationText: 'Key sentence', annotationComment: 'Important', annotationPageLabel: '4', annotationColor: '#ffd400', tags: [] } }]);
  };
  const result = await zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'annotations', { itemKey: 'ATTACH1' }, { fetchImpl });
  assert.equal(result.annotations.length, 1);
  assert.equal(result.annotations[0].pageLabel, '4');
  assert.equal(result.annotations[0].comment, 'Important');
});

test('zotero unavailable network produces an actionable error', async () => {
  const fetchImpl = async () => { throw new TypeError('connect ECONNREFUSED 127.0.0.1:23119'); };
  await assert.rejects(() => zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'collections', {}, { fetchImpl }), error => {
    assert.equal(error.code, 'ZOTERO_UNAVAILABLE');
    assert.match(error.message, /Allow other applications/);
    return true;
  });
});

test('zotero HTTP 403 produces a local-API-disabled error', async () => {
  const fetchImpl = async () => textResponse('<html>forbidden</html>', 403);
  await assert.rejects(() => zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'collections', {}, { fetchImpl }), error => error.code === 'ZOTERO_LOCAL_API_DISABLED');
});

test('zotero rejects unknown actions and non-loopback base URLs', async () => {
  await assert.rejects(() => zoteroRequest(DEFAULT_ZOTERO_BASE_URL, 'delete-everything', {}, { fetchImpl: async () => jsonResponse([]) }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => zoteroRequest('https://example.org/api', 'collections', {}, { fetchImpl: async () => jsonResponse([]) }), error => error.code === 'INVALID_INPUT');
});

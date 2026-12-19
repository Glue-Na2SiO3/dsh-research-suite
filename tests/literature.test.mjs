import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeEntities,
  formatPapersForDisplay,
  getArxivById,
  getWorkByDoi,
  mergePapers,
  normalizeArxivId,
  normalizeDoi,
  parseArxivFeed,
  reconstructAbstract,
  searchLiterature,
  stripMarkup,
} from '../lib/literature.js';
import { arxivAtom, jsonResponse, textResponse } from './helpers.mjs';

test('normalizeDoi accepts DOI forms and strips trailing punctuation', () => {
  assert.equal(normalizeDoi('https://doi.org/10.1000/ABC.123'), '10.1000/abc.123');
  assert.equal(normalizeDoi('doi: 10.1000/xyz'), '10.1000/xyz');
  assert.equal(normalizeDoi('(10.1000/foo),'), '10.1000/foo');
  assert.equal(normalizeDoi('DX.DOI.ORG/10.1000/bar'), undefined);
});

test('normalizeDoi rejects non-DOI strings', () => {
  assert.equal(normalizeDoi('not a doi'), undefined);
  assert.equal(normalizeDoi(''), undefined);
  assert.equal(normalizeDoi(null), undefined);
});

test('normalizeArxivId accepts IDs, URLs and version suffixes', () => {
  assert.equal(normalizeArxivId('arXiv:2404.13544v2'), '2404.13544');
  assert.equal(normalizeArxivId('https://arxiv.org/abs/2404.13544'), '2404.13544');
  assert.equal(normalizeArxivId('https://arxiv.org/pdf/2404.13544v3.pdf'), '2404.13544');
  assert.equal(normalizeArxivId('hep-th/9901001v1'), 'hep-th/9901001');
});

test('normalizeArxivId rejects unrelated text', () => {
  assert.equal(normalizeArxivId('hello'), undefined);
  assert.equal(normalizeArxivId('2404.12'), undefined);
  assert.equal(normalizeArxivId(12), undefined);
});

test('decodeEntities handles named, decimal and hex entities', () => {
  assert.equal(decodeEntities('A &amp; B &lt;C&gt; &#39;x&#x27; &quot;q&quot;'), 'A & B <C> \'x\' "q"');
});

test('stripMarkup removes scripts/tags and collapses whitespace', () => {
  assert.equal(stripMarkup('<script>evil()</script><h1>Title</h1><p>Hello <b>world</b></p>'), 'Title\n Hello world');
});

test('parseArxivFeed maps fields and strips version in the canonical ID', () => {
  const [paper] = parseArxivFeed(arxivAtom());
  assert.equal(paper.arxivId, '2404.13544');
  assert.equal(paper.id, 'arXiv:2404.13544');
  assert.equal(paper.title, 'A Practical Study');
  assert.deepEqual(paper.authors, ['Alice Doe', 'Bob Li']);
  assert.equal(paper.year, 2024);
  assert.equal(paper.doi, '10.1000/jce.2025.01');
  assert.equal(paper.openAccessUrl, 'http://arxiv.org/pdf/2404.13544v2');
  assert.deepEqual(paper.sources, ['arxiv']);
});

test('parseArxivFeed rejects a non-feed response', () => {
  assert.throws(() => parseArxivFeed('<html>busy</html>'), error => error.code === 'INVALID_RESPONSE');
});

test('reconstructAbstract restores word order', () => {
  assert.equal(reconstructAbstract({ world: [1], hello: [0], again: [2] }), 'hello world again');
  assert.equal(reconstructAbstract(null), '');
});

function allSourcesMock(overrides = {}) {
  return async (input) => {
    const url = new URL(String(input));
    if (overrides[url.hostname]) return overrides[url.hostname](url);
    if (url.hostname === 'export.arxiv.org') return textResponse(arxivAtom());
    if (url.hostname === 'api.openalex.org') {
      const work = {
        id: 'https://openalex.org/W1', doi: 'https://doi.org/10.1000/jce.2025.01', display_name: 'OpenAlex title',
        publication_year: 2025, authorships: [{ author: { display_name: 'Alice Doe' } }],
        primary_location: { source: { display_name: 'Journal of Cryptographic Engineering' }, landing_page_url: 'https://example.org/a' },
        abstract_inverted_index: { hello: [0], world: [1] }, cited_by_count: 42, is_retracted: false,
        open_access: { oa_url: 'https://oa.example/paper.pdf' },
      };
      return jsonResponse(url.pathname === '/works' ? { results: [work] } : work);
    }
    if (url.hostname === 'api.crossref.org') {
      const item = {
        DOI: '10.1000/JCE.2025.01', title: ['Crossref title'], author: [{ given: 'Alice', family: 'Doe' }],
        issued: { 'date-parts': [[2025]] }, 'container-title': ['Journal of Cryptographic Engineering'],
        URL: 'https://doi.org/10.1000/jce.2025.01', abstract: 'Abstract <jats:p>hello world</jats:p>', 'is-referenced-by-count': 7,
      };
      return jsonResponse({ message: url.pathname === '/works' ? { items: [item] } : item });
    }
    if (url.hostname === 'api.semanticscholar.org') return jsonResponse({
      data: [{ paperId: 's2', title: 'Semantic title', authors: [{ name: 'Alice Doe' }], year: 2025, venue: 'Venue', abstract: null, url: 'https://sem.example/a', externalIds: { DOI: '10.1000/jce.2025.01', ArXiv: '2404.13544' }, citationCount: 3 }],
    });
    return textResponse('not mocked', 599);
  };
}

test('searchLiterature fans out, merges duplicates and preserves provenance', async () => {
  const result = await searchLiterature({ query: 'side channel cryptography', limit: 10, fetchImpl: allSourcesMock() });
  assert.equal(result.count, 1);
  assert.equal(result.results[0].doi, '10.1000/jce.2025.01');
  assert.deepEqual(result.sources.map(source => [source.name, source.status]), [['arxiv', 'ok'], ['openalex', 'ok'], ['crossref', 'ok'], ['semanticscholar', 'ok']]);
  assert.deepEqual(result.results[0].sources.sort(), ['arxiv', 'crossref', 'openalex', 'semanticscholar']);
  assert.equal(result.results[0].citations, 42);
  assert.match(result.results[0].openAccessUrl, /arxiv\.org\/pdf\/2404\.13544/);
  assert.ok(result.results[0].abstract.startsWith('We study'));
});

test('searchLiterature reports a partial source failure and returns the other results', async () => {
  const result = await searchLiterature({
    query: 'side channel', sources: ['arxiv', 'openalex'], limit: 5,
    fetchImpl: allSourcesMock({ 'export.arxiv.org': () => textResponse('rate limited', 429) }),
  });
  assert.equal(result.count, 1);
  assert.equal(result.sources[0].name, 'arxiv');
  assert.equal(result.sources[0].status, 'error');
  assert.match(result.sources[0].error, /429/);
  assert.equal(result.sources[1].status, 'ok');
});

test('searchLiterature reports all failed sources as errors, not empty evidence', async () => {
  const result = await searchLiterature({
    query: 'side channel', sources: ['arxiv', 'crossref'],
    fetchImpl: async () => textResponse('down', 503),
  });
  assert.equal(result.count, 0);
  assert.equal(result.sources.every(source => source.status === 'error'), true);
  assert.match(formatPapersForDisplay(result), /Sources unavailable/);
});

test('searchLiterature validates short and blank queries', async () => {
  await assert.rejects(() => searchLiterature({ query: 'a', fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => searchLiterature({ query: '   ', fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
});

test('searchLiterature rejects limit below 1 and above 20', async () => {
  await assert.rejects(() => searchLiterature({ query: 'valid query', limit: 0, fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => searchLiterature({ query: 'valid query', limit: 21, fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
});

test('searchLiterature rejects invalid sources and duplicate source names', async () => {
  await assert.rejects(() => searchLiterature({ query: 'valid query', sources: ['arxiv', 'madeup'], fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => searchLiterature({ query: 'valid query', sources: ['arxiv', 'arxiv'], fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
});

test('searchLiterature rejects reversed year bounds and invalid filter type', async () => {
  await assert.rejects(() => searchLiterature({ query: 'valid query', yearFrom: 2025, yearTo: 2020, fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => searchLiterature({ query: 'valid query', openAccessOnly: 'yes', fetchImpl: allSourcesMock() }), error => error.code === 'INVALID_INPUT');
});

test('searchLiterature applies client-side year and open-access filters', async () => {
  const records = [
    { id: 'https://openalex.org/W1', doi: 'https://doi.org/10.1000/oa2023', display_name: 'Open access 2023', publication_year: 2023, authorships: [], primary_location: null, open_access: { oa_url: 'https://oa.example/1.pdf' }, cited_by_count: 1 },
    { id: 'https://openalex.org/W2', doi: 'https://doi.org/10.1000/pay2023', display_name: 'Paywalled 2023', publication_year: 2023, authorships: [], primary_location: null, open_access: {}, cited_by_count: 2 },
    { id: 'https://openalex.org/W3', doi: 'https://doi.org/10.1000/oa2020', display_name: 'Open access 2020', publication_year: 2020, authorships: [], primary_location: null, open_access: { oa_url: 'https://oa.example/3.pdf' }, cited_by_count: 3 },
  ];
  const result = await searchLiterature({ query: 'filter test', sources: ['openalex'], yearFrom: 2022, yearTo: 2024, openAccessOnly: true, fetchImpl: async () => jsonResponse({ results: records }) });
  assert.equal(result.count, 1);
  assert.equal(result.results[0].doi, '10.1000/oa2023');
});

test('mergePapers merges by shared title and prefers the richer record fields', () => {
  const merged = mergePapers([
    { title: 'A Shared Title', authors: ['A B'], year: 2024, doi: '', sources: ['arxiv'], citations: 1, abstract: 'short', _ranks: [{ source: 'arxiv', rank: 1 }] },
    { title: 'A shared title!', authors: ['A B', 'C D'], year: 2024, doi: '10.1000/x', sources: ['crossref'], citations: 9, abstract: 'a much longer abstract', _ranks: [{ source: 'crossref', rank: 2 }] },
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].doi, '10.1000/x');
  assert.equal(merged[0].citations, 9);
  assert.equal(merged[0].abstract, 'a much longer abstract');
  assert.deepEqual(merged[0].sources.sort(), ['arxiv', 'crossref']);
});

test('getWorkByDoi returns OpenAlex metadata when available', async () => {
  const paper = await getWorkByDoi('10.1000/jce.2025.01', { fetchImpl: allSourcesMock() });
  assert.equal(paper.title, 'OpenAlex title');
  assert.equal(paper.doi, '10.1000/jce.2025.01');
  assert.equal(paper.isRetracted, false);
});

test('getWorkByDoi falls back to Crossref after OpenAlex failure', async () => {
  const fetchImpl = allSourcesMock({ 'api.openalex.org': () => textResponse('down', 503) });
  const paper = await getWorkByDoi('10.1000/jce.2025.01', { fetchImpl });
  assert.equal(paper.title, 'Crossref title');
  assert.equal(paper.year, 2025);
});

test('getWorkByDoi rejects malformed DOI without making a request', async () => {
  let called = false;
  await assert.rejects(() => getWorkByDoi('bad', { fetchImpl: async () => { called = true; return jsonResponse({}); } }), error => error.code === 'INVALID_INPUT');
  assert.equal(called, false);
});

test('getArxivById returns a normalized record and rejects a missing response', async () => {
  const paper = await getArxivById('arXiv:2404.13544', { fetchImpl: async () => textResponse(arxivAtom()) });
  assert.equal(paper.title, 'A Practical Study');
  await assert.rejects(() => getArxivById('2404.13544', { fetchImpl: async () => textResponse('<feed></feed>') }), error => error.code === 'NOT_FOUND');
});

test('formatPapersForDisplay summarizes result number, metadata and abstract', () => {
  const text = formatPapersForDisplay({ query: 'q', count: 1, results: [{ title: 'T', year: 2024, venue: 'V', authors: ['A B', 'C D', 'E F', 'G H'], id: 'doi:10.1/x', abstract: 'An abstract' }], sources: [{ name: 'arxiv', status: 'ok' }] });
  assert.match(text, /1 result/);
  assert.match(text, /A B, C D, E F et al\./);
  assert.match(text, /An abstract/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyReferences } from '../lib/verification.js';
import { jsonResponse, textResponse } from './helpers.mjs';

const ITEM = {
  DOI: '10.1000/jce.2025.01',
  title: ['A Practical Study of Side-Channel Resistant Implementations'],
  author: [{ given: 'Alice', family: 'Doe' }, { given: 'Bob', family: 'Li' }],
  issued: { 'date-parts': [[2025]] },
  URL: 'https://doi.org/10.1000/jce.2025.01',
};

function ref(overrides = {}) {
  return overrides.text ?? 'Doe A. A Practical Study of Side-Channel Resistant Implementations. 2025. doi:10.1000/jce.2025.01';
}

function mockFetch({ item = ITEM, items = [ITEM], retracted = false, crossrefStatus = 200, openAlexFail = false } = {}) {
  return async (input) => {
    const url = new URL(String(input));
    if (url.hostname === 'api.openalex.org') {
      if (openAlexFail) return textResponse('down', 503);
      return jsonResponse({ is_retracted: retracted });
    }
    if (url.hostname === 'api.crossref.org') {
      if (crossrefStatus !== 200) return textResponse('not found', crossrefStatus);
      return jsonResponse({ message: url.pathname === '/works' ? { items } : item });
    }
    return textResponse('bad host', 500);
  };
}

test('verifyReferences marks a matching DOI reference as verified', async () => {
  const result = await verifyReferences({ references: [ref()], fetchImpl: mockFetch() });
  assert.equal(result.total, 1);
  assert.equal(result.results[0].status, 'verified');
  assert.equal(result.results[0].matched.doi, '10.1000/jce.2025.01');
  assert.equal(result.results[0].retractionCheck, 'ok');
  assert.deepEqual(result.counts, { verified: 1, needs_review: 0, not_found: 0, unavailable: 0, retracted: 0 });
});

test('verifyReferences flags a year mismatch without declaring the work missing', async () => {
  const result = await verifyReferences({ references: [ref({ text: 'Doe A. A Practical Study of Side-Channel Resistant Implementations. 2020. doi:10.1000/jce.2025.01' })], fetchImpl: mockFetch() });
  assert.equal(result.results[0].status, 'needs_review');
  assert.match(result.results[0].issues.join(' '), /year differs/);
});

test('verifyReferences flags a missing first-author match', async () => {
  const result = await verifyReferences({ references: [ref({ text: 'A Practical Study of Side-Channel Resistant Implementations. 2025. doi:10.1000/jce.2025.01' })], fetchImpl: mockFetch() });
  assert.equal(result.results[0].status, 'needs_review');
  assert.match(result.results[0].issues.join(' '), /first author/);
});

test('verifyReferences reports a retracted work separately', async () => {
  const result = await verifyReferences({ references: [ref()], fetchImpl: mockFetch({ retracted: true }) });
  assert.equal(result.results[0].status, 'retracted');
  assert.match(result.results[0].issues.join(' '), /retracted/);
});

test('verifyReferences leaves retractionCheck unavailable if OpenAlex fails', async () => {
  const result = await verifyReferences({ references: [ref()], fetchImpl: mockFetch({ openAlexFail: true }) });
  assert.equal(result.results[0].status, 'verified');
  assert.equal(result.results[0].retractionCheck, 'unavailable');
});

test('verifyReferences maps HTTP 404 on a DOI to not_found', async () => {
  const result = await verifyReferences({ references: [ref()], fetchImpl: mockFetch({ crossrefStatus: 404 }) });
  assert.equal(result.results[0].status, 'not_found');
});

test('verifyReferences maps a network failure to unavailable, not not_found', async () => {
  const result = await verifyReferences({ references: [ref()], fetchImpl: async () => { throw new TypeError('network down'); } });
  assert.equal(result.results[0].status, 'unavailable');
  assert.match(result.results[0].reason, /network|reach|down/i);
});

test('verifyReferences resolves a reference without DOI using Crossref bibliographic search', async () => {
  const result = await verifyReferences({ references: ['Doe A. A Practical Study of Side-Channel Resistant Implementations. 2025'], fetchImpl: mockFetch() });
  assert.equal(result.results[0].status, 'verified');
  assert.equal(result.results[0].source, 'Crossref');
});

test('verifyReferences returns not_found for a weak title match without DOI', async () => {
  const result = await verifyReferences({ references: ['Completely unrelated essay about medieval poetry'], fetchImpl: mockFetch() });
  assert.equal(result.results[0].status, 'not_found');
  assert.match(result.results[0].reason, /not proof/i);
});

test('verifyReferences validates reference count and item types', async () => {
  await assert.rejects(() => verifyReferences({ references: [], fetchImpl: mockFetch() }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => verifyReferences({ references: Array.from({ length: 21 }, () => 'x'), fetchImpl: mockFetch() }), error => error.code === 'INVALID_INPUT');
  await assert.rejects(() => verifyReferences({ references: ['ok', 3], fetchImpl: mockFetch() }), error => error.code === 'INVALID_INPUT');
});

test('verifyReferences handles mixed results and summarizes counts', async () => {
  const fetchImpl = async (input) => {
    const url = new URL(String(input));
    if (url.hostname === 'api.openalex.org') return jsonResponse({ is_retracted: false });
    if (url.pathname !== '/works') return jsonResponse({ message: ITEM });
    return jsonResponse({ message: { items: [] } });
  };
  const result = await verifyReferences({ references: [ref(), 'Nothing matches this specific phrase'], fetchImpl });
  assert.equal(result.counts.verified, 1);
  assert.equal(result.counts.not_found, 1);
});

test('verifyReferences includes a limitations statement about coverage', async () => {
  const result = await verifyReferences({ references: [ref()], fetchImpl: mockFetch() });
  assert.match(result.limitations, /incomplete|unknown|retraction/i);
});

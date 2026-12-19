import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { addPaper } from '../lib/paper-library.js';
import { addCard, buildGraph, exportKnowledge, getCard, listCards, markCardReviewed, removeCard, reviewCards, updateCard } from '../lib/knowledge.js';
import { landscapeResearch, traceCitations } from '../lib/citation-network.js';
import { withTempDir } from './helpers.mjs';

test('knowledge cards store sources, links and question-answer content; filters and updates work', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Calibration Methods', authors: ['Ada Lovelace'], year: 2024 });
    const concept = await addCard(root, { title: 'Reliability gating', type: 'concept', summary: 'Gate predictions by calibration uncertainty.', tags: ['calibration', 'methods'], paperIds: [paper.id], links: ['Expected calibration error'], sourceQuote: 'Gating reduces unsupported claims.', page: 3 });
    assert.match(concept.card.id, /^card_/);
    assert.equal(concept.card.paperCount, 1);
    assert.equal(concept.card.reviewCount, 0);
    const question = await addCard(root, { title: 'What is reliability gating?', type: 'question', question: 'How does the gate decide?', answer: 'It uses calibration uncertainty.', tags: ['calibration'] });
    assert.equal((await listCards(root, { type: 'concept', tag: 'calibration', query: 'uncertainty' })).total, 1);
    assert.equal((await listCards(root, { paperId: paper.id })).cards[0].id, concept.card.id);
    const updated = await updateCard(root, concept.card.id, { summary: 'Updated summary.', links: ['Expected calibration error', 'Selective prediction'], tags: ['calibration', 'selective'] });
    assert.equal(updated.card.summary, 'Updated summary.');
    assert.equal(updated.card.links.length, 2);
    await assert.rejects(() => addCard(root, { title: 'Bad reference', paperIds: ['doi:missing'] }), error => error.code === 'NOT_FOUND');
    const queue = await reviewCards(root, { tag: 'calibration' });
    assert.equal(queue.total, 1);
    assert.equal(queue.cards[0].id, question.card.id);
    const reviewed = await markCardReviewed(root, question.card.id);
    assert.equal(reviewed.card.reviewCount, 1);
    assert.ok(reviewed.card.lastReviewedAt);
    assert.equal((await getCard(root, question.card.id)).reviewCount, 1);
    const removed = await removeCard(root, question.card.id);
    assert.equal(removed.total, 1);
  });
});

test('knowledge graph connects cards, papers, tags and free concept links; export provides Markdown/JSON/Mermaid', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'A Local Paper', authors: ['Researcher'], year: 2025 });
    const first = await addCard(root, { title: 'Calibration', type: 'concept', tags: ['measurement'], paperIds: [paper.id], links: ['Selective prediction', 'Expected calibration error'] });
    const second = await addCard(root, { title: 'Selective prediction', type: 'method', tags: ['measurement'], links: ['Calibration'] });
    const graph = await buildGraph(root);
    assert.equal(graph.counts.cards, 2);
    assert.ok(graph.nodes.some(node => node.id === `card:${first.card.id}`));
    assert.ok(graph.nodes.some(node => node.id === `paper:${paper.id}` && node.type === 'paper'));
    assert.ok(graph.nodes.some(node => node.type === 'tag' && node.label === 'measurement'));
    assert.ok(graph.nodes.some(node => node.type === 'concept' && node.label === 'Expected calibration error'));
    assert.ok(graph.edges.some(edge => edge.kind === 'related' && edge.from === `card:${first.card.id}` && edge.to === `card:${second.card.id}`));
    const exported = await exportKnowledge(root, { formats: ['markdown', 'json', 'mermaid'], output: '.research-suite/knowledge/test-graph' });
    assert.equal(exported.files.length, 3);
    const md = await readFile(path.join(root, exported.files.find(file => file.path.endsWith('.md')).path), 'utf8');
    assert.match(md, /# Knowledge cards and concept graph/);
    assert.match(md, /```mermaid/);
    assert.match(md, /Calibration/);
    const mmd = await readFile(path.join(root, exported.files.find(file => file.path.endsWith('.mmd')).path), 'utf8');
    assert.match(mmd, /^flowchart LR/);
    const json = JSON.parse(await readFile(path.join(root, exported.files.find(file => file.path.endsWith('.json')).path), 'utf8'));
    assert.equal(json.graph.counts.cards, 2);
  });
});

const SEED = { id: 'https://openalex.org/W100', doi: 'https://doi.org/10.1000/seed', display_name: 'Seed Paper on Calibration', publication_year: 2024, authorships: [{ author: { display_name: 'Ada Lovelace' } }], primary_location: { source: { display_name: 'Journal of Tests' } }, cited_by_count: 5, referenced_works: ['https://openalex.org/W200'], open_access: { oa_url: '' }, best_oa_location: null, abstract_inverted_index: null };
const REFERENCE = { id: 'https://openalex.org/W200', doi: 'https://doi.org/10.1000/ref', display_name: 'Reference Paper on Selective Prediction', publication_year: 2020, authorships: [{ author: { display_name: 'Grace Hopper' } }], primary_location: { source: { display_name: 'Journal of References' } }, cited_by_count: 12, abstract_inverted_index: { select: [0], prediction: [1] } };
const CITING = { id: 'https://openalex.org/W300', doi: 'https://doi.org/10.1000/citing', display_name: 'Citing Paper on Reliability', publication_year: 2025, authorships: [{ author: { display_name: 'Alan Turing' } }], primary_location: { source: { display_name: 'Journal of Citations' } }, cited_by_count: 2, abstract_inverted_index: null };

test('citation trace resolves local paper DOI, fetches references and citations, and stores JSON + Mermaid', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Seed Paper on Calibration', doi: '10.1000/seed', year: 2024 });
    const seen = [];
    const fetchImpl = async url => {
      const u = new URL(String(url)); seen.push(u.toString());
      if (u.pathname.includes('/works/W100')) return new Response(JSON.stringify(SEED), { status: 200, headers: { 'content-type': 'application/json' } });
      if (u.pathname.includes('/works/W200')) return new Response(JSON.stringify(REFERENCE), { status: 200, headers: { 'content-type': 'application/json' } });
      if (u.pathname.endsWith('/works') && u.searchParams.get('filter') === 'cites:W100') return new Response(JSON.stringify({ results: [CITING] }), { status: 200, headers: { 'content-type': 'application/json' } });
      if (u.pathname.includes('/works/https://doi.org/')) return new Response(JSON.stringify({ id: SEED.id, doi: SEED.doi, display_name: SEED.display_name, publication_year: SEED.publication_year, authorships: SEED.authorships, primary_location: SEED.primary_location, cited_by_count: SEED.cited_by_count }), { status: 200, headers: { 'content-type': 'application/json' } });
      throw new Error('Unexpected URL ' + u);
    };
    const trace = await traceCitations(root, { paperId: paper.id, limit: 5 }, { fetchImpl });
    assert.equal(trace.seed.title, 'Seed Paper on Calibration');
    assert.equal(trace.references.length, 1);
    assert.equal(trace.references[0].title, 'Reference Paper on Selective Prediction');
    assert.equal(trace.citations.length, 1);
    assert.equal(trace.citations[0].title, 'Citing Paper on Reliability');
    assert.equal(trace.counts.referencesAvailable, 1);
    assert.match(trace.mermaid, /Seed Paper on Calibration/);
    assert.match(trace.mermaid, /R0 --> S/);
    const saved = JSON.parse(await readFile(path.join(root, trace.traceFile), 'utf8'));
    assert.equal(saved.references[0].doi, '10.1000/ref');
    assert.ok(seen.some(url => url.includes('filter=cites%3AW100') || url.includes('filter=cites:W100')));
  });
});

test('research landscape summarizes a queried sample by year, venue, keywords and citations', async () => {
  await withTempDir(async root => {
    const fetchImpl = async url => {
      const u = new URL(String(url));
      if (!u.pathname.endsWith('/works')) throw new Error('Unexpected URL ' + u);
      return new Response(JSON.stringify({ results: [SEED, REFERENCE, CITING], meta: { count: 3 } }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const result = await landscapeResearch(root, { query: 'calibration for selective prediction', limit: 5, sources: ['openalex'] }, { fetchImpl, config: { contactEmail: 'researcher@example.org' } });
    assert.equal(result.count, 3);
    assert.deepEqual(result.byYear.map(item => [item.name, item.count]), [[2020, 1], [2024, 1], [2025, 1]]);
    assert.ok(result.topVenues.some(item => item.name === 'Journal of Tests'));
    assert.ok(result.topKeywords.some(item => item.name === 'calibration'));
    assert.equal(result.topPapers[0].title, 'Reference Paper on Selective Prediction');
    assert.equal(result.failedSources.length, 0);
    assert.match(await readFile(path.join(root, result.markdownFile), 'utf8'), /^# Research landscape: calibration for selective prediction/);
    assert.equal(JSON.parse(await readFile(path.join(root, result.jsonFile), 'utf8')).count, 3);
  });
});

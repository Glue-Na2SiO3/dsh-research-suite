import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildSearchQuery, getSearchQuery, listSearchQueries, removeSearchQuery, runSearchQuery, saveSearchQuery } from '../lib/search-queries.js';
import { exportLibrary, buildReadingMatrix } from '../lib/library-export.js';
import { addPaper, addNote, addAnnotation } from '../lib/paper-library.js';
import { addCard } from '../lib/knowledge.js';
import { withTempDir } from './helpers.mjs';

test('structured query builder combines all/any/none terms and validates inputs', () => {
  const built = buildSearchQuery({ all: ['calibration', 'selective prediction'], any: ['transformers', 'attention'], none: ['medical imaging'], yearFrom: 2020, yearTo: 2025, openAccessOnly: true, title: ['calibration'], language: 'en', sources: ['openalex'] });
  assert.match(built.query, /"calibration" "selective prediction"/);
  assert.match(built.query, /\("transformers" OR "attention"\)/);
  assert.match(built.query, /NOT "medical imaging"/);
  assert.equal(built.plan.yearFrom, 2020);
  assert.equal(built.plan.openAccessOnly, true);
  assert.deepEqual(built.plan.sources, ['openalex']);
  assert.throws(() => buildSearchQuery({ all: ['x'], yearFrom: 2025, yearTo: 2020 }), /yearFrom/);
  assert.throws(() => buildSearchQuery({ any: [] }), /keyword/);
});

test('saved searches persist, update by name, list/get/delete, and run with post-filters', async () => {
  await withTempDir(async root => {
    const saved = await saveSearchQuery(root, { name: 'Calibration watch', all: ['calibration'], title: ['calibration'], sources: ['openalex'], yearFrom: 2020, openAccessOnly: false });
    assert.equal(saved.created, true);
    assert.match(saved.query.query, /"calibration"/);
    const again = await saveSearchQuery(root, { name: 'Calibration watch', all: ['calibration', 'reliability'], title: ['calibration'], sources: ['openalex'] });
    assert.equal(again.created, false);
    assert.equal((await listSearchQueries(root, { query: 'watch' })).total, 1);
    const fetched = await getSearchQuery(root, saved.query.id);
    assert.equal(fetched.query.name, 'Calibration watch');
    const fetchImpl = async url => {
      const u = new URL(String(url));
      if (!u.pathname.endsWith('/works')) throw new Error('Unexpected URL ' + u);
      return new Response(JSON.stringify({ results: [
        { id: 'https://openalex.org/W1', display_name: 'Calibration for reliability', publication_year: 2024, authorships: [{ author: { display_name: 'Ada Lovelace' } }], primary_location: { source: { display_name: 'Journal' } }, cited_by_count: 2, doi: null, is_retracted: false, abstract_inverted_index: null },
        { id: 'https://openalex.org/W2', display_name: 'Unrelated topic', publication_year: 2024, authorships: [{ author: { display_name: 'Grace Hopper' } }], primary_location: { source: { display_name: 'Journal' } }, cited_by_count: 1, doi: null, is_retracted: false, abstract_inverted_index: null },
      ], meta: { count: 2 } }), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const run = await runSearchQuery(root, { queryId: saved.query.id, limit: 5 }, { fetchImpl });
    assert.equal(run.count, 1);
    assert.equal(run.returnedBeforePostFilters, 2);
    assert.equal(run.results[0].title, 'Calibration for reliability');
    assert.ok(run.ranAt);
    assert.equal((await getSearchQuery(root, saved.query.id)).query.lastResultCount, 1);
    const removed = await removeSearchQuery(root, saved.query.id);
    assert.equal(removed.total, 0);
  });
});

test('local library exports BibTeX, CSL JSON, RIS, Markdown and full JSON with notes/annotations', async () => {
  await withTempDir(async root => {
    const a = await addPaper(root, { title: 'Calibration for Reliability', authors: ['Ada Lovelace', 'Grace Hopper'], year: 2024, venue: 'Journal of Tests', doi: '10.1000/cal.1', tags: ['calibration'] });
    await addPaper(root, { title: 'Selective Prediction', authors: ['Alan Turing'], year: 2023, venue: 'Venue', tags: ['selective'] });
    await addNote(root, a.paper.id, 'Key note: verify calibration; not a claim of safety.');
    await addAnnotation(root, a.paper.id, { quote: 'Calibration is important', comment: 'key quote', page: 2, color: '#f4d35e' });
    const bib = await exportLibrary(root, { format: 'bibtex', tags: [], output: '.research-suite/papers/exports/test-library' });
    const bibText = await readFile(path.join(root, bib.path), 'utf8');
    assert.match(bibText, /@article\{/);
    assert.match(bibText, /Calibration for Reliability/);
    assert.equal(bib.count, 2);
    const csl = await exportLibrary(root, { format: 'csljson', output: '.research-suite/papers/exports/test-library-csl' });
    const cslJson = JSON.parse(await readFile(path.join(root, csl.path), 'utf8'));
    assert.equal(cslJson.length, 2);
    assert.ok(cslJson.some(item => item.title === 'Calibration for Reliability'));
    const ris = await exportLibrary(root, { format: 'ris', output: '.research-suite/papers/exports/test-library-ris' });
    assert.match(await readFile(path.join(root, ris.path), 'utf8'), /^TY  - JOUR/m);
    const md = await exportLibrary(root, { format: 'markdown', output: '.research-suite/papers/exports/test-library-md' });
    const mdText = await readFile(path.join(root, md.path), 'utf8');
    assert.match(mdText, /Key note: verify calibration/);
    assert.match(mdText, /Quote.*p\. 2.*Calibration is important/);
    const filtered = await exportLibrary(root, { format: 'json', tag: 'selective', output: '.research-suite/papers/exports/test-library-filtered' });
    const filteredJson = JSON.parse(await readFile(path.join(root, filtered.path), 'utf8'));
    assert.equal(filteredJson.count, 1);
    assert.equal(filteredJson.papers[0].title, 'Selective Prediction');
  });
});

test('reading matrix derives question/method/finding/limitation cells from linked knowledge cards and writes CSV/Markdown/JSON', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Matrix Paper', authors: ['Ada'], year: 2025 });
    await addCard(root, { title: 'Q1', type: 'question', question: 'Does calibration transfer?', paperIds: [paper.id] });
    await addCard(root, { title: 'Method A', type: 'method', summary: 'Selective gating', paperIds: [paper.id] });
    await addCard(root, { title: 'Finding evidence', type: 'finding', summary: 'Improved reliability', paperIds: [paper.id] });
    await addCard(root, { title: 'Limitation', type: 'note', summary: 'Single dataset only', tags: ['limitation'], paperIds: [paper.id] });
    await addNote(root, paper.id, 'Short reading note.');
    const md = await buildReadingMatrix(root, { format: 'markdown', output: '.research-suite/papers/exports/test-matrix' });
    assert.equal(md.count, 1);
    assert.equal(md.rows[0].methods, 'Method A — Selective gating');
    assert.match(md.rows[0].limitations, /Single dataset only/);
    const mdText = await readFile(path.join(root, md.path), 'utf8');
    assert.match(mdText, /^# Reading matrix/);
    assert.match(mdText, /Does calibration transfer/);
    const csv = await buildReadingMatrix(root, { format: 'csv', output: '.research-suite/papers/exports/test-matrix-csv' });
    assert.match(await readFile(path.join(root, csv.path), 'utf8'), /researchQuestion,methods,findings/);
    const json = await buildReadingMatrix(root, { format: 'json', output: '.research-suite/papers/exports/test-matrix-json' });
    assert.equal(JSON.parse(await readFile(path.join(root, json.path), 'utf8')).rows[0].annotations, 0);
  });
});

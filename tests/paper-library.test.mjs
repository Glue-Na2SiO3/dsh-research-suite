import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  addAnnotation,
  addNote,
  addPaper,
  createCollection,
  deleteAnnotation,
  deleteNote,
  getPaper,
  librarySummary,
  listCollections,
  searchPapers,
  setCollectionMembership,
  setPaperTextIndex,
  updateNote,
  updatePaper,
} from '../lib/paper-library.js';
import { withTempDir } from './helpers.mjs';

const PAPER = {
  title: 'A Self-Contained Research Note', authors: ['Alice Doe', 'Bob Li'], year: 2025, venue: 'Journal of Local Research',
  abstract: 'We study reproducible local libraries.', doi: 'https://doi.org/10.1000/local.1', tags: ['reproducibility'], status: 'unread', rating: 3,
};

test('local paper library adds papers with stable IDs and merges duplicates', async () => {
  await withTempDir(async root => {
    const first = await addPaper(root, PAPER);
    assert.equal(first.created, true);
    assert.equal(first.paper.id, 'doi:10.1000/local.1');
    assert.deepEqual(first.paper.authors, ['Alice Doe', 'Bob Li']);
    const again = await addPaper(root, { ...PAPER, title: `${PAPER.title}!`, tags: ['local-first'], abstract: '' });
    assert.equal(again.created, false);
    assert.equal(again.merged, true);
    assert.equal(again.total, 1);
    assert.deepEqual(again.paper.tags.sort(), ['local-first', 'reproducibility']);
    assert.equal(again.paper.abstract, PAPER.abstract);
  });
});

test('library list filters by query, tag, status and favorite', async () => {
  await withTempDir(async root => {
    await addPaper(root, PAPER);
    await addPaper(root, { title: 'Another Paper About Graphs', authors: ['Carol'], year: 2024, tags: ['graphs'], favorite: true, status: 'reading' });
    const byQuery = await searchPapers(root, { query: 'graphs', limit: 10 });
    assert.equal(byQuery.total, 1);
    assert.equal(byQuery.papers[0].title, 'Another Paper About Graphs');
    const byTag = await searchPapers(root, { tag: 'reproducibility' });
    assert.equal(byTag.total, 1);
    const reading = await searchPapers(root, { status: 'reading' });
    assert.equal(reading.papers[0].favorite, true);
    const favorite = await searchPapers(root, { favorite: true });
    assert.equal(favorite.total, 1);
  });
});

test('collections organize papers and report membership counts', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, PAPER);
    const { collection } = await createCollection(root, 'Reproducibility', 'Papers about rerunning work');
    assert.equal(collection.id, 'reproducibility');
    await setCollectionMembership(root, paper.id, collection.id, true);
    let paperNow = await getPaper(root, paper.id);
    assert.deepEqual(paperNow.collections, [collection.id]);
    assert.equal((await listCollections(root))[0].count, 1);
    const listed = await searchPapers(root, { collection: collection.id });
    assert.equal(listed.total, 1);
    await setCollectionMembership(root, paper.id, collection.id, false);
    paperNow = await getPaper(root, paper.id);
    assert.deepEqual(paperNow.collections, []);
  });
});

test('notes support add, update, delete and are searchable', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, PAPER);
    const { note } = await addNote(root, paper.id, 'The ablation matters.', { kind: 'reading', tags: ['ablation'] });
    assert.match((await searchPapers(root, { query: 'ablation' })).papers[0].id, /^doi:/);
    const updated = await updateNote(root, paper.id, note.id, 'The ablation is essential.');
    assert.equal(updated.note.text, 'The ablation is essential.');
    const deleted = await deleteNote(root, paper.id, note.id);
    assert.equal(deleted.deleted, note.id);
    assert.equal((await getPaper(root, paper.id)).notes.length, 0);
  });
});

test('colored annotations persist page/offset anchors and can be deleted', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, PAPER);
    const { annotation } = await addAnnotation(root, paper.id, { quote: 'The local library is reproducible.', comment: 'Core claim', color: '#65d8ae', page: 4, startOffset: 120, endOffset: 151 });
    assert.equal(annotation.color, '#65d8ae');
    assert.equal(annotation.page, 4);
    assert.equal((await searchPapers(root, { query: 'core claim' })).total, 1);
    await deleteAnnotation(root, paper.id, annotation.id);
    assert.equal((await getPaper(root, paper.id)).annotations.length, 0);
  });
});

test('update changes reading state/tags/rating and rejects invalid values', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, PAPER);
    const updated = await updatePaper(root, paper.id, { status: 'read', favorite: true, rating: 5, tags: ['read', 'notes'] });
    assert.equal(updated.paper.status, 'read');
    assert.equal(updated.paper.favorite, true);
    assert.equal(updated.paper.rating, 5);
    assert.deepEqual(updated.paper.tags, ['read', 'notes']);
    await assert.rejects(() => updatePaper(root, paper.id, { status: 'done-ish' }), /status must be one of/);
    await assert.rejects(() => addAnnotation(root, paper.id, { quote: 'x', color: 'red' }), /#rrggbb/);
  });
});

test('cached full text becomes searchable after text indexing', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, PAPER);
    const textFile = path.join(root, '.research-suite', 'papers', 'text', 'sample.txt');
    await mkdir(path.dirname(textFile), { recursive: true });
    await writeFile(textFile, 'A uniquely indexable phrase about temporal calibration appears only here.', 'utf8');
    await setPaperTextIndex(root, paper.id, { textFile: '.research-suite/papers/text/sample.txt', pageCount: 9, textChars: 78 });
    const result = await searchPapers(root, { query: 'temporal calibration' });
    assert.equal(result.total, 1);
    assert.equal(result.papers[0].title, PAPER.title);
  });
});

test('library summary counts statuses, favorites, notes, annotations and tags', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, PAPER);
    const other = await addPaper(root, { title: 'Second Paper', authors: ['D'], year: 2022, status: 'read', favorite: true, tags: ['graphs'] });
    await addNote(root, paper.id, 'one note');
    await addAnnotation(root, paper.id, { quote: 'highlight' });
    const summary = await librarySummary(root);
    assert.equal(summary.total, 2);
    assert.equal(summary.byStatus.unread, 1);
    assert.equal(summary.byStatus.read, 1);
    assert.equal(summary.favorites, 1);
    assert.equal(summary.notes, 1);
    assert.equal(summary.annotations, 1);
    assert.ok(summary.tags.some(tag => tag.tag === 'graphs'));
    assert.ok(other.created);
  });
});

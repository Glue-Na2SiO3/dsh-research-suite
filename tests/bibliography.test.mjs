import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  addPaperToBibliography,
  dedupeBibliography,
  exportBibliography,
  formatStoredEntry,
  importBibliography,
  listBibliography,
  removeFromBibliography,
  searchBibliography,
} from '../lib/bibliography.js';
import { toBibTeX } from '../lib/citations.js';
import { SAMPLE_PAPER, withTempDir } from './helpers.mjs';

test('addPaperToBibliography generates a key and persists the entry', async () => {
  await withTempDir(async root => {
    const added = await addPaperToBibliography(root, SAMPLE_PAPER);
    assert.equal(added.key, 'doe2025practical');
    assert.equal(added.total, 1);
    const entries = await listBibliography(root);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].paper.doi, SAMPLE_PAPER.doi);
  });
});

test('addPaperToBibliography honors an explicit key and avoids key collisions', async () => {
  await withTempDir(async root => {
    const first = await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'custom' });
    const second = await addPaperToBibliography(root, { ...SAMPLE_PAPER, title: 'Another Paper' }, { key: 'custom' });
    assert.equal(first.key, 'custom');
    assert.notEqual(second.key, 'custom');
    assert.equal(second.total, 2);
  });
});

test('addPaperToBibliography overwrite replaces only the same key', async () => {
  await withTempDir(async root => {
    await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'custom' });
    const updated = await addPaperToBibliography(root, { ...SAMPLE_PAPER, title: 'Replacement title' }, { key: 'custom', overwrite: true });
    assert.equal(updated.total, 1);
    const entries = await listBibliography(root);
    assert.equal(entries[0].paper.title, 'Replacement title');
  });
});

test('addPaperToBibliography rejects missing or empty titles', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => addPaperToBibliography(root, null), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => addPaperToBibliography(root, { authors: ['A'] }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => addPaperToBibliography(root, { title: '   ' }), error => error.code === 'INVALID_INPUT');
  });
});

test('searchBibliography searches key, title, author and abstract with a limit', async () => {
  await withTempDir(async root => {
    await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'k1' });
    await addPaperToBibliography(root, { title: 'Quantum networks', authors: ['Zed'], abstract: 'entanglement' }, { key: 'k2' });
    assert.equal((await searchBibliography(root, 'quantum')).length, 1);
    assert.equal((await searchBibliography(root, 'zed entanglement')).length, 1);
    assert.equal((await searchBibliography(root, '')).length, 2);
    assert.equal((await searchBibliography(root, '', { limit: 1 })).length, 1);
  });
});

test('importBibliography imports BibTeX and skips duplicate keys and DOIs', async () => {
  await withTempDir(async root => {
    const bib = `${toBibTeX(SAMPLE_PAPER, { key: 'sample' })}\n${toBibTeX({ ...SAMPLE_PAPER, title: 'Duplicate DOI' }, { key: 'other' })}\n${toBibTeX({ title: 'Second Work', authors: ['Y Wang'], year: 2024 }, { key: 'second' })}`;
    const result = await importBibliography(root, bib);
    assert.deepEqual({ added: result.added, skipped: result.skipped, updated: result.updated }, { added: 2, skipped: 1, updated: 0 });
    assert.equal(result.total, 2);
    const again = await importBibliography(root, bib);
    assert.equal(again.added, 0);
    assert.equal(again.total, 2);
  });
});

test('importBibliography updates an existing entry when overwrite is true', async () => {
  await withTempDir(async root => {
    await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'sample' });
    const result = await importBibliography(root, toBibTeX({ ...SAMPLE_PAPER, title: 'Updated' }, { key: 'sample' }), { overwrite: true });
    assert.equal(result.updated, 1);
    assert.equal(result.total, 1);
    assert.equal((await listBibliography(root))[0].paper.title, 'Updated');
  });
});

test('importBibliography accepts JSON papers and pre-built entries', async () => {
  await withTempDir(async root => {
    const papers = [{ ...SAMPLE_PAPER }, { title: 'Second paper', authors: ['B C'], year: 2024, key: 'second-paper' }];
    const result = await importBibliography(root, JSON.stringify(papers), { format: 'json' });
    assert.equal(result.added, 2);
    const entries = await importBibliography(root, JSON.stringify([{ type: 'book', key: 'manual', fields: { title: 'Manual Entry' } }]), { format: 'json' });
    assert.equal(entries.added, 1);
  });
});

test('importBibliography rejects empty and malformed content', async () => {
  await withTempDir(async root => {
    await assert.rejects(() => importBibliography(root, ' '), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => importBibliography(root, '{not json', { format: 'json' }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => importBibliography(root, JSON.stringify([1]), { format: 'json' }), error => error.code === 'INVALID_INPUT');
  });
});

test('exportBibliography emits bibtex, json and csljson', async () => {
  await withTempDir(async root => {
    await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'sample' });
    const bib = await exportBibliography(root, 'bibtex');
    assert.match(bib.content, /^@article\{sample,/);
    const json = await exportBibliography(root, 'json');
    assert.equal(JSON.parse(json.content)[0].key, 'sample');
    const csl = await exportBibliography(root, 'csljson');
    assert.equal(JSON.parse(csl.content)[0].title, SAMPLE_PAPER.title);
    await assert.rejects(() => exportBibliography(root, 'yaml'), error => error.code === 'INVALID_INPUT');
  });
});

test('removeFromBibliography removes by key and reports absence', async () => {
  await withTempDir(async root => {
    await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'gone' });
    assert.deepEqual(await removeFromBibliography(root, 'gone'), { removed: true, total: 0 });
    assert.deepEqual(await removeFromBibliography(root, 'gone'), { removed: false, total: 0 });
  });
});

test('dedupeBibliography merges entries sharing a DOI and keeps missing fields', async () => {
  await withTempDir(async root => {
    await importBibliography(root, `@article{a, title={A Unique Test Title for Duplicate Detection}, year={2024}, author={Alice Doe}}\n@article{b, title={A unique test title for duplicate detection}, author={Alice Doe}, year={2024}, volume={9}, note={extra}}`);
    const result = await dedupeBibliography(root);
    assert.equal(result.removed, 1);
    assert.equal(result.total, 1);
    const [entry] = await listBibliography(root);
    assert.equal(entry.fields.volume, '9');
    assert.equal(entry.fields.note, 'extra');
  });
});

test('formatStoredEntry delegates to citation styles', async () => {
  await withTempDir(async root => {
    await addPaperToBibliography(root, SAMPLE_PAPER, { key: 'sample' });
    const [entry] = await listBibliography(root);
    assert.match(formatStoredEntry(entry, 'apa'), /^Doe, A\., Li, B\., & Zhang, C\./);
    assert.match(formatStoredEntry(entry, 'bibtex'), /^@article\{/);
  });
});

test('a corrupt library.json produces a typed error', async () => {
  await withTempDir(async root => {
    const directory = path.join(root, '.research-suite');
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'library.json'), '{broken', 'utf8');
    await assert.rejects(() => listBibliography(root), error => error.code === 'STORE_CORRUPT');
  });
});

test('concurrent additions do not lose bibliography entries', async () => {
  await withTempDir(async root => {
    await Promise.all(Array.from({ length: 6 }, (_, index) => addPaperToBibliography(root, { ...SAMPLE_PAPER, title: `Concurrent paper ${index}`, doi: `10.1000/conc.${index}` }, { key: `c${index}` })));
    const entries = await listBibliography(root);
    assert.equal(entries.length, 6);
    assert.equal(new Set(entries.map(entry => entry.key)).size, 6);
  });
});

test('importing a duplicate citation key skips it without corrupting the library', async () => {
  await withTempDir(async root => {
    const result = await importBibliography(root, '@article{same, title={First}}\n@article{same, title={Second}}');
    assert.equal(result.added, 1);
    assert.equal(result.skipped, 1);
    const entries = await listBibliography(root);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].key, 'same');
    assert.equal(entries[0].paper.title, 'First');
  });
});

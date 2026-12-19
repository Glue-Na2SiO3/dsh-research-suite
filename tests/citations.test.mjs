import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bibEntryToPaper,
  entriesToBibTeX,
  formatCitation,
  generateCiteKey,
  parseBibTeX,
  splitAuthor,
  toBibTeX,
  toCslJson,
  toRIS,
} from '../lib/citations.js';
import { SAMPLE_PAPER } from './helpers.mjs';

test('generateCiteKey combines author, year and title and adds collision suffixes', () => {
  const occupied = new Set(['doe2025practical']);
  assert.equal(generateCiteKey(SAMPLE_PAPER, occupied), 'doe2025practical2');
  assert.equal(generateCiteKey(SAMPLE_PAPER), 'doe2025practical');
});

test('generateCiteKey handles missing author, year and punctuation-only titles', () => {
  assert.equal(generateCiteKey({ title: 'On the ---', year: 2020 }), 'anon2020untitled');
  assert.equal(generateCiteKey({ title: '!!!' }), 'anonnduntitled');
});

test('splitAuthor separates family and given names and handles mononyms', () => {
  assert.deepEqual(splitAuthor('Alice Marie Doe'), { family: 'Doe', given: 'Alice Marie' });
  assert.deepEqual(splitAuthor('Plato'), { family: 'Plato', given: '' });
});

test('toBibTeX produces a valid article entry with fields', () => {
  const bib = toBibTeX(SAMPLE_PAPER, { key: 'doe2025practical' });
  assert.match(bib, /^@article\{doe2025practical,/);
  assert.match(bib, /title = \{A Practical Study of Side-Channel Resistant Implementations\}/);
  assert.match(bib, /author = \{Alice Doe and Bob Li and Carol Zhang\}/);
  assert.match(bib, /journal = \{Journal of Cryptographic Engineering\}/);
  assert.match(bib, /pages = \{101-120\}/);
  assert.match(bib, /doi = \{10\.1000\/jce\.2025\.01\}/);
});

test('toBibTeX uses misc and arXiv fields for a preprint', () => {
  const bib = toBibTeX({ title: 'Preprint', arxivId: '2404.13544', year: 2024 }, { key: 'preprint' });
  assert.match(bib, /^@misc\{preprint,/);
  assert.match(bib, /eprint = \{2404\.13544\}/);
  assert.match(bib, /archivePrefix = \{arXiv\}/);
});

test('toBibTeX escapes LaTeX-special characters', () => {
  const bib = toBibTeX({ title: 'A & B: 50% of $x_1$ # {test}', authors: ['A B'], year: 2024 }, { key: 'special' });
  assert.match(bib, /A \\& B: 50\\% of \\\$x\\_1\\\$ \\# \\\{test\\\}/);
});

test('toRIS emits one RIS record with required tags and terminator', () => {
  const ris = toRIS(SAMPLE_PAPER);
  assert.match(ris, /^TY  - JOUR\n/);
  assert.match(ris, /\nTI  - A Practical Study/);
  assert.match(ris, /\nSP  - 101\n/);
  assert.match(ris, /\nEP  - 120\n/);
  assert.match(ris, /\nDO  - 10\.1000\/jce\.2025\.01\n/);
  assert.ok(ris.trimEnd().endsWith('ER  -'));
});

test('toCslJson exposes structured author and publication fields', () => {
  const csl = toCslJson(SAMPLE_PAPER);
  assert.equal(csl.type, 'article-journal');
  assert.deepEqual(csl.author[0], { family: 'Doe', given: 'Alice' });
  assert.deepEqual(csl.issued, { 'date-parts': [[2025]] });
  assert.equal(csl.DOI, '10.1000/jce.2025.01');
});

test('formatCitation supports APA', () => {
  const text = formatCitation(SAMPLE_PAPER, 'apa');
  assert.match(text, /^Doe, A\., Li, B\., & Zhang, C\. \(2025\)\./);
  assert.match(text, /https:\/\/doi\.org\/10\.1000\/jce\.2025\.01/);
});

test('formatCitation supports IEEE', () => {
  const text = formatCitation(SAMPLE_PAPER, 'ieee');
  assert.match(text, /^A\. Doe, B\. Li and C\. Zhang, "A Practical Study/);
  assert.match(text, /vol\. 12, no\. 3, pp\. 101–120, 2025/);
});

test('formatCitation supports GB/T 7714', () => {
  const text = formatCitation(SAMPLE_PAPER, 'gbt7714');
  assert.match(text, /^DOE A, LI B, ZHANG C\. A Practical Study.*\[J\]\. Journal of Cryptographic Engineering, 2025, 12\(3\): 101–120\. DOI: 10\.1000\/jce\.2025\.01\./);
});

test('GB/T citation avoids doubled punctuation and normalizes multi-hyphen page ranges', () => {
  const text = formatCitation({ ...SAMPLE_PAPER, authors: ['Alice Doe', 'Bob Li', 'Carol Zhang', 'Dan Wu'], pages: '436–-444' }, 'gbt7714');
  assert.match(text, /et al\. A Practical Study/);
  assert.doesNotMatch(text, /et al\.\./);
  assert.match(text, /436–444/);
  assert.doesNotMatch(text, /–-/);
});

test('formatCitation supports MLA and Chicago author lists', () => {
  assert.match(formatCitation(SAMPLE_PAPER, 'mla'), /^Doe, Alice, et al\. "A Practical Study/);
  assert.match(formatCitation(SAMPLE_PAPER, 'chicago'), /^Doe, Alice, and Bob Li, and Carol Zhang\./);
});

test('formatCitation supports ris, bibtex and csljson aliases', () => {
  assert.match(formatCitation(SAMPLE_PAPER, 'ris'), /^TY  - JOUR/);
  assert.match(formatCitation(SAMPLE_PAPER, 'bibtex'), /^@article\{/);
  assert.equal(JSON.parse(formatCitation(SAMPLE_PAPER, 'csljson')).title, SAMPLE_PAPER.title);
});

test('formatCitation rejects an unknown style', () => {
  assert.throws(() => formatCitation(SAMPLE_PAPER, 'harvard'), error => error.code === 'INVALID_INPUT');
});

test('formatCitation rejects a paper without a title', () => {
  for (const style of ['apa', 'ieee', 'ris', 'bibtex']) {
    assert.throws(() => formatCitation({ authors: ['A B'], year: 2024 }, style), error => error.code === 'INVALID_INPUT');
  }
});

test('formatCitation handles missing authors and year without inventing them', () => {
  const text = formatCitation({ title: 'Anonymous note', venue: 'Archive' }, 'apa');
  assert.match(text, /^\(n\.d\.\)\. Anonymous note\./);
});

test('parseBibTeX parses braces, nested braces, quoted values and comments', () => {
  const input = `% a comment\n@string{foo = "bar"}\n@article{doe2025, title = {A {Nested} Title}, author = "Doe, Alice and Li, Bob", year = 2025, note = {50% done}}`;
  const [entry] = parseBibTeX(input);
  assert.equal(entry.key, 'doe2025');
  assert.equal(entry.type, 'article');
  assert.equal(entry.fields.title, 'A {Nested} Title');
  assert.equal(entry.fields.author, 'Doe, Alice and Li, Bob');
  assert.equal(entry.fields.year, '2025');
  assert.equal(entry.fields.note, '50% done');
});

test('parseBibTeX skips @comment and @preamble blocks', () => {
  const entries = parseBibTeX('@comment{ignored @article{x,title={no}}} @book{b1, title={A Book}}');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].type, 'book');
});

test('parseBibTeX rejects malformed entries with a typed error', () => {
  assert.throws(() => parseBibTeX('@article{key, title = {unclosed}'), error => error.code === 'INVALID_BIBTEX');
  assert.throws(() => parseBibTeX('not bibtex'), error => error.code === 'INVALID_BIBTEX');
  assert.throws(() => parseBibTeX('@article{missing comma}'), error => error.code === 'INVALID_BIBTEX');
});

test('entriesToBibTeX round-trips simple entries', () => {
  const [original] = parseBibTeX(toBibTeX(SAMPLE_PAPER, { key: 'roundtrip' }));
  const reparsed = parseBibTeX(entriesToBibTeX([original]))[0];
  assert.equal(reparsed.key, original.key);
  assert.equal(reparsed.type, original.type);
  assert.equal(reparsed.fields.title, original.fields.title);
  assert.equal(reparsed.fields.doi, original.fields.doi);
});

test('bibEntryToPaper converts author/venue/year fields', () => {
  const [entry] = parseBibTeX(toBibTeX(SAMPLE_PAPER, { key: 'x' }));
  const paper = bibEntryToPaper(entry);
  assert.equal(paper.year, 2025);
  assert.deepEqual(paper.authors, SAMPLE_PAPER.authors);
  assert.equal(paper.venue, SAMPLE_PAPER.venue);
});

test('toRIS handles a single page and book type', () => {
  const ris = toRIS({ title: 'Book', type: 'book', pages: '77' });
  assert.match(ris, /^TY  - BOOK/);
  assert.match(ris, /\nSP  - 77\n/);
  assert.doesNotMatch(ris, /\nEP  -/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { addPaper } from '../lib/paper-library.js';
import { createReview, exportReview, getReview, listReviews, removeScreening, screenReview, updateReview, upsertBias, upsertMatrix } from '../lib/review.js';
import { withTempDir } from './helpers.mjs';

async function setup(root) {
  const a = await addPaper(root, { title: 'Included trial of calibration', authors: ['Ada Lovelace', 'Grace Hopper'], year: 2024, venue: 'Journal A', doi: '10.1000/a' });
  const b = await addPaper(root, { title: 'Excluded observational study', authors: ['Alan Turing'], year: 2022, venue: 'Journal B' });
  const c = await addPaper(root, { title: 'Duplicate record', authors: ['Katherine Johnson'], year: 2023, venue: 'Journal C' });
  const created = await createReview(root, {
    title: 'Calibration for evidence grounding', question: 'Does calibration improve grounding?', protocol: 'PRISMA-inspired local protocol.',
    criteria: { include: ['empirical calibration studies'], exclude: ['non-empirical comments'] },
    sources: [{ name: 'Database A', records: 10 }],
  });
  return { review: created.review, papers: { a: a.paper, b: b.paper, c: c.paper } };
}

test('review create stores eligibility criteria, protocol and source counts', async () => {
  await withTempDir(async root => {
    const { review } = await setup(root);
    assert.match(review.id, /^rev_/);
    assert.equal(review.status, 'active');
    assert.deepEqual(review.criteria.include, ['empirical calibration studies']);
    assert.equal(review.prisma.identified, 10);
    assert.equal(review.sources[0].name, 'Database A');
    assert.equal((await listReviews(root, { query: 'grounding' })).total, 1);
    assert.equal((await getReview(root, review.id)).protocol, 'PRISMA-inspired local protocol.');
  });
});

test('review screening links local papers and derives PRISMA-lite counts', async () => {
  await withTempDir(async root => {
    const { review, papers } = await setup(root);
    const first = await screenReview(root, review.id, { paperId: papers.a.id, stage: 'title_abstract', decision: 'include' });
    assert.equal(first.record.title, papers.a.title);
    assert.deepEqual(first.record.authors, papers.a.authors);
    assert.equal(first.review.screening.length, 1);
    await screenReview(root, review.id, { recordId: first.record.id, stage: 'full_text', decision: 'include', reason: 'Meets criteria', notes: 'Data extracted.', tags: ['key'] });
    await screenReview(root, review.id, { paperId: papers.b.id, stage: 'title_abstract', decision: 'exclude', reason: 'Not empirical' });
    await screenReview(root, review.id, { paperId: papers.c.id, title: 'Duplicate record', duplicate: true, stage: 'title_abstract', decision: 'exclude' });
    const reviewState = await getReview(root, review.id);
    assert.equal(reviewState.screening.length, 3, 'updating by recordId must not duplicate the record');
    assert.equal(reviewState.screening.find(row => row.paperId === papers.a.id).stage, 'full_text');
    assert.equal(reviewState.prisma.identified, 10);
    assert.equal(reviewState.prisma.duplicatesRemoved, 1);
    assert.equal(reviewState.prisma.recordsScreened, 9);
    assert.equal(reviewState.prisma.titleAbstractExcluded, 1);
    assert.equal(reviewState.prisma.fullTextSought, 1);
    assert.equal(reviewState.prisma.fullTextAssessed, 1);
    assert.equal(reviewState.prisma.included, 1);
    assert.equal(reviewState.prisma.pending, 0);
    const removed = await removeScreening(root, review.id, reviewState.screening.find(row => row.paperId === papers.c.id).id);
    assert.equal(removed.review.screening.length, 2);
  });
});

test('review update edits protocol, eligibility criteria and source counts', async () => {
  await withTempDir(async root => {
    const { review } = await setup(root);
    const updated = await updateReview(root, review.id, { question: 'Revised question?', criteria: { include: ['new include'], exclude: ['new exclude'] }, sources: [{ name: 'Database A', records: 7 }, { name: 'Registry', records: 2 }], status: 'active' });
    assert.equal(updated.review.question, 'Revised question?');
    assert.deepEqual(updated.review.criteria.exclude, ['new exclude']);
    assert.equal(updated.review.prisma.identified, 9);
    await assert.rejects(() => updateReview(root, review.id, { status: 'unexpected' }), error => error.code === 'INVALID_INPUT');
  });
});

test('evidence matrix rows merge columns, pull local metadata and keep custom columns', async () => {
  await withTempDir(async root => {
    const { review, papers } = await setup(root);
    const first = await upsertMatrix(root, review.id, {
      paperId: papers.a.id,
      columns: { researchQuestion: 'Does calibration help?', method: 'Cross-validation', data: 'Trial corpus', findings: 'Lower unsupported claims', limitations: 'Single domain', reproducibility: 'Code and seeds available' },
    });
    assert.equal(first.row.title, papers.a.title);
    assert.equal(first.row.year, 2024);
    assert.equal(first.row.columns.method, 'Cross-validation');
    const second = await upsertMatrix(root, review.id, { rowId: first.row.id, columns: { findings: 'Updated findings', '证据强度': 'moderate' } });
    assert.equal(second.row.columns.method, 'Cross-validation');
    assert.equal(second.row.columns.findings, 'Updated findings');
    assert.equal(second.row.columns['证据强度'], 'moderate');
    assert.equal(second.review.matrix.length, 1);
    await assert.rejects(() => upsertMatrix(root, review.id, { columns: { a: 'x' } }), error => error.code === 'INVALID_INPUT');
  });
});

test('risk-of-bias assessments validate domain judgements and retain rationale', async () => {
  await withTempDir(async root => {
    const { review, papers } = await setup(root);
    const assessment = await upsertBias(root, review.id, {
      paperId: papers.a.id, tool: 'RoB 2', overall: 'some concerns',
      domains: { randomization: { judgement: 'low', rationale: 'Sequence generated centrally.' }, missing_outcome: 'unclear' },
      notes: 'Check supplement.',
    });
    assert.equal(assessment.assessment.tool, 'RoB 2');
    assert.equal(assessment.assessment.domains.randomization.judgement, 'low');
    assert.equal(assessment.assessment.domains.missing_outcome.judgement, 'unclear');
    assert.equal((await getReview(root, review.id)).bias.length, 1);
    await assert.rejects(() => upsertBias(root, review.id, { paperId: papers.a.id, domains: { randomization: { judgement: 'definitely', rationale: '' } } }), error => error.code === 'INVALID_INPUT');
  });
});

test('review export writes Markdown, JSON and four CSV tables with PRISMA and matrix columns', async () => {
  await withTempDir(async root => {
    const { review, papers } = await setup(root);
    const first = await screenReview(root, review.id, { paperId: papers.a.id, stage: 'full_text', decision: 'include', reason: 'Eligible' });
    await screenReview(root, review.id, { paperId: papers.b.id, stage: 'title_abstract', decision: 'exclude', reason: 'Not empirical' });
    await upsertMatrix(root, review.id, { paperId: papers.a.id, columns: { method: 'Cross-validation', '证据强度': 'moderate' }, notes: 'Extracted 2026-12-19.' });
    await upsertBias(root, review.id, { paperId: papers.a.id, tool: 'RoB 2', domains: { randomization: 'low', missing_outcome: { judgement: 'unclear', rationale: 'Not reported' } }, overall: 'some concerns' });
    const exported = await exportReview(root, review.id, { formats: ['markdown', 'json', 'csv'], output: '.research-suite/reviews/test-review-export' });
    assert.equal(exported.files.length, 6);
    const md = await readFile(path.join(root, exported.files.find(file => file.path.endsWith('.md')).path), 'utf8');
    assert.match(md, /## Eligibility criteria/);
    assert.match(md, /## PRISMA-lite flow/);
    assert.match(md, /\| Records identified \| 10 \|/);
    assert.match(md, /## Screening/);
    assert.match(md, /## Evidence matrix/);
    assert.match(md, /证据强度/);
    assert.match(md, /## Risk of bias/);
    assert.match(md, /some concerns/);
    const matrixCsv = await readFile(path.join(root, exported.files.find(file => file.path.endsWith('-evidence-matrix.csv')).path), 'utf8');
    assert.match(matrixCsv, /Cross-validation/);
    assert.match(matrixCsv, /证据强度/);
    const prismaCsv = await readFile(path.join(root, exported.files.find(file => file.path.endsWith('-prisma.csv')).path), 'utf8');
    assert.match(prismaCsv, /records_identified,10/);
    const asJson = JSON.parse(await readFile(path.join(root, exported.files.find(file => file.path.endsWith('.json')).path), 'utf8'));
    assert.equal(asJson.screening.length, 2);
    assert.equal(asJson.prisma.included, 1);
    assert.equal(first.record.decision, 'include');
  });
});

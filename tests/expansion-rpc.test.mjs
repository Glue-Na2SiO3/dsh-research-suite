import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { addPaper } from '../lib/paper-library.js';
import { jsonResponse, textResponse, withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };
const SESSION = 'session-expansion';

function makeCtx(root) {
  const session = { id: SESSION };
  return { get(name) {
    if (name === 'sessions') return { get: id => id === SESSION ? session : undefined };
    if (name === 'workingDirectory') return { get: () => root };
    return undefined;
  } };
}

function rpcFor(root, options) {
  const handler = createResearchUiRpcHandler(makeCtx(root), options);
  return (name, payload = {}) => handler(name, { sessionId: SESSION, ...payload }, undefined, OWNER);
}

function ok(result) {
  assert.equal(result.ok, true, JSON.stringify(result.error || result));
  return result.value;
}

test('review RPCs create, screen, matrix, bias, tables, export, list files and read back', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const created = ok(await rpc('review.create', { title: 'RPC evidence synthesis', question: 'Does X improve Y?', protocol: 'Protocol v1', criteria: { include: ['randomized trials'], exclude: ['editorials'] }, sources: [{ name: 'Database A', records: 4 }] }));
    const reviewId = created.review.id;
    assert.match(reviewId, /^rev_/);
    const listed = ok(await rpc('review.list', { query: 'evidence synthesis' }));
    assert.equal(listed.total, 1);
    assert.equal(listed.reviews[0].included, 0);
    const updated = ok(await rpc('review.update', { reviewId, patch: { question: 'Does X improve Y in adults?', status: 'completed' } }));
    assert.equal(updated.review.question, 'Does X improve Y in adults?');
    assert.equal(updated.review.status, 'completed');
    const first = ok(await rpc('review.screen', { reviewId, record: { title: 'Trial A', stage: 'title_abstract', decision: 'include', reason: 'eligible', tags: ['trial'] } }));
    const recordId = first.record.id;
    const updatedRecord = ok(await rpc('review.screen', { reviewId, record: { recordId, stage: 'full_text', decision: 'include', reason: 'confirmed', notes: 'data extracted' } }));
    assert.equal(updatedRecord.review.screeningCount, 1);
    const excluded = ok(await rpc('review.screen', { reviewId, record: { title: 'Commentary B', stage: 'title_abstract', decision: 'exclude', reason: 'not empirical' } }));
    assert.equal(excluded.review.prisma.included, 1);
    assert.equal(excluded.review.prisma.titleAbstractExcluded, 1);
    const matrix = ok(await rpc('review.matrixUpsert', { reviewId, row: { title: 'Trial A', columns: { sample: 120, outcome: 'Y improved' }, notes: 'checked' } }));
    assert.equal(matrix.row.columns.sample, '120');
    assert.equal(matrix.review.matrixCount, 1);
    const matrixEdit = ok(await rpc('review.matrixUpsert', { reviewId, row: { rowId: matrix.row.id, columns: { followup: '12 months' } } }));
    assert.equal(matrixEdit.row.columns.followup, '12 months');
    const bias = ok(await rpc('review.biasUpsert', { reviewId, assessment: { title: 'Trial A', tool: 'RoB 2', domains: { randomization: { judgement: 'low', rationale: 'computer generated' }, performance: { judgement: 'some_concerns', rationale: 'unblinded' } }, overall: 'some_concerns' } }));
    assert.equal(bias.review.biasCount, 1);
    const tables = ok(await rpc('review.tables', { reviewId }));
    assert.equal(tables.screening.length, 2);
    assert.equal(tables.matrix.length, 1);
    assert.equal(tables.bias.length, 1);
    assert.equal(tables.prisma.included, 1);
    assert.ok(tables.matrixCols.includes('sample'));
    assert.ok(tables.domainNames.includes('randomization'));
    const exported = ok(await rpc('review.export', { reviewId, formats: ['markdown', 'csv', 'json'] }));
    assert.equal(exported.files.length, 6);
    assert.ok(exported.files.some(file => file.format === 'md'));
    assert.ok(exported.files.some(file => file.format === 'json'));
    assert.ok(exported.files.some(file => file.format === 'csv'));
    const files = ok(await rpc('review.exportFiles', { reviewId }));
    assert.equal(files.files.length, 6);
    const chosen = files.files.find(file => file.format === 'md');
    const downloaded = ok(await rpc('review.exportFile', { reviewId, path: chosen.path }));
    assert.equal(downloaded.mime, 'text/markdown;charset=utf-8');
    assert.match(Buffer.from(downloaded.base64, 'base64').toString('utf8'), /# RPC evidence synthesis/);
    const escaped = await rpc('review.exportFile', { reviewId, path: `.research-suite/reviews/${reviewId}/exports/../../outside.md` });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
    const removed = ok(await rpc('review.screenRemove', { reviewId, recordId: excluded.record.id }));
    assert.equal(removed.review.screeningCount, 1);
    assert.equal(removed.review.prisma.titleAbstractExcluded, 0);
  });
});

test('bibliography RPCs add, list, dedupe, import, export and remove', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const paper = { title: 'Bibliography RPC Paper', authors: ['Ada Lovelace'], year: 2024, venue: 'Journal Tests', doi: '10.1000/bib-rpc' };
    const first = ok(await rpc('bibliography.addPaper', { paper }));
    const second = ok(await rpc('bibliography.addPaper', { paper }));
    assert.notEqual(first.key, second.key);
    const listed = ok(await rpc('bibliography.list'));
    assert.equal(listed.length, 2);
    const deduped = ok(await rpc('bibliography.dedupe'));
    assert.equal(deduped.removed, 1);
    assert.equal(deduped.total, 1);
    const imported = ok(await rpc('bibliography.import', { format: 'bibtex', content: '@article{rpc2020, title={Another RPC reference}, author={Grace Hopper}, year={2020}, doi={10.1000/bib-other}}' }));
    assert.equal(imported.added, 1);
    const bibtex = ok(await rpc('bibliography.export', { format: 'bibtex' }));
    assert.equal(bibtex.count, 2);
    assert.match(bibtex.content, /Another RPC reference/);
    const json = ok(await rpc('bibliography.export', { format: 'json' }));
    assert.equal(JSON.parse(json.content).length, 2);
    const csl = ok(await rpc('bibliography.export', { format: 'csljson' }));
    assert.equal(JSON.parse(csl.content).length, 2);
    const removed = ok(await rpc('bibliography.remove', { key: first.key }));
    assert.equal(removed.removed, true);
    assert.equal(removed.total, 1);
  });
});

test('query RPCs build, save, list, run with mock OpenAlex and remove', async () => {
  await withTempDir(async root => {
    const fetchImpl = async input => {
      const url = new URL(String(input));
      if (url.pathname.endsWith('/works')) return jsonResponse({ results: [
        { id: 'https://openalex.org/W1', display_name: 'Calibration for reliability', publication_year: 2024, authorships: [{ author: { display_name: 'Ada Lovelace' } }], primary_location: { source: { display_name: 'Journal' } }, cited_by_count: 2, doi: null, is_retracted: false, abstract_inverted_index: null },
        { id: 'https://openalex.org/W2', display_name: 'Unrelated topic', publication_year: 2024, authorships: [{ author: { display_name: 'Grace Hopper' } }], primary_location: { source: { display_name: 'Journal' } }, cited_by_count: 1, doi: null, is_retracted: false, abstract_inverted_index: null },
      ], meta: { count: 2 } });
      throw new Error(`Unexpected URL ${url}`);
    };
    const rpc = rpcFor(root, { config: { fetchImpl } });
    const built = ok(await rpc('query.build', { all: ['calibration'], any: ['reliability', 'robustness'], none: ['survey'] }));
    assert.match(built.query, /"calibration"/);
    assert.match(built.query, /OR/);
    assert.match(built.query, /NOT/);
    const saved = ok(await rpc('query.save', { name: 'Calibration watch', all: ['calibration'], title: ['calibration'], sources: ['openalex'], yearFrom: 2020 }));
    assert.equal(saved.created, true);
    const again = ok(await rpc('query.save', { name: 'Calibration watch', all: ['calibration', 'reliability'], title: ['calibration'], sources: ['openalex'] }));
    assert.equal(again.created, false);
    const listed = ok(await rpc('query.list', { query: 'watch' }));
    assert.equal(listed.total, 1);
    const run = ok(await rpc('query.run', { queryId: saved.query.id, limit: 5 }));
    assert.equal(run.count, 1);
    assert.equal(run.returnedBeforePostFilters, 2);
    assert.equal(run.results[0].title, 'Calibration for reliability');
    const after = ok(await rpc('query.list'));
    assert.equal(after.queries[0].lastResultCount, 1);
    const removed = ok(await rpc('query.remove', { queryId: saved.query.id }));
    assert.equal(removed.total, 0);
  });
});

const SEED = { id: 'https://openalex.org/W100', doi: 'https://doi.org/10.1000/seed', display_name: 'Seed Paper on Calibration', publication_year: 2024, authorships: [{ author: { display_name: 'Ada Lovelace' } }], primary_location: { source: { display_name: 'Journal of Tests' } }, cited_by_count: 5, referenced_works: ['https://openalex.org/W200'], open_access: { oa_url: '' }, best_oa_location: null, abstract_inverted_index: null };
const REFERENCE = { id: 'https://openalex.org/W200', doi: 'https://doi.org/10.1000/ref', display_name: 'Reference Paper on Selective Prediction', publication_year: 2020, authorships: [{ author: { display_name: 'Grace Hopper' } }], primary_location: { source: { display_name: 'Journal of References' } }, cited_by_count: 12, abstract_inverted_index: { select: [0], prediction: [1] } };
const CITING = { id: 'https://openalex.org/W300', doi: 'https://doi.org/10.1000/citing', display_name: 'Citing Paper on Reliability', publication_year: 2025, authorships: [{ author: { display_name: 'Alan Turing' } }], primary_location: { source: { display_name: 'Journal of Citations' } }, cited_by_count: 2, abstract_inverted_index: null };

test('citation RPCs trace a local paper and analyze a mock landscape', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Seed Paper on Calibration', doi: '10.1000/seed', year: 2024 });
    const fetchImpl = async input => {
      const url = new URL(String(input));
      if (url.pathname.includes('/works/W100')) return jsonResponse(SEED);
      if (url.pathname.includes('/works/W200')) return jsonResponse(REFERENCE);
      if (url.pathname.endsWith('/works') && url.searchParams.get('filter') === 'cites:W100') return jsonResponse({ results: [CITING] });
      if (url.pathname.includes('/works/https://doi.org/')) return jsonResponse({ id: SEED.id, doi: SEED.doi, display_name: SEED.display_name, publication_year: SEED.publication_year, authorships: SEED.authorships, primary_location: SEED.primary_location, cited_by_count: SEED.cited_by_count });
      if (url.pathname.endsWith('/works')) return jsonResponse({ results: [SEED, REFERENCE, CITING], meta: { count: 3 } });
      throw new Error(`Unexpected URL ${url}`);
    };
    const rpc = rpcFor(root, { config: { fetchImpl, contactEmail: 'researcher@example.org' } });
    const traced = ok(await rpc('citation.trace', { paperId: paper.id, limit: 5 }));
    assert.equal(traced.references.length, 1);
    assert.equal(traced.citations.length, 1);
    assert.match(traced.mermaid, /Seed Paper on Calibration/);
    assert.match(traced.traceFile, /^\.research-suite\/citations\/traces\//);
    const landscape = ok(await rpc('citation.landscape', { query: 'calibration for selective prediction', limit: 5, sources: ['openalex'] }));
    assert.equal(landscape.count, 3);
    assert.ok(landscape.topKeywords.some(item => item.name === 'calibration'));
    assert.ok(await readFile(path.join(root, landscape.markdownFile), 'utf8'));
  });
});

test('reading RPC reads a local document window and returns continuation', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, 'docs'), { recursive: true });
    await writeFile(path.join(root, 'docs', 'source.md'), '# Local Source\n\n## Abstract\n\nThis is a local source for reader testing.\n\n' + 'word '.repeat(120), 'utf8');
    const rpc = rpcFor(root);
    const first = ok(await rpc('reading.source', { target: 'docs/source.md', maxChars: 120, mode: 'auto', summary: true }));
    assert.equal(first.kind, 'local');
    assert.ok(first.headings.some(heading => String(heading.title || heading).includes('Local Source')));
    assert.equal(first.isTruncated, true);
    assert.ok(first.nextStart > 0);
    assert.ok(first.summary.includes('[local]'));
    const next = ok(await rpc('reading.source', { target: 'docs/source.md', start: first.nextStart, maxChars: 120, mode: 'auto' }));
    assert.ok(next.start > first.start);
    assert.notEqual(next.text, first.text);
  });
});

test('reference verification and local similarity RPCs return report data', async () => {
  await withTempDir(async root => {
    const item = { DOI: '10.1000/jce.2025.01', title: ['A Practical Study of Side-Channel Resistant Implementations'], author: [{ given: 'Alice', family: 'Doe' }], issued: { 'date-parts': [[2025]] }, URL: 'https://doi.org/10.1000/jce.2025.01' };
    const fetchImpl = async input => {
      const url = new URL(String(input));
      if (url.hostname === 'api.openalex.org') return jsonResponse({ is_retracted: false });
      if (url.hostname === 'api.crossref.org') return jsonResponse({ message: item });
      return textResponse('bad host', 500);
    };
    const rpc = rpcFor(root, { config: { fetchImpl } });
    const verified = ok(await rpc('reference.verify', { references: ['Doe A. A Practical Study of Side-Channel Resistant Implementations. 2025. doi:10.1000/jce.2025.01'] }));
    assert.equal(verified.total, 1);
    assert.equal(verified.results[0].status, 'verified');
    assert.equal(verified.results[0].retractionCheck, 'ok');
    const similar = ok(await rpc('similarity.check', { text: 'Calibration improves the reliability of selective prediction systems.', sources: [{ label: 'Same', text: 'Calibration improves the reliability of selective prediction systems.' }], n: 4, top: 5 }));
    assert.equal(similar.overallOverlap, 1);
    assert.equal(similar.matches[0].label, 'Same');
  });
});

test('data profile and clean RPCs run locally and write a derived CSV', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, 'data'), { recursive: true });
    await writeFile(path.join(root, 'data', 'raw.csv'), 'group,value,note\nA,1, alpha \nA,1, alpha \nB,, beta\n,, empty\nB,3,gamma\n', 'utf8');
    const rpc = rpcFor(root);
    const profile = ok(await rpc('data.profile', { path: 'data/raw.csv', previewRows: 2 }));
    assert.equal(profile.rows, 5);
    assert.equal(profile.columns, 3);
    assert.equal(profile.preview.length, 2);
    assert.equal(profile.columnProfiles.find(column => column.name === 'value').missing, 2);
    const cleaned = ok(await rpc('data.clean', { path: 'data/raw.csv', selectColumns: ['group', 'value', 'note'], requireColumns: ['group'], fillNumeric: 'zero', trimText: true, dropDuplicates: true }));
    assert.equal(cleaned.inputRows, 5);
    assert.equal(cleaned.outputRows, 3);
    assert.equal(cleaned.operations.droppedMissingRows, 1);
    assert.equal(cleaned.operations.filledNumericColumns, 1);
    assert.equal(cleaned.operations.droppedDuplicateRows, 1);
    const output = await readFile(path.join(root, cleaned.outputPath), 'utf8');
    assert.match(output, /B,0(?:\.0)?,beta/);
    assert.match(output, /A,1(?:\.0)?,alpha/);
    assert.doesNotMatch(output, /, ,empty/);
  });
});

test('collaboration RPCs record decisions/failures/contributions and export lab files', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Collaboration RPC Project', question: 'How do we collaborate?' }));
    assert.ok(project.id);
    const decision = ok(await rpc('lab.decisionAdd', { projectId: project.id, title: 'Choose the calibration protocol', rationale: 'Lower confounding risk', alternatives: ['no calibration', 'holdout only'], decidedBy: 'Ada', impact: 'Shared standard' }));
    assert.match(decision.decision.id, /^dec_/);
    const decisions = ok(await rpc('lab.decisions', { projectId: project.id }));
    assert.equal(decisions.total, 1);
    const failure = ok(await rpc('lab.failureAdd', { projectId: project.id, title: 'Feature extraction failed', whatTried: 'default parser', symptom: 'missing columns', cause: 'encoding mismatch', resolution: 'forced UTF-8', lesson: 'verify encodings first', tags: ['parsing'] }));
    assert.match(failure.failure.id, /^fail_/);
    const failures = ok(await rpc('lab.failures', { projectId: project.id }));
    assert.equal(failures.total, 1);
    const handoff = ok(await rpc('lab.handoff', { projectId: project.id, title: 'Collaboration handoff' }));
    assert.equal(handoff.tasks, 0);
    assert.equal(handoff.decisions, 1);
    assert.equal(handoff.failures, 1);
    assert.match(handoff.handoffFile, /^\.research-suite\/lab\/exports\//);
    const handoffFile = ok(await rpc('lab.exportFile', { path: handoff.handoffFile }));
    assert.match(Buffer.from(handoffFile.base64, 'base64').toString('utf8'), /Choose the calibration protocol/);
    const saved = ok(await rpc('lab.contributionsSave', { projectId: project.id, title: 'Contribution RPC matrix', contributors: [{ name: 'Ada', roles: ['conceptualization', 'writing_original_draft'], affiliation: 'Lab' }, { name: 'Grace', roles: ['formal_analysis'] }] }));
    assert.equal(saved.contribution.contributors.length, 2);
    const contributions = ok(await rpc('lab.contributions', { projectId: project.id }));
    assert.equal(contributions.total, 1);
    const exported = ok(await rpc('lab.contributionsExport', { projectId: project.id }));
    assert.equal(exported.files.length, 2);
    const md = ok(await rpc('lab.exportFile', { path: exported.files.find(file => file.format === 'markdown').path }));
    assert.match(Buffer.from(md.base64, 'base64').toString('utf8'), /Conceptualization/);
    const escaped = await rpc('lab.exportFile', { path: '.research-suite/lab/exports/../../outside.md' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
  });
});

test('workspace.claimUpdate edits a claim and rejects an invalid status', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Claim RPC Project' }));
    const added = ok(await rpc('workspace.claimAdd', { text: 'Claim text before editing', status: 'hypothesis', confidence: 3, projectId: project.id }));
    const updated = ok(await rpc('workspace.claimUpdate', { claimId: added.id, patch: { text: 'Claim text after editing', status: 'supported', confidence: 5, projectId: project.id } }));
    assert.equal(updated.text, 'Claim text after editing');
    assert.equal(updated.status, 'supported');
    assert.equal(updated.confidence, 5);
    const records = ok(await rpc('workspace.records'));
    assert.equal(records.claims.find(claim => claim.id === added.id).text, 'Claim text after editing');
    const bad = await rpc('workspace.claimUpdate', { claimId: added.id, patch: { status: 'not-a-status' } });
    assert.equal(bad.ok, false);
    assert.equal(bad.error.code, 'INVALID_INPUT');
  });
});

test('venue search RPC maps OpenAlex sources and reports metadata', async () => {
  await withTempDir(async root => {
    const fetchImpl = async input => {
      const url = new URL(String(input));
      assert.equal(url.pathname, '/sources');
      return jsonResponse({ results: [{ id: 'https://openalex.org/S1', display_name: 'Journal of RPC Tests', type: 'journal', publisher: 'Test Press', issn_l: '1234-5678', homepage_url: 'https://example.org/journal', works_count: 42, cited_by_count: 500, summary_stats: { h_index: 12 }, is_oa: true, country_code: 'US' }] });
    };
    const rpc = rpcFor(root, { config: { fetchImpl } });
    const result = ok(await rpc('venue.search', { query: 'RPC Tests', type: 'journal', limit: 5 }));
    assert.equal(result.count, 1);
    assert.equal(result.results[0].publisher, 'Test Press');
    assert.equal(result.results[0].hIndex, 12);
    assert.equal(result.results[0].isOpenAccess, true);
    assert.match(result.note, /official venue website/);
  });
});

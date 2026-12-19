import test from 'node:test';
import assert from 'node:assert/strict';
import { createIdea, getIdea, listIdeas, recordNoveltyCheck, scoreIdea, updateIdea } from '../lib/ideas.js';
import { withTempDir } from './helpers.mjs';

const IDEA = {
  title: 'Calibrated sparse attention for low-resource scientific abstracts',
  question: 'Can calibration-aware sparse attention improve evidence grounding without extra labels?',
  hypothesis: 'A reliability gate reduces unsupported claims while retaining 95% of dense baseline recall.',
  motivation: 'Scientific writing needs traceable claims and cheap inference.',
  method: 'Compare dense attention with a reliability-gated sparse variant under matched compute.',
  requiredData: 'A public abstract-to-source-grounding corpus plus held-out papers.',
  contributions: ['calibration-aware gating', 'evidence-grounding evaluation'],
  risks: ['shortcut leakage', 'annotation cost'], competingHypotheses: ['Gains come only from extra parameters.'],
  keywords: ['sparse attention', 'calibration', 'evidence grounding'], tags: ['NLP', 'efficiency'], status: 'seed',
};

test('ideas are created with structured fields and persisted locally', async () => {
  await withTempDir(async root => {
    const created = await createIdea(root, IDEA);
    assert.match(created.idea.id, /^idea_/);
    assert.equal(created.total, 1);
    assert.equal(created.idea.status, 'seed');
    assert.equal(created.idea.score, null);
    assert.equal(created.idea.recommendation, 'unscored');
    assert.deepEqual(created.idea.contributions, IDEA.contributions);
    const loaded = await getIdea(root, created.idea.id);
    assert.equal(loaded.hypothesis, IDEA.hypothesis);
    assert.equal(loaded.risks.length, 2);
  });
});

test('idea list supports text, tag, project and status filters', async () => {
  await withTempDir(async root => {
    const first = await createIdea(root, { ...IDEA, projectId: 'proj-1' });
    const second = await createIdea(root, { title: 'Small-data parsing with verifier feedback', tags: ['parsing'], projectId: 'proj-2', status: 'exploring' });
    await updateIdea(root, first.idea.id, { status: 'validated' });
    assert.equal((await listIdeas(root, { query: 'calibration' })).total, 1);
    assert.equal((await listIdeas(root, { tag: 'parsing' })).ideas[0].id, second.idea.id);
    assert.equal((await listIdeas(root, { projectId: 'proj-1' })).total, 1);
    assert.equal((await listIdeas(root, { status: 'exploring' })).total, 1);
    assert.equal((await listIdeas(root, { query: 'missing term' })).total, 0);
  });
});

test('idea metrics produce weighted score and risk-aware recommendation', async () => {
  await withTempDir(async root => {
    const { idea } = await createIdea(root, IDEA);
    const scored = await scoreIdea(root, idea.id, { novelty: 5, impact: 4, feasibility: 4, dataReadiness: 3, risk: 2 }, 'Needs a small pilot.');
    assert.equal(scored.idea.score, 81);
    assert.equal(scored.idea.recommendation, 'prioritize');
    assert.equal(scored.idea.rationale, 'Needs a small pilot.');
    const risky = await updateIdea(root, idea.id, { metrics: { risk: 5 } });
    assert.equal(risky.idea.metrics.risk, 5);
    assert.equal(risky.idea.recommendation, 'park-or-de-risk');
    await assert.rejects(() => updateIdea(root, idea.id, { metrics: { novelty: 9 } }), /metrics\.novelty must be between 1 and 5/);
    await assert.rejects(() => updateIdea(root, idea.id, { status: 'maybe' }), /status must be one of/);
  });
});

test('update accepts structured fields and can move an idea to exploring', async () => {
  await withTempDir(async root => {
    const { idea } = await createIdea(root, { title: 'Initial idea' });
    const updated = await updateIdea(root, idea.id, {
      status: 'exploring', method: 'A matched ablation study.', contributions: ['new benchmark'],
      tags: ['methods'], metrics: { novelty: 3, impact: 3, feasibility: 3, dataReadiness: 3, risk: 3 },
    });
    assert.equal(updated.idea.status, 'exploring');
    assert.equal(updated.idea.method, 'A matched ablation study.');
    assert.deepEqual(updated.idea.contributions, ['new benchmark']);
    assert.equal(updated.idea.score, 60);
    assert.equal(updated.idea.recommendation, 'explore');
  });
});

test('novelty check stores external and local candidates with source failures and caveat', async () => {
  await withTempDir(async root => {
    const { idea } = await createIdea(root, IDEA);
    const recorded = await recordNoveltyCheck(root, idea.id, {
      query: 'calibrated sparse attention', sources: [{ source: 'arxiv', status: 'ok', count: 1 }, { source: 'openalex', status: 'error', error: 'HTTP 429' }],
      external: [{ title: 'Calibrated attention', year: 2024, doi: '10.1000/x', url: 'https://example.org', arxivId: '', venue: 'Conf', sources: ['arxiv'] }],
      local: [{ id: 'arxiv:1234.5678', title: 'A local attention paper', year: 2023 }],
    });
    assert.equal(recorded.report.query, 'calibrated sparse attention');
    assert.equal(recorded.report.external[0].title, 'Calibrated attention');
    assert.equal(recorded.report.local[0].id, 'arxiv:1234.5678');
    assert.equal(recorded.report.sources[1].status, 'error');
    assert.match(recorded.report.caveat, /Assistive novelty scan only/);
    const loaded = await getIdea(root, idea.id);
    assert.equal(loaded.noveltyCheck.checkedAt, recorded.report.checkedAt);
  });
});

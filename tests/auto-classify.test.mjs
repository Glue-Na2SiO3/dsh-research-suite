import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyPaper, autoClassifyPaper } from '../lib/auto-classify.js';
import { addPaper, getPaper, listCollections } from '../lib/paper-library.js';
import { withTempDir } from './helpers.mjs';

test('auto-classify picks computing/AI and life-science collections from title keywords', () => {
  const ai = classifyPaper({ title: 'Deep learning for scientific discovery', abstract: 'A neural network approach.' });
  assert.equal(ai.primary.id, 'computing-ai');
  assert.equal(ai.primary.name, '计算机与人工智能');
  assert.equal(ai.fallback, false);
  const life = classifyPaper({ title: 'Gene therapy and cancer immunotherapy', abstract: 'Clinical trial results.' });
  assert.equal(life.primary.id, 'life-medicine');
});

test('auto-classify falls back explicitly when no keywords match', () => {
  const none = classifyPaper({ title: 'Miscellaneous notes', abstract: 'Short remarks without a field.' });
  assert.equal(none.fallback, true);
  assert.equal(none.primary.name, '待归类');
  assert.equal(none.primary.score, 0);
});

test('autoClassifyPaper creates/attaches a collection and auto tag idempotently', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Bayesian hierarchical models for inference', authors: ['Ada'], abstract: 'Probability and statistical optimization.' });
    const first = await autoClassifyPaper(root, paper.id);
    assert.equal(first.category.id, 'math-stats');
    assert.equal(first.collection.name, '数学与统计');
    assert.equal(first.fallback, false);
    assert.ok(first.tags.includes('自动分类:数学与统计'));
    let stored = await getPaper(root, paper.id);
    assert.ok(stored.collections.includes(first.collection.id));
    const second = await autoClassifyPaper(root, paper.id);
    assert.equal(second.collection.id, first.collection.id);
    assert.equal(second.collection.created, false);
    const collections = await listCollections(root);
    assert.equal(collections.filter(item => item.name === '数学与统计').length, 1);
    stored = await getPaper(root, paper.id);
    assert.equal(stored.tags.filter(tag => tag.startsWith('自动分类:')).length, 1);
  });
});

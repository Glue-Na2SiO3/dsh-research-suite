import test from 'node:test';
import assert from 'node:assert/strict';
import { runHighlightScript } from '../lib/pdf-highlight.js';

test('highlight worker rebuilds after a timeout and queued invalid requests still answer', async () => {
  const slow = runHighlightScript([], { timeoutMs: 0 });
  const next = runHighlightScript([]);
  const results = await Promise.allSettled([slow, next]);
  assert.equal(results[0].status, 'rejected');
  assert.equal(results[0].reason.code, 'ETIMEDOUT');
  assert.equal(results[1].status, 'fulfilled');
  assert.equal(results[1].value.code, 0);
  assert.equal(results[1].value.data?.error?.code, 'INVALID_INPUT');
});

test('cancelled highlight request rejects ABORTED and the next request still works', async () => {
  const controller = new AbortController();
  const pending = runHighlightScript([], { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, error => error.code === 'ABORTED');
  const result = await runHighlightScript([]);
  assert.equal(result.data?.error?.code, 'INVALID_INPUT');
});

test('concurrent highlight requests keep their own missing annotation-file errors', async () => {
  const settled = [];
  const tracked = (promise, name) => promise.finally(() => { settled.push(name); });
  const [a, b] = await Promise.all([
    tracked(runHighlightScript(['missing-round13.pdf', 'missing-round13-a.json', 'out-round13-a.pdf']), 'a'),
    tracked(runHighlightScript(['missing-round13.pdf', 'missing-round13-b.json', 'out-round13-b.pdf']), 'b'),
  ]);
  assert.deepEqual(settled, ['a', 'b']);
  assert.equal(a.data?.error?.code, 'ANNOTATIONS_UNREADABLE');
  assert.match(a.data.error.message, /missing-round13-a\.json/);
  assert.doesNotMatch(a.data.error.message, /missing-round13-b\.json/);
  assert.equal(b.data?.error?.code, 'ANNOTATIONS_UNREADABLE');
  assert.match(b.data.error.message, /missing-round13-b\.json/);
  assert.doesNotMatch(b.data.error.message, /missing-round13-a\.json/);
});

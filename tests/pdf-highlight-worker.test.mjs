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

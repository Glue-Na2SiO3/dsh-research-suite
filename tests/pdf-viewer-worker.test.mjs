import test from 'node:test';
import assert from 'node:assert/strict';
import { runViewer } from '../lib/pdf-viewer.js';

test('viewer worker rebuilds after a timeout and queued invalid requests still answer', async () => {
  const slow = runViewer({}, { timeoutMs: 20 });
  const next = runViewer({});
  const results = await Promise.allSettled([slow, next]);
  assert.equal(results[0].status, 'rejected');
  assert.equal(results[0].reason.code, 'ETIMEDOUT');
  assert.equal(results[1].status, 'fulfilled');
  assert.equal(results[1].value.code, 0);
  assert.equal(results[1].value.parsed?.error?.code, 'INVALID_INPUT');
});

test('cancelled viewer request rejects ABORTED and the next request still works', async () => {
  const controller = new AbortController();
  const pending = runViewer({}, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, error => error.code === 'ABORTED');
  const result = await runViewer({});
  assert.equal(result.parsed?.error?.code, 'INVALID_INPUT');
});

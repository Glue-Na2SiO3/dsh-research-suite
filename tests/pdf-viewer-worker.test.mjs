import test from 'node:test';
import assert from 'node:assert/strict';
import { runViewer } from '../lib/pdf-viewer.js';

test('viewer worker rebuilds after a timeout and queued invalid requests still answer', async () => {
  const slow = runViewer({}, { timeoutMs: 0 });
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

test('cancelling a queued viewer request rejects promptly without killing the slow request or queue', async () => {
  const order = [];
  const slow = runViewer({ path: 'missing-round14.pdf', page: 1, scale: 1.6, annotations: [] }).then(value => { order.push('slow'); return value; });
  const controller = new AbortController();
  const queued = runViewer({ path: 'x', page: 'badB', scale: 1.6, annotations: [] }, { signal: controller.signal }).then(
    value => { order.push('queued'); return { value }; },
    error => { order.push('queued'); return { error }; },
  );
  const next = runViewer({ path: 'x', page: 'badC', scale: 1.6, annotations: [] }).then(value => { order.push('next'); return value; });
  setTimeout(() => controller.abort(), 30);
  const cancelled = await queued;
  assert.equal(order.includes('slow'), false, 'queued cancellation must settle before the slow request completes');
  assert.equal(cancelled.error?.code, 'ABORTED');
  assert.equal((await slow).parsed?.ok, false);
  const after = await next;
  assert.equal(after.parsed?.error?.code, 'INVALID_INPUT');
  assert.match(after.parsed.error.message, /badC/);
  assert.deepEqual(order, ['queued', 'slow', 'next']);
});

test('concurrent viewer requests keep fast validation errors isolated behind a slow request', async () => {
  const settled = [];
  const tracked = (promise, name) => promise.finally(() => { settled.push(name); });
  const [slow, badA, badB] = await Promise.all([
    tracked(runViewer({ path: 'missing-round13.pdf', page: 1, scale: 1.6, annotations: [] }), 'slow'),
    tracked(runViewer({ path: 'x', page: 'badA', scale: 1.6, annotations: [] }), 'a'),
    tracked(runViewer({ path: 'x', page: 'badB', scale: 1.6, annotations: [] }), 'b'),
  ]);
  assert.deepEqual(settled, ['slow', 'a', 'b']);
  assert.equal(slow.code, 0);
  assert.equal(slow.parsed?.ok, false);
  assert.equal(badA.parsed?.error?.code, 'INVALID_INPUT');
  assert.match(badA.parsed.error.message, /badA/);
  assert.doesNotMatch(badA.parsed.error.message, /badB/);
  assert.equal(badB.parsed?.error?.code, 'INVALID_INPUT');
  assert.match(badB.parsed.error.message, /badB/);
  assert.doesNotMatch(badB.parsed.error.message, /badA/);
});

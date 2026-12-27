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

test('cancelling a queued highlight request rejects promptly without killing the slow request or queue', async () => {
  const order = [];
  const slow = runHighlightScript(['missing-round14.pdf', 'missing-round14-slow.json', 'out-round14-slow.pdf']).then(value => { order.push('slow'); return value; });
  const controller = new AbortController();
  const queued = runHighlightScript(['missing-round14.pdf', 'missing-round14-queued.json', 'out-round14-queued.pdf'], { signal: controller.signal }).then(
    value => { order.push('queued'); return { value }; },
    error => { order.push('queued'); return { error }; },
  );
  const next = runHighlightScript(['missing-round14.pdf', 'missing-round14-next.json', 'out-round14-next.pdf']).then(value => { order.push('next'); return value; });
  setTimeout(() => controller.abort(), 30);
  const cancelled = await queued;
  assert.equal(order.includes('slow'), false, 'queued cancellation must settle before the slow request completes');
  assert.equal(cancelled.error?.code, 'ABORTED');
  const first = await slow;
  assert.equal(first.data?.error?.code, 'ANNOTATIONS_UNREADABLE');
  assert.match(first.data.error.message, /missing-round14-slow\.json/);
  const after = await next;
  assert.equal(after.data?.error?.code, 'ANNOTATIONS_UNREADABLE');
  assert.match(after.data.error.message, /missing-round14-next\.json/);
  assert.deepEqual(order, ['queued', 'slow', 'next']);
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

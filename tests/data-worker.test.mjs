import test from 'node:test';
import assert from 'node:assert/strict';
import { runDataScript } from '../lib/data.js';

test('data worker keeps application errors recoverable and recovers queued work after a timeout', async () => {
  await assert.rejects(runDataScript({ action: 'no_such' }), error => error.code === 'DATA_ANALYSIS_ERROR');
  await assert.rejects(runDataScript({ action: 'no_such' }), error => error.code === 'DATA_ANALYSIS_ERROR');
  const slow = runDataScript({ action: 'power', design: 'two_sample_t', effectSize: 0.5 }, { timeoutMs: 20 });
  const next = runDataScript({ action: 'no_such' });
  const results = await Promise.allSettled([slow, next]);
  assert.equal(results[0].status, 'rejected');
  assert.equal(results[0].reason.code, 'TIMEOUT');
  assert.equal(results[1].status, 'rejected');
  assert.equal(results[1].reason.code, 'DATA_ANALYSIS_ERROR');
});

test('already-aborted data requests reject without starting or interrupting the worker', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(runDataScript({ action: 'no_such' }, { signal: controller.signal }), error => error.code === 'ABORTED');
  await assert.rejects(runDataScript({ action: 'no_such' }), error => error.code === 'DATA_ANALYSIS_ERROR');
});

test('in-flight data cancellation returns a typed ABORTED error and the worker recovers', async () => {
  const controller = new AbortController();
  const pending = runDataScript({ action: 'power', design: 'two_sample_t', effectSize: 0.5 }, { signal: controller.signal });
  setTimeout(() => controller.abort(), 30);
  await assert.rejects(pending, error => {
    assert.equal(error.code, 'ABORTED');
    assert.equal(typeof error.message, 'string');
    assert.doesNotThrow(() => JSON.stringify({ code: error.code, message: error.message }));
    return true;
  });
  await assert.rejects(runDataScript({ action: 'no_such' }), error => error.code === 'DATA_ANALYSIS_ERROR');
});

test('concurrent data requests are serialized with isolated result and error responses', async () => {
  const settled = [];
  const tracked = (promise, name) => promise.finally(() => { settled.push(name); });
  const results = await Promise.allSettled([
    tracked(runDataScript({ action: 'power', design: 'two_sample_t', effectSize: 0.5 }), 'slow'),
    tracked(runDataScript({ action: 'no_such_a' }), 'a'),
    tracked(runDataScript({ action: 'no_such_b' }), 'b'),
  ]);
  assert.deepEqual(settled, ['slow', 'a', 'b']);
  assert.equal(results[0].status, 'fulfilled');
  assert.equal(results[0].value.design, 'two_sample_t');
  assert.ok(results[0].value.requiredNPerGroup > 0);
  assert.equal(results[1].status, 'rejected');
  assert.equal(results[1].reason.code, 'DATA_ANALYSIS_ERROR');
  assert.match(results[1].reason.message, /no_such_a/);
  assert.doesNotMatch(results[1].reason.message, /no_such_b/);
  assert.equal(results[2].status, 'rejected');
  assert.equal(results[2].reason.code, 'DATA_ANALYSIS_ERROR');
  assert.match(results[2].reason.message, /no_such_b/);
  assert.doesNotMatch(results[2].reason.message, /no_such_a/);
});

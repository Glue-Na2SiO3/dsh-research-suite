import test from 'node:test';
import assert from 'node:assert/strict';
import { runPythonExtractor } from '../lib/extract.js';

test('extractor worker keeps application errors recoverable and rebuilds after a timeout', async () => {
  await assert.rejects(runPythonExtractor(['C:/tmp/not-a-document.unknown']), error => error.code === 'UNSUPPORTED_FORMAT');
  await assert.rejects(runPythonExtractor('not-an-array'), error => error.code === 'INVALID_INPUT');
  const slow = runPythonExtractor(['C:/tmp/not-a-document.pdf'], { timeoutMs: 20 });
  const next = runPythonExtractor(['C:/tmp/not-a-document.unknown']);
  const results = await Promise.allSettled([slow, next]);
  assert.equal(results[0].status, 'rejected');
  assert.equal(results[0].reason.code, 'TIMEOUT');
  assert.equal(results[1].status, 'rejected');
  assert.equal(results[1].reason.code, 'UNSUPPORTED_FORMAT');
});

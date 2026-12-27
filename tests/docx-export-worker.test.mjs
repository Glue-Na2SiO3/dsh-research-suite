import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { runDocxExport } from '../lib/docx-export.js';
import { withTempDir } from './helpers.mjs';

function request(root, name) {
  return {
    output: path.join(root, name), title: 'Worker DOCX', authors: ['Ada'], abstract: 'Short abstract.',
    keywords: ['testing'], sections: [{ title: 'Methods', content: 'Write a local document.' }], references: [], numericReferences: false,
  };
}

test('docx export worker rebuilds after a timeout and the queued export writes a document', async () => {
  await withTempDir(async root => {
    const slow = runDocxExport(request(root, 'slow.docx'), { timeoutMs: 0 });
    const next = runDocxExport(request(root, 'next.docx'));
    const results = await Promise.allSettled([slow, next]);
    assert.equal(results[0].status, 'rejected');
    assert.equal(results[0].reason.code, 'TIMEOUT');
    assert.equal(results[1].status, 'fulfilled');
    assert.ok(results[1].value.bytes > 1000);
  });
});

test('cancelled docx export rejects ABORTED and the next export still succeeds', async () => {
  await withTempDir(async root => {
    const controller = new AbortController();
    const pending = runDocxExport(request(root, 'cancelled.docx'), { signal: controller.signal });
    controller.abort();
    await assert.rejects(pending, error => error.code === 'ABORTED');
    const result = await runDocxExport(request(root, 'ok.docx'));
    assert.ok(result.bytes > 1000);
  });
});

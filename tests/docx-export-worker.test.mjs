import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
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

test('cancelling a queued docx export rejects promptly without killing the slow export or queue', async () => {
  await withTempDir(async root => {
    const order = [];
    const heavy = { ...request(root, 'slow-queued.docx'), sections: [{ title: 'Large', content: Array.from({ length: 2500 }, (_, index) => `Paragraph ${index} with **bold** text.`).join('\n') }] };
    const slow = runDocxExport(heavy).then(value => { order.push('slow'); return value; });
    const controller = new AbortController();
    const queued = runDocxExport(request(root, 'cancelled-queued.docx'), { signal: controller.signal }).then(
      value => { order.push('queued'); return { value }; },
      error => { order.push('queued'); return { error }; },
    );
    const next = runDocxExport(request(root, 'after-queued.docx')).then(value => { order.push('next'); return value; });
    setTimeout(() => controller.abort(), 30);
    const cancelled = await queued;
    assert.equal(order.includes('slow'), false, 'queued cancellation must settle before the slow request completes');
    assert.equal(cancelled.error?.code, 'ABORTED');
    const first = await slow;
    assert.ok(first.bytes > 1000);
    assert.equal(existsSync(path.join(root, 'cancelled-queued.docx')), false);
    const after = await next;
    assert.ok(after.bytes > 1000);
    assert.ok(existsSync(after.path));
    assert.deepEqual(order, ['queued', 'slow', 'next']);
  });
});

test('concurrent docx exports keep their own output paths and document bytes', async () => {
  await withTempDir(async root => {
    const settled = [];
    const tracked = (promise, name) => promise.finally(() => { settled.push(name); });
    const [a, b] = await Promise.all([
      tracked(runDocxExport(request(root, 'concurrent-a.docx')), 'a'),
      tracked(runDocxExport(request(root, 'concurrent-b.docx')), 'b'),
    ]);
    assert.deepEqual(settled, ['a', 'b']);
    assert.equal(path.resolve(a.path), path.resolve(root, 'concurrent-a.docx'));
    assert.equal(path.resolve(b.path), path.resolve(root, 'concurrent-b.docx'));
    assert.notEqual(a.path, b.path);
    assert.equal((await stat(a.path)).size, a.bytes);
    assert.equal((await stat(b.path)).size, b.bytes);
    assert.ok(a.bytes > 1000 && b.bytes > 1000);
  });
});

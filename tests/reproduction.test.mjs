import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { compareReproduction, createReproduction, getReproduction, listReproductions, runReproduction, updateReproduction } from '../lib/reproduction.js';
import { withTempDir } from './helpers.mjs';

const BASE = {
  title: 'Reproduce the toy calibration experiment', paperTitle: 'A Toy Calibration Paper', paperId: 'arxiv:0000.00001',
  paperUrl: 'https://arxiv.org/abs/0000.00001', codeUrl: 'https://example.org/code', dataUrl: 'https://example.org/data',
  reportedMetrics: { accuracy: 0.9, loss: 0.2, dataset: 'toy-A' }, seeds: [13, 42], environment: { python: '3.x', device: 'cpu' },
};

test('reproduction create writes a structured scaffold and metadata card', async () => {
  await withTempDir(async root => {
    const created = await createReproduction(root, BASE);
    assert.match(created.reproduction.id, /^repro_/);
    assert.equal(created.created, true);
    const dir = path.join(root, created.dir);
    for (const sub of ['src', 'data', 'config', 'runs', 'artifacts']) assert.equal((await stat(path.join(dir, sub))).isDirectory(), true);
    const card = JSON.parse(await readFile(path.join(dir, 'config', 'reproduction.json'), 'utf8'));
    assert.equal(card.paperTitle, BASE.paperTitle);
    assert.deepEqual(card.reportedMetrics, BASE.reportedMetrics);
    const readme = await readFile(path.join(dir, 'README.md'), 'utf8');
    assert.match(readme, /Reproduction: Reproduce the toy calibration experiment/);
    assert.match(readme, /reportedMetrics/);
    assert.equal((await listReproductions(root, { query: 'calibration' })).total, 1);
    assert.equal((await getReproduction(root, created.reproduction.id)).status, 'planning');
  });
});

test('reproduction update edits metadata and rejects invalid status', async () => {
  await withTempDir(async root => {
    const { reproduction } = await createReproduction(root, BASE);
    const updated = await updateReproduction(root, reproduction.id, { status: 'in_progress', notes: 'Running the baseline first.', reportedMetrics: { accuracy: 0.91 }, seeds: [7] });
    assert.equal(updated.reproduction.status, 'in_progress');
    assert.equal(updated.reproduction.notes, 'Running the baseline first.');
    assert.deepEqual(updated.reproduction.reportedMetrics, { accuracy: 0.91 });
    assert.deepEqual(updated.reproduction.seeds, [7]);
    await assert.rejects(() => updateReproduction(root, reproduction.id, { status: 'almost-done' }), /status must be one of/);
  });
});

test('reproduction run captures real command output, exit code, timing and files', async () => {
  await withTempDir(async root => {
    const { reproduction } = await createReproduction(root, BASE);
    const success = await runReproduction(root, reproduction.id, {
      command: process.execPath, args: ['-e', 'console.log("hello repro"); console.error("warn repro")'],
      label: 'sanity-run', metrics: { accuracy: 0.9 }, timeoutMs: 20000,
    });
    assert.equal(success.run.exitCode, 0);
    assert.equal(success.run.timedOut, false);
    assert.match(success.run.stdoutTail, /hello repro/);
    assert.match(success.run.stderrTail, /warn repro/);
    assert.ok(success.run.durationMs >= 0);
    assert.match(await readFile(path.join(root, success.run.stdoutFile), 'utf8'), /hello repro/);
    assert.match(await readFile(path.join(root, success.run.stderrFile), 'utf8'), /warn repro/);
    const afterSuccess = await getReproduction(root, reproduction.id);
    assert.equal(afterSuccess.status, 'in_progress');
    assert.equal(afterSuccess.runs.length, 1);
    const failure = await runReproduction(root, reproduction.id, {
      command: process.execPath, args: ['-e', 'process.exit(3)'], label: 'expected-failure', timeoutMs: 20000,
    });
    assert.equal(failure.run.exitCode, 3);
    assert.equal((await getReproduction(root, reproduction.id)).runs.length, 2);
  });
});

test('reproduction compare produces reproduced verdict and Markdown/JSON reports', async () => {
  await withTempDir(async root => {
    const { reproduction } = await createReproduction(root, BASE);
    const { run } = await runReproduction(root, reproduction.id, {
      command: process.execPath, args: ['-e', 'console.log("metric run")'],
      metrics: { accuracy: 0.905, loss: 0.201, dataset: 'TOY-A' }, timeoutMs: 20000,
    });
    const result = await compareReproduction(root, reproduction.id, { runId: run.id, tolerancePct: 1 });
    assert.equal(result.comparison.verdict, 'reproduced');
    assert.equal(result.comparison.matched, 3);
    assert.equal(result.comparison.comparable, 3);
    assert.equal(result.comparison.missing, 0);
    assert.equal(result.comparison.rows.find(row => row.metric === 'accuracy').status, 'matched');
    assert.match(result.comparison.rows.find(row => row.metric === 'accuracy').percentDiff.toString(), /^0\.556/);
    const report = await readFile(path.join(root, result.reportMarkdown), 'utf8');
    assert.match(report, /Reproduction comparison: Reproduce the toy calibration experiment/);
    assert.match(report, /\| accuracy \| 0\.9 \| 0\.905 \| 0\.556% \| matched \|/);
    assert.equal(JSON.parse(await readFile(path.join(root, result.reportJson), 'utf8')).verdict, 'reproduced');
    assert.equal((await getReproduction(root, reproduction.id)).comparisons.length, 1);
  });
});

test('reproduction compare distinguishes partial, not_reproduced and insufficient data', async () => {
  await withTempDir(async root => {
    const { reproduction } = await createReproduction(root, BASE);
    const partial = await compareReproduction(root, reproduction.id, { observed: { accuracy: 0.9 }, tolerancePct: 1 });
    assert.equal(partial.comparison.verdict, 'partial');
    assert.equal(partial.comparison.rows.find(row => row.metric === 'loss').status, 'missing_observed');
    const mismatch = await compareReproduction(root, reproduction.id, { observed: { accuracy: 0.1, loss: 9, dataset: 'other' }, tolerancePct: 1 });
    assert.equal(mismatch.comparison.verdict, 'not_reproduced');
    const insufficient = await compareReproduction(root, reproduction.id, { reported: { newMetric: 2 }, observed: { unrelated: 1 } });
    assert.equal(insufficient.comparison.verdict, 'insufficient_data');
    await assert.rejects(() => compareReproduction(root, reproduction.id, { observed: {} }), /No observed metrics/);
  });
});

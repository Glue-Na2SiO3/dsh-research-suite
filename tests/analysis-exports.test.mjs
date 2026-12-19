import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { createReproduction } from '../lib/reproduction.js';
import { exportReproductionPackage } from '../lib/repro-package.js';
import { plotFigure } from '../lib/data.js';
import { compareRuns } from '../lib/run-compare.js';
import { createManuscript, exportManuscript, preflightManuscript, upsertSection } from '../lib/manuscripts.js';
import { withTempDir } from './helpers.mjs';

const execFileAsync = promisify(execFile);
function testPython() {
  if (process.env.RESEARCH_SUITE_PYTHON) return process.env.RESEARCH_SUITE_PYTHON;
  if (process.env.DSH_HOME) {
    const bundled = process.platform === 'win32' ? path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe') : path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3');
    if (existsSync(bundled)) return bundled;
  }
  return process.platform === 'win32' ? 'python.exe' : 'python3';
}

test('reproduction package export creates a bounded ZIP with manifest and omissions', async () => {
  await withTempDir(async root => {
    const created = await createReproduction(root, { title: 'Package test', paperTitle: 'A paper', status: 'completed', reportedMetrics: { accuracy: 0.9 } });
    const reproDir = path.join(root, '.research-suite', 'reproductions', created.reproduction.id);
    await mkdir(path.join(reproDir, 'src'), { recursive: true });
    await writeFile(path.join(reproDir, 'src', 'model.py'), 'print("repro")\n', 'utf8');
    await writeFile(path.join(reproDir, 'src', 'large.bin'), Buffer.alloc(3000, 1));
    const pkg = await exportReproductionPackage(root, created.reproduction.id, { maxFileBytes: 1024, maxTotalBytes: 1000000 }, { config: { pythonPath: testPython() } });
    assert.ok(pkg.bytes > 0);
    assert.ok(pkg.includedFiles >= 4);
    assert.ok(pkg.omitted.some(item => item.path.endsWith('large.bin')));
    assert.match(pkg.zipFile, /\.zip$/);
    const list = await execFileAsync(testPython(), ['-c', 'import sys, zipfile; z=zipfile.ZipFile(sys.argv[1]); print("\\n".join(z.namelist()))', path.join(root, pkg.zipFile)], { encoding: 'utf8' });
    assert.match(list.stdout, /package-manifest.json/);
    assert.match(list.stdout, /src\/model.py/);
    assert.doesNotMatch(list.stdout, /large.bin/);
  });
});

test('plotFigure supports ROC, PR and confusion matrices and records them in the figure manifest', async () => {
  await withTempDir(async root => {
    const context = { config: { pythonPath: testPython() } };
    const roc = await plotFigure(root, { type: 'roc', data: { y_true: [0, 0, 1, 1], scores: [0.1, 0.4, 0.65, 0.9] }, title: 'ROC test' }, context);
    assert.equal(roc.type, 'roc');
    assert.ok((await stat(path.join(root, roc.files[0].path))).size > 1000);
    const pr = await plotFigure(root, { type: 'pr', data: { y_true: [0, 0, 1, 1], scores: [0.1, 0.4, 0.65, 0.9] }, title: 'PR test' }, context);
    assert.equal(pr.type, 'pr');
    const confusion = await plotFigure(root, { type: 'confusion', data: { y_true: ['cat', 'dog', 'cat'], y_pred: ['cat', 'cat', 'cat'], labels: ['cat', 'dog'] }, title: 'Confusion test' }, context);
    assert.equal(confusion.type, 'confusion');
    const manifest = JSON.parse(await readFile(path.join(root, '.research-suite', 'figures', 'manifest.json'), 'utf8'));
    assert.deepEqual(manifest.figures.map(item => item.type), ['roc', 'pr', 'confusion']);
    await assert.rejects(() => plotFigure(root, { type: 'roc', data: { y_true: [1, 1], scores: [0.2, 0.8] } }, context), error => /both positive/.test(error.message));
  });
});

test('run comparison table reports mean/std, direction-aware best/baseline deltas and config differences', () => {
  const result = compareRuns({ baseline: 'baseline', runs: [
    { name: 'baseline', metrics: { accuracy: 0.8, loss: 0.6, missing: null }, config: { lr: 0.1, seed: 1 } },
    { name: 'tuned', metrics: { accuracy: 0.85, loss: 0.45 }, config: { lr: 0.2, seed: 1 } },
    { name: 'repeat', metrics: { accuracy: 0.82, loss: 0.5 }, config: { lr: 0.1, seed: 2 } },
  ] });
  assert.equal(result.runCount, 3);
  const accuracy = result.summary.find(item => item.metric === 'accuracy');
  assert.equal(accuracy.bestRun, 'tuned');
  assert.equal(accuracy.direction, 'higher-is-better');
  assert.ok(Math.abs(accuracy.mean - 0.8233333333) < 1e-5);
  const loss = result.summary.find(item => item.metric === 'loss');
  assert.equal(loss.direction, 'lower-is-better');
  assert.equal(loss.bestRun, 'tuned');
  assert.ok(result.table.find(row => row.name === 'tuned').accuracy__relativeToBaseline > 0);
  assert.ok(result.configDiff.some(item => item.key === 'lr'));
  assert.ok(result.configDiff.some(item => item.key === 'seed'));
  assert.equal(result.table[0].missing, null);
  assert.match(result.caveat, /does not infer statistical significance/);
  assert.throws(() => compareRuns({ runs: [{ name: 'one', metrics: { a: 1 } }] }), /at least two/);
});

test('manuscript preflight flags placeholders/citations and PDF export writes a readable PDF', async () => {
  await withTempDir(async root => {
    const created = await createManuscript(root, { title: 'PDF Export Manuscript', abstract: 'A short abstract.', sections: [{ title: 'Introduction', content: 'TODO: finish introduction.' }, { title: 'Methods', content: 'We used a clean method.' }] });
    const manuscriptId = created.manuscript.id;
    const pre = await preflightManuscript(root, manuscriptId);
    assert.equal(pre.ready, false);
    assert.ok(pre.checks.some(check => check.code === 'PLACEHOLDER'));
    await upsertSection(root, manuscriptId, { title: 'Introduction', content: 'We study a **calibration** method.', position: 1 });
    const pre2 = await preflightManuscript(root, manuscriptId);
    assert.equal(pre2.ready, true);
    assert.equal(pre2.warningCount, 0);
    const failed = await preflightManuscript(root, manuscriptId);
    assert.equal(failed.checks.some(check => check.code === 'PLACEHOLDER'), false);
    const out = await exportManuscript(root, manuscriptId, { formats: ['pdf'], output: '.research-suite/manuscripts/test-pdf-export' }, { config: { pythonPath: testPython() } });
    const file = out.files.find(item => item.format === 'pdf');
    assert.ok(file);
    const bytes = await readFile(path.join(root, file.path));
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    const info = await execFileAsync(testPython(), ['-c', 'import sys,json; from pypdf import PdfReader; r=PdfReader(sys.argv[1]); print(json.dumps({"pages":len(r.pages),"text":(r.pages[0].extract_text() or "")[:200]}))', path.join(root, file.path)], { encoding: 'utf8' });
    const parsed = JSON.parse(info.stdout.trim());
    assert.ok(parsed.pages >= 1);
    assert.match(parsed.text, /PDF Export Manuscript/);
  });
});

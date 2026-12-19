import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { generateChartFromDataset, inspectChartDataset, listChartSources } from '../lib/chart-workbench.js';
import { withTempDir } from './helpers.mjs';

function testPython() {
  if (process.env.RESEARCH_SUITE_PYTHON) return process.env.RESEARCH_SUITE_PYTHON;
  if (process.env.DSH_HOME) {
    const bundled = process.platform === 'win32' ? path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe') : path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3');
    if (existsSync(bundled)) return bundled;
  }
  return process.platform === 'win32' ? 'python.exe' : 'python3';
}

const CSV = 'group,category,y1,y2,score,label,true_label,pred_label,row,column\nA,x1,1,2,0.2,0,cat,dog,r1,c1\nA,x2,2,4,0.8,1,dog,cat,r1,c2\nB,x1,3,6,0.7,1,dog,dog,r2,c1\nB,x2,4,5,0.4,0,cat,cat,r2,c2\n';

test('chart workbench inspects local columns and generates all supported chart types into the gallery', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, 'data'), { recursive: true });
    await writeFile(path.join(root, 'data', 'chart.csv'), CSV, 'utf8');
    const context = { config: { pythonPath: testPython() } };
    assert.equal((await listChartSources(root)).total, 0);
    const inspected = await inspectChartDataset(root, { path: 'data/chart.csv' }, context);
    assert.equal(inspected.rows, 4);
    const kinds = Object.fromEntries(inspected.columns.map(column => [column.name, column.kind]));
    assert.equal(kinds.group, 'categorical');
    assert.equal(kinds.y1, 'numeric');
    assert.ok(inspected.columns.some(column => column.name === 'label' && column.unique === 2));
    const specs = [
      { type: 'bar', xColumn: 'group', valueColumns: ['y1', 'y2'], aggregate: 'mean', showStd: true },
      { type: 'line', xColumn: 'group', valueColumns: ['y1'], aggregate: 'mean' },
      { type: 'scatter', xColumn: 'y1', yColumn: 'y2', groupColumn: 'group' },
      { type: 'box', xColumn: 'group', valueColumn: 'y1' },
      { type: 'hist', valueColumn: 'y1', bins: 3 },
      { type: 'heatmap', rowColumn: 'row', columnColumn: 'column', valueColumn: 'y1' },
      { type: 'roc', labelColumn: 'label', scoreColumn: 'score' },
      { type: 'pr', labelColumn: 'label', scoreColumn: 'score' },
      { type: 'confusion', truthColumn: 'true_label', predColumn: 'pred_label' },
    ];
    for (const spec of specs) {
      const result = await generateChartFromDataset(root, { path: 'data/chart.csv', title: `Workbench ${spec.type}`, ...spec }, context);
      assert.equal(result.type, spec.type);
      assert.ok(result.files[0].bytes > 1000);
      assert.equal(result.source.path, 'data/chart.csv');
      assert.ok(result.specFile.endsWith('.json'));
    }
    const manifest = JSON.parse(await readFile(path.join(root, '.research-suite', 'figures', 'manifest.json'), 'utf8'));
    assert.equal(manifest.figures.length, specs.length);
    assert.deepEqual(manifest.figures.map(item => item.type), specs.map(spec => spec.type));
    await assert.rejects(() => generateChartFromDataset(root, { path: 'data/chart.csv', type: 'bar', xColumn: 'missing', valueColumns: ['y1'] }, context), error => /column|Column/.test(error.message));
    await assert.rejects(() => inspectChartDataset(root, { path: '../outside.csv' }, context), error => /outside|PATH|path/i.test(error.message));
  });
});

test('chart workbench source listing returns registered datasets with paths for the UI picker', async () => {
  await withTempDir(async root => {
    // listChartSources reads the same dataset registry used by research_dataset.
    await mkdir(path.join(root, '.research-suite', 'datasets'), { recursive: true });
    await writeFile(path.join(root, '.research-suite', 'datasets', 'datasets.json'), JSON.stringify({ version: 1, datasets: [{ id: 'ds_test', title: 'Demo data', path: 'data/demo.csv', format: 'csv', bytes: 10, sha256: 'x', updatedAt: '2026-12-19T00:00:00.000Z', dictionary: [], provenance: [] }] }), 'utf8');
    const sources = await listChartSources(root);
    assert.equal(sources.total, 1);
    assert.equal(sources.datasets[0].title, 'Demo data');
    assert.equal(sources.datasets[0].path, 'data/demo.csv');
  });
});

test('chart inspection cache invalidates when the data file size changes', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, 'data'), { recursive: true });
    const file = path.join(root, 'data', 'cache.csv');
    await writeFile(file, 'group,value\nA,1\nB,2\n', 'utf8');
    const context = { config: { pythonPath: testPython() } };
    const first = await inspectChartDataset(root, { path: 'data/cache.csv' }, context);
    assert.equal(first.rows, 2);
    await writeFile(file, 'group,value\nA,1\nB,2\nA,3\n', 'utf8');
    const second = await inspectChartDataset(root, { path: 'data/cache.csv' }, context);
    assert.equal(second.rows, 3);
  });
});

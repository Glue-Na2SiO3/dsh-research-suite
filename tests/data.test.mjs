import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { compareData, correlateData, plotFigure, powerAnalysis, profileData } from '../lib/data.js';
import { withTempDir } from './helpers.mjs';

const CSV = [
  'group,value,score',
  'A,1,2', 'A,2,3', 'A,3,4',
  'B,4,5', 'B,5,6', 'B,6,7',
].join('\n');

test('research_data profile summarizes a local CSV including missingness and preview', async () => {
  await withTempDir(async root => {
    await writeFile(path.join(root, 'scores.csv'), CSV, 'utf8');
    const result = await profileData(root, { path: 'scores.csv', previewRows: 3 });
    assert.equal(result.rows, 6);
    assert.equal(result.columns, 3);
    assert.equal(result.duplicateRows, 0);
    assert.deepEqual(result.columnProfiles.map(column => column.name), ['group', 'value', 'score']);
    const value = result.columnProfiles.find(column => column.name === 'value');
    assert.equal(value.kind, 'numeric');
    assert.equal(value.mean, 3.5);
    assert.equal(value.missing, 0);
    assert.equal(result.preview.length, 3);
    assert.equal(result.preview[0].group, 'A');
  });
});

test('research_data compare runs Welch, Mann-Whitney and ANOVA with effect sizes', async () => {
  await withTempDir(async root => {
    const welch = await compareData(root, { groups: { Control: [1, 2, 3, 4, 5], Treatment: [2, 3, 4, 5, 6] }, test: 'welch' });
    assert.equal(welch.test.test, 'welch');
    assert.equal(welch.groups.Control.summary.mean, 3);
    assert.equal(welch.groups.Treatment.summary.mean, 4);
    assert.equal(welch.effectSize.name, 'cohens_d');
    assert.ok(Number.isFinite(welch.pValue));
    assert.equal(typeof welch.significant, 'boolean');
    assert.match(welch.caveat, /not practical importance or causation/);
    const mw = await compareData(root, { groups: { A: [1, 2, 3, 4], B: [10, 11, 12, 13] }, test: 'mannwhitney' });
    assert.equal(mw.test.test, 'mannwhitney');
    assert.equal(mw.effectSize.name, 'common_language');
    assert.equal(mw.effectSize.value, 0);
    const anova = await compareData(root, { groups: { Low: [1, 2, 3], Mid: [2, 3, 4], High: [8, 9, 10] }, test: 'anova' });
    assert.equal(anova.test.test, 'anova');
    assert.equal(anova.effectSize.name, 'eta_squared');
    assert.equal(anova.significant, true);
    assert.equal(anova.posthoc.length, 3);
    assert.ok(anova.posthoc.every(pair => pair.pAdjustedHolm >= pair.pValue - 1e-12));
  });
});

test('research_data compare reads a CSV long table and rejects malformed groups', async () => {
  await withTempDir(async root => {
    await writeFile(path.join(root, 'scores.csv'), CSV, 'utf8');
    const result = await compareData(root, { path: 'scores.csv', valueColumn: 'value', groupColumn: 'group', test: 'student' });
    assert.equal(result.test.test, 'student');
    assert.deepEqual(Object.keys(result.groups), ['A', 'B']);
    assert.equal(result.groups.A.summary.n, 3);
    await assert.rejects(() => compareData(root, { groups: { a: [1, 2], b: [] } }), error => error.code === 'DATA_ANALYSIS_ERROR');
  });
});

test('research_data correlate reports Pearson/Spearman statistics and a linear fit', async () => {
  await withTempDir(async root => {
    const x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const y = x.map(value => value * 2 + 1);
    const result = await correlateData(root, { x, y, method: 'pearson' });
    assert.equal(result.method, 'pearson');
    assert.equal(result.n, 10);
    assert.ok(result.statistic > 0.9999);
    assert.equal(result.linearFit.slope, 2);
    assert.equal(result.linearFit.intercept, 1);
    await assert.rejects(() => correlateData(root, { x: [1, 2], y: [1, 2], method: 'spearman' }), error => error.code === 'DATA_ANALYSIS_ERROR');
  });
});

test('research_data power estimates sample size and achieved power for common designs', async () => {
  await withTempDir(async root => {
    const t = await powerAnalysis(root, { design: 'two_sample_t', effectSize: 0.5, alpha: 0.05, desiredPower: 0.8 });
    assert.equal(t.design, 'two_sample_t');
    assert.ok(t.requiredNPerGroup >= 60 && t.requiredNPerGroup <= 68);
    assert.ok(t.achievedPower >= 0.79 && t.achievedPower <= 0.83);
    const checked = await powerAnalysis(root, { design: 'two_sample_t', effectSize: 0.5, nPerGroup: 100 });
    assert.equal(checked.nPerGroupUsed, 100);
    assert.ok(checked.achievedPower > 0.93);
    const anova = await powerAnalysis(root, { design: 'one_way_anova', effectSize: 0.25, kGroups: 3 });
    assert.equal(anova.kGroups, 3);
    assert.ok(anova.requiredNPerGroup * 3 >= anova.requiredTotalN);
    const corr = await powerAnalysis(root, { design: 'correlation', effectSize: 0.3 });
    assert.ok(corr.requiredNPerGroup >= 80 && corr.requiredNPerGroup <= 90);
    const props = await powerAnalysis(root, { design: 'two_proportions', p1: 0.5, p2: 0.65 });
    assert.ok(props.requiredNPerGroup > 50);
    assert.ok(props.achievedPower >= 0.79);
    assert.match(t.caveat, /Power calculations are approximations/);
    await assert.rejects(() => powerAnalysis(root, { design: 'correlation', effectSize: 1.2 }), error => error.code === 'DATA_ANALYSIS_ERROR');
  });
});

test('research_plot writes PNG/SVG, spec, manifest and bar/scatter figure files', async () => {
  await withTempDir(async root => {
    const bar = await plotFigure(root, {
      type: 'bar', title: 'Method comparison',
      data: { x: ['Baseline', 'Ours'], series: [{ name: 'Accuracy', values: [0.71, 0.82], errors: [0.02, 0.015] }, { name: 'Recall', values: [0.68, 0.79], errors: [0.03, 0.02] }] },
      formats: ['png', 'svg'], output: '.research-suite/figures/demo-bar', xLabel: 'Method', yLabel: 'Score',
    });
    assert.equal(bar.files.length, 2);
    for (const file of bar.files) assert.ok((await stat(path.join(root, file.path))).size > 500);
    const png = await readFile(path.join(root, bar.files.find(file => file.format === 'png').path));
    assert.equal(png[0], 0x89); assert.equal(png[1], 0x50); assert.equal(png[2], 0x4e); assert.equal(png[3], 0x47);
    const spec = JSON.parse(await readFile(path.join(root, bar.specFile), 'utf8'));
    assert.equal(spec.type, 'bar'); assert.equal(spec.action, 'plot');
    const manifest = JSON.parse(await readFile(path.join(root, bar.manifest), 'utf8'));
    assert.equal(manifest.figures.length, 1);
    const scatter = await plotFigure(root, {
      type: 'scatter', title: 'Correlation', data: { x: [1, 2, 3, 4, 5], y: [2, 3.9, 6.1, 8.2, 10.1], groups: ['A', 'A', 'B', 'B', 'B'] },
      trendline: true, output: '.research-suite/figures/demo-scatter',
    });
    assert.equal(scatter.files.length, 1);
    assert.equal(scatter.files[0].format, 'png');
  });
});

test('research_plot supports line, box, hist and heatmap SVGs and rejects unsafe output', async () => {
  await withTempDir(async root => {
    const plots = [
      { type: 'line', title: 'Training curves', data: { x: [1, 2, 3, 4], series: [{ name: 'Loss', values: [1.2, 0.8, 0.5, 0.35] }] } },
      { type: 'box', title: 'Group distributions', data: { groups: { Control: [1, 2, 3, 4, 5], Treatment: [2, 3.5, 4, 6, 7] } } },
      { type: 'hist', title: 'Distribution', data: { values: [1, 1.2, 1.5, 2, 2.1, 2.2, 3, 3.1, 4] } },
      { type: 'heatmap', title: 'Confusion', data: { matrix: [[5, 1], [2, 7]], xLabels: ['Pred A', 'Pred B'], yLabels: ['True A', 'True B'] } },
    ];
    for (const plot of plots) {
      const result = await plotFigure(root, { ...plot, formats: ['svg'], output: `.research-suite/figures/${plot.type}-test` });
      const file = result.files[0];
      assert.equal(file.format, 'svg');
      assert.ok((await stat(path.join(root, file.path))).size > 500);
      assert.match(await readFile(path.join(root, file.path), 'utf8'), /<svg/);
    }
    await assert.rejects(() => plotFigure(root, { type: 'bar', data: { x: ['A'], series: [{ name: 'x', values: [1] }] }, output: '../escape' }), error => error.code === 'PATH_ESCAPE');
    await assert.rejects(() => plotFigure(root, { type: 'pie', data: {} }), error => error.code === 'INVALID_INPUT');
  });
});

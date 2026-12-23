import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };
const SESSION = 'session-core-data';

function makeCtx(root) {
  const session = { id: SESSION };
  return { get(name) {
    if (name === 'sessions') return { get: id => id === SESSION ? session : undefined };
    if (name === 'workingDirectory') return { get: () => root };
    return undefined;
  } };
}

function rpcFor(root, options) {
  const handler = createResearchUiRpcHandler(makeCtx(root), options);
  return (name, payload = {}) => handler(name, { sessionId: SESSION, ...payload }, undefined, OWNER);
}

function ok(result) {
  assert.equal(result.ok, true, JSON.stringify(result.error || result));
  return result.value;
}

test('dataset RPC lifecycle registers, profiles, updates, records provenance, verifies, exports and downloads', async () => {
  await withTempDir(async root => {
    await writeFile(path.join(root, 'measurements.csv'), 'subject,group,score\n1,A,10\n2,A,12\n3,B,8\n4,B,7\n', 'utf8');
    const rpc = rpcFor(root);
    const registered = ok(await rpc('data.datasetRegister', { title: 'RPC measurements', path: 'measurements.csv', profile: true, source: 'Lab notebook', license: 'CC-BY-4.0', owner: 'Team', version: '1.0' }));
    const datasetId = registered.dataset.id;
    assert.match(datasetId, /^dataset_/);
    assert.equal(registered.dataset.dictionary.find(column => column.name === 'score').type, 'int64');
    const fetched = ok(await rpc('data.datasetGet', { datasetId }));
    assert.equal(fetched.title, 'RPC measurements');
    const updated = ok(await rpc('data.datasetUpdate', { datasetId, patch: { notes: 'Reviewed by test', version: '1.1' } }));
    assert.equal(updated.dataset.version, '1.1');
    assert.equal(updated.dataset.notes, 'Reviewed by test');
    const dictionary = ok(await rpc('data.datasetDictionarySet', { datasetId, columns: [{ name: 'score', type: 'integer', description: 'Primary score', unit: 'points', role: 'outcome' }, { name: 'group', description: 'Study group' }] }));
    assert.equal(dictionary.dataset.dictionary.length, 3);
    assert.equal(dictionary.dataset.dictionary.find(column => column.name === 'score').unit, 'points');
    const provenance = ok(await rpc('data.datasetProvenanceAdd', { datasetId, stage: 'cleaned', description: 'Removed duplicate rows', by: 'Analyst', command: 'python clean.py', artifacts: ['cleaned.csv'] }));
    assert.equal(provenance.dataset.provenance.length, 2);
    const verified = ok(await rpc('data.datasetVerify', { datasetId }));
    assert.equal(verified.verified, true);
    const exported = ok(await rpc('data.datasetExport', { datasetId, formats: ['markdown', 'json'] }));
    assert.equal(exported.files.length, 2);
    const md = exported.files.find(file => file.format === 'markdown');
    const downloaded = ok(await rpc('data.datasetExportFile', { datasetId, path: md.path }));
    assert.match(Buffer.from(downloaded.base64, 'base64').toString('utf8'), /RPC measurements/);
    const escaped = await rpc('data.datasetExportFile', { datasetId, path: '.research-suite/datasets/other/exports/escape.md' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
    await writeFile(path.join(root, 'measurements.csv'), 'subject,group,score\n1,A,999\n', 'utf8');
    const tampered = ok(await rpc('data.datasetVerify', { datasetId }));
    assert.equal(tampered.verified, false);
  });
});

test('statistics RPCs run compare, correlate and power analysis', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const compared = ok(await rpc('data.compare', { groups: { A: [1, 2, 3, 4], B: [10, 11, 12, 13] }, test: 'mannwhitney' }));
    assert.equal(compared.test.test, 'mannwhitney');
    assert.deepEqual(Object.keys(compared.groups), ['A', 'B']);
    assert.equal(compared.groups.A.summary.n, 4);
    const correlated = ok(await rpc('data.correlate', { x: [1, 2, 3, 4, 5], y: [2, 4, 6, 8, 10], method: 'pearson' }));
    assert.equal(correlated.n, 5);
    assert.ok(correlated.statistic > 0.9999);
    assert.equal(correlated.linearFit.slope, 2);
    const power = ok(await rpc('data.power', { design: 'two_sample_t', effectSize: 0.5, alpha: 0.05, desiredPower: 0.8 }));
    assert.ok(power.requiredNPerGroup > 0);
    assert.ok(power.achievedPower > 0);
  });
});

test('protocol RPCs create with parameters, update revisions, add deviation and export/download', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Protocol RPC project' }));
    const created = ok(await rpc('data.protocolCreate', { title: 'RPC calibration protocol', projectId: project.id, objective: 'Measure calibration transfer', hypothesis: 'Gating improves reliability', materials: ['Calibration set', 'GPU'], steps: ['Fit baseline', 'Evaluate shifted set'], parameters: { seed: 7, batch: 32 }, notes: 'Pilot only' }));
    const protocolId = created.protocol.id;
    assert.equal(created.protocol.version, 1);
    assert.deepEqual(created.protocol.parameters, { seed: 7, batch: 32 });
    const updated = ok(await rpc('data.protocolUpdate', { protocolId, patch: { steps: ['Fit baseline', 'Evaluate shifted set', 'Repeat seeds'], revisionNote: 'Add seed replicates', parameters: { seed: 9, batch: 16 } } }));
    assert.equal(updated.protocol.version, 2);
    assert.equal(updated.protocol.revisions.length, 1);
    assert.deepEqual(updated.protocol.parameters, { seed: 9, batch: 16 });
    const fetched = ok(await rpc('data.protocolGet', { protocolId }));
    assert.equal(fetched.protocol.version, 2);
    const deviation = ok(await rpc('data.protocolDeviationAdd', { protocolId, description: 'Batch size reduced', reason: 'OOM', impact: 'May change variance', action: 'Re-run with batch 16', recordedBy: 'Ada', occurredAt: '2026-12-19' }));
    assert.match(deviation.deviation.id, /^dev_/);
    const md = ok(await rpc('data.protocolExport', { protocolId, format: 'markdown' }));
    assert.match(md.path, /^\.research-suite\/protocols\/exports\//);
    const downloaded = ok(await rpc('data.protocolExportFile', { path: md.path }));
    const content = Buffer.from(downloaded.base64, 'base64').toString('utf8');
    assert.match(content, /^# Protocol: RPC calibration protocol/);
    assert.match(content, /Batch size reduced/);
    const escaped = await rpc('data.protocolExportFile', { path: '.research-suite/protocols/exports/escape.txt' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'INVALID_INPUT');
  });
});

test('design RPCs create, update, preregister and read the local snapshot', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const created = ok(await rpc('data.designCreate', { title: 'RPC locked design', designType: 'randomized experiment', question: 'Does calibration help?', hypothesis: 'Calibration improves grounding', primaryOutcome: 'Error rate', analysisPlan: 'Mixed effects model', sampleSizePlan: 'N=80', inclusionCriteria: ['Adults'], exclusionCriteria: ['Missing consent'], ethics: { required: false, consentProcedure: 'Written consent', dataProtection: 'Local only' } }));
    const designId = created.design.id;
    assert.match(designId, /^design_/);
    const fetched = ok(await rpc('data.designGet', { designId }));
    assert.equal(fetched.title, 'RPC locked design');
    const updated = ok(await rpc('data.designUpdate', { designId, patch: { randomization: 'Stratified block', blinding: 'Outcome assessor blinded' } }));
    assert.equal(updated.design.randomization, 'Stratified block');
    const locked = ok(await rpc('data.designPreregister', { designId, platform: 'Local', identifier: 'local-rpc-001' }));
    assert.equal(locked.registration.identifier, 'local-rpc-001');
    const snapshot = ok(await rpc('data.designSnapshotRead', { designId, kind: 'markdown' }));
    assert.equal(snapshot.kind, 'markdown');
    assert.match(snapshot.text, /^# RPC locked design|RPC locked design/);
    const bad = await rpc('data.designUpdate', { designId, patch: { status: 'invalid-status' } });
    assert.equal(bad.ok, false);
    assert.equal(bad.error.code, 'INVALID_INPUT');
  });
});

test('experiment RPCs add and update an experiment with project context', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Experiment RPC project' }));
    const created = ok(await rpc('data.experimentAdd', { title: 'RPC calibration experiment', projectId: project.id, hypothesis: 'Calibration improves accuracy', design: 'Two-arm benchmark', variables: ['temperature'], metrics: ['accuracy'], status: 'planned' }));
    assert.match(created.id, /^exp_/);
    const updated = ok(await rpc('data.experimentUpdate', { experimentId: created.id, patch: { status: 'completed', results: 'Accuracy increased', conclusion: 'Calibration was associated with higher accuracy', metrics: ['accuracy', 'ece'] } }));
    assert.equal(updated.status, 'completed');
    assert.equal(updated.conclusion, 'Calibration was associated with higher accuracy');
    assert.deepEqual(updated.metrics, ['accuracy', 'ece']);
    const records = ok(await rpc('workspace.records'));
    assert.equal(records.experiments.find(item => item.id === created.id).status, 'completed');
    const bad = await rpc('data.experimentUpdate', { experimentId: created.id, patch: { status: 'unknown' } });
    assert.equal(bad.ok, false);
    assert.equal(bad.error.code, 'INVALID_INPUT');
  });
});

test('reproduction RPCs create with environment, update, run, compare and package/download', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const created = ok(await rpc('data.reproductionAdd', { title: 'RPC reproduction', paperId: 'arxiv:0000.00001', paperTitle: 'A Toy Paper', paperUrl: 'https://arxiv.org/abs/0000.00001', codeUrl: 'https://example.org/code', dataUrl: 'https://example.org/data', reportedMetrics: { accuracy: 0.9 }, environment: { python: '3.x', device: 'cpu' }, seeds: [13, 42] }));
    const reproId = created.reproduction.id;
    assert.match(reproId, /^repro_/);
    assert.deepEqual(created.reproduction.environment, { python: '3.x', device: 'cpu' });
    assert.deepEqual(created.reproduction.seeds, [13, 42]);
    const updated = ok(await rpc('data.reproductionUpdate', { reproId, patch: { status: 'in_progress', notes: 'Running the baseline first.', reportedMetrics: { accuracy: 0.91 }, seeds: [7] } }));
    assert.equal(updated.reproduction.status, 'in_progress');
    assert.deepEqual(updated.reproduction.reportedMetrics, { accuracy: 0.91 });
    const got = ok(await rpc('data.reproductionGet', { reproId }));
    assert.equal(got.title, 'RPC reproduction');
    const run = ok(await rpc('data.reproductionRun', { reproId, command: process.execPath, args: ['-e', 'console.log("rpc repro ok")'], label: 'rpc-sanity', metrics: { accuracy: 0.91 }, timeoutMs: 20000 }));
    assert.equal(run.run.exitCode, 0);
    assert.match(run.run.stdoutTail, /rpc repro ok/);
    const compared = ok(await rpc('data.reproductionCompare', { reproId, runId: run.run.id, tolerancePct: 1 }));
    assert.equal(compared.comparison.verdict, 'reproduced');
    assert.equal(compared.comparison.rows.find(row => row.metric === 'accuracy').status, 'matched');
    const pkg = ok(await rpc('data.reproPackage', { reproId, maxFileBytes: 1024 * 1024, maxTotalBytes: 1024 * 1024 * 10 }));
    assert.match(pkg.zipFile, /\.zip$/);
    const binary = ok(await rpc('data.reproPackageFile', { path: pkg.zipFile }));
    assert.equal(binary.mime, 'application/zip');
    assert.equal(Buffer.from(binary.base64, 'base64').subarray(0, 2).toString(), 'PK');
    const escaped = await rpc('data.reproPackageFile', { path: '.research-suite/reproductions/exports/../../escape.zip' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
  });
});

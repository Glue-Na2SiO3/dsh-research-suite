import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { addEvidence, deleteEvidence, evidenceSummary, exportEvidence, getEvidence, listEvidence, updateEvidence, verifyEvidence } from '../lib/evidence.js';
import { addPaper, setPaperTextIndex } from '../lib/paper-library.js';
import { addDeviation, createProtocol, exportProtocol, getProtocol, listProtocols, updateProtocol } from '../lib/protocol.js';
import { createProject } from '../lib/workspace.js';
import { withTempDir } from './helpers.mjs';

test('evidence ledger requires quotes, flags AI-distilled material, verifies against local text and exports audit formats', async () => {
  await withTempDir(async root => {
    const { paper } = await addPaper(root, { title: 'Evidence Paper', authors: ['Ada'], year: 2025 });
    const textDir = path.join(root, '.research-suite', 'papers', 'text');
    await mkdir(textDir, { recursive: true });
    const textFile = '.research-suite/papers/text/evidence-test.txt';
    await writeFile(path.join(root, textFile), 'Abstract\nCalibration improved reliability under shift.\nLimitations: one dataset only.\n', 'utf8');
    await setPaperTextIndex(root, paper.id, { textFile, pageCount: 3, textChars: 90 });
    const found = await addEvidence(root, { paperId: paper.id, quote: 'Calibration improved reliability under shift.', locator: 'Abstract, line 2', page: 3, relation: 'supports', strength: 'high', tags: ['calibration'], aiDistilled: false, verify: true, limitations: 'Single dataset; do not generalize without external validation.' });
    assert.equal(found.evidence.verified, true);
    assert.match(found.evidence.verification.method, /local-text/);
    const missing = await addEvidence(root, { paperId: paper.id, quote: 'A quote that is not in the local text.', relation: 'contradicts', strength: 'low', verify: true });
    assert.equal(missing.evidence.verified, false);
    assert.equal((await listEvidence(root, { relation: 'supports', tag: 'calibration' })).total, 1);
    assert.equal((await getEvidence(root, found.evidence.id)).evidence.quote, found.evidence.quote);
    const updated = await updateEvidence(root, missing.evidence.id, { relation: 'unclear', notes: 'Candidate paraphrase; check PDF.', aiDistilled: true });
    assert.equal(updated.evidence.relation, 'unclear');
    assert.equal(updated.evidence.aiDistilled, true);
    const checked = await verifyEvidence(root, { paperId: paper.id });
    assert.equal(checked.checked, 2);
    assert.equal(checked.verified, 1);
    assert.equal((await evidenceSummary(root)).aiDistilled, 1);
    for (const format of ['markdown', 'json', 'csv']) {
      const out = await exportEvidence(root, { format, output: `.research-suite/evidence/exports/test-evidence-${format}` });
      const content = await readFile(path.join(root, out.path), 'utf8');
      if (format === 'json') { const parsed = JSON.parse(content); assert.equal(parsed.records.length, 2); }
      else if (format === 'csv') assert.match(content, /relation,strength,verified,aiDistilled/);
      else { assert.match(content, /# Evidence ledger/); assert.match(content, /Single dataset/); }
    }
    const removed = await deleteEvidence(root, missing.evidence.id);
    assert.equal(removed.total, 1);
    await assert.rejects(() => addEvidence(root, { quote: '   ' }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => addEvidence(root, { quote: 'Some quote' }), error => error.code === 'INVALID_INPUT');
  });
});

test('protocols keep revision snapshots, record deviations and export versioned Markdown/JSON', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'protocol-proj', title: 'Protocol project' });
    const created = await createProtocol(root, { title: 'Calibration protocol', projectId: 'protocol-proj', designId: 'design-demo', objective: 'Measure calibration transfer.', hypothesis: 'Gating improves reliability.', materials: ['Calibration set', 'GPU'], steps: ['Fit baseline', 'Evaluate shifted set'], parameters: { seed: 7, batch: 32 }, notes: 'Pilot only.' });
    assert.equal(created.protocol.version, 1);
    assert.equal((await listProtocols(root, { projectId: 'protocol-proj' })).total, 1);
    const updated = await updateProtocol(root, created.protocol.id, { steps: ['Fit baseline', 'Evaluate shifted set', 'Repeat seeds'], revisionNote: 'Add seed replicates' });
    assert.equal(updated.protocol.version, 2);
    assert.equal(updated.protocol.revisions.length, 1);
    assert.equal(updated.protocol.revisions[0].snapshot.steps.length, 2);
    const dev = await addDeviation(root, created.protocol.id, { description: 'Batch size reduced', reason: 'OOM', impact: 'May change variance', action: 'Re-run with batch 16', recordedBy: 'Ada', occurredAt: '2026-12-19' });
    assert.match(dev.deviation.id, /^dev_/);
    const md = await exportProtocol(root, created.protocol.id, { format: 'markdown', output: '.research-suite/protocols/exports/protocol-test' });
    const text = await readFile(path.join(root, md.path), 'utf8');
    assert.match(text, /^# Protocol: Calibration protocol/);
    assert.match(text, /Version: 2/);
    assert.match(text, /Batch size reduced/);
    assert.match(text, /1\. Fit baseline/);
    const json = await exportProtocol(root, created.protocol.id, { format: 'json', output: '.research-suite/protocols/exports/protocol-test-json' });
    const parsed = JSON.parse(await readFile(path.join(root, json.path), 'utf8'));
    assert.equal(parsed.deviations.length, 1);
    assert.equal((await getProtocol(root, created.protocol.id)).protocol.version, 2);
    await assert.rejects(() => updateProtocol(root, created.protocol.id, { status: 'unknown' }), error => error.code === 'INVALID_INPUT');
  });
});

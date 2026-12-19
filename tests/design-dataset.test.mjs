import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { createDesign, getDesign, listDesigns, preregisterDesign, updateDesign } from '../lib/design.js';
import { addProvenance, exportDataset, getDataset, listDatasets, registerDataset, setDictionary, updateDataset, verifyDataset } from '../lib/dataset.js';
import { withTempDir } from './helpers.mjs';

test('research_design tracks protocol completeness and ethics requirements', async () => {
  await withTempDir(async root => {
    const created = await createDesign(root, { title: 'Calibration protocol', designType: 'randomized experiment', question: 'Does calibration help?', hypothesis: 'Calibration improves grounding.' });
    assert.match(created.design.id, /^design_/);
    assert.equal(created.design.status, 'draft');
    assert.ok(created.design.completeness.total === 8);
    assert.equal(created.design.completeness.readyForPreregistration, false);
    assert.ok(created.design.completeness.items.some(item => item.field === 'ethics' && !item.done));
    const updated = await updateDesign(root, created.design.id, {
      primaryOutcome: 'Unsupported claim rate', analysisPlan: 'Mixed-effects logistic regression.', sampleSizePlan: '80% power at d=0.5.',
      inclusionCriteria: ['Adult participants'], exclusionCriteria: ['Missing consent'],
      powerAnalysis: { design: 'two_sample_t', requiredNPerGroup: 64 }, randomization: 'Stratified block randomization', blinding: 'Outcome assessor blinded', stoppingRules: 'No interim efficacy stop',
      ethics: { required: false, consentProcedure: 'Written informed consent.', dataProtection: 'De-identified local storage.', risks: ['re-identification'], mitigations: ['remove identifiers'] },
    });
    assert.equal(updated.design.completeness.readyForPreregistration, true);
    assert.equal(updated.design.completeness.percent, 100);
    assert.equal(updated.design.randomization, 'Stratified block randomization');
    assert.equal((await listDesigns(root, { query: 'calibration' })).total, 1);
    assert.equal((await getDesign(root, created.design.id)).ethics.consentProcedure, 'Written informed consent.');
  });
});

test('research_design preregister creates immutable local JSON/Markdown snapshots', async () => {
  await withTempDir(async root => {
    const { design } = await createDesign(root, {
      title: 'Locked protocol', designType: 'cohort', question: 'Does X predict Y?', hypothesis: 'X predicts Y.', primaryOutcome: 'Y at 12 months',
      analysisPlan: 'Pre-specified Cox model.', sampleSizePlan: 'N=500', inclusionCriteria: ['Adults'], exclusionCriteria: ['Prior event'],
      ethics: { required: false, consentProcedure: 'Consent.', dataProtection: 'Local encrypted storage.' },
    });
    const locked = await preregisterDesign(root, design.id, { platform: 'Local', identifier: 'local-001' });
    assert.equal(locked.design.completeness.readyForPreregistration, true);
    assert.equal(locked.registration.identifier, 'local-001');
    assert.match(locked.registration.snapshotFile, /preregistration-prereg_/);
    const snapshotBefore = JSON.parse(await readFile(path.join(root, locked.registration.snapshotFile), 'utf8'));
    const md = await readFile(path.join(root, locked.registration.snapshotMarkdown), 'utf8');
    assert.match(md, /^# Locked protocol/);
    assert.match(md, /Pre-specified Cox model/);
    assert.match(md, /not a submission to an external registry/);
    await updateDesign(root, design.id, { question: 'Changed question after lock.' });
    const snapshotAfter = JSON.parse(await readFile(path.join(root, locked.registration.snapshotFile), 'utf8'));
    assert.equal(snapshotBefore.question, snapshotAfter.question);
    assert.equal((await getDesign(root, design.id)).question, 'Changed question after lock.');
    await assert.rejects(() => updateDesign(root, design.id, { status: 'invalid' }), error => error.code === 'INVALID_INPUT');
  });
});

test('research_dataset registers a file with checksum and optional profiled data dictionary', async () => {
  await withTempDir(async root => {
    await writeFile(path.join(root, 'measurements.csv'), 'subject,group,score\n1,A,10\n2,A,12\n3,B,8\n4,B,7\n', 'utf8');
    const created = await registerDataset(root, { title: 'Calibration measurements', path: 'measurements.csv', profile: true, source: 'Lab notebook', license: 'CC-BY-4.0', accession: 'EXP-1', version: '1.0', owner: 'Team' });
    assert.match(created.dataset.id, /^dataset_/);
    const bytes = await readFile(path.join(root, 'measurements.csv'));
    assert.equal(created.dataset.sha256, createHash('sha256').update(bytes).digest('hex'));
    assert.equal(created.dataset.bytes, bytes.length);
    assert.deepEqual(created.dataset.dictionary.map(column => column.name), ['subject', 'group', 'score']);
    assert.equal(created.dataset.dictionary.find(column => column.name === 'score').type, 'int64');
    assert.equal(created.dataset.provenance.length, 1);
    assert.equal((await listDatasets(root, { query: 'calibration' })).total, 1);
  });
});

test('research_dataset dictionary, provenance, verify, export and tamper detection', async () => {
  await withTempDir(async root => {
    await writeFile(path.join(root, 'measurements.csv'), 'subject,group,score\n1,A,10\n2,B,8\n', 'utf8');
    const { dataset } = await registerDataset(root, { title: 'Measurements dataset', path: 'measurements.csv', license: 'CC0' });
    const dictionary = await setDictionary(root, dataset.id, [{ name: 'score', type: 'integer', description: 'Primary outcome score', unit: 'points', role: 'outcome', missingPolicy: 'exclude rows' }, { name: 'group', description: 'Experimental group' }]);
    const score = dictionary.dataset.dictionary.find(column => column.name === 'score');
    assert.equal(score.unit, 'points');
    assert.equal(dictionary.dataset.dictionary.length, 2);
    const withEvent = await addProvenance(root, dataset.id, { stage: 'cleaned', description: 'Removed duplicate rows', by: 'Analyst', command: 'python clean.py', artifacts: ['cleaned.csv'] });
    assert.equal(withEvent.dataset.provenance.length, 2);
    const verified = await verifyDataset(root, dataset.id);
    assert.equal(verified.verified, true);
    const exported = await exportDataset(root, dataset.id, { formats: ['markdown', 'json'], output: '.research-suite/datasets/test-export' });
    assert.equal(exported.files.length, 2);
    const md = await readFile(path.join(root, exported.files.find(file => file.format === 'markdown').path), 'utf8');
    assert.match(md, /^# Data dictionary: Measurements dataset/);
    assert.match(md, /Primary outcome score/);
    assert.match(md, /Removed duplicate rows/);
    const updated = await updateDataset(root, dataset.id, { notes: 'Version checked.', version: '1.0' });
    assert.equal(updated.dataset.version, '1.0');
    await writeFile(path.join(root, 'measurements.csv'), 'subject,group,score\n1,A,999\n', 'utf8');
    const tampered = await verifyDataset(root, dataset.id);
    assert.equal(tampered.verified, false);
    assert.equal(tampered.reason, 'HASH_OR_SIZE_MISMATCH');
    await assert.rejects(() => addProvenance(root, dataset.id, { stage: 'bogus', description: 'x' }), error => error.code === 'INVALID_INPUT');
  });
});

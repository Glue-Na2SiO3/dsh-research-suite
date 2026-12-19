import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { addLog, createProject } from '../lib/workspace.js';
import { addDecision, addFailure, addTask, exportContributions, generateHandoff, listContributions, listTasks, setContributions, updateTask } from '../lib/lab.js';
import { withTempDir } from './helpers.mjs';

test('lab tasks track owners, due dates, priority and status', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'lab-proj', title: 'Lab project' });
    const added = await addTask(root, { projectId: 'lab-proj', title: 'Run calibration ablation', owner: 'Ada', due: '2026-12-31', priority: 'high', notes: 'Check seeds.' });
    assert.match(added.task.id, /^task_/);
    assert.equal(added.task.status, 'todo');
    const updated = await updateTask(root, added.task.id, { status: 'blocked', notes: 'Waiting for GPU.' });
    assert.equal(updated.task.status, 'blocked');
    assert.equal((await listTasks(root, { status: 'blocked', owner: 'ada' })).total, 1);
    assert.equal((await listTasks(root, { projectId: 'lab-proj' })).tasks[0].title, 'Run calibration ablation');
    await assert.rejects(() => addTask(root, { title: 'Bad project', projectId: 'missing' }), error => error.code === 'NOT_FOUND');
    await assert.rejects(() => addTask(root, { title: 'Bad status', status: 'almost' }), error => error.code === 'INVALID_INPUT');
  });
});

test('handoff README aggregates project context, open tasks, decisions, failures and logs', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'handoff-proj', title: 'Handoff Study', question: 'Can handoffs stay reproducible?', description: 'A local handoff pilot.', status: 'active' });
    await addLog(root, { projectId: 'handoff-proj', kind: 'result', title: 'Pilot run', content: 'The baseline completed successfully.' });
    const task = await addTask(root, { projectId: 'handoff-proj', title: 'Write results section', owner: 'Grace', due: '2026-12-30', priority: 'urgent' });
    await addTask(root, { projectId: 'handoff-proj', title: 'Archive baseline seeds', owner: 'Grace', status: 'done' });
    await addDecision(root, { projectId: 'handoff-proj', title: 'Use local seeds', rationale: 'Reproducibility needs visible seed provenance.', alternatives: ['Shared random seed'], impact: 'Stable reruns' });
    await addFailure(root, { projectId: 'handoff-proj', title: 'GPU run failed', whatTried: 'Batch size 64', symptom: 'Out of memory', cause: 'Too large', resolution: 'Batch size 32', lesson: 'Record memory limits.' });
    const handoff = await generateHandoff(root, { projectId: 'handoff-proj', output: '.research-suite/lab/test-handoff' });
    assert.equal(handoff.openTasks, 1);
    assert.equal(handoff.decisions, 1);
    assert.equal(handoff.failures, 1);
    const md = await readFile(path.join(root, handoff.handoffFile), 'utf8');
    assert.match(md, /^# Handoff Study handoff/);
    assert.match(md, /Can handoffs stay reproducible/);
    assert.match(md, /\[blocked\]|\[todo\]/);
    assert.match(md, /Write results section/);
    assert.match(md, /Use local seeds/);
    assert.match(md, /GPU run failed/);
    assert.match(md, /The baseline completed successfully/);
    assert.equal(task.task.status, 'todo');
  });
});

test('CRediT contribution matrices validate roles, list scopes and export matrix + statement', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'contrib-proj', title: 'Contribution study' });
    const set = await setContributions(root, { projectId: 'contrib-proj', title: 'Contribution paper', contributors: [
      { name: 'Ada Lovelace', roles: ['conceptualization', 'methodology', 'writing_original_draft'] },
      { name: 'Grace Hopper', roles: ['software', 'formal-analysis', 'writing_review_editing'] },
    ] });
    assert.equal(set.contribution.contributors[1].roles.includes('formal_analysis'), true);
    assert.equal((await listContributions(root, { projectId: 'contrib-proj' })).total, 1);
    await assert.rejects(() => setContributions(root, { projectId: 'contrib-proj', contributors: [{ name: 'Bad', roles: ['invented_role'] }] }), error => error.code === 'INVALID_INPUT');
    await assert.rejects(() => setContributions(root, { contributors: [{ name: 'No scope', roles: ['software'] }] }), error => error.code === 'INVALID_INPUT');
    const exported = await exportContributions(root, { projectId: 'contrib-proj', output: '.research-suite/lab/contrib-test' });
    const md = await readFile(path.join(root, exported.files.find(file => file.format === 'markdown').path), 'utf8');
    assert.match(md, /# Author contributions: Contribution paper/);
    assert.match(md, /Ada Lovelace/);
    assert.match(md, /Conceptualization/);
    assert.match(md, /Formal analysis/);
    assert.match(md, /## CRediT statement/);
    const json = JSON.parse(await readFile(path.join(root, exported.files.find(file => file.format === 'json').path), 'utf8'));
    assert.equal(json.contributors.length, 2);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { createProject } from '../lib/workspace.js';
import { withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };

function makeCtx(root) {
  return {
    get(name) {
      if (name === 'sessions') return { get: id => id === 'session-test' ? { id: 'session-test' } : undefined };
      if (name === 'workingDirectory') return { get: () => root };
      return undefined;
    },
  };
}

test('project record RPCs add logs, claims and evidence and refresh workspace.records', async () => {
  await withTempDir(async root => {
    const project = await createProject(root, { title: 'Calibration study', question: 'Does calibration help?' });
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const log = await handler('workspace.logAdd', { sessionId: 'session-test', title: 'Reading log', kind: 'reading', content: 'Read two calibration papers.', projectId: project.id }, undefined, OWNER);
    assert.equal(log.ok, true);
    assert.equal(log.value.kind, 'reading');
    assert.equal(log.value.projectId, project.id);
    const claim = await handler('workspace.claimAdd', { sessionId: 'session-test', text: 'Calibration reduces prediction bias.', status: 'hypothesis', confidence: 4, projectId: project.id }, undefined, OWNER);
    assert.equal(claim.ok, true);
    assert.equal(claim.value.status, 'hypothesis');
    assert.equal(claim.value.confidence, 4);
    assert.equal(claim.value.projectId, project.id);
    const evidence = await handler('evidence.add', { sessionId: 'session-test', source: 'Journal of Calibration', quote: 'Calibration reduced bias in our sample.', relation: 'supports', strength: 'high', limitations: 'Single cohort.' }, undefined, OWNER);
    assert.equal(evidence.ok, true);
    assert.equal(evidence.value.evidence.relation, 'supports');
    assert.equal(evidence.value.evidence.strength, 'high');
    assert.equal(evidence.value.evidence.quote, 'Calibration reduced bias in our sample.');
    const records = await handler('workspace.records', { sessionId: 'session-test' }, undefined, OWNER);
    assert.equal(records.ok, true);
    assert.ok(records.value.logs.some(item => item.id === log.value.id));
    assert.ok(records.value.claims.some(item => item.id === claim.value.id));
    assert.ok(records.value.evidence.some(item => item.id === evidence.value.evidence.id));
    assert.ok(records.value.projects.some(item => item.id === project.id));
    const invalid = await handler('workspace.claimAdd', { sessionId: 'session-test', text: 'bad' }, undefined, OWNER);
    assert.equal(invalid.ok, false);
  });
});

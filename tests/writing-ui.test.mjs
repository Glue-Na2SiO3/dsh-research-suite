import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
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

test('writing RPCs create, edit, preflight, export and delete a manuscript in the current workspace', async () => {
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    const created = await handler('writing.manuscriptCreate', { sessionId: 'session-test', title: 'In-app writing test', venue: 'Research Journal' }, undefined, OWNER);
    assert.equal(created.ok, true);
    const manuscriptId = created.value.manuscript.id;
    assert.equal(created.value.created, true);
    assert.equal(created.value.manuscript.title, 'In-app writing test');
    const first = await handler('writing.sectionSave', { sessionId: 'session-test', manuscriptId, title: 'Introduction', content: 'A clean paragraph for writing export.' }, undefined, OWNER);
    assert.equal(first.ok, true);
    const sectionId = first.value.section.id;
    assert.equal(first.value.manuscript.sectionCount, 1);
    assert.ok(first.value.section.wordCount > 0);
    const updated = await handler('writing.manuscriptUpdate', { sessionId: 'session-test', manuscriptId, patch: { status: 'revising', abstract: 'A short abstract.' } }, undefined, OWNER);
    assert.equal(updated.ok, true);
    assert.equal(updated.value.manuscript.status, 'revising');
    assert.equal(updated.value.manuscript.abstract, 'A short abstract.');
    const clean = await handler('writing.preflight', { sessionId: 'session-test', manuscriptId }, undefined, OWNER);
    assert.equal(clean.ok, true);
    assert.equal(clean.value.ready, true);
    const exported = await handler('writing.export', { sessionId: 'session-test', manuscriptId, formats: ['markdown'] }, undefined, OWNER);
    assert.equal(exported.ok, true);
    assert.equal(exported.value.files.length, 1);
    const markdown = await readFile(path.join(root, exported.value.files[0].path), 'utf8');
    assert.match(markdown, /In-app writing test/);
    assert.match(markdown, /A clean paragraph for writing export/);
    const dirty = await handler('writing.sectionSave', { sessionId: 'session-test', manuscriptId, sectionId, title: 'Introduction', content: 'TODO {{cite:missing-key}}' }, undefined, OWNER);
    assert.equal(dirty.ok, true);
    const issues = await handler('writing.preflight', { sessionId: 'session-test', manuscriptId }, undefined, OWNER);
    assert.equal(issues.ok, true);
    assert.equal(issues.value.ready, false);
    assert.ok(issues.value.checks.some(check => check.code === 'UNRESOLVED_CITATION'));
    assert.ok(issues.value.checks.some(check => check.code === 'PLACEHOLDER'));
    const fetched = await handler('writing.manuscriptGet', { sessionId: 'session-test', manuscriptId }, undefined, OWNER);
    assert.equal(fetched.ok, true);
    assert.match(fetched.value.sections[0].content, /TODO/);
    const deleted = await handler('writing.sectionDelete', { sessionId: 'session-test', manuscriptId, sectionId }, undefined, OWNER);
    assert.equal(deleted.ok, true);
    assert.equal(deleted.value.manuscript.sectionCount, 0);
    const invalid = await handler('writing.manuscriptCreate', { sessionId: 'session-test', title: '' }, undefined, OWNER);
    assert.equal(invalid.ok, false);
  });
});

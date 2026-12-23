import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { withTempDir } from './helpers.mjs';

const OWNER = { principal: { kind: 'owner' } };
const SESSION = 'session-writing-rpc';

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

test('manuscript RPCs create, update, save sections, preflight, snapshot, export and download', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const created = ok(await rpc('writing.manuscriptCreate', { title: 'RPC manuscript', subtitle: 'Local writing', authors: ['Ada Lovelace', 'Alan Turing'], abstract: 'Abstract for RPC.', keywords: ['rpc', 'writing'], venue: 'Journal of Tests', language: 'en', status: 'draft', citationStyle: 'apa' }));
    const manuscriptId = created.manuscript.id;
    assert.match(manuscriptId, /^ms_/);
    assert.equal(created.manuscript.sections.length, 0);
    const updated = ok(await rpc('writing.manuscriptUpdate', { manuscriptId, patch: { subtitle: 'Updated subtitle', abstract: 'Updated abstract for RPC.', keywords: ['rpc', 'updated'] } }));
    assert.equal(updated.manuscript.subtitle, 'Updated subtitle');
    const saved = ok(await rpc('writing.sectionSave', { manuscriptId, title: 'Introduction', content: 'TODO: write introduction.' }));
    const sectionId = saved.section.id;
    assert.equal(saved.manuscript.sections.length, 1);
    const edited = ok(await rpc('writing.sectionSave', { manuscriptId, sectionId, title: 'Introduction', content: 'This introduction is complete.' }));
    assert.equal(edited.manuscript.sections[0].content, 'This introduction is complete.');
    const second = ok(await rpc('writing.sectionSave', { manuscriptId, title: 'Methods', content: 'Methods are described here.' }));
    assert.equal(second.manuscript.sections.length, 2);
    const fetched = ok(await rpc('writing.manuscriptGet', { manuscriptId }));
    assert.equal(fetched.title, 'RPC manuscript');
    assert.equal(fetched.sections.length, 2);
    const preflight = ok(await rpc('writing.preflight', { manuscriptId }));
    assert.equal(preflight.ready, true);
    assert.equal(preflight.errorCount, 0);
    const snapshot = ok(await rpc('writing.snapshot', { manuscriptId, label: 'pre-review', note: 'First snapshot' }));
    assert.equal(snapshot.version.label, 'pre-review');
    const snapshotRead = ok(await rpc('writing.snapshotRead', { manuscriptId, versionId: snapshot.version.id }));
    assert.equal(snapshotRead.snapshot.sections[0].content, 'This introduction is complete.');
    const removed = ok(await rpc('writing.sectionDelete', { manuscriptId, sectionId: second.section.id }));
    assert.equal(removed.manuscript.sections.length, 1);
    assert.equal(removed.removed.title, 'Methods');
    const exported = ok(await rpc('writing.export', { manuscriptId, formats: ['markdown'] }));
    assert.ok(exported.files.some(file => file.path.endsWith('.md')));
    const mdPath = exported.files.find(file => file.path.endsWith('.md')).path;
    const md = ok(await rpc('writing.exportFile', { manuscriptId, path: mdPath }));
    assert.equal(md.mime, 'text/markdown;charset=utf-8');
    assert.match(Buffer.from(md.base64, 'base64').toString('utf8'), /RPC manuscript/);
    const escaped = await rpc('writing.exportFile', { manuscriptId, path: '.research-suite/manuscripts/other/exports/escape.md' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
  });
});

test('manuscript preflight reports unresolved placeholders before edits', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const created = ok(await rpc('writing.manuscriptCreate', { title: 'Preflight paper', status: 'draft' }));
    const manuscriptId = created.manuscript.id;
    ok(await rpc('writing.sectionSave', { manuscriptId, title: 'Introduction', content: 'TODO: write introduction.' }));
    const before = ok(await rpc('writing.preflight', { manuscriptId }));
    assert.equal(before.ready, false);
    assert.ok(before.checks.some(check => check.code === 'PLACEHOLDER'));
    const section = before.checks.find(check => check.code === 'PLACEHOLDER');
    assert.equal(section.section, 'Introduction');
    ok(await rpc('writing.sectionSave', { manuscriptId, title: 'Introduction', content: 'Complete introduction.' }));
    const after = ok(await rpc('writing.preflight', { manuscriptId }));
    assert.equal(after.ready, true);
  });
});

test('proposal RPCs create, update, save/delete sections, preflight, export and download', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Proposal RPC project' }));
    const created = ok(await rpc('writing.proposalCreate', { title: 'RPC calibration grant', type: 'grant', funder: 'Example Foundation', call: 'Open Call 2026', deadline: '2026-12-31', summary: 'Will study calibration under shift.', projectId: project.id }));
    const proposalId = created.proposal.id;
    assert.equal(created.proposal.sectionCount, 10);
    const updated = ok(await rpc('writing.proposalUpdate', { proposalId, patch: { amount: '100000', duration: '24 months', status: 'draft' } }));
    assert.equal(updated.proposal.amount, '100000');
    const saved = ok(await rpc('writing.proposalSectionSave', { proposalId, title: '研究目标', content: 'TODO: state objectives.' }));
    const sectionId = saved.section.id;
    const preflight = ok(await rpc('writing.proposalPreflight', { proposalId }));
    assert.equal(preflight.ready, false);
    assert.ok(preflight.checks.some(check => check.code === 'PLACEHOLDER'));
    const edited = ok(await rpc('writing.proposalSectionSave', { proposalId, sectionId, title: '研究目标', content: 'Build reliable calibration gates and validate them.' }));
    assert.equal(edited.section.title, '研究目标');
    const fetched = ok(await rpc('writing.proposalGet', { proposalId }));
    assert.equal(fetched.proposal.title, 'RPC calibration grant');
    const exported = ok(await rpc('writing.proposalExport', { proposalId, format: 'markdown' }));
    assert.match(exported.path, /^\.research-suite\/proposals\/exports\//);
    const downloaded = ok(await rpc('writing.proposalExportFile', { path: exported.path }));
    assert.match(Buffer.from(downloaded.base64, 'base64').toString('utf8'), /RPC calibration grant/);
    const removed = ok(await rpc('writing.proposalSectionDelete', { proposalId, sectionId }));
    assert.equal(removed.proposal.sectionCount, 9);
    const escaped = await rpc('writing.proposalExportFile', { path: '.research-suite/proposals/exports/../../escape.md' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
  });
});

test('submission RPCs manage checklist, reviewer comments, package ZIP and download', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const manuscript = ok(await rpc('writing.manuscriptCreate', { title: 'Submission RPC manuscript', status: 'draft' }));
    const manuscriptId = manuscript.manuscript.id;
    ok(await rpc('writing.sectionSave', { manuscriptId, title: 'Introduction', content: 'Complete intro.' }));
    ok(await rpc('writing.export', { manuscriptId, formats: ['markdown'] }));
    const created = ok(await rpc('writing.submissionCreate', { title: 'RPC submission', venue: 'Journal of RPC Tests', articleType: 'Original article', manuscriptId, guideline: 'GENERIC', checklist: [{ label: 'Data availability statement', status: 'in_progress' }] }));
    const submissionId = created.submission.id;
    assert.match(submissionId, /^sub_/);
    assert.ok(created.submission.checklist.length > 5);
    const done = ok(await rpc('writing.submissionChecklistSet', { submissionId, label: 'Data availability statement', status: 'done', evidence: 'Available in supplement.' }));
    assert.equal(done.item.status, 'done');
    const extra = ok(await rpc('writing.submissionChecklistSet', { submissionId, label: 'Institutional approval letter', status: 'todo', owner: 'PI', notes: 'Pending' }));
    assert.ok(extra.submission.checklist.some(item => item.label === 'Institutional approval letter'));
    const updated = ok(await rpc('writing.submissionUpdate', { submissionId, patch: { status: 'ready', notes: 'Ready after proofreading.' } }));
    assert.equal(updated.submission.status, 'ready');
    const comment = ok(await rpc('writing.submissionReviewerAdd', { submissionId, round: 1, reviewer: 'Reviewer 1', comment: 'Clarify the sample size calculation.' }));
    const commentId = comment.comment.id;
    assert.equal(comment.comment.status, 'open');
    const responded = ok(await rpc('writing.submissionReviewerUpdate', { submissionId, commentId, patch: { response: 'We added a power analysis.', changes: 'Methods paragraph 2.', location: 'Section 2.3', status: 'resolved' } }));
    assert.equal(responded.comment.status, 'resolved');
    assert.equal(responded.submission.reviewerSummary.open, 0);
    const got = ok(await rpc('writing.submissionGet', { submissionId }));
    assert.equal(got.title, 'RPC submission');
    const pkg = ok(await rpc('writing.submissionPackage', { submissionId }));
    assert.match(pkg.archive, /\.zip$/);
    assert.ok(pkg.bytes > 1000);
    const binary = ok(await rpc('writing.submissionPackageFile', { submissionId, path: pkg.archive }));
    assert.equal(binary.mime, 'application/zip');
    assert.equal(Buffer.from(binary.base64, 'base64').subarray(0, 2).toString(), 'PK');
    const escaped = await rpc('writing.submissionPackageFile', { submissionId, path: '.research-suite/submissions/other/packages/escape.zip' });
    assert.equal(escaped.ok, false);
    assert.equal(escaped.error.code, 'PATH_ESCAPE');
  });
});

test('report RPCs generate weekly/slides/defense reports and read markdown content', async () => {
  await withTempDir(async root => {
    const rpc = rpcFor(root);
    const project = ok(await rpc('workspace.projectAdd', { title: 'Report RPC project', question: 'Does gating transfer?', description: 'A study of selective gating.' }));
    for (const [kind, title] of [['weekly', 'RPC weekly report'], ['slides', 'RPC slides'], ['defense', 'RPC defense']]) {
      const generated = ok(await rpc('writing.reportGenerate', { kind, title, projectId: project.id, highlights: ['Gating improved accuracy from 0.80 to 0.84.'], nextSteps: ['Run the second seed.'] }));
      assert.equal(generated.report.kind, kind);
      assert.equal(generated.report.title, title);
      assert.match(generated.markdownFile, /^\.research-suite\//);
      const detail = ok(await rpc('writing.reportGet', { reportId: generated.report.id }));
      assert.equal(detail.report.id, generated.report.id);
      assert.match(detail.content, /Gating improved accuracy/);
      if (kind === 'defense') assert.match(detail.content, /Anticipated defense questions/);
    }
  });
});

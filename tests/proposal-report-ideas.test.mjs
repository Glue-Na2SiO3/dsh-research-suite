import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createProposal, deleteProposalSection, exportProposal, getProposal, listProposals, preflightProposal, updateProposal, upsertProposalSection } from '../lib/proposals.js';
import { createProject } from '../lib/workspace.js';
import { generateReport, listReports } from '../lib/report.js';
import { createIdea, compareIdeas, getIdea, listIdeas, scoreIdea } from '../lib/ideas.js';
import { withTempDir } from './helpers.mjs';

function testPython() {
  if (process.env.RESEARCH_SUITE_PYTHON) return process.env.RESEARCH_SUITE_PYTHON;
  if (process.env.DSH_HOME) {
    const bundled = process.platform === 'win32' ? path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe') : path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3');
    if (existsSync(bundled)) return bundled;
  }
  return process.platform === 'win32' ? 'python.exe' : 'python3';
}

test('proposal workspace manages grant metadata, sections, preflight and Markdown/DOCX export', async () => {
  await withTempDir(async root => {
    const created = await createProposal(root, { title: 'Calibration grant', type: 'grant', funder: 'Example Foundation', call: 'Open Call 2026', deadline: '2026-12-31', summary: 'We will study calibration under shift.' });
    const proposalId = created.proposal.id;
    assert.equal(created.proposal.sectionCount, 10);
    assert.equal((await listProposals(root, { status: 'draft' })).total, 1);
    const updated = await updateProposal(root, proposalId, { amount: '100000', duration: '24 months' });
    assert.equal(updated.proposal.amount, '100000');
    const section = await upsertProposalSection(root, proposalId, { title: '研究目标', content: 'TODO: state objectives.' });
    assert.equal(section.section.title, '研究目标');
    const pre = await preflightProposal(root, proposalId);
    assert.equal(pre.ready, false);
    assert.ok(pre.checks.some(check => check.code === 'PLACEHOLDER'));
    assert.ok(pre.checks.filter(check => check.code === 'EMPTY_SECTION').length >= 1);
    await upsertProposalSection(root, proposalId, { title: '研究目标', content: 'Build reliable calibration gates and validate them.' });
    const pre2 = await preflightProposal(root, proposalId);
    assert.equal(pre2.checks.some(check => check.code === 'PLACEHOLDER'), false);
    const md = await exportProposal(root, proposalId, { format: 'markdown', output: '.research-suite/proposals/exports/test-proposal' });
    const text = await readFile(path.join(root, md.path), 'utf8');
    assert.match(text, /^# Calibration grant/);
    assert.match(text, /Build reliable calibration gates/);
    const docx = await exportProposal(root, proposalId, { format: 'docx', output: '.research-suite/proposals/exports/test-proposal-docx' }, { config: { pythonPath: testPython() } });
    assert.ok(docx.bytes > 1000);
    const removed = await deleteProposalSection(root, proposalId, section.section.id);
    assert.equal(removed.proposal.sectionCount, 9);
    assert.equal((await getProposal(root, proposalId)).proposal.title, 'Calibration grant');
  });
});

test('report generator adds slides and defense outlines with evidence, limitations and Q&A prompts', async () => {
  await withTempDir(async root => {
    await createProject(root, { id: 'slides-proj', title: 'Slides study', question: 'Does gating transfer?', description: 'A study of selective gating.', targetVenue: 'NeurIPS' });
    const slides = await generateReport(root, { kind: 'slides', title: 'Lab presentation', projectId: 'slides-proj', highlights: ['Gating improved accuracy from 0.80 to 0.84 on the shifted set.'], nextSteps: ['Run the second seed and test on a new site.'] });
    const text = await readFile(path.join(root, slides.markdownFile), 'utf8');
    assert.match(text, /# Presentation outline: Lab presentation/);
    assert.match(text, /## Slide 1/);
    assert.match(text, /## Slide 10/);
    assert.match(text, /Gating improved accuracy/);
    assert.match(text, /Speaker note/);
    const defense = await generateReport(root, { kind: 'defense', title: 'Defense rehearsal', projectId: 'slides-proj', highlights: ['Defended finding'], nextSteps: ['Prepare the limitations slide'] });
    const dtext = await readFile(path.join(root, defense.markdownFile), 'utf8');
    assert.match(dtext, /# Defense outline: Defense rehearsal/);
    assert.match(dtext, /Anticipated defense questions/);
    assert.equal((await listReports(root, { kind: 'slides' })).total, 1);
    assert.equal((await listReports(root, { kind: 'defense' })).total, 1);
  });
});

test('idea comparison ranks scored ideas and reports metric leaders and missing novelty checks', async () => {
  await withTempDir(async root => {
    const a = await createIdea(root, { title: 'Idea A', question: 'Can A work?', hypothesis: 'A works.' });
    const b = await createIdea(root, { title: 'Idea B', question: 'Can B work?', hypothesis: 'B works.' });
    await createIdea(root, { title: 'Idea C', question: 'Can C work?', hypothesis: 'C works.' });
    await scoreIdea(root, a.idea.id, { novelty: 5, impact: 4, feasibility: 3, dataReadiness: 4, risk: 2 }, 'Strong novelty.');
    await scoreIdea(root, b.idea.id, { novelty: 3, impact: 5, feasibility: 5, dataReadiness: 5, risk: 1 }, 'Feasible and high impact.');
    const compared = await compareIdeas(root, [a.idea.id, b.idea.id]);
    assert.equal(compared.count, 2);
    assert.equal(compared.rows[0].score >= compared.rows[1].score, true);
    assert.ok(compared.rows.every(row => row.score !== null));
    assert.ok(compared.leaders.some(item => item.metric === 'impact' && item.leader === b.idea.id));
    assert.ok(compared.leaders.some(item => item.metric === 'risk' && item.leader === b.idea.id && item.lowerIsBetter));
    assert.equal(compared.withoutNoveltyCheck.length, 2);
    assert.equal((await listIdeas(root, { limit: 10 })).total, 3);
    await assert.rejects(() => compareIdeas(root, [a.idea.id]), error => error.code === 'INVALID_INPUT');
    assert.equal((await getIdea(root, a.idea.id)).title, 'Idea A');
  });
});

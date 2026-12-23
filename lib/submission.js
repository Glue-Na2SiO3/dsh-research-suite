import { spawn } from 'node:child_process';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail } from './errors.js';
import { candidatePython } from './extract.js';
import { getManuscript } from './manuscripts.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE_SCRIPT = path.join(HERE, '..', 'scripts', 'build_package.py');
const STATUSES = ['preparing', 'ready', 'submitted', 'accepted', 'rejected', 'revise', 'withdrawn'];
const ITEM_STATUSES = ['todo', 'in_progress', 'done', 'not_applicable'];
const REVIEW_STATUSES = ['open', 'responded', 'resolved'];
const GUIDELINES = ['CONSORT', 'STROBE', 'PRISMA', 'ARRIVE', 'TRIPOD', 'GENERIC'];

const CHECKLISTS = {
  GENERIC: ['Title and abstract', 'Background and rationale', 'Objectives', 'Study design and setting', 'Participants / sample', 'Variables and outcomes', 'Data sources and measurement', 'Bias and limitations', 'Sample size', 'Statistical methods', 'Results and flow', 'Limitations', 'Interpretation and generalisability', 'Funding and competing interests', 'Data and code availability'],
  CONSORT: ['Title and structured abstract', 'Background and rationale', 'Objectives', 'Trial design', 'Participants and eligibility', 'Interventions', 'Outcomes', 'Sample size', 'Randomisation and sequence generation', 'Allocation concealment and implementation', 'Blinding', 'Statistical methods', 'Participant flow and recruitment', 'Baseline data', 'Numbers analysed', 'Outcomes and estimation', 'Harms and adverse events', 'Limitations', 'Generalisability', 'Trial registration', 'Protocol', 'Funding and competing interests', 'Data sharing'],
  STROBE: ['Title and abstract', 'Background and rationale', 'Objectives', 'Study design', 'Setting', 'Participants', 'Variables and outcomes', 'Data sources and measurement', 'Bias', 'Study size', 'Quantitative variables', 'Statistical methods', 'Participants and flow', 'Descriptive data', 'Outcome data', 'Main results', 'Other analyses', 'Key results', 'Limitations', 'Interpretation', 'Generalisability', 'Funding'],
  PRISMA: ['Title', 'Structured abstract', 'Rationale', 'Objectives', 'Eligibility criteria', 'Information sources', 'Search strategy', 'Selection process', 'Data collection process', 'Data items', 'Risk of bias assessment', 'Effect measures', 'Synthesis methods', 'Reporting bias assessment', 'Certainty assessment', 'Study selection', 'Study characteristics', 'Risk of bias results', 'Results of individual studies', 'Results of syntheses', 'Reporting biases results', 'Certainty results', 'Discussion', 'Limitations', 'Conclusions', 'Registration and protocol', 'Support and competing interests', 'Data availability'],
  ARRIVE: ['Title', 'Abstract', 'Background', 'Objectives', 'Ethical statement', 'Study design', 'Sample size', 'Randomisation', 'Blinding', 'Outcomes', 'Statistical methods', 'Animals and housing', 'Results and participant flow', 'Numbers analysed', 'Outcome estimation', 'Ancillary analyses', 'Adverse events', 'Interpretation', 'Generalisability', 'Protocol registration', 'Data access', 'Funding'],
  TRIPOD: ['Title', 'Abstract', 'Background and objectives', 'Data source', 'Participants', 'Outcome', 'Predictors', 'Sample size', 'Missing data', 'Statistical methods', 'Participant flow', 'Model development and performance', 'Model evaluation', 'Limitations', 'Interpretation', 'Supplementary information', 'Funding'],
};

function registryFile(root) { return path.join(storeDir(root, 'submissions'), 'submissions.json'); }
function submissionDir(root, id) { return path.join(storeDir(root, 'submissions'), id); }
function emptyRegistry() { return { version: 1, updatedAt: null, submissions: [] }; }

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.submissions)) fail('STORE_CORRUPT', 'submissions/submissions.json must contain a submissions array.');
  return data;
}
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(registryFile(root), data); }

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) { if (required) fail('INVALID_INPUT', `${field} is required.`); return ''; }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim();
  if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`);
  return text;
}

function stringsOf(value, field, max = 100, itemMax = 1000) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  if (value.length > max) fail('INVALID_INPUT', `${field} has too many items.`);
  return value.map(item => item.trim().slice(0, itemMax)).filter(Boolean);
}

function guidelineOf(value) {
  const key = String(value || 'GENERIC').trim().toUpperCase();
  if (!GUIDELINES.includes(key)) fail('INVALID_INPUT', `guideline must be one of: ${GUIDELINES.join(', ')}.`);
  return key;
}
function statusOf(value) { if (!STATUSES.includes(value)) fail('INVALID_INPUT', `status must be one of: ${STATUSES.join(', ')}.`); return value; }
function itemStatusOf(value) { if (!ITEM_STATUSES.includes(value)) fail('INVALID_INPUT', `item status must be one of: ${ITEM_STATUSES.join(', ')}.`); return value; }
function reviewStatusOf(value) { if (!REVIEW_STATUSES.includes(value)) fail('INVALID_INPUT', `review status must be one of: ${REVIEW_STATUSES.join(', ')}.`); return value; }

function checklistItems(guideline, items = []) {
  const fromTemplate = (CHECKLISTS[guideline] || CHECKLISTS.GENERIC).map((label, index) => ({ id: `item_${String(index + 1).padStart(2, '0')}_${label.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40)}`, label, status: 'todo', evidence: '', owner: '', notes: '' }));
  const custom = items.map((item, index) => {
    if (!item || typeof item !== 'object') fail('INVALID_INPUT', `checklist[${index}] must be an object.`);
    return { id: item.id || randomId('item'), label: textOf(item.label || item.title, `checklist[${index}].label`, 500, { required: true }), status: item.status === undefined ? 'todo' : itemStatusOf(item.status), evidence: textOf(item.evidence, `checklist[${index}].evidence`, 5000), owner: textOf(item.owner, `checklist[${index}].owner`, 300), notes: textOf(item.notes, `checklist[${index}].notes`, 5000) };
  });
  return [...fromTemplate, ...custom];
}

function checklistSummary(submission) {
  const counts = { todo: 0, in_progress: 0, done: 0, not_applicable: 0 };
  for (const item of submission.checklist) counts[item.status] = (counts[item.status] || 0) + 1;
  const applicable = counts.todo + counts.in_progress + counts.done;
  return { ...counts, total: submission.checklist.length, applicable, completionPercent: applicable ? Math.round((counts.done / applicable) * 100) : 100 };
}

function reviewerSummary(submission) {
  const counts = { open: 0, responded: 0, resolved: 0 };
  for (const item of submission.reviewerComments) counts[item.status] = (counts[item.status] || 0) + 1;
  return { ...counts, total: submission.reviewerComments.length };
}

function view(submission) { return { ...submission, checklistSummary: checklistSummary(submission), reviewerSummary: reviewerSummary(submission) }; }
function summary(submission) { const c = checklistSummary(submission); const r = reviewerSummary(submission); return { id: submission.id, title: submission.title, manuscriptId: submission.manuscriptId, venue: submission.venue, guideline: submission.guideline, deadline: submission.deadline || '', status: submission.status, updatedAt: submission.updatedAt, completionPercent: c.completionPercent, checklistTotal: c.total, reviewerTotal: r.total, reviewerOpen: r.open }; }
function locate(registry, id) { const submission = registry.submissions.find(item => item.id === id); if (!submission) fail('NOT_FOUND', `No submission with id ${JSON.stringify(id)}.`); return submission; }

export async function createSubmission(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const now = new Date().toISOString();
    const guideline = guidelineOf(input.guideline);
    const submission = {
      id: randomId('sub'), title: textOf(input.title, 'title', 700, { required: true }), manuscriptId: textOf(input.manuscriptId, 'manuscriptId', 200),
      venue: textOf(input.venue, 'venue', 500), articleType: textOf(input.articleType, 'articleType', 200), guideline, status: input.status === undefined ? 'preparing' : statusOf(input.status),
      deadline: textOf(input.deadline, 'deadline', 100), notes: textOf(input.notes, 'notes', 30000), checklist: checklistItems(guideline, Array.isArray(input.checklist) ? input.checklist : []),
      reviewerComments: [], packages: [], createdAt: now, updatedAt: now,
    };
    await mkdir(submissionDir(root, submission.id), { recursive: true });
    registry.submissions.push(submission);
    await save(root, registry);
    return { created: true, submission: view(submission), dir: path.relative(root, submissionDir(root, submission.id)).replaceAll('\\', '/') };
  });
}

export async function getSubmission(root, id) { return view(locate(await load(root), requireString(id, 'submissionId', { max: 200 }))); }

export async function listSubmissions(root, { query = '', status, limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = registry.submissions.filter(item => {
    if (status && item.status !== status) return false;
    if (!terms.length) return true;
    return terms.every(term => [item.title, item.venue, item.articleType, item.notes, ...item.checklist.map(entry => entry.label)].join(' ').toLowerCase().includes(term));
  }).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, submissions: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })).map(summary) };
}

export async function updateSubmission(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const submission = locate(registry, requireString(id, 'submissionId', { max: 200 }));
    for (const field of ['title', 'manuscriptId', 'venue', 'articleType', 'deadline', 'notes']) if (patch[field] !== undefined) submission[field] = textOf(patch[field], field, field === 'notes' ? 30000 : field === 'title' ? 700 : 500, { required: field === 'title' });
    if (patch.guideline !== undefined) { submission.guideline = guidelineOf(patch.guideline); submission.checklist = checklistItems(submission.guideline); }
    if (patch.status !== undefined) submission.status = statusOf(patch.status);
    submission.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { submission: view(submission) };
  });
}

export async function setChecklistItem(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const submission = locate(registry, requireString(id, 'submissionId', { max: 200 }));
    let item = input.itemId ? submission.checklist.find(entry => entry.id === input.itemId) : null;
    if (!item && input.label) item = submission.checklist.find(entry => entry.label.toLowerCase() === String(input.label).trim().toLowerCase());
    if (!item) item = { id: randomId('item'), label: textOf(input.label, 'label', 500, { required: true }), status: 'todo', evidence: '', owner: '', notes: '' };
    if (input.status !== undefined || input.itemStatus !== undefined) item.status = itemStatusOf(input.status !== undefined ? input.status : input.itemStatus);
    if (input.evidence !== undefined) item.evidence = textOf(input.evidence, 'evidence', 5000);
    if (input.owner !== undefined) item.owner = textOf(input.owner, 'owner', 300);
    if (input.notes !== undefined) item.notes = textOf(input.notes, 'notes', 5000);
    if (!submission.checklist.includes(item)) submission.checklist.push(item);
    submission.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { submission: view(submission), item };
  });
}

export async function addReviewerComment(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const submission = locate(registry, requireString(id, 'submissionId', { max: 200 }));
    const now = new Date().toISOString();
    const comment = {
      id: randomId('rc'), round: input.round === undefined ? 1 : optionalInteger(input.round, 'round', { min: 1, max: 20, default: 1 }),
      reviewer: textOf(input.reviewer, 'reviewer', 200), comment: textOf(input.comment, 'comment', 20000, { required: true }),
      response: textOf(input.response, 'response', 20000), changes: textOf(input.changes, 'changes', 5000), location: textOf(input.location, 'location', 1000),
      status: input.status === undefined ? 'open' : reviewStatusOf(input.status), createdAt: now, updatedAt: now,
    };
    submission.reviewerComments.push(comment);
    submission.updatedAt = now;
    await save(root, registry);
    return { submission: view(submission), comment };
  });
}

export async function updateReviewerComment(root, id, commentId, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const submission = locate(registry, requireString(id, 'submissionId', { max: 200 }));
    const comment = submission.reviewerComments.find(item => item.id === requireString(commentId, 'commentId', { max: 200 }));
    if (!comment) fail('NOT_FOUND', `No reviewer comment ${commentId}.`);
    for (const field of ['reviewer', 'comment', 'response', 'changes', 'location']) if (patch[field] !== undefined) comment[field] = textOf(patch[field], field, field === 'comment' || field === 'response' ? 20000 : field === 'changes' ? 5000 : 1000, { required: field === 'comment' });
    if (patch.status !== undefined) comment.status = reviewStatusOf(patch.status);
    if (patch.round !== undefined) comment.round = optionalInteger(patch.round, 'round', { min: 1, max: 20, default: comment.round });
    comment.updatedAt = new Date().toISOString();
    submission.updatedAt = comment.updatedAt;
    await save(root, registry);
    return { submission: view(submission), comment };
  });
}

function checklistMarkdown(submission) {
  const lines = [`# Submission checklist: ${submission.title}`, '', `- Venue: ${submission.venue || '—'}`, `- Article type: ${submission.articleType || '—'}`, `- Guideline: ${submission.guideline} (a local checklist template, not a substitute for the official guideline)`, `- Checklist progress: ${submission.checklistSummary.done}/${submission.checklistSummary.applicable} applicable items done (${submission.checklistSummary.completionPercent}%)`, ''];
  for (const item of submission.checklist) lines.push(`- [${item.status === 'done' ? 'x' : item.status === 'not_applicable' ? '-' : ' '}] ${item.label} — ${item.status}${item.evidence ? ` — evidence: ${item.evidence}` : ''}${item.owner ? ` — owner: ${item.owner}` : ''}${item.notes ? ` — ${item.notes}` : ''}`);
  lines.push('', 'Checklists are local aids. Confirm the current official guideline and journal requirements before submission.', '');
  return lines.join('\n');
}

function responseMarkdown(submission) {
  const lines = [`# Response to reviewers: ${submission.title}`, ''];
  const rounds = [...new Set(submission.reviewerComments.map(item => item.round))].sort((a, b) => a - b);
  if (!rounds.length) lines.push('_No reviewer comments recorded yet._', '');
  for (const round of rounds) {
    lines.push(`## Round ${round}`, '');
    for (const item of submission.reviewerComments.filter(entry => entry.round === round)) {
      lines.push(`### ${item.reviewer || 'Reviewer'} — ${item.status}`, '', `**Comment:** ${item.comment}`, '', `**Response:** ${item.response || '—'}`, '', `**Changes:** ${item.changes || '—'}`, '', `**Location:** ${item.location || '—'}`, '');
    }
  }
  lines.push('Responses are researcher/agent-entered drafts. Confirm every claim and quoted change against the actual manuscript before submitting.', '');
  return lines.join('\n');
}

function summaryMarkdown(submission, manuscript = null) {
  const lines = [`# Submission package summary`, '', `- Title: ${submission.title}`, `- Manuscript ID: ${submission.manuscriptId || '—'}`, `- Venue: ${submission.venue || '—'}`, `- Article type: ${submission.articleType || '—'}`, `- Reporting guideline checklist: ${submission.guideline}`, `- Status: ${submission.status}`, `- Deadline: ${submission.deadline || '—'}`, `- Checklist completion: ${submission.checklistSummary.completionPercent}%`, `- Reviewer comments: ${submission.reviewerSummary.total} (${submission.reviewerSummary.open} open)`, ''];
  if (manuscript) lines.push(`- Linked manuscript: ${manuscript.title} (${manuscript.wordCount} words, ${manuscript.sectionCount} sections, ${manuscript.versionCount} snapshots)`, '', `## Manuscript abstract`, '', manuscript.abstract || '—', '');
  if (submission.notes) lines.push('## Notes', '', submission.notes, '');
  lines.push('Generated locally. Review checklist, response letter, references and files before submission.', '');
  return lines.join('\n');
}

function resolveOutput(root, submission, output, suffix, defaultDir) {
  if (output) {
    const raw = requireString(output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|zip)$/i, '');
    return ensureUnder(root, path.resolve(root, raw));
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return path.resolve(root, defaultDir || `.research-suite/submissions/${submission.id}/exports/${slugify(submission.title, 'submission', 48)}-${stamp}${suffix}`);
}

export async function exportSubmissionArtifact(root, id, args = {}) {
  const submission = await getSubmission(root, id);
  const kind = args.kind || 'summary';
  if (!['checklist', 'response', 'summary'].includes(kind)) fail('INVALID_INPUT', 'kind must be checklist, response or summary.');
  const manuscript = submission.manuscriptId ? await getManuscript(root, submission.manuscriptId).catch(() => null) : null;
  const text = kind === 'checklist' ? checklistMarkdown(submission) : kind === 'response' ? responseMarkdown(submission) : summaryMarkdown(submission, manuscript);
  const base = resolveOutput(root, submission, args.output, `-${kind}`, `.research-suite/submissions/${submission.id}/exports/${slugify(submission.title, 'submission', 48)}-${kind}-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  const file = `${base}.md`;
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
  return { kind, file: path.relative(root, file).replaceAll('\\', '/'), bytes: (await stat(file)).size };
}

function runPackageScript(request, { signal, timeoutMs = 120000 } = {}) {
  const python = candidatePython();
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(python, [PACKAGE_SCRIPT], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } }); }
    catch (error) { reject(error); return; }
    const out = [], err = []; let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    if (signal) signal.addEventListener('abort', () => child.kill(), { once: true });
    child.stdout.on('data', chunk => out.push(chunk));
    child.stderr.on('data', chunk => { if (err.length < 60) err.push(chunk); });
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => {
      clearTimeout(timer);
      try {
        if (timedOut) throw Object.assign(new Error('Submission package exceeded its time limit.'), { code: 'TIMEOUT' });
        const stdout = Buffer.concat(out).toString('utf8').trim();
        const stderr = Buffer.concat(err).toString('utf8').trim();
        if (!stdout) throw Object.assign(new Error(stderr || `package builder failed with code ${code}.`), { code: 'PYTHON_FAILED' });
        let parsed; try { parsed = JSON.parse(stdout); } catch { throw Object.assign(new Error(stderr || stdout || 'Invalid package builder response.'), { code: 'PYTHON_FAILED' }); }
        if (!parsed.ok) throw Object.assign(new Error(parsed.error?.message || 'Package builder failed.'), { code: parsed.error?.code || 'PACKAGE_FAILED' });
        resolve(parsed.result);
      } catch (error) { reject(error); }
    });
    child.stdin.on('error', () => {});
    child.stdin.end(JSON.stringify(request), 'utf8');
  });
}

export async function buildSubmissionPackage(root, id, args = {}) {
  const submission = await getSubmission(root, id);
  if (!submission.manuscriptId) fail('INVALID_INPUT', 'Link a manuscriptId before building a submission package.');
  const manuscript = await getManuscript(root, submission.manuscriptId);
  const latestExport = manuscript.exports[manuscript.exports.length - 1];
  const entries = [];
  if (args.includeManuscript !== false) {
    if (!latestExport) fail('NO_MANUSCRIPT_EXPORTS', 'No manuscript export exists yet. Call research_manuscript export before packaging.');
    for (const file of latestExport.files) entries.push({ path: file.path, arcname: `manuscript/${path.basename(file.path)}` });
  }
  const extra = args.files === undefined ? [] : stringArray(args.files, 'files', { max: 200, itemMax: 2000 });
  for (const raw of extra) {
    const abs = ensureUnder(root, path.resolve(root, raw));
    const info = await stat(abs);
    if (!info.isFile()) fail('INVALID_INPUT', `${raw} is not a file.`);
    entries.push({ path: path.relative(root, abs).replaceAll('\\', '/'), arcname: `files/${path.basename(abs)}` });
  }
  entries.push({ arcname: 'submission-summary.md', content: summaryMarkdown(submission, manuscript) });
  entries.push({ arcname: 'submission-checklist.md', content: checklistMarkdown(submission) });
  entries.push({ arcname: 'response-to-reviewers.md', content: responseMarkdown(submission) });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  let archive;
  if (args.output) {
    const raw = requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/');
    archive = ensureUnder(root, path.resolve(root, raw.endsWith('.zip') ? raw : `${raw}.zip`));
  } else archive = path.resolve(root, `.research-suite/submissions/${submission.id}/packages/submission-${stamp}.zip`);
  await mkdir(path.dirname(archive), { recursive: true });
  const result = await runPackageScript({ output: archive, root, entries }, { signal: args.signal });
  const record = { id: randomId('pkg'), archive: path.relative(root, archive).replaceAll('\\', '/'), bytes: result.bytes, entries: result.entries, createdAt: new Date().toISOString() };
  await withFileLock(registryFile(root), async () => {
    const registry = await load(root);
    const current = locate(registry, id);
    current.packages.push(record);
    current.updatedAt = record.createdAt;
    await save(root, registry);
  });
  return { submissionId: id, ...record };
}

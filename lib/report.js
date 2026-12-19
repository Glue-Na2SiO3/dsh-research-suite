import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { listExperiments, listClaims, listLogs, listProjects } from './workspace.js';
import { listReproductions } from './reproduction.js';
import { listReviews } from './review.js';
import { listDesigns } from './design.js';
import { listDatasets } from './dataset.js';
import { listManuscripts } from './manuscripts.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { oneLine, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const KINDS = ['weekly', 'group_meeting', 'poster', 'slides', 'defense'];

function registryFile(root) { return path.join(storeDir(root, 'reports'), 'reports.json'); }
function emptyRegistry() { return { version: 1, updatedAt: null, reports: [] }; }

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.reports)) fail('STORE_CORRUPT', 'reports/reports.json must contain a reports array.');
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

function dateOf(item) { return item?.createdAt || item?.updatedAt || item?.at || item?.timestamp || ''; }
function recent(item, sinceMs) { if (sinceMs === null) return true; const ms = Date.parse(dateOf(item)); return Number.isFinite(ms) ? ms >= sinceMs : true; }
function clip(value, max = 260) { return oneLine(String(value || ''), max); }

function listMd(items, render, empty = '—') {
  return items.length ? items.map(item => `- ${render(item)}`).join('\n') : `- ${empty}`;
}

async function collect(root, { days, since, projectId }) {
  let sinceMs = null;
  let periodLabel;
  if (since) {
    sinceMs = Date.parse(since);
    if (!Number.isFinite(sinceMs)) fail('INVALID_INPUT', 'since must be a valid ISO date/time.');
    periodLabel = `since ${new Date(sinceMs).toISOString().slice(0, 10)}`;
  } else {
    const d = optionalInteger(days, 'days', { min: 1, max: 365, default: 7 });
    sinceMs = Date.now() - d * 24 * 60 * 60 * 1000;
    periodLabel = `last ${d} day${d === 1 ? '' : 's'}`;
  }
  const projects = (await listProjects(root, { limit: 100 })).filter(item => !projectId || item.id === projectId);
  const logs = (await listLogs(root, { limit: 100, projectId })).filter(item => recent(item, sinceMs));
  const claims = (await listClaims(root, { limit: 200, projectId })).filter(item => recent(item, sinceMs));
  const experiments = (await listExperiments(root, { limit: 200, projectId })).filter(item => recent(item, sinceMs));
  const reproductions = (await listReproductions(root, { limit: 100 })).reproductions.filter(item => recent(item, sinceMs) && (!projectId || !item.projectId || item.projectId === projectId));
  const reviews = (await listReviews(root, { limit: 100 })).reviews.filter(item => recent(item, sinceMs));
  const designs = (await listDesigns(root, { limit: 100 })).designs.filter(item => recent(item, sinceMs));
  const datasets = (await listDatasets(root, { limit: 100 })).datasets.filter(item => recent(item, sinceMs));
  const manuscripts = (await listManuscripts(root, { limit: 100 })).manuscripts.filter(item => recent(item, sinceMs));
  return { sinceMs, periodLabel, projects, logs, claims, experiments, reproductions, reviews, designs, datasets, manuscripts };
}

function weeklyMarkdown(title, data, { highlights, nextSteps, notes }) {
  const lines = [`# Weekly research report: ${title}`, '', `Period: ${data.periodLabel}`, ''];
  lines.push('## Highlights', '', listMd(highlights, item => item, 'No highlights supplied.'), '');
  lines.push('## Projects', '', listMd(data.projects, project => `${project.title} [${project.status}]${project.question ? ` — ${clip(project.question, 180)}` : ''}`, 'No projects in this period.'), '');
  lines.push('## Activity log', '', listMd(data.logs, log => `${log.kind || 'log'} · ${clip(log.title || 'Untitled', 100)} — ${clip(log.content, 220)}`, 'No log entries in this period.'), '');
  lines.push('## Claims and evidence', '', listMd(data.claims, claim => `[${claim.status}] ${clip(claim.text || claim.statement || claim.claim, 260)}`, 'No claim records in this period.'), '');
  lines.push('## Experiments and reproduction', '', listMd(data.experiments, item => `${item.title} [${item.status || 'unknown'}]${item.results ? ` — ${clip(item.results, 200)}` : ''}`, 'No experiment records in this period.'), '');
  lines.push(listMd(data.reproductions, item => {
    const run = item.runs?.[item.runs.length - 1];
    const comparison = item.comparisons?.[item.comparisons.length - 1];
    return `${item.title} [${item.status}]${run ? ` — last run exit ${run.exitCode ?? 'n/a'}` : ''}${comparison ? ` — comparison: ${comparison.verdict}` : ''}`;
  }, 'No reproduction updates.'), '');
  lines.push('## Reviews, designs, datasets and manuscripts', '');
  lines.push(listMd(data.reviews, item => `Review: ${item.title} — included ${item.included}, pending ${item.pending}`), '');
  lines.push(listMd(data.designs, item => `Design: ${item.title} — ${item.status} (${item.percentComplete}% complete)`), '');
  lines.push(listMd(data.datasets, item => `Dataset: ${item.title}${item.path ? ` — ${item.path}` : ''} — ${item.columnCount} columns, ${item.provenanceCount} provenance events`), '');
  lines.push(listMd(data.manuscripts, item => `Manuscript: ${item.title} — ${item.wordCount} words, ${item.sectionCount} sections, ${item.versionCount} snapshots`), '');
  lines.push('## Next steps', '', listMd(nextSteps, item => item, 'No next steps supplied.'), '');
  if (notes) lines.push('## Notes', '', notes, '');
  lines.push('Generated from local workspace records. Verify claims, numbers and project statuses before sharing; absent records mean no local entry in this period.', '');
  return lines.join('\n');
}

function meetingMarkdown(title, data, { highlights, nextSteps, notes }) {
  const lines = [`# Group meeting outline: ${title}`, '', `Period: ${data.periodLabel}`, '', '## 60-second story', '', `- What changed: ${highlights[0] || clip(data.logs[0]?.title, 160) || 'No highlight supplied.'}`, `- Why it matters: ${clip(data.projects[0]?.question, 220) || 'Connect the update to the shared research question.'}`, `- What I need from the group: ${nextSteps[0] || 'Feedback on the next decision.'}`, ''];
  lines.push('## Key changes', '', listMd(highlights.length ? highlights : data.logs.slice(0, 6).map(log => `${log.title || 'Update'} — ${clip(log.content, 200)}`), item => item, 'No updates supplied or found.'), '');
  lines.push('## Evidence and results', '', listMd(data.claims.slice(0, 8), claim => `[${claim.status}] ${clip(claim.text || claim.statement || claim.claim, 260)}`, 'No claims logged in this period.'), '');
  lines.push('## Experiments and reproducibility', '', listMd(data.reproductions.slice(0, 6), item => `${item.title} [${item.status}]${item.comparisons?.length ? ` — last comparison: ${item.comparisons[item.comparisons.length - 1].verdict}` : ''}`, 'No reproduction updates in this period.'), '');
  lines.push('## Open questions and risks', '', listMd(nextSteps, item => item, 'No discussion prompts supplied.'), '');
  if (notes) lines.push('## Notes', '', notes, '');
  lines.push('This is an outline, not a peer-reviewed synthesis. Check all figures and claims against sources before the meeting.', '');
  return lines.join('\n');
}

function posterMarkdown(title, data, { highlights, nextSteps, notes }) {
  const project = data.projects[0];
  const lines = [`# Poster outline: ${title}`, '', '## Title', '', title, '', '## 1. Question and motivation', '', project?.question || 'State the question, gap and why it matters in two sentences.', '', '## 2. Approach', '', project?.description || 'Summarise the design, data and analysis in 3–4 bullets.', '', '## 3. Key results', '', listMd(highlights, item => item, 'Add 2–3 quantified findings with uncertainty.'), '', '## 4. Take-home message', '', highlights[0] || 'One sentence that a reader should remember.', '', '## 5. Limitations and next steps', '', listMd(nextSteps, item => item, 'Name one limitation and one next step.'), ''];
  if (data.datasets.length || data.manuscripts.length) {
    lines.push('## Resources', '', listMd(data.datasets.slice(0, 4), item => `Dataset: ${item.title}`), '');
    lines.push(listMd(data.manuscripts.slice(0, 4), item => `Manuscript: ${item.title}`), '');
  }
  lines.push('## Footer', '', '- Data/code availability: state the repository, license and access conditions.', '- Funding and conflicts of interest: declare or state none.', '- Acknowledgements: add contributors who are not authors.', '', notes ? `Notes: ${notes}` : '', 'Poster outline is a draft; keep only claims that are supported by checked results.', '');
  return lines.filter(line => line !== undefined).join('\n');
}

function slidesMarkdown(title, data, { highlights, nextSteps, notes }, defense = false) {
  const project = data.projects[0] || {};
  const evidence = highlights.length ? highlights : data.claims.slice(0, 5).map(claim => `[${claim.status}] ${clip(claim.text || claim.statement || claim.claim, 180)}`);
  const findings = data.experiments.slice(0, 4).map(item => `${item.title} [${item.status || 'unknown'}]${item.results ? ` — ${clip(item.results, 180)}` : ''}`);
  const slides = [
    ['Title and one-sentence thesis', `${title}\n\n${project.question || 'State the question and the contribution in one sentence.'}`],
    ['Why this matters', (project.description || 'Motivation, gap and stakes.') + `\n\nTarget venue or deadline: ${project.targetVenue || project.deadline || 'TBD'}`],
    ['Question and hypothesis', project.question || 'State the research question and a falsifiable hypothesis.'],
    ['Approach', 'Summarise the design, data, controls and analysis plan. Keep the causal assumptions visible.'],
    ['Evidence so far', evidence.length ? evidence.join('\n') : 'Add verified claims or highlights; mark hypotheses as hypotheses.'],
    ['Experiments and reproducibility', findings.length ? findings.join('\n') : 'No experiment records in this period.'],
    ['What is new / contribution', 'Name the smallest defensible contribution and what would falsify it.'],
    ['Limitations and uncertainty', nextSteps.length ? nextSteps.join('\n') : 'State limitations, missing evidence, scope and risks honestly.'],
    ['Next steps', nextSteps[0] || 'Name the next experiment, decision or piece of evidence needed.'],
    ['Questions / appendix', 'Keep backup slides for methods, extra results and source links.'],
  ];
  if (defense) slides.push(['Anticipated defense questions', 'Why is the baseline fair?\nWhy is the effect size meaningful?\nWhat would falsify the main claim?\nWhich data or code is missing?\nWhat changes if the main assumption fails?']);
  const lines = [`# ${defense ? 'Defense' : 'Presentation'} outline: ${title}`, '', `Period: ${data.periodLabel}`, '', `Target length: 10–12 slides or 15–20 minutes unless otherwise constrained.`, ''];
  slides.forEach(([heading, body], index) => lines.push(`## Slide ${index + 1} — ${heading}`, '', body, '', `_Speaker note: say this in one sentence; do not read the slide verbatim._`, '', '---', ''));
  if (notes) lines.push('## Private notes', '', notes, '');
  lines.push('Outline only. Re-check every number, citation and claim against local records and sources; replace placeholders before presenting.', '');
  return lines.join('\n');
}

export async function generateReport(root, input = {}) {
  const kind = input.kind || 'weekly';
  if (!KINDS.includes(kind)) fail('INVALID_INPUT', `kind must be one of: ${KINDS.join(', ')}.`);
  const title = textOf(input.title, 'title', 500) || `${kind === 'weekly' ? 'Weekly report' : kind === 'group_meeting' ? 'Group meeting' : kind === 'poster' ? 'Poster outline' : kind === 'defense' ? 'Defense outline' : 'Presentation outline'} — ${new Date().toISOString().slice(0, 10)}`;
  const highlights = stringArray(input.highlights || [], 'highlights', { max: 50, itemMax: 2000 });
  const nextSteps = stringArray(input.nextSteps || [], 'nextSteps', { max: 50, itemMax: 2000 });
  const notes = textOf(input.notes, 'notes', 20000);
  const projectId = textOf(input.projectId, 'projectId', 200);
  const data = await collect(root, { days: input.days, since: input.since, projectId: projectId || undefined });
  const markdown = kind === 'weekly' ? weeklyMarkdown(title, data, { highlights, nextSteps, notes }) : kind === 'group_meeting' ? meetingMarkdown(title, data, { highlights, nextSteps, notes }) : kind === 'poster' ? posterMarkdown(title, data, { highlights, nextSteps, notes }) : slidesMarkdown(title, data, { highlights, nextSteps, notes }, kind === 'defense');
  const id = randomId('report');
  const now = new Date().toISOString();
  const fileRel = `.research-suite/reports/${id}-${slugify(title, kind, 40)}.md`;
  await mkdir(path.dirname(path.resolve(root, fileRel)), { recursive: true });
  await writeFile(path.resolve(root, fileRel), markdown, 'utf8');
  const record = { id, kind, title, projectId: projectId || '', periodLabel: data.periodLabel, highlights, nextSteps, notes, markdownFile: fileRel, counts: { projects: data.projects.length, logs: data.logs.length, claims: data.claims.length, experiments: data.experiments.length, reproductions: data.reproductions.length, reviews: data.reviews.length, designs: data.designs.length, datasets: data.datasets.length, manuscripts: data.manuscripts.length }, createdAt: now, updatedAt: now };
  const registry = registryFile(root);
  await withFileLock(registry, async () => { const all = await load(root); all.reports.push(record); await save(root, all); });
  return { report: record, markdownFile: fileRel };
}

export async function listReports(root, { query = '', kind, limit = 100 } = {}) {
  const data = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = data.reports.filter(item => (!kind || item.kind === kind) && (!terms.length || terms.every(term => [item.title, item.kind, item.notes, ...item.highlights, ...item.nextSteps].join(' ').toLowerCase().includes(term)))).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, reports: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })).map(item => ({ id: item.id, kind: item.kind, title: item.title, periodLabel: item.periodLabel, markdownFile: item.markdownFile, counts: item.counts, createdAt: item.createdAt })) };
}

export async function getReport(root, id) {
  const data = await load(root);
  const report = data.reports.find(item => item.id === requireString(id, 'reportId', { max: 200 }));
  if (!report) fail('NOT_FOUND', `No report with id ${JSON.stringify(id)}.`);
  return report;
}

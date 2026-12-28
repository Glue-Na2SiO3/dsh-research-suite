import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { asResearchError, fail } from './errors.js';
import { windowed } from './extract.js';
import {
  addAnnotation,
  addNote,
  deleteAnnotation,
  deleteNote,
  getPaper,
  librarySummary,
  searchPapers,
  updatePaper,
} from './paper-library.js';
import { optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';
import { importLocalPdf, importScholarItems, importScholarRecords, scholarLinks, scholarStatus, searchScholarWeb } from './scholar-web.js';
import { searchLiterature } from './literature.js';
import { downloadPaper } from './download.js';
import { autoClassifyAllPapers, autoClassifyPaper, classifyPaper } from './auto-classify.js';
import { formatCitation } from './citations.js';
import { highlightPdf } from './pdf-highlight.js';
import { getPdfPage } from './pdf-viewer.js';
import { generateChartFromDataset, inspectChartDataset, listChartSources } from './chart-workbench.js';
import { addProvenance, exportDataset, getDataset, listDatasets, registerDataset, setDictionary, updateDataset, verifyDataset } from './dataset.js';
import { cleanData, compareData, correlateData, powerAnalysis, profileData } from './data.js';
import { compareReproduction, createReproduction, getReproduction, listReproductions, runReproduction, updateReproduction } from './reproduction.js';
import { exportReproductionPackage } from './repro-package.js';
import { buildReadingMatrix, exportLibrary } from './library-export.js';
import { createDesign, getDesign, listDesigns, preregisterDesign, updateDesign } from './design.js';
import { createManuscript, deleteSection, exportManuscript, getManuscript, listManuscripts, preflightManuscript, snapshotManuscript, updateManuscript, upsertSection } from './manuscripts.js';
import { addReviewerComment, buildSubmissionPackage, createSubmission, getSubmission, listSubmissions, setChecklistItem, updateReviewerComment, updateSubmission } from './submission.js';
import { generateReport, getReport, listReports } from './report.js';
import { createIdea, listIdeas, scoreIdea, updateIdea } from './ideas.js';
import { addDeviation, createProtocol, exportProtocol, getProtocol, listProtocols, updateProtocol } from './protocol.js';
import { createProposal, deleteProposalSection, exportProposal, getProposal, listProposals, preflightProposal, updateProposal, upsertProposalSection } from './proposals.js';
import { addEvidence, deleteEvidence, exportEvidence, listEvidence, updateEvidence, verifyEvidence } from './evidence.js';
import { addCard, buildGraph, exportKnowledge, listCards, markCardReviewed, removeCard, reviewCards, updateCard } from './knowledge.js';
import { createReview, exportReview, getReview, listReviews, removeScreening, renderReviewTables, screenReview, updateReview, upsertBias, upsertMatrix } from './review.js';
import { addPaperToBibliography, dedupeBibliography, exportBibliography, importBibliography, listBibliography, removeFromBibliography } from './bibliography.js';
import { landscapeResearch, traceCitations } from './citation-network.js';
import { buildSearchQuery, listSearchQueries, removeSearchQuery, runSearchQuery, saveSearchQuery } from './search-queries.js';
import { verifyReferences } from './verification.js';
import { similarityReport } from './similarity.js';
import { searchVenues } from './venues.js';
import { formatReadSummary, readResearchSource } from './reading.js';
import { addDecision, addFailure, addTask, exportContributions, generateHandoff, listContributions, listDecisions, listFailures, listTasks, setContributions, updateTask } from './lab.js';
import { addClaim, addExperiment, addLog, createProject, listClaims, listExperiments, listLogs, listProjects, updateClaim, updateExperiment, updateProject } from './workspace.js';

const BRIDGE_HERE = path.dirname(fileURLToPath(import.meta.url));

function resolveRoot(ctx, payload, config) {
  const sessions = ctx.get?.('sessions');
  const working = ctx.get?.('workingDirectory');
  const session = payload?.sessionId ? sessions?.get?.(payload.sessionId) : undefined;
  if (session && working?.get) return working.get(session);
  if (typeof config?.workspaceRoot === 'string' && config.workspaceRoot.trim()) return path.resolve(config.workspaceRoot);
  if (working?.defaultDirectory) return working.defaultDirectory;
  fail('NO_WORKSPACE', 'The research cockpit could not resolve a live session workspace.');
}

async function paperWithReader(root, payload) {
  const paperId = requireString(payload?.paperId, 'paperId', { max: 500 });
  const paper = await getPaper(root, paperId);
  const start = optionalInteger(payload.start, 'start', { min: 0, max: 100000000, default: 0 });
  const maxChars = optionalInteger(payload.maxChars, 'maxChars', { min: 200, max: 50000, default: 14000 });
  if (!paper.textFile) {
    return { paper, reader: { hasText: false, text: '', start: 0, end: 0, nextStart: null, isTruncated: false, totalChars: 0, note: '此文献还没有可用的文本索引。先调用 research_download（indexText=true），或重新下载生成索引。' } };
  }
  let text;
  try { text = await readFile(path.resolve(root, paper.textFile), 'utf8'); }
  catch { fail('TEXT_MISSING', `Text index is missing: ${paper.textFile}. Re-run research_download with force=true to rebuild it.`); }
  const window = windowed(text, start, maxChars);
  return { paper, reader: { hasText: true, ...window } };
}

async function paperPdf(root, payload) {
  const paperId = requireString(payload?.paperId, 'paperId', { max: 500 });
  const paper = await getPaper(root, paperId);
  const attachment = (paper.attachments || []).find(item => item.kind === 'pdf');
  if (!attachment) fail('NO_PDF_ATTACHMENT', 'This local paper has no stored original PDF attachment.');
  let bytes;
  try { bytes = await readFile(path.resolve(root, attachment.path)); }
  catch { fail('PDF_MISSING', `The stored PDF is missing: ${attachment.path}. Re-run research_download with force=true.`); }
  if (attachment.sha256) {
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (digest !== attachment.sha256) fail('PDF_CORRUPT', 'The stored PDF does not match its library SHA-256. Re-run research_download with force=true before viewing it.');
  }
  if (bytes.length > 30 * 1024 * 1024) fail('TOO_LARGE', 'The PDF is larger than the 30 MB cockpit preview limit; use the stored path with a local viewer instead.');
  return {
    paperId, filename: attachment.filename || 'paper.pdf', mime: 'application/pdf', bytes: bytes.length,
    sha256: attachment.sha256 || '', sourceUrl: attachment.sourceUrl || '', base64: bytes.toString('base64'),
  };
}

function noteMarkdown(paper, now) {
  const notes = paper.notes || [];
  const annotations = paper.annotations || [];
  const lines = [`# Notes and annotations — ${paper.title}`, ''];
  const authors = (paper.authors || []).join(', ');
  if (authors) lines.push(`**Authors:** ${authors}`);
  if (paper.year) lines.push(`**Year:** ${paper.year}`);
  if (paper.venue) lines.push(`**Venue:** ${paper.venue}`);
  if (paper.doi) lines.push(`**DOI:** ${paper.doi}`);
  lines.push(`**Exported:** ${now}`, '', `## Notes (${notes.length})`, '');
  if (!notes.length) lines.push('_No notes._', '');
  for (const note of notes) {
    lines.push(`### ${note.kind || 'note'} · ${note.createdAt || 'unknown time'}`);
    if (note.tags?.length) lines.push(`Tags: ${note.tags.join(', ')}`);
    lines.push('', note.text || '', '');
  }
  lines.push(`## Annotations (${annotations.length})`, '');
  if (!annotations.length) lines.push('_No annotations._', '');
  for (const annotation of annotations) {
    lines.push(`- **Quote:** ${annotation.quote || ''}`);
    if (annotation.comment) lines.push(`  - Comment: ${annotation.comment}`);
    const meta = [];
    if (annotation.page !== undefined && annotation.page !== null) meta.push(`page ${annotation.page}`);
    if (annotation.color) meta.push(`color ${annotation.color}`);
    if (annotation.tags?.length) meta.push(`tags ${annotation.tags.join(', ')}`);
    if (annotation.createdAt) meta.push(annotation.createdAt);
    if (meta.length) lines.push(`  - ${meta.join(' · ')}`);
    lines.push('');
  }
  lines.push('Exported by the local dsh-research-suite cockpit. Citations and quotes remain your responsibility to check against the original source.', '');
  return `${lines.join('\n')}\n`;
}

async function exportPaperNotes(root, payload) {
  const paper = await getPaper(root, requireString(payload.paperId, 'paperId', { max: 500 }));
  const format = payload.format === 'json' ? 'json' : 'markdown';
  const now = new Date().toISOString();
  const content = format === 'json'
    ? `${JSON.stringify({ exportedAt: now, paper: { id: paper.id, title: paper.title, authors: paper.authors || [], year: paper.year ?? null, venue: paper.venue || '', doi: paper.doi || '' }, notes: paper.notes || [], annotations: paper.annotations || [] }, null, 2)}\n`
    : noteMarkdown(paper, now);
  const dirRel = '.research-suite/papers/exports';
  const dir = path.join(root, '.research-suite', 'papers', 'exports');
  await mkdir(dir, { recursive: true });
  const stamp = now.replace(/[:.]/g, '-');
  const filename = `${slugify(paper.title, 'paper', 48)}-${stamp}-${randomId('n')}.${format === 'json' ? 'json' : 'md'}`;
  const abs = path.join(dir, filename);
  await writeFile(abs, content, 'utf8');
  return { format, path: path.relative(root, abs).replaceAll('\\', '/'), bytes: Buffer.byteLength(content, 'utf8'), exportedAt: now, noteCount: (paper.notes || []).length, annotationCount: (paper.annotations || []).length };
}

async function listFigures(root, payload = {}) {
  const limit = optionalInteger(payload.limit, 'limit', { min: 1, max: 24, default: 12 });
  let manifest;
  try { manifest = JSON.parse(await readFile(path.join(root, '.research-suite', 'figures', 'manifest.json'), 'utf8')); }
  catch { return { figures: [], total: 0 }; }
  const rows = Array.isArray(manifest.figures) ? manifest.figures : [];
  const figures = rows.slice(-limit).reverse().map(figure => {
    const files = Array.isArray(figure.files) ? figure.files : [];
    const preview = files.find(file => file.format === 'png') || files[0];
    return { id: figure.id, type: figure.type, title: figure.title || '', createdAt: figure.createdAt || '', files, specFile: figure.specFile || '', previewPath: preview?.path || '' };
  });
  return { figures, total: rows.length };
}

async function figureImage(root, payload) {
  const figuresDir = path.join(root, '.research-suite', 'figures');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(figuresDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The figure preview path escapes the figures directory.');
  const ext = path.extname(abs).toLowerCase();
  if (ext !== '.png' && ext !== '.svg') fail('INVALID_INPUT', 'Only PNG or SVG figure previews are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', `The figure preview is missing: ${payload.path}`); }
  if (bytes.length > 20 * 1024 * 1024) fail('TOO_LARGE', 'This figure preview exceeds the 20 MB cockpit preview limit.');
  return { mime: ext === '.png' ? 'image/png' : 'image/svg+xml', bytes: bytes.length, base64: bytes.toString('base64') };
}

async function figureSpec(root, payload) {
  const figuresDir = path.join(root, '.research-suite', 'figures');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(figuresDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The figure spec path escapes the figures directory.');
  if (path.extname(abs).toLowerCase() !== '.json') fail('INVALID_INPUT', 'Only figure JSON spec files are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', `The figure spec is missing: ${payload.path}`); }
  if (bytes.length > 2 * 1024 * 1024) fail('TOO_LARGE', 'This figure spec exceeds the 2 MB cockpit limit.');
  const text = bytes.toString('utf8');
  let json;
  try { json = JSON.parse(text); } catch { fail('STORE_CORRUPT', 'The figure spec is not valid JSON.'); }
  return { path: payload.path, json, text, bytes: bytes.length };
}

async function reproductionPackageFile(root, payload) {
  const exportsDir = path.join(root, '.research-suite', 'reproductions', 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The reproduction package path escapes the reproduction export directory.');
  if (path.extname(abs).toLowerCase() !== '.zip') fail('INVALID_INPUT', 'Only reproduction ZIP packages are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The reproduction ZIP package is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This reproduction package exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: 'application/zip', base64: bytes.toString('base64') };
}

async function submissionPackageFile(root, payload) {
  const submissionId = requireString(payload.submissionId, 'submissionId', { max: 200 });
  const packagesDir = path.join(root, '.research-suite', 'submissions', submissionId, 'packages');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(packagesDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The submission package path escapes the submission package directory.');
  if (path.extname(abs).toLowerCase() !== '.zip') fail('INVALID_INPUT', 'Only submission ZIP packages are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The submission ZIP package is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This submission package exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: 'application/zip', base64: bytes.toString('base64') };
}

async function manuscriptExportFile(root, payload) {
  const manuscriptId = requireString(payload.manuscriptId, 'manuscriptId', { max: 200 });
  const exportsDir = path.join(root, '.research-suite', 'manuscripts', manuscriptId, 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The manuscript export path escapes the manuscript export directory.');
  const ext = path.extname(abs).toLowerCase();
  const mimeTypes = { '.md': 'text/markdown;charset=utf-8', '.markdown': 'text/markdown;charset=utf-8', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.pdf': 'application/pdf', '.tex': 'application/x-tex', '.json': 'application/json' };
  if (!mimeTypes[ext]) fail('INVALID_INPUT', 'Only manuscript export files (md, docx, pdf, tex, json) are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The manuscript export file is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This manuscript export exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: mimeTypes[ext], base64: bytes.toString('base64') };
}

async function datasetExportFile(root, payload) {
  const datasetId = requireString(payload.datasetId, 'datasetId', { max: 200 });
  const exportsDir = path.join(root, '.research-suite', 'datasets', datasetId, 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The dataset export path escapes the dataset export directory.');
  const ext = path.extname(abs).toLowerCase();
  const mimeTypes = { '.md': 'text/markdown;charset=utf-8', '.markdown': 'text/markdown;charset=utf-8', '.json': 'application/json' };
  if (!mimeTypes[ext]) fail('INVALID_INPUT', 'Only dataset export files (md, json) are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The dataset export file is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This dataset export exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: mimeTypes[ext], base64: bytes.toString('base64') };
}

async function protocolExportFile(root, payload) {
  const exportsDir = path.join(root, '.research-suite', 'protocols', 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The protocol export path escapes the protocol export directory.');
  const ext = path.extname(abs).toLowerCase();
  const mimeTypes = { '.md': 'text/markdown;charset=utf-8', '.markdown': 'text/markdown;charset=utf-8', '.json': 'application/json' };
  if (!mimeTypes[ext]) fail('INVALID_INPUT', 'Only protocol export files (md, json) are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The protocol export file is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This protocol export exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: mimeTypes[ext], base64: bytes.toString('base64') };
}

async function reviewExportFile(root, payload) {
  const reviewId = requireString(payload.reviewId, 'reviewId', { max: 200 });
  const exportsDir = path.join(root, '.research-suite', 'reviews', reviewId, 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The review export path escapes the review export directory.');
  const ext = path.extname(abs).toLowerCase();
  const mimeTypes = { '.md': 'text/markdown;charset=utf-8', '.markdown': 'text/markdown;charset=utf-8', '.json': 'application/json', '.csv': 'text/csv;charset=utf-8' };
  if (!mimeTypes[ext]) fail('INVALID_INPUT', 'Only review export files (md, json, csv) are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The review export file is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This review export exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: mimeTypes[ext], base64: bytes.toString('base64') };
}

async function listReviewExportFiles(root, payload) {
  const reviewId = requireString(payload.reviewId, 'reviewId', { max: 200 });
  const exportsDir = path.join(root, '.research-suite', 'reviews', reviewId, 'exports');
  let entries = [];
  try { entries = await readdir(exportsDir, { withFileTypes: true }); } catch { return { reviewId, files: [] }; }
  const files = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!['.md', '.markdown', '.json', '.csv'].includes(ext)) continue;
    const full = path.join(exportsDir, entry.name);
    const info = await stat(full);
    files.push({ path: path.relative(root, full).replaceAll('\\', '/'), name: entry.name, format: ext.slice(1), bytes: info.size, updatedAt: info.mtime.toISOString() });
  }
  files.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { reviewId, files: files.slice(0, 200) };
}

async function labExportFile(root, payload) {
  const exportsDir = path.join(root, '.research-suite', 'lab', 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The lab export path escapes the lab export directory.');
  const ext = path.extname(abs).toLowerCase();
  const mimeTypes = { '.md': 'text/markdown;charset=utf-8', '.json': 'application/json' };
  if (!mimeTypes[ext]) fail('INVALID_INPUT', 'Only lab export files (md, json) are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The lab export file is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This lab export exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: mimeTypes[ext], base64: bytes.toString('base64') };
}

async function proposalExportFile(root, payload) {
  const exportsDir = path.join(root, '.research-suite', 'proposals', 'exports');
  const abs = path.resolve(root, requireString(payload.path, 'path', { max: 2000 }));
  const rel = path.relative(exportsDir, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The proposal export path escapes the proposal export directory.');
  const ext = path.extname(abs).toLowerCase();
  const mimeTypes = { '.md': 'text/markdown;charset=utf-8', '.markdown': 'text/markdown;charset=utf-8', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  if (!mimeTypes[ext]) fail('INVALID_INPUT', 'Only proposal export files (md, docx) are supported.');
  let bytes;
  try { bytes = await readFile(abs); } catch { fail('NOT_FOUND', 'The proposal export file is missing.'); }
  if (bytes.length > 100 * 1024 * 1024) fail('TOO_LARGE', 'This proposal export exceeds the 100 MB download limit.');
  return { path: payload.path, bytes: bytes.length, mime: mimeTypes[ext], base64: bytes.toString('base64') };
}

async function readCount(file, getter) {
  try { const data = JSON.parse(await readFile(file, 'utf8')); return Number(getter(data)) || 0; } catch { return 0; }
}
async function readLineCount(file) {
  try { const text = await readFile(file, 'utf8'); return text.split(/\r?\n/).filter(line => line.trim()).length; } catch { return 0; }
}
async function appStatus() {
  let version = '';
  try { version = JSON.parse(await readFile(path.join(BRIDGE_HERE, '..', 'package.json'), 'utf8')).version || ''; } catch { /* reported as empty */ }
  return { version };
}
async function workspaceOverview(root) {
  const dir = path.join(root, '.research-suite');
  const [papers, queries, knowledgeCards, evidence, protocols, proposals, lab, ideas, manuscripts, reproductions, figures, datasets, designs, reviews, submissions, reports, citations, state, logs] = await Promise.all([
    readCount(path.join(dir, 'papers', 'library.json'), data => data?.papers?.length),
    readCount(path.join(dir, 'queries', 'queries.json'), data => data?.queries?.length),
    readCount(path.join(dir, 'knowledge', 'cards.json'), data => data?.cards?.length),
    readCount(path.join(dir, 'evidence', 'evidence.json'), data => data?.records?.length),
    readCount(path.join(dir, 'protocols', 'protocols.json'), data => data?.protocols?.length),
    readCount(path.join(dir, 'proposals', 'proposals.json'), data => data?.proposals?.length),
    readCount(path.join(dir, 'lab', 'lab.json'), data => data?.tasks?.length),
    readCount(path.join(dir, 'ideas', 'ideas.json'), data => data?.ideas?.length),
    readCount(path.join(dir, 'manuscripts', 'manuscripts.json'), data => data?.manuscripts?.length),
    readCount(path.join(dir, 'reproductions', 'reproductions.json'), data => data?.reproductions?.length),
    readCount(path.join(dir, 'figures', 'manifest.json'), data => data?.figures?.length),
    readCount(path.join(dir, 'datasets', 'datasets.json'), data => data?.datasets?.length),
    readCount(path.join(dir, 'designs', 'designs.json'), data => data?.designs?.length),
    readCount(path.join(dir, 'reviews', 'reviews.json'), data => data?.reviews?.length),
    readCount(path.join(dir, 'submissions', 'submissions.json'), data => data?.submissions?.length),
    readCount(path.join(dir, 'reports', 'reports.json'), data => data?.reports?.length),
    readCount(path.join(dir, 'citations', 'citations.json'), data => data?.traces?.length + data?.landscapes?.length),
    readCount(path.join(dir, 'state.json'), data => data?.projects?.length),
    readLineCount(path.join(dir, 'logs.jsonl')),
  ]);
  const stateFile = await (async () => { try { return JSON.parse(await readFile(path.join(dir, 'state.json'), 'utf8')); } catch { return {}; } })();
  return { papers, queries, knowledgeCards, evidence, protocols, proposals, labTasks: lab, ideas, manuscripts, reproductions, figures, datasets, designs, reviews, submissions, reports, citations, projects: state, logs, claims: Array.isArray(stateFile?.claims) ? stateFile.claims.length : 0, experiments: Array.isArray(stateFile?.experiments) ? stateFile.experiments.length : 0 };
}

async function workspaceRecords(root) {
  const [datasets, reproductions, designs, manuscripts, submissions, reports, protocols, proposals, evidence, tasks, projects, logs, claims, experiments, figures, ideas, papers] = await Promise.all([
    listDatasets(root, { limit: 100 }), listReproductions(root, { limit: 100 }), listDesigns(root, { limit: 100 }), listManuscripts(root, { limit: 100 }), listSubmissions(root, { limit: 100 }), listReports(root, { limit: 100 }),
    listProtocols(root, { limit: 100 }), listProposals(root, { limit: 100 }), listEvidence(root, { limit: 100 }), listTasks(root, { limit: 500 }), listProjects(root, { limit: 100 }), listLogs(root, { limit: 40 }), listClaims(root, { limit: 100 }), listExperiments(root, { limit: 100 }), listFigures(root, { limit: 24 }), listIdeas(root, { limit: 200 }), searchPapers(root, { query: '', limit: 100 }),
  ]);
  return {
    datasets: datasets.datasets,
    figures: figures.figures,
    protocols: protocols.protocols.map(item => ({ ...item, materialsCount: item.materials?.length || 0, stepsCount: item.steps?.length || 0, deviationCount: item.deviations?.length || 0, revisionCount: item.revisions?.length || 0 })),
    reproductions: reproductions.reproductions.map(item => ({ id: item.id, title: item.title, status: item.status, paperId: item.paperId, paperTitle: item.paperTitle, paperUrl: item.paperUrl || '', codeUrl: item.codeUrl || '', dataUrl: item.dataUrl || '', runCount: item.runs?.length || 0, comparisonCount: item.comparisons?.length || 0, lastVerdict: item.comparisons?.[item.comparisons.length - 1]?.verdict || '', updatedAt: item.updatedAt })),
    designs: designs.designs,
    experiments: Array.isArray(experiments) ? experiments : experiments.experiments || [],
    projects: Array.isArray(projects) ? projects : projects.projects || [],
    logs: Array.isArray(logs) ? logs : logs.logs || [],
    claims: Array.isArray(claims) ? claims : claims.claims || [],
    evidence: evidence.records,
    tasks: tasks.tasks,
    manuscripts: manuscripts.manuscripts,
    proposals: proposals.proposals.map(item => ({ ...item, sectionCount: item.sections?.length || 0, wordCount: item.wordCount || 0 })),
    submissions: submissions.submissions,
    reports: reports.reports,
    ideas: ideas.ideas,
    papers: papers.papers.map(paper => ({ id: paper.id, title: paper.title, year: paper.year, venue: paper.venue, doi: paper.doi || '', arxivId: paper.arxivId || '', url: paper.url || '', openAccessUrl: paper.openAccessUrl || '', attachmentCount: paper.attachments?.length || 0 })),
  };
}

export function createResearchUiRpcHandler(ctx, { config = {} } = {}) {
  return async (endpoint, payload = {}, signal, peer) => {
    try {
      if (peer?.principal?.kind !== 'owner') return { ok: false, error: { code: 'FORBIDDEN', message: 'Research cockpit RPC is owner-only.', details: {} } };
      const root = resolveRoot(ctx, payload, config);
      let value;
      if (endpoint === 'library') {
        const query = typeof payload.query === 'string' ? payload.query : '';
        const limit = optionalInteger(payload.limit, 'limit', { min: 1, max: 100, default: 60 });
        const result = await searchPapers(root, { query, tag: payload.tag, collection: payload.collection, status: payload.status, favorite: typeof payload.favorite === 'boolean' ? payload.favorite : undefined, limit });
        value = { ...result, stats: await librarySummary(root), workspace: root };
      } else if (endpoint === 'paper') {
        value = await paperWithReader(root, payload);
      } else if (endpoint === 'pdf') {
        value = await paperPdf(root, payload);
      } else if (endpoint === 'note.add') {
        value = await addNote(root, requireString(payload.paperId, 'paperId', { max: 500 }), requireString(payload.text, 'text', { max: 20000 }), { kind: typeof payload.kind === 'string' ? payload.kind : 'note', tags: stringArray(payload.tags || [], 'tags', { max: 30, itemMax: 80 }) });
      } else if (endpoint === 'note.delete') {
        value = await deleteNote(root, requireString(payload.paperId, 'paperId', { max: 500 }), requireString(payload.noteId, 'noteId', { max: 200 }));
      } else if (endpoint === 'annotation.add') {
        value = await addAnnotation(root, requireString(payload.paperId, 'paperId', { max: 500 }), {
          quote: payload.quote, comment: payload.comment || '', color: payload.color || '#f4d35e', page: payload.page,
          startOffset: payload.startOffset, endOffset: payload.endOffset, tags: payload.tags || [],
        });
      } else if (endpoint === 'annotation.delete') {
        value = await deleteAnnotation(root, requireString(payload.paperId, 'paperId', { max: 500 }), requireString(payload.annotationId, 'annotationId', { max: 200 }));
      } else if (endpoint === 'update') {
        value = await updatePaper(root, requireString(payload.paperId, 'paperId', { max: 500 }), payload.patch || {});
      } else if (endpoint === 'notes.export') {
        value = await exportPaperNotes(root, payload);
      } else if (endpoint === 'scholar.status') {
        value = scholarStatus({ config });
      } else if (endpoint === 'scholar.links') {
        value = scholarLinks({ query: typeof payload.query === 'string' ? payload.query : '' }, { config });
      } else if (endpoint === 'scholar.search') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await searchScholarWeb(root, { query: payload.query, provider: payload.provider, limit: payload.limit, baseUrl: payload.baseUrl, baseUrls: payload.baseUrls }, { config, fetchImpl, signal });
      } else if (endpoint === 'scholar.import') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await importScholarItems(root, { items: payload.items, acquire: payload.acquire, indexText: payload.indexText }, { config, fetchImpl, signal });
        for (const row of value.imported || []) row.classification = await autoClassifyPaper(root, row.paperId);
      } else if (endpoint === 'scholar.import_records') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await importScholarRecords(root, { content: payload.content, format: payload.format || 'auto', acquire: payload.acquire, indexText: payload.indexText }, { config, fetchImpl, signal });
        for (const row of value.imported || []) row.classification = await autoClassifyPaper(root, row.paperId);
      } else if (endpoint === 'library.discover') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        const openAccessOnly = payload.openAccessOnly !== false;
        const result = await searchLiterature({
          query: payload.query, limit: payload.limit ?? 10, yearFrom: payload.yearFrom, yearTo: payload.yearTo,
          openAccessOnly, sources: Array.isArray(payload.sources) ? payload.sources : undefined,
          fetchImpl, signal, mailto: payload.mailto || config.mailto,
        });
        value = {
          ...result, openAccessOnly,
          results: result.results.map(paper => ({
            ...paper, pdfAvailable: Boolean(paper.openAccessUrl || paper.arxivId), classification: classifyPaper(paper),
          })),
        };
      } else if (endpoint === 'library.acquire') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        if (!payload.item || typeof payload.item !== 'object' || Array.isArray(payload.item)) fail('INVALID_INPUT', 'item must be a search result object.');
        const result = await importScholarItems(root, { items: [payload.item], acquire: true, indexText: payload.indexText !== false }, { config, fetchImpl, signal });
        const first = result.imported && result.imported[0];
        const outcome = result.downloads && result.downloads[0];
        const classification = first ? await autoClassifyPaper(root, first.paperId) : null;
        value = {
          ...result, paperId: first && first.paperId, download: outcome && outcome.download ? outcome.download : null,
          downloadError: outcome && outcome.error ? { code: outcome.error, message: outcome.message || '' } : null,
          classification,
        };
      } else if (endpoint === 'library.download') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        const paperId = requireString(payload.paperId, 'paperId', { max: 500 });
        const download = await downloadPaper(root, { paperId, force: payload.force === true, indexText: payload.indexText !== false }, { config, fetchImpl, signal });
        const classification = await autoClassifyPaper(root, paperId);
        value = { paperId, download, classification };
      } else if (endpoint === 'library.classify') {
        value = await autoClassifyPaper(root, requireString(payload.paperId, 'paperId', { max: 500 }));
      } else if (endpoint === 'library.classifyAll') {
        value = await autoClassifyAllPapers(root, { onlyUnclassified: payload.onlyUnclassified !== false });
      } else if (endpoint === 'library.citation') {
        const paper = await getPaper(root, requireString(payload.paperId, 'paperId', { max: 500 }));
        const style = typeof payload.style === 'string' ? payload.style : 'apa';
        value = { paperId: paper.id, style, citation: formatCitation(paper, style) };
      } else if (endpoint === 'library.export') {
        value = await exportLibrary(root, { format: payload.format, query: payload.query, tag: payload.tag, collection: payload.collection, status: payload.status, favorite: payload.favorite, sort: payload.sort });
      } else if (endpoint === 'library.readingMatrix') {
        value = await buildReadingMatrix(root, { format: payload.format, query: payload.query, tag: payload.tag, collection: payload.collection, status: payload.status, favorite: payload.favorite, sort: payload.sort });
      } else if (endpoint === 'review.list') {
        value = await listReviews(root, { query: payload.query, status: payload.status, limit: payload.limit });
      } else if (endpoint === 'review.get') {
        value = await getReview(root, payload.reviewId);
      } else if (endpoint === 'review.create') {
        value = await createReview(root, payload);
      } else if (endpoint === 'review.update') {
        value = await updateReview(root, payload.reviewId, payload.patch || {});
      } else if (endpoint === 'review.screen') {
        value = await screenReview(root, payload.reviewId, payload.record || {});
      } else if (endpoint === 'review.screenRemove') {
        value = await removeScreening(root, payload.reviewId, payload.recordId);
      } else if (endpoint === 'review.matrixUpsert') {
        value = await upsertMatrix(root, payload.reviewId, payload.row || {});
      } else if (endpoint === 'review.biasUpsert') {
        value = await upsertBias(root, payload.reviewId, payload.assessment || {});
      } else if (endpoint === 'review.tables') {
        value = renderReviewTables(await getReview(root, payload.reviewId));
      } else if (endpoint === 'review.export') {
        value = await exportReview(root, payload.reviewId, { formats: payload.formats, format: payload.format, output: payload.output });
      } else if (endpoint === 'review.exportFile') {
        value = await reviewExportFile(root, payload);
      } else if (endpoint === 'review.exportFiles') {
        value = await listReviewExportFiles(root, payload);
      } else if (endpoint === 'bibliography.list') {
        value = await listBibliography(root);
      } else if (endpoint === 'bibliography.addPaper') {
        value = await addPaperToBibliography(root, payload.paper && typeof payload.paper === 'object' ? payload.paper : {}, { key: payload.key, overwrite: payload.overwrite === true });
      } else if (endpoint === 'bibliography.import') {
        value = await importBibliography(root, payload.content, { format: payload.format || undefined, overwrite: payload.overwrite === true });
      } else if (endpoint === 'bibliography.remove') {
        value = await removeFromBibliography(root, payload.key);
      } else if (endpoint === 'bibliography.dedupe') {
        value = await dedupeBibliography(root);
      } else if (endpoint === 'bibliography.export') {
        value = await exportBibliography(root, payload.format || 'bibtex');
      } else if (endpoint === 'citation.trace') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await traceCitations(root, { paperId: payload.paperId, doi: payload.doi, title: payload.title, limit: payload.limit }, { fetchImpl, signal, mailto: payload.mailto || config.mailto || config.contactEmail });
      } else if (endpoint === 'citation.landscape') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await landscapeResearch(root, { query: payload.query, limit: payload.limit, yearFrom: payload.yearFrom, yearTo: payload.yearTo, sources: payload.sources }, { config, fetchImpl, signal });
      } else if (endpoint === 'query.build') {
        value = buildSearchQuery(payload);
      } else if (endpoint === 'query.list') {
        value = await listSearchQueries(root, { query: payload.query, limit: payload.limit });
      } else if (endpoint === 'query.save') {
        value = await saveSearchQuery(root, payload);
      } else if (endpoint === 'query.remove') {
        value = await removeSearchQuery(root, payload.queryId);
      } else if (endpoint === 'query.run') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await runSearchQuery(root, payload, { fetchImpl, signal, mailto: payload.mailto || config.mailto || config.contactEmail });
      } else if (endpoint === 'reference.verify') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await verifyReferences({ references: payload.references, fetchImpl, signal, mailto: payload.mailto || config.mailto || config.contactEmail });
      } else if (endpoint === 'similarity.check') {
        value = similarityReport(payload.text, payload.sources, { n: payload.n, top: payload.top });
      } else if (endpoint === 'venue.search') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        value = await searchVenues({ query: payload.query, limit: payload.limit, type: payload.type, fetchImpl, signal, mailto: payload.mailto || config.mailto || config.contactEmail });
      } else if (endpoint === 'reading.source') {
        const fetchImpl = typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args);
        const result = await readResearchSource({ target: payload.target, root, config, start: payload.start, maxChars: payload.maxChars, mode: payload.mode, fetchImpl, signal, mailto: payload.mailto || config.mailto || config.contactEmail });
        value = payload.summary ? { ...result, summary: formatReadSummary(result) } : result;
      } else if (endpoint === 'pdf.import') {
        value = await importLocalPdf(root, payload, { config, signal });
      } else if (endpoint === 'pdf.highlighted') {
        value = await highlightPdf(root, payload, { config, signal });
      } else if (endpoint === 'pdf.page') {
        value = await getPdfPage(root, payload, { config, signal });
      } else if (endpoint === 'figures.list') {
        value = await listFigures(root, payload);
      } else if (endpoint === 'figures.image') {
        value = await figureImage(root, payload);
      } else if (endpoint === 'figures.spec') {
        value = await figureSpec(root, payload);
      } else if (endpoint === 'app.status') {
        value = await appStatus();
      } else if (endpoint === 'workspace.overview') {
        value = await workspaceOverview(root);
      } else if (endpoint === 'workspace.records') {
        value = await workspaceRecords(root);
      } else if (endpoint === 'workspace.taskAdd') {
        value = await addTask(root, payload);
      } else if (endpoint === 'workspace.taskUpdate') {
        value = await updateTask(root, payload.taskId, payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'workspace.taskBulkStatus') {
        const ids = Array.isArray(payload.taskIds) ? payload.taskIds : [];
        const allowed = ['todo', 'doing', 'blocked', 'done'];
        if (!ids.length || ids.length > 200) fail('INVALID_INPUT', 'taskIds must be an array of 1–200 task ids.');
        if (!allowed.includes(payload.status)) fail('INVALID_INPUT', `status must be one of: ${allowed.join(', ')}.`);
        for (const id of ids) await updateTask(root, id, { status: payload.status });
        value = { updated: ids.length, status: payload.status };
      } else if (endpoint === 'lab.decisions') {
        value = await listDecisions(root, { projectId: payload.projectId });
      } else if (endpoint === 'lab.decisionAdd') {
        value = await addDecision(root, payload);
      } else if (endpoint === 'lab.failures') {
        value = await listFailures(root, { projectId: payload.projectId });
      } else if (endpoint === 'lab.failureAdd') {
        value = await addFailure(root, payload);
      } else if (endpoint === 'lab.handoff') {
        value = await generateHandoff(root, { projectId: payload.projectId, title: payload.title });
      } else if (endpoint === 'lab.exportFile') {
        value = await labExportFile(root, payload);
      } else if (endpoint === 'lab.contributions') {
        value = await listContributions(root, { projectId: payload.projectId, manuscriptId: payload.manuscriptId });
      } else if (endpoint === 'lab.contributionsSave') {
        value = await setContributions(root, payload);
      } else if (endpoint === 'lab.contributionsExport') {
        value = await exportContributions(root, { projectId: payload.projectId, manuscriptId: payload.manuscriptId });
      } else if (endpoint === 'workspace.logAdd') {
        value = await addLog(root, {
          title: payload.title, content: payload.content, kind: payload.kind,
          ...(payload.projectId ? { projectId: payload.projectId } : {}), tags: payload.tags,
        });
      } else if (endpoint === 'workspace.projectAdd') {
        value = await createProject(root, {
          title: payload.title, question: payload.question, description: payload.description, field: payload.field,
          targetVenue: payload.targetVenue, deadline: payload.deadline, status: payload.status, tags: payload.tags,
        });
      } else if (endpoint === 'workspace.projectUpdate') {
        value = await updateProject(root, requireString(payload.projectId, 'projectId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'workspace.claimAdd') {
        value = await addClaim(root, {
          text: payload.text, status: payload.status, confidence: payload.confidence,
          ...(payload.projectId ? { projectId: payload.projectId } : {}), ...(payload.evidence !== undefined ? { evidence: payload.evidence } : {}),
        });
      } else if (endpoint === 'workspace.claimUpdate') {
        value = await updateClaim(root, requireString(payload.claimId, 'claimId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'evidence.add') {
        value = await addEvidence(root, {
          paperId: payload.paperId, source: payload.source, quote: payload.quote, locator: payload.locator, page: payload.page,
          relation: payload.relation, strength: payload.strength, claimId: payload.claimId, projectId: payload.projectId,
          tags: payload.tags, aiDistilled: payload.aiDistilled, limitations: payload.limitations, notes: payload.notes, verify: payload.verify === true,
        });
      } else if (endpoint === 'workspace.ideaAdd') {
        value = await createIdea(root, { title: payload.title, question: payload.question, hypothesis: payload.hypothesis, method: payload.method, tags: payload.tags, status: payload.status });
      } else if (endpoint === 'workspace.ideaUpdate') {
        value = await updateIdea(root, requireString(payload.ideaId, 'ideaId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'workspace.ideaScore') {
        value = await scoreIdea(root, payload.ideaId, payload.metrics && typeof payload.metrics === 'object' ? payload.metrics : {}, typeof payload.rationale === 'string' ? payload.rationale : '');
      } else if (endpoint === 'writing.manuscriptCreate') {
        value = await createManuscript(root, {
          title: payload.title, subtitle: payload.subtitle, authors: payload.authors, abstract: payload.abstract,
          keywords: payload.keywords, venue: payload.venue, language: payload.language, status: payload.status,
          citationStyle: payload.citationStyle, references: payload.references,
        });
      } else if (endpoint === 'writing.manuscriptGet') {
        value = await getManuscript(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }));
      } else if (endpoint === 'writing.manuscriptUpdate') {
        value = await updateManuscript(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'writing.sectionSave') {
        value = await upsertSection(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }), {
          sectionId: payload.sectionId || undefined, title: payload.title, content: payload.content,
          ...(payload.position !== undefined ? { position: payload.position } : {}),
        });
      } else if (endpoint === 'writing.sectionDelete') {
        value = await deleteSection(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }), requireString(payload.sectionId, 'sectionId', { max: 200 }));
      } else if (endpoint === 'writing.preflight') {
        value = await preflightManuscript(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }), { style: payload.style });
      } else if (endpoint === 'writing.snapshot') {
        value = await snapshotManuscript(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }), { label: payload.label, note: payload.note });
      } else if (endpoint === 'writing.snapshotRead') {
        const manuscript = await getManuscript(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }));
        const version = (manuscript.versions || []).find(item => item.id === requireString(payload.versionId, 'versionId', { max: 200 }));
        if (!version) fail('NOT_FOUND', 'No manuscript snapshot with that version id.');
        const snapshotText = await readFile(path.resolve(root, version.snapshotFile), 'utf8');
        let snapshot; try { snapshot = JSON.parse(snapshotText); } catch { fail('STORE_CORRUPT', 'The manuscript snapshot is not valid JSON.'); }
        value = { version, snapshot, text: snapshotText };
      } else if (endpoint === 'writing.export') {
        value = await exportManuscript(root, requireString(payload.manuscriptId, 'manuscriptId', { max: 200 }), {
          formats: Array.isArray(payload.formats) ? payload.formats : undefined, format: payload.format, style: payload.style, output: payload.output,
        }, { config, signal });
      } else if (endpoint === 'writing.exportFile') {
        value = await manuscriptExportFile(root, payload);
      } else if (endpoint === 'writing.submissionCreate') {
        value = await createSubmission(root, {
          title: payload.title, manuscriptId: payload.manuscriptId, venue: payload.venue, articleType: payload.articleType,
          guideline: payload.guideline, status: payload.status, deadline: payload.deadline, notes: payload.notes,
          checklist: payload.checklist,
        });
      } else if (endpoint === 'writing.submissionGet') {
        value = await getSubmission(root, requireString(payload.submissionId, 'submissionId', { max: 200 }));
      } else if (endpoint === 'writing.submissionUpdate') {
        value = await updateSubmission(root, requireString(payload.submissionId, 'submissionId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'writing.submissionChecklistSet') {
        value = await setChecklistItem(root, requireString(payload.submissionId, 'submissionId', { max: 200 }), {
          itemId: payload.itemId, label: payload.label, status: payload.status, evidence: payload.evidence, owner: payload.owner, notes: payload.notes,
        });
      } else if (endpoint === 'writing.submissionReviewerAdd') {
        value = await addReviewerComment(root, requireString(payload.submissionId, 'submissionId', { max: 200 }), {
          round: payload.round, reviewer: payload.reviewer, comment: payload.comment, response: payload.response,
          changes: payload.changes, location: payload.location, status: payload.status,
        });
      } else if (endpoint === 'writing.submissionReviewerUpdate') {
        value = await updateReviewerComment(root, requireString(payload.submissionId, 'submissionId', { max: 200 }), requireString(payload.commentId, 'commentId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'writing.submissionPackage') {
        value = await buildSubmissionPackage(root, requireString(payload.submissionId, 'submissionId', { max: 200 }), { files: payload.files, output: payload.output });
      } else if (endpoint === 'writing.submissionPackageFile') {
        value = await submissionPackageFile(root, payload);
      } else if (endpoint === 'writing.proposalCreate') {
        value = await createProposal(root, {
          title: payload.title, subtitle: payload.subtitle, type: payload.type, status: payload.status, funder: payload.funder,
          call: payload.call, deadline: payload.deadline, amount: payload.amount, duration: payload.duration,
          projectId: payload.projectId, summary: payload.summary, keywords: payload.keywords, notes: payload.notes, sections: payload.sections,
        });
      } else if (endpoint === 'writing.proposalGet') {
        value = await getProposal(root, requireString(payload.proposalId, 'proposalId', { max: 200 }));
      } else if (endpoint === 'writing.proposalUpdate') {
        value = await updateProposal(root, requireString(payload.proposalId, 'proposalId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'writing.proposalSectionSave') {
        value = await upsertProposalSection(root, requireString(payload.proposalId, 'proposalId', { max: 200 }), {
          sectionId: payload.sectionId || undefined, title: payload.title, content: payload.content, ...(payload.position !== undefined ? { position: payload.position } : {}),
        });
      } else if (endpoint === 'writing.proposalSectionDelete') {
        value = await deleteProposalSection(root, requireString(payload.proposalId, 'proposalId', { max: 200 }), requireString(payload.sectionId, 'sectionId', { max: 200 }));
      } else if (endpoint === 'writing.proposalPreflight') {
        value = await preflightProposal(root, requireString(payload.proposalId, 'proposalId', { max: 200 }));
      } else if (endpoint === 'writing.proposalExport') {
        value = await exportProposal(root, requireString(payload.proposalId, 'proposalId', { max: 200 }), { format: payload.format, output: payload.output }, { config, signal });
      } else if (endpoint === 'writing.proposalExportFile') {
        value = await proposalExportFile(root, payload);
      } else if (endpoint === 'writing.reportGenerate') {
        value = await generateReport(root, {
          kind: payload.kind, title: payload.title, projectId: payload.projectId, days: payload.days, notes: payload.notes,
          highlights: payload.highlights, nextSteps: payload.nextSteps,
        });
      } else if (endpoint === 'writing.reportGet') {
        const report = await getReport(root, requireString(payload.reportId, 'reportId', { max: 200 }));
        let content = '';
        if (report.markdownFile) { try { content = await readFile(path.resolve(root, report.markdownFile), 'utf8'); } catch { content = ''; } }
        value = { report, content };
      } else if (endpoint === 'data.datasetRegister') {
        value = await registerDataset(root, {
          title: payload.title, path: payload.path, description: payload.description, source: payload.source,
          sourceUrl: payload.sourceUrl, license: payload.license, version: payload.version, owner: payload.owner,
          notes: payload.notes, profile: payload.profile === true,
        }, { config, signal });
      } else if (endpoint === 'data.datasetGet') {
        value = await getDataset(root, requireString(payload.datasetId, 'datasetId', { max: 200 }));
      } else if (endpoint === 'data.datasetUpdate') {
        value = await updateDataset(root, requireString(payload.datasetId, 'datasetId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'data.datasetProvenanceAdd') {
        value = await addProvenance(root, requireString(payload.datasetId, 'datasetId', { max: 200 }), {
          stage: payload.stage, description: payload.description, by: payload.by, at: payload.at,
          command: payload.command, artifacts: payload.artifacts, notes: payload.notes,
        });
      } else if (endpoint === 'data.datasetExport') {
        value = await exportDataset(root, requireString(payload.datasetId, 'datasetId', { max: 200 }), { formats: Array.isArray(payload.formats) ? payload.formats : undefined });
      } else if (endpoint === 'data.datasetExportFile') {
        value = await datasetExportFile(root, payload);
      } else if (endpoint === 'data.datasetDictionarySet') {
        value = await setDictionary(root, requireString(payload.datasetId, 'datasetId', { max: 200 }), Array.isArray(payload.columns) ? payload.columns : []);
      } else if (endpoint === 'data.compare') {
        value = await compareData(root, { path: payload.path, valueColumn: payload.valueColumn, groupColumn: payload.groupColumn, test: payload.test, groups: payload.groups }, { config, signal });
      } else if (endpoint === 'data.profile') {
        value = await profileData(root, { path: payload.path, previewRows: payload.previewRows }, { config, signal });
      } else if (endpoint === 'data.clean') {
        value = await cleanData(root, payload, { config, signal });
      } else if (endpoint === 'data.correlate') {
        value = await correlateData(root, { path: payload.path, xColumn: payload.xColumn, yColumn: payload.yColumn, x: payload.x, y: payload.y, method: payload.method }, { config, signal });
      } else if (endpoint === 'data.power') {
        value = await powerAnalysis(root, {
          design: payload.design, effectSize: payload.effectSize, p1: payload.p1, p2: payload.p2,
          nPerGroup: payload.nPerGroup, kGroups: payload.kGroups, alpha: payload.alpha, desiredPower: payload.desiredPower,
        }, { config, signal });
      } else if (endpoint === 'data.protocolCreate') {
        value = await createProtocol(root, {
          title: payload.title, projectId: payload.projectId, designId: payload.designId, status: payload.status,
          objective: payload.objective, hypothesis: payload.hypothesis, materials: payload.materials, steps: payload.steps, parameters: payload.parameters, notes: payload.notes,
        });
      } else if (endpoint === 'data.protocolUpdate') {
        value = await updateProtocol(root, requireString(payload.protocolId, 'protocolId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'data.protocolGet') {
        value = await getProtocol(root, requireString(payload.protocolId, 'protocolId', { max: 200 }));
      } else if (endpoint === 'data.protocolDeviationAdd') {
        value = await addDeviation(root, requireString(payload.protocolId, 'protocolId', { max: 200 }), {
          description: payload.description, reason: payload.reason, impact: payload.impact, action: payload.action, recordedBy: payload.recordedBy, occurredAt: payload.occurredAt,
        });
      } else if (endpoint === 'data.protocolExport') {
        value = await exportProtocol(root, requireString(payload.protocolId, 'protocolId', { max: 200 }), { format: payload.format, output: payload.output });
      } else if (endpoint === 'data.protocolExportFile') {
        value = await protocolExportFile(root, payload);
      } else if (endpoint === 'data.designCreate') {
        value = await createDesign(root, {
          title: payload.title, projectId: payload.projectId, question: payload.question, designType: payload.designType, hypothesis: payload.hypothesis,
          primaryOutcome: payload.primaryOutcome, secondaryOutcomes: payload.secondaryOutcomes, analysisPlan: payload.analysisPlan,
          sampleSizePlan: payload.sampleSizePlan, randomization: payload.randomization, blinding: payload.blinding,
          stoppingRules: payload.stoppingRules, inclusionCriteria: payload.inclusionCriteria, exclusionCriteria: payload.exclusionCriteria,
          powerAnalysis: payload.powerAnalysis, ethics: payload.ethics, status: payload.status,
        });
      } else if (endpoint === 'data.designGet') {
        value = await getDesign(root, requireString(payload.designId, 'designId', { max: 200 }));
      } else if (endpoint === 'data.designUpdate') {
        value = await updateDesign(root, requireString(payload.designId, 'designId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'data.designPreregister') {
        value = await preregisterDesign(root, requireString(payload.designId, 'designId', { max: 200 }), { platform: payload.platform, identifier: payload.identifier, url: payload.url });
      } else if (endpoint === 'data.designSnapshotRead') {
        const design = await getDesign(root, requireString(payload.designId, 'designId', { max: 200 }));
        const registration = design.registration || {};
        const kind = payload.kind === 'json' ? 'json' : 'markdown';
        const file = kind === 'json' ? registration.snapshotFile : registration.snapshotMarkdown;
        if (!file) fail('NOT_FOUND', 'This design has no local preregistration snapshot yet.');
        const baseDir = path.join(root, '.research-suite', 'designs', design.id);
        const abs = path.resolve(root, file); const rel = path.relative(baseDir, abs);
        if (rel.startsWith('..') || path.isAbsolute(rel)) fail('PATH_ESCAPE', 'The preregistration snapshot path escapes the design directory.');
        const text = await readFile(abs, 'utf8');
        value = { designId: design.id, kind, path: file, text };
      } else if (endpoint === 'data.experimentAdd') {
        value = await addExperiment(root, {
          title: payload.title, projectId: payload.projectId, hypothesis: payload.hypothesis, design: payload.design,
          variables: payload.variables, metrics: payload.metrics, status: payload.status, results: payload.results, conclusion: payload.conclusion,
        });
      } else if (endpoint === 'data.experimentUpdate') {
        value = await updateExperiment(root, requireString(payload.experimentId, 'experimentId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'data.reproductionAdd') {
        value = await createReproduction(root, {
          title: payload.title, paperId: payload.paperId, paperTitle: payload.paperTitle, paperUrl: payload.paperUrl,
          codeUrl: payload.codeUrl, dataUrl: payload.dataUrl, projectId: payload.projectId, status: payload.status, notes: payload.notes,
          reportedMetrics: payload.reportedMetrics, environment: payload.environment, seeds: payload.seeds, metricsDefinitions: payload.metricsDefinitions,
        });
      } else if (endpoint === 'data.reproductionUpdate') {
        value = await updateReproduction(root, requireString(payload.reproId, 'reproId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'data.reproductionGet') {
        value = await getReproduction(root, requireString(payload.reproId, 'reproId', { max: 200 }));
      } else if (endpoint === 'data.reproductionRun') {
        value = await runReproduction(root, requireString(payload.reproId, 'reproId', { max: 200 }), {
          command: payload.command, args: payload.args, timeoutMs: payload.timeoutMs, label: payload.label, note: payload.note,
          env: payload.env, metrics: payload.metrics,
        }, { signal });
      } else if (endpoint === 'data.reproductionCompare') {
        value = await compareReproduction(root, requireString(payload.reproId, 'reproId', { max: 200 }), {
          runId: payload.runId || undefined, tolerancePct: payload.tolerancePct, reported: payload.reported, observed: payload.observed,
        });
      } else if (endpoint === 'data.reproPackage') {
        value = await exportReproductionPackage(root, requireString(payload.reproId, 'reproId', { max: 200 }), {
          maxFileBytes: payload.maxFileBytes, maxTotalBytes: payload.maxTotalBytes,
        }, { config, signal });
      } else if (endpoint === 'data.reproPackageFile') {
        value = await reproductionPackageFile(root, payload);
      } else if (endpoint === 'data.datasetVerify') {
        value = await verifyDataset(root, requireString(payload.datasetId, 'datasetId', { max: 200 }));
      } else if (endpoint === 'evidence.verify') {
        value = await verifyEvidence(root, { ...(payload.evidenceId ? { evidenceId: payload.evidenceId } : {}), ...(payload.paperId ? { paperId: payload.paperId } : {}) });
      } else if (endpoint === 'evidence.update') {
        value = await updateEvidence(root, requireString(payload.evidenceId, 'evidenceId', { max: 200 }), payload.patch || {});
      } else if (endpoint === 'evidence.export') {
        value = await exportEvidence(root, { format: payload.format, projectId: payload.projectId, paperId: payload.paperId, claimId: payload.claimId, relation: payload.relation, tag: payload.tag, query: payload.query, output: payload.output });
      } else if (endpoint === 'evidence.delete') {
        value = await deleteEvidence(root, requireString(payload.evidenceId, 'evidenceId', { max: 200 }));
      } else if (endpoint === 'knowledge.list') {
        const cards = await listCards(root, { query: payload.query || '', type: payload.type || undefined, tag: payload.tag || undefined, paperId: payload.paperId || undefined, limit: payload.limit ?? 100 });
        value = { ...cards, graph: payload.includeGraph === false ? undefined : await buildGraph(root) };
      } else if (endpoint === 'knowledge.add') {
        value = await addCard(root, {
          title: payload.title, type: payload.type, summary: payload.summary, body: payload.body, question: payload.question,
          answer: payload.answer, sourceQuote: payload.sourceQuote, page: payload.page, tags: payload.tags, paperIds: payload.paperIds, links: payload.links,
        });
      } else if (endpoint === 'knowledge.update') {
        value = await updateCard(root, requireString(payload.cardId, 'cardId', { max: 200 }), payload.patch && typeof payload.patch === 'object' ? payload.patch : {});
      } else if (endpoint === 'knowledge.remove') {
        value = await removeCard(root, requireString(payload.cardId, 'cardId', { max: 200 }));
      } else if (endpoint === 'knowledge.reviewQueue') {
        value = await reviewCards(root, { tag: payload.tag || undefined, limit: payload.limit ?? 20 });
      } else if (endpoint === 'knowledge.markReviewed') {
        value = await markCardReviewed(root, requireString(payload.cardId, 'cardId', { max: 200 }));
      } else if (endpoint === 'knowledge.export') {
        value = await exportKnowledge(root, { formats: Array.isArray(payload.formats) ? payload.formats : undefined, format: payload.format, output: payload.output });
      } else if (endpoint === 'chart.sources') {
        value = await listChartSources(root);
      } else if (endpoint === 'chart.inspect') {
        value = await inspectChartDataset(root, payload, { config, signal });
      } else if (endpoint === 'chart.generate') {
        value = await generateChartFromDataset(root, payload, { config, signal });
      } else {
        fail('INVALID_INPUT', `Unknown research cockpit endpoint: ${endpoint}`);
      }
      return { ok: true, value };
    } catch (error) {
      const wrapped = asResearchError(error);
      return { ok: false, error: { code: wrapped.code || 'RESEARCH_UI_ERROR', message: wrapped.message, details: {} } };
    }
  };
}

export function registerResearchUiBridge(ctx, { config = {} } = {}) {
  if (typeof ctx?.get !== 'function') return () => {};
  const connection = ctx.get('connection');
  if (!connection) return () => {};
  const handler = createResearchUiRpcHandler(ctx, { config });
  if (typeof connection.fetch?.register === 'function') {
    return connection.fetch.register({
      path: '/api/research-suite',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async request => {
        const headers = { 'content-type': 'application/json; charset=utf-8' };
        const failure = (code, message, status) => new Response(JSON.stringify({ ok: false, error: { code, message, details: {} } }), { status, headers });
        let body;
        try { body = await request.json(); }
        catch { return failure('INVALID_INPUT', 'Research UI request body must be JSON.', 400); }
        if (!body || typeof body !== 'object' || typeof body.endpoint !== 'string' || !body.endpoint.trim()) {
          return failure('INVALID_INPUT', 'Research UI request requires an endpoint string.', 400);
        }
        const payload = body.payload && typeof body.payload === 'object' && !Array.isArray(body.payload) ? body.payload : {};
        const peer = connection.browserPeer || { principal: { kind: 'owner' } };
        try {
          const result = await handler(body.endpoint, payload, request.signal, peer);
          return new Response(JSON.stringify(result), { status: 200, headers });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          return failure('RESEARCH_UI_ERROR', message, 500);
        }
      },
    });
  }
  if (typeof connection.rpc?.handle === 'function') return connection.rpc.handle('/research-suite', handler);
  return () => {};
}

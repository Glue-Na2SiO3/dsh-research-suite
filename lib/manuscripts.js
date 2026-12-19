import { spawn } from 'node:child_process';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatStoredEntry, listBibliography } from './bibliography.js';
import { bibEntryToPaper, splitAuthor } from './citations.js';
import { fail } from './errors.js';
import { candidatePython } from './extract.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCX_SCRIPT = path.join(HERE, '..', 'scripts', 'export_manuscript.py');
const STYLES = ['apa', 'ieee', 'gbt7714', 'mla', 'chicago'];
const STATUSES = ['draft', 'revising', 'in_review', 'submitted', 'accepted', 'published', 'archived'];
const FORMATS = ['markdown', 'latex', 'docx', 'pdf'];
const CITATION_PATTERN = /\{\{\s*cite\s*:\s*([^}]+)\}\}|\[@([^\]]+)\]/g;

function registryFile(root) {
  return path.join(storeDir(root, 'manuscripts'), 'manuscripts.json');
}

function manuscriptDir(root, id) {
  return path.join(storeDir(root, 'manuscripts'), id);
}

function emptyRegistry() {
  return { version: 1, updatedAt: null, manuscripts: [] };
}

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.manuscripts)) fail('STORE_CORRUPT', 'manuscripts/manuscripts.json must contain a manuscripts array.');
  return data;
}

async function save(root, data) {
  data.version = 1;
  data.updatedAt = new Date().toISOString();
  await writeJsonFile(registryFile(root), data);
}

function textOf(value, field, max, { required = false, trim = true } = {}) {
  if (value === undefined || value === null) {
    if (required) fail('INVALID_INPUT', `${field} is required.`);
    return '';
  }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = trim ? value.trim() : value;
  if (required && !text.trim()) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`);
  return text;
}

function stringsOf(value, field, { max = 100, itemMax = 500 } = {}) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  if (value.length > max) fail('INVALID_INPUT', `${field} may contain at most ${max} items.`);
  return value.map((item, index) => {
    if (typeof item !== 'string') fail('INVALID_INPUT', `${field}[${index}] must be a string.`);
    const text = item.trim();
    if (text.length > itemMax) fail('INVALID_INPUT', `${field}[${index}] must contain at most ${itemMax} characters.`);
    return text;
  }).filter(Boolean);
}

function styleOf(value) {
  if (!STYLES.includes(value)) fail('INVALID_INPUT', `citationStyle must be one of: ${STYLES.join(', ')}.`);
  return value;
}

function statusOf(value) {
  if (!STATUSES.includes(value)) fail('INVALID_INPUT', `status must be one of: ${STATUSES.join(', ')}.`);
  return value;
}

export function countWords(text) {
  const cjk = (String(text || '').match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (String(text || '').replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9][A-Za-z0-9'-]*/g) || []).length;
  return cjk + latin;
}

function manuscriptWordCount(manuscript) {
  return countWords([manuscript.title, manuscript.subtitle, manuscript.abstract, ...manuscript.sections.map(section => `${section.title} ${section.content}`)].join(' '));
}

function newSection(input, existing = null) {
  const title = textOf(input.title, 'title', 300, { required: !existing });
  const content = textOf(input.content, 'content', 300000);
  const now = new Date().toISOString();
  if (existing) {
    if (title) existing.title = title;
    if (input.content !== undefined) existing.content = content;
    existing.updatedAt = now;
    return existing;
  }
  return { id: randomId('sec'), title, content, createdAt: now, updatedAt: now };
}

function sectionSummary(section) {
  return { id: section.id, title: section.title, content: section.content, createdAt: section.createdAt, updatedAt: section.updatedAt, wordCount: countWords(section.content) };
}

function view(manuscript) {
  return { ...manuscript, sections: manuscript.sections.map(sectionSummary), wordCount: manuscriptWordCount(manuscript), sectionCount: manuscript.sections.length, versionCount: manuscript.versions.length };
}

function summary(manuscript) {
  return {
    id: manuscript.id, title: manuscript.title, authors: manuscript.authors, status: manuscript.status, updatedAt: manuscript.updatedAt,
    sectionCount: manuscript.sections.length, wordCount: manuscriptWordCount(manuscript), versionCount: manuscript.versions.length,
  };
}

function locate(registry, id) {
  const manuscript = registry.manuscripts.find(item => item.id === id);
  if (!manuscript) fail('NOT_FOUND', `No manuscript with id ${JSON.stringify(id)}.`);
  return manuscript;
}

export async function createManuscript(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const now = new Date().toISOString();
    const id = randomId('ms');
    const title = textOf(input.title, 'title', 500, { required: true });
    let sections = [];
    if (input.sections !== undefined) {
      if (!Array.isArray(input.sections)) fail('INVALID_INPUT', 'sections must be an array.');
      sections = input.sections.map(item => newSection(item || {}));
      if (new Set(sections.map(section => section.title.toLowerCase())).size !== sections.length) fail('INVALID_INPUT', 'Section titles must be unique within a manuscript.');
    }
    const manuscript = {
      id, title, subtitle: textOf(input.subtitle, 'subtitle', 1000), authors: stringsOf(input.authors, 'authors', { max: 200, itemMax: 300 }),
      abstract: textOf(input.abstract, 'abstract', 50000), keywords: stringsOf(input.keywords, 'keywords', { max: 100, itemMax: 100 }),
      venue: textOf(input.venue, 'venue', 500), language: textOf(input.language, 'language', 100), status: input.status === undefined ? 'draft' : statusOf(input.status),
      citationStyle: input.citationStyle === undefined ? 'apa' : styleOf(input.citationStyle), references: stringsOf(input.references, 'references', { max: 500, itemMax: 300 }),
      sections, versions: [], exports: [], createdAt: now, updatedAt: now,
    };
    await mkdir(manuscriptDir(root, id), { recursive: true });
    registry.manuscripts.push(manuscript);
    await save(root, registry);
    return { created: true, manuscript: view(manuscript), dir: path.relative(root, manuscriptDir(root, id)).replaceAll('\\', '/') };
  });
}

export async function getManuscript(root, id) {
  return view(locate(await load(root), requireString(id, 'manuscriptId', { max: 200 })));
}

export async function listManuscripts(root, { query = '', status, limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = registry.manuscripts.filter(item => {
    if (status && item.status !== status) return false;
    if (!terms.length) return true;
    const hay = [item.title, item.subtitle, item.abstract, item.authors.join(' '), item.keywords.join(' ')].join(' ').toLowerCase();
    return terms.every(term => hay.includes(term));
  }).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, manuscripts: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })).map(summary) };
}

export async function updateManuscript(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const manuscript = locate(registry, requireString(id, 'manuscriptId', { max: 200 }));
    for (const field of ['title', 'subtitle', 'abstract', 'venue', 'language']) {
      if (patch[field] === undefined) continue;
      manuscript[field] = textOf(patch[field], field, field === 'abstract' ? 50000 : field === 'title' ? 500 : field === 'subtitle' ? 1000 : 500, { required: field === 'title' });
    }
    if (patch.authors !== undefined) manuscript.authors = stringsOf(patch.authors, 'authors', { max: 200, itemMax: 300 });
    if (patch.keywords !== undefined) manuscript.keywords = stringsOf(patch.keywords, 'keywords', { max: 100, itemMax: 100 });
    if (patch.references !== undefined) manuscript.references = stringsOf(patch.references, 'references', { max: 500, itemMax: 300 });
    if (patch.status !== undefined) manuscript.status = statusOf(patch.status);
    if (patch.citationStyle !== undefined) manuscript.citationStyle = styleOf(patch.citationStyle);
    manuscript.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { manuscript: view(manuscript) };
  });
}

export async function upsertSection(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const manuscript = locate(registry, requireString(id, 'manuscriptId', { max: 200 }));
    let section = null;
    if (input.sectionId) section = manuscript.sections.find(item => item.id === input.sectionId);
    if (!section && !input.sectionId && input.title) section = manuscript.sections.find(item => item.title.toLowerCase() === String(input.title).trim().toLowerCase());
    if (!section) {
      section = newSection(input);
      if (input.position !== undefined) {
        const position = optionalInteger(input.position, 'position', { min: 1, max: manuscript.sections.length + 1, default: manuscript.sections.length + 1 });
        manuscript.sections.splice(position - 1, 0, section);
      } else manuscript.sections.push(section);
      if (manuscript.sections.filter(item => item.title.toLowerCase() === section.title.toLowerCase()).length > 1) fail('DUPLICATE_SECTION', `A section titled ${JSON.stringify(section.title)} already exists.`);
    } else {
      const oldTitle = section.title;
      newSection(input, section);
      if (manuscript.sections.filter(item => item.title.toLowerCase() === section.title.toLowerCase()).length > 1) { section.title = oldTitle; fail('DUPLICATE_SECTION', `A section titled ${JSON.stringify(section.title)} already exists.`); }
    }
    manuscript.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { manuscript: view(manuscript), section: sectionSummary(section) };
  });
}

export async function deleteSection(root, id, sectionId) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const manuscript = locate(registry, requireString(id, 'manuscriptId', { max: 200 }));
    const index = manuscript.sections.findIndex(item => item.id === requireString(sectionId, 'sectionId', { max: 200 }));
    if (index < 0) fail('NOT_FOUND', `No section with id ${JSON.stringify(sectionId)}.`);
    const [removed] = manuscript.sections.splice(index, 1);
    manuscript.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { manuscript: view(manuscript), removed: sectionSummary(removed) };
  });
}

export async function snapshotManuscript(root, id, { label = '', note = '' } = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const manuscript = locate(registry, requireString(id, 'manuscriptId', { max: 200 }));
    const versionId = randomId('ver');
    const version = {
      id: versionId, label: textOf(label, 'label', 200) || `v${manuscript.versions.length + 1}`, note: textOf(note, 'note', 4000),
      createdAt: new Date().toISOString(), wordCount: manuscriptWordCount(manuscript), sectionCount: manuscript.sections.length,
      snapshotFile: `.research-suite/manuscripts/${manuscript.id}/versions/${versionId}.json`,
    };
    const snapshot = { ...manuscript, versions: undefined, exports: undefined, snapshot: { id: version.id, label: version.label, note: version.note, createdAt: version.createdAt } };
    await writeJsonFile(path.resolve(root, version.snapshotFile), snapshot);
    manuscript.versions.push(version);
    manuscript.updatedAt = version.createdAt;
    await save(root, registry);
    return { manuscript: view(manuscript), version };
  });
}

function citationKeys(match) {
  return String(match || '').split(/[;,]/).map(key => key.trim().replace(/^@+/, '')).filter(Boolean);
}

function authorLabel(paper) {
  const authors = Array.isArray(paper.authors) ? paper.authors.filter(Boolean) : [];
  if (!authors.length) return null;
  const family = splitAuthor(String(authors[0])).family || String(authors[0]);
  return authors.length > 1 ? `${family} et al.` : family;
}

function inlineCitation(keys, style, entries, numberByKey) {
  const numeric = style === 'ieee' || style === 'gbt7714';
  if (numeric) return `[${keys.map(key => numberByKey.get(key.toLowerCase())).join(', ')}]`;
  const parts = keys.map(key => {
    const paper = bibEntryToPaper(entries.get(key.toLowerCase()));
    const author = authorLabel(paper) || key;
    return style === 'mla' ? author : style === 'chicago' ? `${author} ${paper.year || 'n.d.'}` : `${author}, ${paper.year || 'n.d.'}`;
  });
  return `(${parts.join('; ')})`;
}

export async function compileManuscript(root, id, { style } = {}) {
  const manuscript = await getManuscript(root, id);
  const chosenStyle = style === undefined ? manuscript.citationStyle : styleOf(style);
  const bib = await listBibliography(root);
  const entries = new Map(bib.map(entry => [entry.key.toLowerCase(), entry]));
  const cited = [];
  const seen = new Set();
  const scan = text => {
    for (const match of String(text || '').matchAll(CITATION_PATTERN)) {
      for (const key of citationKeys(match[1] || match[2])) {
        const lower = key.toLowerCase();
        if (!seen.has(lower)) { seen.add(lower); cited.push(key); }
      }
    }
  };
  scan(manuscript.abstract);
  for (const section of manuscript.sections) scan(section.content);
  for (const key of manuscript.references || []) {
    const lower = key.toLowerCase();
    if (!seen.has(lower)) { seen.add(lower); cited.push(key); }
  }
  const missing = cited.filter(key => !entries.has(key.toLowerCase()));
  if (missing.length) fail('UNRESOLVED_CITATION', `Citation keys not found in the local bibliography: ${missing.join(', ')}. Import/add them first; no reference will be invented.`);
  const numberByKey = new Map(cited.map((key, index) => [key.toLowerCase(), index + 1]));
  const replace = text => String(text || '').replace(CITATION_PATTERN, (all, first, second) => inlineCitation(citationKeys(first || second), chosenStyle, entries, numberByKey));
  const sections = manuscript.sections.map(section => ({ ...section, content: replace(section.content) }));
  const abstract = replace(manuscript.abstract);
  const references = cited.map(key => {
    const entry = entries.get(key.toLowerCase());
    const paper = bibEntryToPaper(entry);
    return { key: entry.key, title: paper.title || '', year: paper.year ?? null, formatted: formatStoredEntry(entry, chosenStyle) };
  });
  return { ...manuscript, abstract, sections, referencesResolved: references, citationStyle: chosenStyle, wordCount: manuscriptWordCount({ ...manuscript, abstract, sections }) };
}

export async function preflightManuscript(root, id, { style } = {}) {
  const manuscript = await getManuscript(root, id);
  const bib = await listBibliography(root);
  const entries = new Map(bib.map(entry => [entry.key.toLowerCase(), entry]));
  const checks = [];
  const missing = new Set();
  const scanCitations = (text, section) => {
    for (const match of String(text || '').matchAll(CITATION_PATTERN)) for (const key of citationKeys(match[1] || match[2])) if (!entries.has(key.toLowerCase())) missing.add(`${key}${section ? ` (section: ${section})` : ''}`);
  };
  scanCitations(manuscript.abstract, 'Abstract');
  for (const section of manuscript.sections) scanCitations(section.content, section.title);
  const placeholders = [];
  const scanText = (text, section) => {
    const pattern = /(TODO|TBD|FIXME|\bXXX\b|\[\s*(?:insert|placeholder|待补|待填|引用)[^\]]*\])/gi;
    for (const match of String(text || '').matchAll(pattern)) placeholders.push({ section: section || 'Abstract', match: match[0], excerpt: String(text).slice(Math.max(0, match.index - 50), match.index + match[0].length + 70).replace(/\s+/g, ' ') });
  };
  scanText(manuscript.abstract, 'Abstract');
  for (const section of manuscript.sections) scanText(section.content, section.title);
  if (missing.size) checks.push({ code: 'UNRESOLVED_CITATION', severity: 'error', message: `Citation keys not found in the local bibliography: ${[...missing].map(item => item.split(' (')[0]).join(', ')}.`, details: [...missing] });
  for (const placeholder of placeholders) checks.push({ code: 'PLACEHOLDER', severity: 'error', message: `Unresolved placeholder ${placeholder.match} in ${placeholder.section}.`, section: placeholder.section, excerpt: placeholder.excerpt });
  if (!manuscript.title?.trim()) checks.push({ code: 'MISSING_TITLE', severity: 'error', message: 'The manuscript has no title.' });
  if (!manuscript.abstract?.trim()) checks.push({ code: 'MISSING_ABSTRACT', severity: 'warning', message: 'The manuscript has no abstract.' });
  if (!manuscript.sections.length) checks.push({ code: 'NO_SECTIONS', severity: 'error', message: 'The manuscript has no sections.' });
  for (const section of manuscript.sections) if (!section.content?.trim()) checks.push({ code: 'EMPTY_SECTION', severity: 'warning', message: `Section ${section.title} is empty.`, sectionId: section.id });
  const imageRefs = [];
  const scanImages = (text, section) => { for (const match of String(text || '').matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) imageRefs.push({ section: section || 'Abstract', path: match[1] }); };
  for (const section of manuscript.sections) scanImages(section.content, section.title);
  for (const image of imageRefs) if (!/^https?:\/\//i.test(image.path)) { try { await stat(path.resolve(root, image.path)); } catch { checks.push({ code: 'MISSING_FIGURE_FILE', severity: 'warning', message: `Image reference not found in workspace: ${image.path} (section ${image.section}).` }); } }
  const errors = checks.filter(check => check.severity === 'error'), warnings = checks.filter(check => check.severity === 'warning');
  let compiled = null;
  try { compiled = await compileManuscript(root, id, { style }); } catch (error) { if (error.code === 'UNRESOLVED_CITATION' && !missing.size) checks.push({ code: 'COMPILE_ERROR', severity: 'error', message: error.message }); }
  return { manuscriptId: id, ready: !checks.some(check => check.severity === 'error'), issueCount: checks.length, errorCount: errors.length, warningCount: warnings.length, checks, counts: { sections: manuscript.sections.length, words: compiled?.wordCount ?? manuscript.sections.reduce((sum, section) => sum + String(section.content || '').split(/\s+/).filter(Boolean).length, 0), references: compiled?.referencesResolved?.length ?? 0, placeholders: placeholders.length, missingCitations: missing.size } };
}

function escapeLatex(text) {
  return String(text || '').replace(/\\/g, '\\textbackslash{}').replace(/([&%$#_{}])/g, '\\$1').replace(/~/g, '\\textasciitilde{}').replace(/\^/g, '\\textasciicircum{}');
}

function inlineLatex(text) {
  const protectedMath = /(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/;
  const pieces = String(text || '').split(protectedMath);
  return pieces.map((piece, index) => {
    if (index % 2 === 1) return piece;
    let out = escapeLatex(piece);
    out = out.replace(/\*\*([^*]+)\*\*/g, '\\textbf{$1}').replace(/\*([^*]+)\*/g, '\\textit{$1}').replace(/`([^`]+)`/g, '\\texttt{$1}');
    return out;
  }).join('');
}

function markdownToLatex(content) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let paragraph = [];
  let inList = false;
  const flushParagraph = () => { if (paragraph.length) { out.push(inlineLatex(paragraph.join(' ')), ''); paragraph = []; } };
  const closeList = () => { if (inList) { out.push('\\end{itemize}', ''); inList = false; } };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) { flushParagraph(); closeList(); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    if (heading) {
      flushParagraph(); closeList();
      const level = Math.min(3, Math.max(1, heading[1].length));
      const command = level === 1 ? 'section*' : level === 2 ? 'subsection*' : 'subsubsection*';
      out.push(`\\${command}{${inlineLatex(heading[2])}}`, '');
    } else if (bullet) {
      flushParagraph();
      if (!inList) { out.push('\\begin{itemize}', ''); inList = true; }
      out.push(`  \\item ${inlineLatex(bullet[1])}`);
    } else {
      closeList(); paragraph.push(line.trim());
    }
  }
  flushParagraph(); closeList();
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function exportBasePath(root, manuscript, output) {
  if (output) {
    const raw = requireString(output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|markdown|tex|docx|pdf)$/i, '');
    return ensureUnder(root, path.resolve(root, raw));
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return path.resolve(root, `.research-suite/manuscripts/${manuscript.id}/exports/${slugify(manuscript.title, 'manuscript', 48)}-${stamp}`);
}

function renderMarkdown(compiled) {
  const parts = [`# ${compiled.title}`];
  if (compiled.subtitle) parts.push(`### ${compiled.subtitle}`);
  if (compiled.authors?.length) parts.push(compiled.authors.join(', '));
  if (compiled.venue) parts.push(`*Venue: ${compiled.venue}*`);
  if (compiled.abstract) parts.push('## Abstract', compiled.abstract);
  if (compiled.keywords?.length) parts.push(`**Keywords:** ${compiled.keywords.join(', ')}`);
  for (const section of compiled.sections) {
    if (/^abstract$/i.test(section.title.trim()) || /^(references|bibliography)$/i.test(section.title.trim())) continue;
    parts.push(`## ${section.title}`, section.content);
  }
  if (compiled.referencesResolved?.length) {
    parts.push('## References');
    const numeric = compiled.citationStyle === 'ieee' || compiled.citationStyle === 'gbt7714';
    parts.push(compiled.referencesResolved.map((reference, index) => numeric ? `${index + 1}. ${reference.formatted}` : `- ${reference.formatted}`).join('\n'));
  }
  return `${parts.filter(part => part !== undefined && part !== null && part !== '').join('\n\n')}\n`;
}

function renderLatex(compiled) {
  const lines = [
    '\\documentclass[11pt]{article}', '\\usepackage[margin=1in]{geometry}', '\\usepackage{hyperref}', '\\usepackage{amsmath}',
    `\\title{${escapeLatex(compiled.title)}}`, `\\author{${escapeLatex((compiled.authors || []).join(', '))}}`, '\\date{\\today}',
    '\\begin{document}', '\\maketitle',
  ];
  if (compiled.subtitle) lines.push(`\\begin{center}\\large ${escapeLatex(compiled.subtitle)}\\end{center}`);
  if (compiled.venue) lines.push(`\\begin{center}\\small ${escapeLatex(compiled.venue)}\\end{center}`);
  if (compiled.abstract) lines.push('\\begin{abstract}', markdownToLatex(compiled.abstract), '\\end{abstract}');
  if (compiled.keywords?.length) lines.push(`\\noindent\\textbf{Keywords:} ${escapeLatex(compiled.keywords.join(', '))}`, '');
  for (const section of compiled.sections) {
    if (/^abstract$/i.test(section.title.trim()) || /^(references|bibliography)$/i.test(section.title.trim())) continue;
    lines.push(`\\section*{${escapeLatex(section.title)}}`, markdownToLatex(section.content), '');
  }
  if (compiled.referencesResolved?.length) {
    lines.push('\\begin{thebibliography}{99}');
    for (const reference of compiled.referencesResolved) lines.push(`\\bibitem{${escapeLatex(reference.key).replace(/[{}]/g, '')}} ${escapeLatex(reference.formatted)}`);
    lines.push('\\end{thebibliography}');
  }
  lines.push('\\end{document}', '');
  return lines.join('\n');
}

function runDocxScript(request, { config = {}, signal, timeoutMs = 120000 } = {}) {
  const python = candidatePython(config);
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(python, [DOCX_SCRIPT], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } }); }
    catch (error) { reject(error); return; }
    const out = [], err = [];
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    if (signal) signal.addEventListener('abort', () => child.kill(), { once: true });
    child.stdout.on('data', chunk => out.push(chunk));
    child.stderr.on('data', chunk => { if (err.length < 60) err.push(chunk); });
    child.on('error', error => { clearTimeout(timer); reject(error); });
    child.on('close', code => {
      clearTimeout(timer);
      try {
        if (timedOut) throw Object.assign(new Error('DOCX export exceeded its time limit.'), { code: 'TIMEOUT' });
        const stdout = Buffer.concat(out).toString('utf8').trim();
        const stderr = Buffer.concat(err).toString('utf8').trim();
        if (!stdout) throw Object.assign(new Error(stderr || `DOCX export failed with exit code ${code}.`), { code: 'PYTHON_FAILED' });
        let parsed;
        try { parsed = JSON.parse(stdout); } catch { throw Object.assign(new Error(stderr || stdout || 'Invalid DOCX exporter response.'), { code: 'PYTHON_FAILED' }); }
        if (!parsed.ok) throw Object.assign(new Error(parsed.error?.message || 'DOCX export failed.'), { code: parsed.error?.code || 'DOCX_EXPORT_FAILED' });
        resolve(parsed.result);
      } catch (error) { reject(error); }
    });
    child.stdin.on('error', () => {});
    child.stdin.end(JSON.stringify(request), 'utf8');
  });
}

export async function exportManuscript(root, id, args = {}, { config = {}, signal } = {}) {
  const manuscript = await getManuscript(root, id);
  const formats = args.formats || (args.format ? [args.format] : ['markdown']);
  if (!Array.isArray(formats) || !formats.length || formats.some(format => !FORMATS.includes(format)) || new Set(formats).size !== formats.length) fail('INVALID_INPUT', `formats must be a non-empty unique list of: ${FORMATS.join(', ')}.`);
  const compiled = await compileManuscript(root, id, { style: args.style });
  const base = exportBasePath(root, manuscript, args.output);
  await mkdir(path.dirname(base), { recursive: true });
  const files = [];
  for (const format of formats) {
    if (format === 'markdown') {
      const file = `${base}.md`;
      await writeFile(file, renderMarkdown(compiled), 'utf8');
      files.push({ format, path: path.relative(root, file).replaceAll('\\', '/'), bytes: (await stat(file)).size });
    } else if (format === 'latex') {
      const file = `${base}.tex`;
      await writeFile(file, renderLatex(compiled), 'utf8');
      files.push({ format, path: path.relative(root, file).replaceAll('\\', '/'), bytes: (await stat(file)).size });
    } else if (format === 'docx') {
      const file = `${base}.docx`;
      await runDocxScript({
        output: file, title: compiled.title, subtitle: compiled.subtitle, authors: compiled.authors, abstract: compiled.abstract, keywords: compiled.keywords,
        venue: compiled.venue, sections: compiled.sections.filter(section => !/^abstract$/i.test(section.title.trim()) && !/^(references|bibliography)$/i.test(section.title.trim())),
        references: compiled.referencesResolved.map(reference => reference.formatted),
        numericReferences: compiled.citationStyle === 'ieee' || compiled.citationStyle === 'gbt7714',
      }, { config, signal });
      files.push({ format, path: path.relative(root, file).replaceAll('\\', '/'), bytes: (await stat(file)).size });
    } else {
      const file = `${base}.pdf`;
      await runDocxScript({
        format: 'pdf', output: file, title: compiled.title, subtitle: compiled.subtitle, authors: compiled.authors, abstract: compiled.abstract, keywords: compiled.keywords,
        venue: compiled.venue, sections: compiled.sections.filter(section => !/^abstract$/i.test(section.title.trim()) && !/^(references|bibliography)$/i.test(section.title.trim())),
        references: compiled.referencesResolved.map(reference => reference.formatted),
        numericReferences: compiled.citationStyle === 'ieee' || compiled.citationStyle === 'gbt7714',
      }, { config, signal });
      files.push({ format, path: path.relative(root, file).replaceAll('\\', '/'), bytes: (await stat(file)).size });
    }
  }
  const exportRecord = { id: randomId('exp'), format: formats, files, citationStyle: compiled.citationStyle, createdAt: new Date().toISOString() };
  await withFileLock(registryFile(root), async () => {
    const registry = await load(root);
    const current = locate(registry, id);
    current.exports.push(exportRecord);
    current.exports = current.exports.slice(-30);
    current.updatedAt = exportRecord.createdAt;
    await save(root, registry);
  });
  return { manuscriptId: id, citationStyle: compiled.citationStyle, wordCount: compiled.wordCount, sectionCount: compiled.sectionCount, referenceCount: compiled.referencesResolved.length, files, exportRecord };
}

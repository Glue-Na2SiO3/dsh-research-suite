import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { toBibTeX, toCslJson, toRIS, generateCiteKey } from './citations.js';
import { listCards } from './knowledge.js';
import { searchPapers, getPaper } from './paper-library.js';
import { listReproductions } from './reproduction.js';
import { ensureUnder, requireString } from './util.js';

async function loadFiltered(root, args = {}) {
  const limit = 100;
  const summaries = [];
  for (let offset = 0; offset < 5000; offset += limit) {
    const page = await searchPapers(root, { query: args.query, tag: args.tag, collection: args.collection, status: args.status, favorite: args.favorite, includeArchived: args.includeArchived === true, limit, offset });
    summaries.push(...page.papers);
    if (summaries.length >= page.total) break;
  }
  const papers = [];
  for (const summary of summaries) papers.push(await getPaper(root, summary.id));
  if (args.sort === 'year-desc') papers.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || String(b.addedAt || '').localeCompare(String(a.addedAt || '')));
  else if (args.sort === 'title') papers.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
  return papers;
}

function stamp() { return new Date().toISOString().replace(/[:.]/g, '-'); }

function markdownLibrary(papers) {
  const lines = ['# Local research library', '', `Exported: ${new Date().toISOString()}`, `Papers: ${papers.length}`, ''];
  for (const paper of papers) {
    lines.push(`## ${paper.title}`, '');
    if (paper.authors?.length) lines.push(`- Authors: ${paper.authors.join(', ')}`);
    if (paper.year) lines.push(`- Year: ${paper.year}`);
    if (paper.venue) lines.push(`- Venue: ${paper.venue}`);
    if (paper.doi) lines.push(`- DOI: ${paper.doi}`);
    if (paper.arxivId) lines.push(`- arXiv: ${paper.arxivId}`);
    if (paper.url) lines.push(`- URL: ${paper.url}`);
    lines.push(`- Status: ${paper.status || 'unread'}${paper.rating ? `; rating: ${paper.rating}/5` : ''}`);
    if (paper.tags?.length) lines.push(`- Tags: ${paper.tags.join(', ')}`);
    if (paper.abstract) lines.push('', `**Abstract:** ${paper.abstract}`, '');
    lines.push(`### Notes (${paper.notes?.length || 0})`, '');
    if (!paper.notes?.length) lines.push('_No notes._', '');
    for (const note of paper.notes || []) lines.push(`- **${note.kind || 'note'}** (${note.createdAt || 'time unknown'}): ${note.text || ''}`);
    lines.push('', `### Annotations (${paper.annotations?.length || 0})`, '');
    if (!paper.annotations?.length) lines.push('_No annotations._', '');
    for (const annotation of paper.annotations || []) lines.push(`- **Quote${annotation.page !== undefined && annotation.page !== null ? ` · p. ${annotation.page}` : ''}:** ${annotation.quote || ''}${annotation.comment ? ` — ${annotation.comment}` : ''}`);
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

function outputPath(root, args, ext) {
  const raw = args.output ? requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/') : `.research-suite/papers/exports/library-${stamp()}.${ext}`;
  const abs = path.resolve(root, raw);
  return ensureUnder(root, abs.toLowerCase().endsWith(`.${ext}`) ? abs : `${abs}.${ext}`);
}

export async function exportLibrary(root, args = {}) {
  const format = args.format || 'bibtex';
  if (!['bibtex', 'csljson', 'ris', 'markdown', 'json'].includes(format)) fail('INVALID_INPUT', 'format must be bibtex, csljson, ris, markdown or json.');
  const papers = await loadFiltered(root, args);
  if (!papers.length) fail('NOT_FOUND', 'No local papers match the export filters.');
  if (papers.length > 2000) fail('INVALID_INPUT', 'At most 2000 papers can be exported in one file.');
  let content, ext;
  if (format === 'bibtex') {
    ext = 'bib'; const occupied = new Set();
    content = `${papers.map(paper => { const key = generateCiteKey(paper, occupied); occupied.add(key); return toBibTeX(paper, { key }); }).join('\n\n')}\n`;
  } else if (format === 'csljson') {
    ext = 'json'; content = `${JSON.stringify(papers.map(paper => toCslJson(paper)), null, 2)}\n`;
  } else if (format === 'ris') {
    ext = 'ris'; content = papers.map(paper => toRIS(paper).trimEnd()).join('\n\n') + '\n';
  } else if (format === 'json') {
    ext = 'json'; content = `${JSON.stringify({ exportedAt: new Date().toISOString(), count: papers.length, papers }, null, 2)}\n`;
  } else {
    ext = 'md'; content = markdownLibrary(papers);
  }
  const abs = outputPath(root, args, ext); await mkdir(path.dirname(abs), { recursive: true }); await writeFile(abs, content, 'utf8');
  return { format, count: papers.length, path: path.relative(root, abs).replaceAll('\\', '/'), bytes: Buffer.byteLength(content, 'utf8'), note: 'Export includes local library metadata and (for Markdown/JSON) saved notes/annotations. Verify source metadata before submission.' };
}

function csvCell(value) { const text = value === undefined || value === null ? '' : String(value); return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text; }
function firstText(value, max = 300) { return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max); }

export async function buildReadingMatrix(root, args = {}) {
  const format = args.format || 'markdown';
  if (!['markdown', 'csv', 'json'].includes(format)) fail('INVALID_INPUT', 'format must be markdown, csv or json.');
  const [papers, cardsResult, reproductions] = await Promise.all([loadFiltered(root, args), listCards(root, { limit: 500 }), listReproductions(root, { limit: 200 })]);
  const cards = cardsResult.cards; const allCards = cards.length === cardsResult.total ? cards : (await listCards(root, { limit: 500 })).cards;
  const allReproductions = reproductions.total <= reproductions.reproductions.length ? reproductions.reproductions : (await listReproductions(root, { limit: 200 })).reproductions;
  const rows = papers.map(paper => {
    const linked = allCards.filter(card => card.paperIds.includes(paper.id));
    const textOf = card => `${card.title}${card.summary ? ` — ${card.summary}` : card.question ? ` — ${card.question}` : ''}`;
    const limitations = linked.filter(card => card.tags.some(tag => /limit|limitation|局限|不足/i.test(tag)) || /limit|limitation|局限/i.test(`${card.title} ${card.summary}`));
    const repros = allReproductions.filter(item => item.paperId === paper.id);
    return {
      id: paper.id, title: paper.title, authors: (paper.authors || []).join('; '), year: paper.year || '', venue: paper.venue || '', doi: paper.doi || '', status: paper.status || '', rating: paper.rating || 0, tags: (paper.tags || []).join('; '),
      researchQuestion: linked.filter(card => card.type === 'question').map(textOf).join(' | '), methods: linked.filter(card => card.type === 'method').map(textOf).join(' | '), findings: linked.filter(card => card.type === 'finding').map(textOf).join(' | '),
      limitations: limitations.map(textOf).join(' | '), notes: (paper.notes || []).map(note => note.text).filter(Boolean).map(text => firstText(text)).join(' | '), annotations: (paper.annotations || []).length,
      reproducibility: repros.map(item => `${item.title} [${item.status}]`).join(' | '), reproductions: repros.length,
    };
  });
  const columns = ['id', 'title', 'authors', 'year', 'venue', 'doi', 'status', 'rating', 'tags', 'researchQuestion', 'methods', 'findings', 'limitations', 'notes', 'annotations', 'reproducibility'];
  let content, ext;
  if (format === 'json') { ext = 'json'; content = `${JSON.stringify({ generatedAt: new Date().toISOString(), count: rows.length, columns, rows, caveat: 'Derived from local metadata, notes, knowledge cards and reproduction records; empty cells mean no recorded information, not absence of the property.' }, null, 2)}\n`; }
  else if (format === 'csv') { ext = 'csv'; content = `${columns.map(csvCell).join(',')}\n${rows.map(row => columns.map(column => csvCell(row[column])).join(',')).join('\n')}\n`; }
  else { ext = 'md'; content = `# Reading matrix\n\nGenerated: ${new Date().toISOString()}\n\n| ${columns.join(' | ')} |\n| ${columns.map(() => '---').join(' | ')} |\n${rows.map(row => `| ${columns.map(column => String(row[column] ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ')} |`).join('\n')}\n\n_Derived from local metadata, notes, knowledge cards and reproduction records; empty cells mean no recorded information._\n`; }
  const raw = args.output ? requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/') : `.research-suite/papers/exports/reading-matrix-${stamp()}.${ext}`;
  const abs = path.resolve(root, raw); const fixed = ensureUnder(root, abs.toLowerCase().endsWith(`.${ext}`) ? abs : `${abs}.${ext}`);
  await mkdir(path.dirname(fixed), { recursive: true }); await writeFile(fixed, content, 'utf8');
  return { format, count: rows.length, columns, rows, path: path.relative(root, fixed).replaceAll('\\', '/'), bytes: Buffer.byteLength(content, 'utf8'), caveat: 'Derived from local metadata, notes, knowledge cards and reproduction records; empty cells mean no recorded information, not absence of the property.' };
}

import { fail } from './errors.js';
import { asciiFold, normalizeTitleKey, oneLine } from './util.js';

const STOP_WORDS = new Set(['a', 'an', 'the', 'on', 'of', 'in', 'for', 'to', 'and', 'or', 'with', 'from', 'by', 'using', 'via', 'towards', 'toward']);

function first(value) {
  return Array.isArray(value) ? value[0] : value;
}

function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function authorNames(paper) {
  return Array.isArray(paper?.authors) ? paper.authors.map(name => typeof name === 'string' ? name : name?.name || [name?.given, name?.family].filter(Boolean).join(' ')).map(clean).filter(Boolean) : [];
}

export function splitAuthor(name) {
  const parts = clean(name).split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { family: parts[0] || '', given: '' };
  return { family: parts[parts.length - 1], given: parts.slice(0, -1).join(' ') };
}

function initials(given) {
  return clean(given).split(/[\s-]+/).filter(Boolean).map(part => `${part[0].toUpperCase()}.`).join(' ');
}

function authorFamilyNames(paper) {
  return authorNames(paper).map(splitAuthor);
}

export function generateCiteKey(paper, occupied = new Set()) {
  const authors = authorFamilyNames(paper);
  const firstFamily = asciiFold(authors[0]?.family || 'anon').replace(/[^a-z0-9]/g, '') || 'anon';
  const year = Number.isInteger(paper?.year) ? String(paper.year) : 'nd';
  const words = normalizeTitleKey(paper?.title || '').split(' ').filter(word => word && !STOP_WORDS.has(word));
  const titleWord = (words[0] || 'untitled').replace(/[^a-z0-9]/g, '') || 'untitled';
  const base = `${firstFamily}${year}${titleWord}`;
  let key = base;
  let suffix = 1;
  while (occupied.has(key.toLowerCase())) {
    suffix += 1;
    key = `${base}${suffix}`;
  }
  return key;
}

function requireBibliographyFields(paper, fields) {
  if (!paper || typeof paper !== 'object' || Array.isArray(paper)) fail('INVALID_INPUT', 'paper must be an object.');
  for (const field of fields) {
    if (!paper[field] || (Array.isArray(paper[field]) && paper[field].length === 0)) fail('INVALID_INPUT', `paper.${field} is required for this citation format.`);
  }
}

function escapedBib(value) {
  return String(value ?? '').replace(/\\/g, '\\textbackslash{}').replace(/([{}%&_#$])/g, '\\$1');
}

function bibField(name, value) {
  if (value === undefined || value === null || value === '') return undefined;
  return `  ${name} = {${escapedBib(value)}}`;
}

export function toBibTeX(paper, { key } = {}) {
  requireBibliographyFields(paper, ['title']);
  const authors = authorNames(paper);
  const type = paper.arxivId && !paper.doi && !paper.venue ? 'misc' : paper.type === 'book' ? 'book' : paper.type === 'conference' ? 'inproceedings' : 'article';
  const fields = [
    bibField('title', clean(paper.title)),
    authors.length ? `  author = {${authors.map(escapedBib).join(' and ')}}` : undefined,
    bibField('year', paper.year),
    paper.venue ? bibField(type === 'inproceedings' ? 'booktitle' : 'journal', paper.venue) : undefined,
    bibField('volume', paper.volume),
    bibField('number', paper.issue),
    bibField('pages', paper.pages),
    bibField('publisher', paper.publisher),
    bibField('doi', paper.doi),
    bibField('url', paper.url),
    paper.arxivId ? bibField('eprint', paper.arxivId) : undefined,
    paper.arxivId ? '  archivePrefix = {arXiv}' : undefined,
  ].filter(Boolean);
  const citeKey = key || generateCiteKey(paper);
  return `@${type}{${citeKey},\n${fields.join(',\n')}\n}`;
}

export function toRIS(paper) {
  requireBibliographyFields(paper, ['title']);
  const type = paper.type === 'book' ? 'BOOK' : paper.type === 'conference' ? 'CONF' : 'JOUR';
  const lines = [`TY  - ${type}`, `TI  - ${clean(paper.title)}`];
  for (const name of authorNames(paper)) lines.push(`AU  - ${name}`);
  if (paper.year) lines.push(`PY  - ${paper.year}`);
  if (paper.venue) lines.push(`T2  - ${clean(paper.venue)}`);
  if (paper.volume) lines.push(`VL  - ${paper.volume}`);
  if (paper.issue) lines.push(`IS  - ${paper.issue}`);
  const pages = pagesRange(paper.pages);
  if (pages.start) lines.push(`SP  - ${pages.start}`);
  if (pages.end) lines.push(`EP  - ${pages.end}`);
  if (paper.publisher) lines.push(`PB  - ${paper.publisher}`);
  if (paper.doi) lines.push(`DO  - ${paper.doi}`);
  if (paper.url) lines.push(`UR  - ${paper.url}`);
  if (paper.abstract) lines.push(`AB  - ${clean(paper.abstract)}`);
  lines.push('ER  - ');
  return `${lines.join('\n')}\n`;
}

export function toCslJson(paper) {
  requireBibliographyFields(paper, ['title']);
  const type = paper.type === 'book' ? 'book' : paper.type === 'conference' ? 'paper-conference' : 'article-journal';
  return {
    id: paper.doi || paper.arxivId || paper.id || generateCiteKey(paper),
    type,
    title: clean(paper.title),
    author: authorFamilyNames(paper).map(author => ({ family: author.family, given: author.given })),
    issued: paper.year ? { 'date-parts': [[paper.year]] } : undefined,
    'container-title': paper.venue || undefined,
    volume: paper.volume || undefined,
    issue: paper.issue || undefined,
    page: paper.pages || undefined,
    DOI: paper.doi || undefined,
    URL: paper.url || undefined,
    publisher: paper.publisher || undefined,
  };
}

function pagesRange(pages) {
  const raw = clean(pages).replace(/[–—]/g, '-').replace(/-{2,}/g, '-').replace(/\s*-\s*/g, '-');
  const match = /^(\S+?)\s*-\s*(\S+)$/.exec(raw);
  if (match) return { start: match[1], end: match[2], display: `${match[1]}–${match[2]}` };
  return { start: raw, end: '', display: raw };
}

function apaAuthors(paper) {
  const names = authorFamilyNames(paper).map(({ family, given }) => [family, initials(given)].filter(Boolean).join(', ')).filter(Boolean);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]}, & ${names[1]}`;
  if (names.length > 20) return `${names.slice(0, 19).join(', ')}, ... ${names[names.length - 1]}`;
  return `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;
}

function ieeeAuthors(paper) {
  const names = authorFamilyNames(paper).map(({ family, given }) => [initials(given), family].filter(Boolean).join(' ')).filter(Boolean);
  if (names.length <= 6) return names.length <= 1 ? (names[0] || '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `${names.slice(0, 3).join(', ')} et al.`;
}

function gbtAuthors(paper) {
  const names = authorFamilyNames(paper).slice(0, 3).map(({ family, given }) => `${family.toUpperCase()} ${initials(given).replace(/\./g, '').replace(/\s+/g, ' ')}`.trim());
  return names.length === 3 && authorNames(paper).length > 3 ? `${names.join(', ')}, et al.` : names.join(', ');
}

function citationCore(paper) {
  const pages = pagesRange(paper.pages);
  return {
    title: clean(paper.title),
    venue: clean(paper.venue),
    pages,
    volume: clean(paper.volume),
    issue: clean(paper.issue),
    doi: clean(paper.doi),
    url: clean(paper.url || (paper.doi ? `https://doi.org/${paper.doi}` : '')),
  };
}

export function formatCitation(paper, style = 'apa') {
  requireBibliographyFields(paper, ['title']);
  const normalized = String(style).toLowerCase();
  const core = citationCore(paper);
  const year = Number.isInteger(paper.year) ? paper.year : 'n.d.';
  const authors = authorNames(paper);
  if (normalized === 'bibtex') return toBibTeX(paper);
  if (normalized === 'ris') return toRIS(paper);
  if (normalized === 'csljson' || normalized === 'csl-json') return JSON.stringify(toCslJson(paper), null, 2);
  if (normalized === 'apa') {
    const author = apaAuthors(paper);
    const volume = core.volume ? `${core.volume}${core.issue ? `(${core.issue})` : ''}` : '';
    return [author, `(${year}).`, `${core.title}.`, core.venue ? `${core.venue}${volume ? `, ${volume}` : ''}${core.pages.display ? `, ${core.pages.display}` : ''}.` : '', core.doi ? `https://doi.org/${core.doi}` : core.url].filter(Boolean).join(' ');
  }
  if (normalized === 'ieee') {
    const author = ieeeAuthors(paper);
    const details = [core.venue, core.volume ? `vol. ${core.volume}` : '', core.issue ? `no. ${core.issue}` : '', core.pages.display ? `pp. ${core.pages.display}` : '', year].filter(Boolean).join(', ');
    return `${author ? `${author}, ` : ''}"${core.title}," ${details}${core.doi ? `, doi: ${core.doi}` : core.url ? `, [Online]. Available: ${core.url}` : ''}.`;
  }
  if (normalized === 'gbt7714' || normalized === 'gb-t-7714') {
    const author = gbtAuthors(paper);
    const authorText = author.replace(/\.$/, '');
    return `${authorText ? `${authorText}. ` : ''}${core.title}[J]. ${core.venue}${core.volume ? `, ${year}, ${core.volume}${core.issue ? `(${core.issue})` : ''}` : `, ${year}`}${core.pages.display ? `: ${core.pages.display}` : ''}.${core.doi ? ` DOI: ${core.doi}.` : ''}`.replace(/\s+/g, ' ').trim();
  }
  if (normalized === 'mla') {
    const firstAuthor = authorFamilyNames(paper)[0];
    let author = '';
    if (firstAuthor) {
      author = [firstAuthor.family, firstAuthor.given].filter(Boolean).join(', ');
      if (authors.length === 2) {
        const second = splitAuthor(authors[1]);
        author += `, and ${[second.given, second.family].filter(Boolean).join(' ')}`;
      } else if (authors.length > 2) author += ', et al.';
    }
    const details = [core.venue, core.volume ? `vol. ${core.volume}` : '', core.issue ? `no. ${core.issue}` : '', year, core.pages.display ? `pp. ${core.pages.display}` : ''].filter(Boolean).join(', ');
    return `${author ? `${author.endsWith('.') ? author : `${author}.`} ` : ''}"${core.title}." ${details}.${core.doi ? ` https://doi.org/${core.doi}` : core.url ? ` ${core.url}` : ''}`.trim();
  }
  if (normalized === 'chicago') {
    const firstAuthor = authorFamilyNames(paper)[0];
    let author = '';
    if (firstAuthor) {
      author = [firstAuthor.family, firstAuthor.given].filter(Boolean).join(', ');
      for (const item of authorFamilyNames(paper).slice(1)) {
        const givenFamily = [item.given, item.family].filter(Boolean).join(' ');
        author += `, and ${givenFamily}`;
      }
    }
    return `${author ? `${author}. ` : ''}"${core.title}." ${core.venue || ''}${core.volume ? ` ${core.volume}` : ''}${core.issue ? `, no. ${core.issue}` : ''} (${year})${core.pages.display ? `: ${core.pages.display}` : ''}.${core.doi ? ` https://doi.org/${core.doi}` : core.url ? ` ${core.url}` : ''}`.replace(/\s+/g, ' ').trim();
  }
  fail('INVALID_INPUT', 'style must be one of: apa, ieee, gbt7714, mla, chicago, bibtex, ris, csljson.');
}

function skipSpace(text, index) {
  while (index < text.length && /\s/.test(text[index])) index += 1;
  while (text[index] === '%') {
    index = text.indexOf('\n', index);
    if (index < 0) return text.length;
    index += 1;
    while (index < text.length && /\s/.test(text[index])) index += 1;
  }
  return index;
}

function readBraced(text, index) {
  let depth = 0;
  let out = '';
  for (let i = index; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '\\') {
      out += ch + (text[i + 1] ?? '');
      i += 1;
      continue;
    }
    if (ch === '{') {
      depth += 1;
      if (depth > 1) out += ch;
      continue;
    }
    if (ch === '}') {
      depth -= 1;
      if (depth === 0) return { value: out.trim(), end: i + 1 };
      out += ch;
      continue;
    }
    out += ch;
  }
  fail('INVALID_BIBTEX', 'Unclosed brace in BibTeX entry.');
}

function readQuoted(text, index) {
  let out = '';
  for (let i = index + 1; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '\\') {
      out += ch + (text[i + 1] ?? '');
      i += 1;
      continue;
    }
    if (ch === '"') return { value: out.trim(), end: i + 1 };
    out += ch;
  }
  fail('INVALID_BIBTEX', 'Unclosed quote in BibTeX entry.');
}

function skipEntry(text, index, open) {
  const close = open === '{' ? '}' : ')';
  let depth = 1;
  for (let i = index + 1; i < text.length; i += 1) {
    if (text[i] === '\\') { i += 1; continue; }
    if (text[i] === open) depth += 1;
    else if (text[i] === close) {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  fail('INVALID_BIBTEX', 'Unclosed BibTeX entry.');
}

/** Small purpose-built BibTeX parser (nested braces and quoted values supported). */
export function parseBibTeX(text) {
  if (typeof text !== 'string') fail('INVALID_INPUT', 'BibTeX content must be a string.');
  const entries = [];
  let index = 0;
  while (index < text.length) {
    index = skipSpace(text, index);
    if (index >= text.length) break;
    if (text[index] !== '@') fail('INVALID_BIBTEX', `Expected '@' at character ${index}.`);
    const typeMatch = /^@\s*([A-Za-z]+)\s*([{(])/.exec(text.slice(index));
    if (!typeMatch) fail('INVALID_BIBTEX', `Malformed entry header at character ${index}.`);
    const type = typeMatch[1].toLowerCase();
    const open = typeMatch[2];
    const close = open === '{' ? '}' : ')';
    const afterHeader = index + typeMatch[0].length;
    if (['comment', 'preamble', 'string'].includes(type)) {
      index = skipEntry(text, afterHeader - 1, open);
      continue;
    }
    let cursor = afterHeader;
    const keyStart = cursor;
    while (cursor < text.length && text[cursor] !== ',' && text[cursor] !== close) cursor += 1;
    const key = text.slice(keyStart, cursor).trim();
    if (!key) fail('INVALID_BIBTEX', `Entry @${type} has no citation key.`);
    if (/[\s{}()]/.test(key)) fail('INVALID_BIBTEX', `Entry @${type} has an invalid citation key.`);
    if (text[cursor] === close) {
      entries.push({ type, key, fields: {} });
      index = cursor + 1;
      continue;
    }
    cursor += 1;
    const fields = {};
    let closed = false;
    while (cursor < text.length) {
      cursor = skipSpace(text, cursor);
      while (cursor < text.length && text[cursor] === ',') { cursor += 1; cursor = skipSpace(text, cursor); }
      if (text[cursor] === close) { cursor += 1; closed = true; break; }
      const nameMatch = /^([A-Za-z][A-Za-z0-9_-]*)\s*=/.exec(text.slice(cursor));
      if (!nameMatch) fail('INVALID_BIBTEX', `Expected a field name at character ${cursor} in @${type}{${key}}.`);
      const name = nameMatch[1].toLowerCase();
      cursor += nameMatch[0].length;
      cursor = skipSpace(text, cursor);
      let value;
      if (text[cursor] === '{') ({ value, end: cursor } = readBraced(text, cursor));
      else if (text[cursor] === '"') ({ value, end: cursor } = readQuoted(text, cursor));
      else {
        const start = cursor;
        while (cursor < text.length && text[cursor] !== ',' && text[cursor] !== close) cursor += 1;
        value = text.slice(start, cursor).trim();
      }
      fields[name] = value;
    }
    if (!closed) fail('INVALID_BIBTEX', `Entry @${type}{${key}} is missing its closing '${close}'.`);
    entries.push({ type, key, fields });
    index = cursor;
  }
  return entries;
}

export function bibEntryToPaper(entry) {
  const fields = entry.fields || {};
  const names = String(fields.author || fields.editor || '').split(/\s+and\s+/i).map(name => name.replace(/[{}]/g, '').trim()).filter(Boolean);
  return {
    id: fields.doi ? `doi:${fields.doi}` : fields.eprint ? `arXiv:${fields.eprint}` : entry.key,
    title: String(fields.title || entry.key).replace(/[{}]/g, ''),
    authors: names,
    year: /^\d{4}/.test(String(fields.year || fields.date || '')) ? Number(String(fields.year || fields.date).slice(0, 4)) : null,
    venue: fields.journal || fields.booktitle || fields.publisher || '',
    volume: fields.volume || '',
    issue: fields.number || '',
    pages: fields.pages || '',
    doi: fields.doi || '',
    url: fields.url || '',
    arxivId: fields.eprint || fields.archiveprefix && fields.eprint ? fields.eprint : undefined,
    abstract: fields.abstract || '',
    type: entry.type,
  };
}

export function renderBibEntry(entry) {
  const fields = Object.entries(entry.fields || {}).filter(([, value]) => value !== '').map(([name, value]) => `  ${name} = {${value}}`);
  return `@${entry.type}{${entry.key},\n${fields.join(',\n')}\n}`;
}

export function entriesToBibTeX(entries) {
  return `${entries.map(renderBibEntry).join('\n\n')}\n`;
}

export function similarity(a, b) {
  const left = new Set(normalizeTitleKey(a).split(' ').filter(Boolean));
  const right = new Set(normalizeTitleKey(b).split(' ').filter(Boolean));
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  for (const token of left) if (right.has(token)) overlap += 1;
  return overlap / Math.max(left.size, right.size);
}

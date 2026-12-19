import path from 'node:path';
import { fail } from './errors.js';
import { readJsonFile, withFileLock, writeJsonFile } from './store.js';
import {
  bibEntryToPaper,
  entriesToBibTeX,
  formatCitation,
  generateCiteKey,
  parseBibTeX,
  similarity,
  toBibTeX,
} from './citations.js';
import { oneLine, normalizeTitleKey, requireString } from './util.js';

function libraryFile(root) {
  return path.join(root, '.research-suite', 'library.json');
}

function emptyLibrary() {
  return { version: 1, updatedAt: null, entries: [] };
}

async function loadLibrary(root) {
  const data = await readJsonFile(libraryFile(root), emptyLibrary);
  if (!data || !Array.isArray(data.entries)) fail('STORE_CORRUPT', 'library.json must contain an entries array.');
  return data;
}

async function saveLibrary(root, library) {
  library.version = 1;
  library.updatedAt = new Date().toISOString();
  await writeJsonFile(libraryFile(root), library);
}

function doiOfEntry(entry) {
  return String(entry?.fields?.doi || '').toLowerCase();
}

export async function listBibliography(root) {
  const library = await loadLibrary(root);
  return library.entries.map(entry => ({ ...entry, paper: bibEntryToPaper(entry) }));
}

export async function searchBibliography(root, query, { limit = 20 } = {}) {
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const library = await loadLibrary(root);
  const matches = [];
  for (const entry of library.entries) {
    const haystack = [entry.key, entry.type, ...Object.values(entry.fields || {})].join(' ').toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
    if (terms.length === 0 || score > 0) matches.push({ entry, score });
  }
  return matches.sort((a, b) => b.score - a.score).slice(0, limit).map(item => item.entry);
}

function entryFromPaper(paper, key) {
  const [entry] = parseBibTeX(toBibTeX(paper, { key }));
  return entry;
}

export async function addPaperToBibliography(root, paper, { key, overwrite = false } = {}) {
  if (!paper || typeof paper.title !== 'string' || !paper.title.trim()) fail('INVALID_INPUT', 'paper.title is required.');
  const file = libraryFile(root);
  return withFileLock(file, async () => {
    const library = await loadLibrary(root);
    const occupied = new Set(library.entries.map(entry => entry.key.toLowerCase()));
    let finalKey = key || generateCiteKey(paper, occupied);
    if (overwrite && occupied.has(finalKey.toLowerCase())) {
      library.entries = library.entries.filter(entry => entry.key.toLowerCase() !== finalKey.toLowerCase());
      occupied.delete(finalKey.toLowerCase());
    }
    while (occupied.has(finalKey.toLowerCase())) finalKey = generateCiteKey(paper, occupied);
    const entry = entryFromPaper(paper, finalKey);
    const now = new Date().toISOString();
    library.entries.push({ ...entry, addedAt: now, updatedAt: now });
    await saveLibrary(root, library);
    return { key: finalKey, entry, total: library.entries.length };
  });
}

function entriesFromInput(content, format) {
  if (typeof content !== 'string' || !content.trim()) fail('INVALID_INPUT', 'content must be non-empty text.');
  if (format === 'bibtex' || (format === undefined && content.trimStart().startsWith('@'))) return parseBibTeX(content);
  let data;
  try {
    data = JSON.parse(content);
  } catch (error) {
    fail('INVALID_INPUT', 'content must be BibTeX (@entry{...}) or valid JSON.', { cause: error });
  }
  const list = Array.isArray(data) ? data : [data];
  return list.map((item, index) => {
    if (item && typeof item === 'object' && typeof item.key === 'string' && item.fields && typeof item.fields === 'object') {
      return { type: String(item.type || 'misc').toLowerCase(), key: item.key, fields: Object.fromEntries(Object.entries(item.fields).map(([name, value]) => [name.toLowerCase(), String(value)])) };
    }
    if (item && typeof item === 'object' && typeof item.title === 'string') {
      const [entry] = parseBibTeX(toBibTeX(item, { key: item.key || generateCiteKey(item) }));
      if (item.key) entry.key = item.key;
      return entry;
    }
    fail('INVALID_INPUT', `JSON import item ${index} is neither a paper nor a BibTeX entry object.`);
  });
}

export async function importBibliography(root, content, { format, overwrite = false } = {}) {
  const incoming = entriesFromInput(content, format);
  const file = libraryFile(root);
  return withFileLock(file, async () => {
    const library = await loadLibrary(root);
    const now = new Date().toISOString();
    let added = 0;
    let updated = 0;
    let skipped = 0;
    for (const entry of incoming) {
      const index = library.entries.findIndex(existing => existing.key.toLowerCase() === entry.key.toLowerCase());
      const doi = doiOfEntry(entry);
      const sameDoiIndex = doi ? library.entries.findIndex(existing => doiOfEntry(existing) === doi) : -1;
      if (index >= 0) {
        if (overwrite) {
          library.entries[index] = { ...entry, addedAt: library.entries[index].addedAt || now, updatedAt: now };
          updated += 1;
        } else skipped += 1;
      } else if (sameDoiIndex >= 0 && !overwrite) {
        skipped += 1;
      } else {
        const occupied = new Set(library.entries.map(existing => existing.key.toLowerCase()));
        let key = entry.key;
        let suffix = occupied.size + 1;
        while (occupied.has(key.toLowerCase())) {
          key = `${entry.key}_${suffix}`;
          suffix += 1;
        }
        occupied.add(key.toLowerCase());
        library.entries.push({ ...entry, key, addedAt: now, updatedAt: now });
        added += 1;
      }
    }
    await saveLibrary(root, library);
    return { added, updated, skipped, total: library.entries.length };
  });
}

export async function removeFromBibliography(root, key) {
  const file = libraryFile(root);
  return withFileLock(file, async () => {
    const library = await loadLibrary(root);
    const before = library.entries.length;
    library.entries = library.entries.filter(entry => entry.key !== key);
    if (library.entries.length === before) return { removed: false, total: before };
    await saveLibrary(root, library);
    return { removed: true, total: library.entries.length };
  });
}

function mergeEntry(primary, secondary) {
  return {
    ...primary,
    fields: { ...secondary.fields, ...primary.fields },
    updatedAt: new Date().toISOString(),
  };
}

export async function dedupeBibliography(root) {
  const file = libraryFile(root);
  return withFileLock(file, async () => {
    const library = await loadLibrary(root);
    const kept = [];
    let removed = 0;
    for (const entry of library.entries) {
      const doi = doiOfEntry(entry);
      const titleKey = normalizeTitleKey(bibEntryToPaper(entry).title);
      const match = kept.findIndex(existing => (doi && doiOfEntry(existing) === doi) || (titleKey.length >= 12 && normalizeTitleKey(bibEntryToPaper(existing).title) === titleKey) || (titleKey.length >= 24 && similarity(bibEntryToPaper(existing).title, bibEntryToPaper(entry).title) >= 0.94));
      if (match >= 0) {
        kept[match] = mergeEntry(kept[match], entry);
        removed += 1;
      } else kept.push(entry);
    }
    if (removed > 0) {
      library.entries = kept;
      await saveLibrary(root, library);
    }
    return { removed, total: kept.length };
  });
}

export async function exportBibliography(root, format = 'bibtex') {
  const library = await loadLibrary(root);
  if (format === 'bibtex') return { format, content: entriesToBibTeX(library.entries), count: library.entries.length };
  if (format === 'json') return { format, content: JSON.stringify(library.entries, null, 2), count: library.entries.length };
  if (format === 'csljson') return { format, content: JSON.stringify(library.entries.map(entry => JSON.parse(formatCitation(bibEntryToPaper(entry), 'csljson'))), null, 2), count: library.entries.length };
  fail('INVALID_INPUT', 'format must be bibtex, json, or csljson.');
}

export function formatStoredEntry(entry, style = 'apa') {
  return formatCitation(bibEntryToPaper(entry), style);
}

export function summarizeEntry(entry) {
  const paper = bibEntryToPaper(entry);
  return `${entry.key} — ${oneLine(paper.title, 110)}${paper.year ? ` (${paper.year})` : ''}`;
}

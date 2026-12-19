import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { normalizeArxivId, normalizeDoi } from './literature.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import {
  cleanText,
  normalizeTitleKey,
  oneLine,
  optionalBoolean,
  optionalInteger,
  optionalString,
  randomId,
  requireString,
  slugify,
  stringArray,
  toArray,
} from './util.js';

const STATUSES = Object.freeze(['unread', 'reading', 'read', 'archived']);
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

function optionalText(value, field, max) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim();
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} character(s).`);
  return text;
}

export function paperPaths(root) {
  const dir = storeDir(root, 'papers');
  return { dir, file: path.join(dir, 'library.json'), files: path.join(dir, 'files'), texts: path.join(dir, 'text') };
}

function emptyLibrary() {
  return { version: 1, updatedAt: null, collections: [], papers: [] };
}

async function load(root) {
  const data = await readJsonFile(paperPaths(root).file, emptyLibrary);
  if (!data || !Array.isArray(data.papers) || !Array.isArray(data.collections)) {
    fail('STORE_CORRUPT', '.research-suite/papers/library.json must contain collections[] and papers[].');
  }
  return data;
}

async function save(root, library) {
  library.version = 1;
  library.updatedAt = new Date().toISOString();
  await writeJsonFile(paperPaths(root).file, library);
}

function paperIdFor({ doi, arxivId, title }) {
  const normalizedDoi = normalizeDoi(doi);
  if (normalizedDoi) return `doi:${normalizedDoi}`;
  const normalizedArxiv = normalizeArxivId(arxivId);
  if (normalizedArxiv) return `arxiv:${normalizedArxiv}`;
  const titleKey = normalizeTitleKey(title);
  return `paper:${slugify(titleKey || title, 'paper', 52)}-${Math.abs(hashTitle(titleKey || title)).toString(16).slice(0, 8)}`;
}

function hashTitle(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash;
}

function normalizeAuthors(value) {
  const list = toArray(value).map(author => typeof author === 'string' ? author : author?.name).filter(Boolean);
  return list.map(author => requireString(author, 'paper.authors[]', { max: 300 })).slice(0, 200);
}

function assertStatus(value) {
  if (!STATUSES.includes(value)) fail('INVALID_INPUT', `status must be one of: ${STATUSES.join(', ')}.`);
  return value;
}

function normalizeYear(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const year = Number(value);
  if (!Number.isInteger(year) || year < 0 || year > 3000) fail('INVALID_INPUT', 'year must be an integer from 0 to 3000.');
  return year;
}

function normalizedCollections(library, value) {
  if (value === undefined) return undefined;
  return stringArray(value, 'paper.collections', { max: 50, unique: true }).map(key => {
    if (!library.collections.some(collection => collection.id === key)) fail('NOT_FOUND', `Unknown collection: ${key}. Create it first with action=collection_create.`);
    return key;
  });
}

function normalizePaperInput(library, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('INVALID_INPUT', 'paper must be an object.');
  const title = requireString(input.title, 'paper.title', { max: 1000 });
  const doi = normalizeDoi(input.doi);
  const arxivId = normalizeArxivId(input.arxivId || input.arxiv || input.eprint);
  const paper = {
    id: paperIdFor({ doi, arxivId, title }),
    title: cleanText(title),
    authors: normalizeAuthors(input.authors),
    year: normalizeYear(input.year),
    venue: cleanText(optionalText(input.venue, 'paper.venue', 500)),
    abstract: cleanText(optionalText(input.abstract, 'paper.abstract', 100000)),
    doi: doi || '',
    arxivId: arxivId || '',
    url: optionalText(input.url, 'paper.url', 2000),
    openAccessUrl: optionalText(input.openAccessUrl, 'paper.openAccessUrl', 2000),
    tags: [...new Set(toArray(input.tags).map(tag => requireString(String(tag), 'paper.tags[]', { max: 80 })))],
    collections: normalizedCollections(library, input.collections) || [],
    status: input.status === undefined ? 'unread' : assertStatus(input.status),
    favorite: optionalBoolean(input.favorite, 'paper.favorite', { default: false }),
    rating: optionalInteger(input.rating, 'paper.rating', { min: 0, max: 5, default: 0 }),
    notes: [],
    annotations: [],
    attachments: [],
    addedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return paper;
}

function findDuplicate(library, paper) {
  if (paper.doi) {
    const doi = paper.doi.toLowerCase();
    const byDoi = library.papers.find(item => (item.doi || '').toLowerCase() === doi);
    if (byDoi) return byDoi;
  }
  if (paper.arxivId) {
    const byArxiv = library.papers.find(item => (item.arxivId || '').toLowerCase() === paper.arxivId.toLowerCase());
    if (byArxiv) return byArxiv;
  }
  const titleKey = normalizeTitleKey(paper.title);
  return library.papers.find(item => titleKey && normalizeTitleKey(item.title) === titleKey);
}

function mergeInto(existing, incoming) {
  for (const field of ['title', 'authors', 'year', 'venue', 'abstract', 'doi', 'arxivId', 'url', 'openAccessUrl', 'status', 'favorite', 'rating']) {
    if (incoming[field] === undefined || incoming[field] === '' || incoming[field] === null) continue;
    if (field === 'tags' || field === 'collections') continue;
    if (field === 'authors' && Array.isArray(existing.authors) && existing.authors.length) continue;
    if (field === 'title' && existing.title) continue;
    if (field === 'status' && incoming.status === 'unread' && existing.status) continue;
    existing[field] = incoming[field];
  }
  existing.tags = [...new Set([...(existing.tags || []), ...(incoming.tags || [])])];
  existing.collections = [...new Set([...(existing.collections || []), ...(incoming.collections || [])])];
  existing.updatedAt = new Date().toISOString();
}

export async function addPaper(root, input) {
  const file = paperPaths(root).file;
  return withFileLock(file, async () => {
    const library = await load(root);
    const incoming = normalizePaperInput(library, input);
    const existing = findDuplicate(library, incoming);
    if (existing) {
      mergeInto(existing, incoming);
      await save(root, library);
      return { created: false, merged: true, paper: existing, total: library.papers.length };
    }
    library.papers.push(incoming);
    await save(root, library);
    return { created: true, merged: false, paper: incoming, total: library.papers.length };
  });
}

export async function getPaper(root, id) {
  const library = await load(root);
  const paper = library.papers.find(item => item.id === id);
  if (!paper) fail('NOT_FOUND', `No local paper with id ${JSON.stringify(id)}.`);
  return paper;
}

async function readCachedText(root, paper) {
  if (!paper.textFile) return '';
  try {
    const text = await readFile(path.resolve(root, paper.textFile), 'utf8');
    return text.length > 1_500_000 ? text.slice(0, 1_500_000) : text;
  } catch { return ''; }
}

export async function searchPapers(root, options = {}) {
  const library = await load(root);
  const terms = String(options.query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const tag = options.tag ? String(options.tag).toLowerCase() : undefined;
  const collection = options.collection;
  const status = options.status;
  const favorite = options.favorite;
  const limit = optionalInteger(options.limit, 'limit', { min: 1, max: 100, default: 20 });
  const offset = optionalInteger(options.offset, 'offset', { min: 0, max: 1000000, default: 0 });
  const includeTrashed = options.includeArchived === true;
  const rows = [];
  for (const paper of library.papers) {
    if (!includeTrashed && paper.status === 'archived' && status !== 'archived') continue;
    if (status && paper.status !== status) continue;
    if (tag && !(paper.tags || []).some(item => String(item).toLowerCase() === tag)) continue;
    if (collection && !(paper.collections || []).includes(collection)) continue;
    if (favorite !== undefined && Boolean(paper.favorite) !== favorite) continue;
    let score = 0;
    if (terms.length) {
      const metadata = [paper.title, ...(paper.authors || []), paper.venue, paper.abstract, paper.doi, paper.arxivId, ...(paper.tags || []), ...(paper.notes || []).map(note => note.text), ...(paper.annotations || []).map(annotation => `${annotation.quote} ${annotation.comment || ''}`)].join(' ').toLowerCase();
      let haystack = metadata;
      score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
      if (score < terms.length) {
        haystack = `${metadata} ${(await readCachedText(root, paper)).toLowerCase()}`;
        score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
      }
      if (score === 0) continue;
    }
    rows.push({ paper, score });
  }
  rows.sort((a, b) => b.score - a.score || String(b.paper.addedAt).localeCompare(String(a.paper.addedAt)));
  return {
    total: rows.length,
    offset,
    limit,
    papers: rows.slice(offset, offset + limit).map(item => summarizePaper(item.paper)),
  };
}

export function summarizePaper(paper) {
  return {
    id: paper.id,
    title: paper.title,
    authors: paper.authors,
    year: paper.year,
    venue: paper.venue,
    doi: paper.doi,
    arxivId: paper.arxivId,
    openAccessUrl: paper.openAccessUrl,
    tags: paper.tags,
    collections: paper.collections,
    status: paper.status,
    favorite: paper.favorite,
    rating: paper.rating,
    notes: (paper.notes || []).length,
    annotations: (paper.annotations || []).length,
    attachments: (paper.attachments || []).length,
    addedAt: paper.addedAt,
    updatedAt: paper.updatedAt,
  };
}

async function mutate(root, operation) {
  const file = paperPaths(root).file;
  return withFileLock(file, async () => {
    const library = await load(root);
    const result = await operation(library);
    await save(root, library);
    return result;
  });
}

function locate(library, id) {
  const paper = library.papers.find(item => item.id === id);
  if (!paper) fail('NOT_FOUND', `No local paper with id ${JSON.stringify(id)}.`);
  return paper;
}

export async function updatePaper(root, id, patch = {}) {
  return mutate(root, library => {
    const paper = locate(library, id);
    if (patch.title !== undefined) paper.title = cleanText(requireString(patch.title, 'patch.title', { max: 1000 }));
    if (patch.authors !== undefined) paper.authors = normalizeAuthors(patch.authors);
    if (patch.year !== undefined) paper.year = normalizeYear(patch.year);
    if (patch.venue !== undefined) paper.venue = cleanText(optionalText(patch.venue, 'patch.venue', 500));
    if (patch.abstract !== undefined) paper.abstract = cleanText(optionalText(patch.abstract, 'patch.abstract', 100000));
    if (patch.doi !== undefined) paper.doi = normalizeDoi(patch.doi) || '';
    if (patch.arxivId !== undefined) paper.arxivId = normalizeArxivId(patch.arxivId) || '';
    if (patch.url !== undefined) paper.url = optionalText(patch.url, 'patch.url', 2000);
    if (patch.openAccessUrl !== undefined) paper.openAccessUrl = optionalText(patch.openAccessUrl, 'patch.openAccessUrl', 2000);
    if (patch.tags !== undefined) paper.tags = [...new Set(stringArray(patch.tags, 'patch.tags', { max: 80, itemMax: 80 }))];
    if (patch.collections !== undefined) paper.collections = normalizedCollections(library, patch.collections) || [];
    if (patch.status !== undefined) paper.status = assertStatus(patch.status);
    if (patch.favorite !== undefined) paper.favorite = optionalBoolean(patch.favorite, 'patch.favorite', { default: paper.favorite });
    if (patch.rating !== undefined) paper.rating = optionalInteger(patch.rating, 'patch.rating', { min: 0, max: 5, default: paper.rating });
    paper.updatedAt = new Date().toISOString();
    return { paper };
  });
}

export async function addAttachment(root, paperId, attachment) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    paper.attachments = Array.isArray(paper.attachments) ? paper.attachments : [];
    const existing = attachment.sha256 ? paper.attachments.find(item => item.sha256 === attachment.sha256) : undefined;
    if (existing) return { created: false, attachment: existing, paper };
    const created = { id: randomId('att'), ...attachment, addedAt: new Date().toISOString() };
    paper.attachments.push(created);
    paper.updatedAt = new Date().toISOString();
    return { created: true, attachment: created, paper };
  });
}

export async function setPaperTextIndex(root, paperId, { textFile, pageCount, textChars } = {}) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    if (textFile !== undefined) paper.textFile = textFile;
    if (pageCount !== undefined) paper.pageCount = pageCount;
    if (textChars !== undefined) paper.textChars = textChars;
    paper.updatedAt = new Date().toISOString();
    return { paper };
  });
}

export async function listCollections(root) {
  const library = await load(root);
  return library.collections.map(collection => ({ ...collection, count: library.papers.filter(paper => paper.collections.includes(collection.id)).length }));
}

export async function createCollection(root, name, description = '') {
  return mutate(root, library => {
    const clean = requireString(name, 'name', { max: 200 });
    const existing = library.collections.find(collection => collection.name.toLowerCase() === clean.toLowerCase());
    if (existing) return { created: false, collection: existing };
    const base = slugify(clean, 'collection', 40);
    let id = base;
    let suffix = 2;
    while (library.collections.some(collection => collection.id === id)) id = `${base}-${suffix++}`;
    const collection = { id, name: clean, description: optionalText(description, 'description', 2000), createdAt: new Date().toISOString() };
    library.collections.push(collection);
    return { created: true, collection };
  });
}

export async function setCollectionMembership(root, paperId, collectionId, member) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    if (!library.collections.some(collection => collection.id === collectionId)) fail('NOT_FOUND', `Unknown collection: ${collectionId}.`);
    const current = new Set(paper.collections || []);
    if (member) current.add(collectionId); else current.delete(collectionId);
    paper.collections = [...current];
    paper.updatedAt = new Date().toISOString();
    return { paper, collectionId, member };
  });
}

export async function addNote(root, paperId, text, { kind = 'note', tags = [] } = {}) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    const note = {
      id: randomId('note'), kind: requireString(kind, 'kind', { max: 50 }), text: requireString(text, 'text', { max: 20000 }),
      tags: stringArray(tags, 'tags', { max: 30, itemMax: 80 }), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    paper.notes = Array.isArray(paper.notes) ? paper.notes : [];
    paper.notes.push(note);
    paper.updatedAt = new Date().toISOString();
    return { note, paper };
  });
}

export async function updateNote(root, paperId, noteId, text) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    const note = (paper.notes || []).find(item => item.id === noteId);
    if (!note) fail('NOT_FOUND', `No note ${noteId} on paper ${paperId}.`);
    note.text = requireString(text, 'text', { max: 20000 });
    note.updatedAt = new Date().toISOString();
    paper.updatedAt = new Date().toISOString();
    return { note, paper };
  });
}

export async function deleteNote(root, paperId, noteId) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    const before = paper.notes || [];
    const remaining = before.filter(note => note.id !== noteId);
    if (remaining.length === before.length) fail('NOT_FOUND', `No note ${noteId} on paper ${paperId}.`);
    paper.notes = remaining;
    paper.updatedAt = new Date().toISOString();
    return { deleted: noteId, paper };
  });
}

export async function addAnnotation(root, paperId, { quote, comment = '', color = '#f4d35e', page, startOffset, endOffset, tags = [] }) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    if (!COLOR_PATTERN.test(String(color))) fail('INVALID_INPUT', 'color must be a #rrggbb hex color.');
    const annotation = {
      id: randomId('ann'), quote: requireString(quote, 'quote', { max: 10000 }), comment: optionalText(comment, 'comment', 10000), color,
      page: optionalInteger(page, 'page', { min: 0, max: 1000000 }),
      startOffset: optionalInteger(startOffset, 'startOffset', { min: 0, max: 100000000 }),
      endOffset: optionalInteger(endOffset, 'endOffset', { min: 0, max: 100000000 }),
      tags: stringArray(tags, 'tags', { max: 30, itemMax: 80 }), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    paper.annotations = Array.isArray(paper.annotations) ? paper.annotations : [];
    paper.annotations.push(annotation);
    paper.updatedAt = new Date().toISOString();
    return { annotation, paper };
  });
}

export async function deleteAnnotation(root, paperId, annotationId) {
  return mutate(root, library => {
    const paper = locate(library, paperId);
    const before = paper.annotations || [];
    const remaining = before.filter(annotation => annotation.id !== annotationId);
    if (remaining.length === before.length) fail('NOT_FOUND', `No annotation ${annotationId} on paper ${paperId}.`);
    paper.annotations = remaining;
    paper.updatedAt = new Date().toISOString();
    return { deleted: annotationId, paper };
  });
}

export async function librarySummary(root) {
  const library = await load(root);
  const byStatus = Object.fromEntries(STATUSES.map(status => [status, library.papers.filter(paper => paper.status === status).length]));
  const tags = new Map();
  for (const paper of library.papers) for (const tag of paper.tags || []) tags.set(tag, (tags.get(tag) || 0) + 1);
  return {
    total: library.papers.length,
    byStatus,
    favorites: library.papers.filter(paper => paper.favorite).length,
    notes: library.papers.reduce((sum, paper) => sum + (paper.notes || []).length, 0),
    annotations: library.papers.reduce((sum, paper) => sum + (paper.annotations || []).length, 0),
    attachments: library.papers.reduce((sum, paper) => sum + (paper.attachments || []).length, 0),
    collections: await listCollections(root),
    tags: [...tags.entries()].sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count })),
  };
}

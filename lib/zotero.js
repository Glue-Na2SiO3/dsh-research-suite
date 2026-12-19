import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { asResearchError, fail } from './errors.js';
import { fetchJson, fetchText } from './http.js';
import { normalizeDoi } from './literature.js';
import { formatCitation } from './citations.js';
import { readResearchSource } from './reading.js';
import { cleanText, optionalInteger, requireString } from './util.js';

export const DEFAULT_ZOTERO_BASE_URL = 'http://127.0.0.1:23119/api';

function baseUrl(value) {
  const raw = (value || DEFAULT_ZOTERO_BASE_URL).trim().replace(/\/+$/, '');
  let url;
  try { url = new URL(raw); } catch { fail('INVALID_INPUT', 'zoteroBaseUrl must be a valid local URL.'); }
  if (!['127.0.0.1', 'localhost', '[::1]', '::1'].includes(url.hostname.toLowerCase())) {
    fail('INVALID_INPUT', 'zoteroBaseUrl must point to the local Zotero API (127.0.0.1/localhost).');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') fail('INVALID_INPUT', 'zoteroBaseUrl must use http or https.');
  return raw;
}

function explain(error, base) {
  const wrapped = asResearchError(error);
  if (wrapped.code === 'NETWORK' || wrapped.code === 'TIMEOUT') {
    fail('ZOTERO_UNAVAILABLE', `Zotero local API is not reachable at ${base}. Open Zotero 7+ and, in Settings → Advanced, enable “Allow other applications on this computer to communicate with Zotero”.`);
  }
  if (wrapped.code === 'HTTP_STATUS' && /HTTP 403\b/.test(wrapped.message)) {
    fail('ZOTERO_LOCAL_API_DISABLED', 'Zotero refused the request (HTTP 403). Enable the local API in Zotero Settings → Advanced, then retry.');
  }
  if (wrapped.code === 'HTTP_STATUS' && /HTTP 404\b/.test(wrapped.message)) {
    fail('NOT_FOUND', `Zotero local API returned 404: ${wrapped.message}`);
  }
  throw wrapped;
}

async function getJson(fetchImpl, base, pathname, params, signal) {
  const url = new URL(`${base}${pathname}`);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  try {
    return await fetchJson(fetchImpl, url, { signal, timeoutMs: 15000, headers: { zoteroAllowed: 'true' } });
  } catch (error) {
    explain(error, base);
  }
}

async function getText(fetchImpl, base, pathname, params, signal) {
  const url = new URL(`${base}${pathname}`);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  try {
    return await fetchText(fetchImpl, url, { signal, timeoutMs: 30000, headers: { zoteroAllowed: 'true' } });
  } catch (error) {
    explain(error, base);
  }
}

export function mapZoteroItem(item) {
  const data = item?.data || item || {};
  const creators = Array.isArray(data.creators) ? data.creators : [];
  const yearMatch = /\b(1[89]\d{2}|20\d{2})\b/.exec(String(data.date || ''));
  const type = data.itemType === 'book' ? 'book' : data.itemType === 'conferencePaper' ? 'conference' : 'article';
  return {
    key: data.key || item?.key || '',
    itemType: data.itemType || '',
    title: cleanText(data.title || ''),
    authors: creators.map(creator => creator.name || [creator.firstName, creator.lastName].filter(Boolean).join(' ')).filter(Boolean),
    year: yearMatch ? Number(yearMatch[1]) : null,
    venue: cleanText(data.publicationTitle || data.proceedingsTitle || data.bookTitle || data.publisher || data.university || ''),
    doi: normalizeDoi(data.DOI),
    url: data.url || '',
    type,
    volume: data.volume || '',
    issue: data.issue || '',
    pages: data.pages || '',
    publisher: data.publisher || '',
    abstract: cleanText(data.abstractNote || ''),
    tags: (Array.isArray(data.tags) ? data.tags : []).map(tag => typeof tag === 'string' ? tag : tag.tag).filter(Boolean),
    collections: Array.isArray(data.collections) ? data.collections : [],
    dateAdded: data.dateAdded || undefined,
    dateModified: data.dateModified || undefined,
  };
}

async function resolveAttachment(fetchImpl, base, key, signal) {
  let row = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(key)}`, {}, signal);
  let data = row?.data || row || {};
  let attachmentKey = key;
  if (data.itemType !== 'attachment') {
    const children = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(key)}/children`, { limit: 100 }, signal);
    const attachments = (Array.isArray(children) ? children : []).map(child => ({ key: child.data?.key || child.key, data: child.data || {} })).filter(child => child.data.itemType === 'attachment');
    const preferred = attachments.find(child => /pdf/i.test(child.data.contentType || '')) || attachments[0];
    if (!preferred) fail('ZOTERO_NO_ATTACHMENT', `Zotero item ${key} has no attachment to read.`);
    attachmentKey = preferred.key;
    row = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(attachmentKey)}`, {}, signal);
    data = row?.data || row || {};
  }
  let target;
  if (data.linkMode === 'linked_url' && data.url) target = data.url;
  else {
    const location = await getText(fetchImpl, base, `/users/0/items/${encodeURIComponent(attachmentKey)}/file/view/url`, {}, signal);
    target = String(location.text || '').trim();
  }
  if (!target) fail('ZOTERO_NO_ATTACHMENT', `Zotero returned no readable location for attachment ${attachmentKey}.`);
  return { attachmentKey, title: cleanText(data.title || ''), contentType: data.contentType || '', target };
}

export async function zoteroRequest(baseValue, action, args = {}, { fetchImpl = globalThis.fetch, signal, config = {}, root = globalThis.process?.cwd?.() || '.' } = {}) {
  const base = baseUrl(baseValue);
  if (action === 'collections') {
    const rows = await getJson(fetchImpl, base, '/users/0/collections', { limit: 100 }, signal);
    if (!Array.isArray(rows)) fail('INVALID_RESPONSE', 'Zotero returned no collections array.');
    return { collections: rows.map(row => ({ key: row.data?.key || row.key, name: row.data?.name || row.name || '', parentCollection: row.data?.parentCollection || false, items: row.meta?.numItems ?? undefined })) };
  }
  if (action === 'search') {
    const limit = optionalInteger(args.limit, 'limit', { min: 1, max: 50, default: 20 });
    const offset = optionalInteger(args.offset, 'offset', { min: 0, max: 100000, default: 0 });
    const collection = args.collection ? requireString(args.collection, 'collection', { max: 40 }) : undefined;
    const pathname = collection ? `/users/0/collections/${encodeURIComponent(collection)}/items/top` : '/users/0/items/top';
    const rows = await getJson(fetchImpl, base, pathname, {
      limit, start: offset, q: args.query ? requireString(args.query, 'query', { max: 500 }) : undefined,
      qmode: args.query ? 'everything' : undefined, itemType: args.itemType || undefined, tag: args.tag || undefined,
    }, signal);
    if (!Array.isArray(rows)) fail('INVALID_RESPONSE', 'Zotero returned no items array.');
    return { query: args.query || '', count: rows.length, offset, items: rows.map(mapZoteroItem) };
  }
  if (action === 'item') {
    const key = requireString(args.itemKey, 'itemKey', { max: 40 });
    const item = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(key)}`, {}, signal);
    const mapped = mapZoteroItem(item);
    if (args.includeChildren !== false) {
      const children = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(key)}/children`, { limit: 100 }, signal);
      mapped.children = (Array.isArray(children) ? children : []).map(child => ({ key: child.data?.key || child.key, itemType: child.data?.itemType || '', title: cleanText(child.data?.title || child.data?.note?.slice(0, 200) || ''), contentType: child.data?.contentType || undefined, parentItem: child.data?.parentItem || undefined }));
    }
    return { item: mapped };
  }
  if (action === 'annotations') {
    const key = requireString(args.itemKey, 'itemKey', { max: 40 });
    const rows = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(key)}/children`, { itemType: 'annotation', limit: 100 }, signal);
    if (!Array.isArray(rows)) fail('INVALID_RESPONSE', 'Zotero returned no annotation array.');
    return { itemKey: key, annotations: rows.map(row => ({ key: row.data?.key || row.key, type: row.data?.annotationType || '', text: row.data?.annotationText || '', comment: row.data?.annotationComment || '', pageLabel: row.data?.annotationPageLabel || '', color: row.data?.annotationColor || '', tags: (row.data?.tags || []).map(tag => tag.tag || tag) })) };
  }
  if (action === 'export') {
    const key = requireString(args.itemKey, 'itemKey', { max: 40 });
    const format = typeof args.format === 'string' && args.format.trim() ? args.format.trim().toLowerCase() : 'apa';
    const item = await getJson(fetchImpl, base, `/users/0/items/${encodeURIComponent(key)}`, {}, signal);
    const paper = mapZoteroItem(item);
    const citation = formatCitation(paper, format);
    return { itemKey: key, item: paper, format, citation };
  }
  if (action === 'read') {
    const key = requireString(args.itemKey, 'itemKey', { max: 40 });
    const start = optionalInteger(args.start, 'start', { min: 0, max: 10000000, default: 0 });
    const maxChars = optionalInteger(args.maxChars, 'maxChars', { min: 200, max: 50000, default: 12000 });
    const resolved = await resolveAttachment(fetchImpl, base, key, signal);
    let target = resolved.target;
    if (/^file:/i.test(target)) {
      let localPath;
      try { localPath = fileURLToPath(target); } catch { fail('ZOTERO_FILE_INVALID', `Zotero returned an invalid local attachment URL for ${resolved.attachmentKey}.`); }
      if (!existsSync(localPath)) fail('ZOTERO_FILE_MISSING', `The Zotero attachment file is missing or not accessible on this computer: ${localPath}`);
      target = localPath;
    } else if (!/^https?:\/\//i.test(target)) {
      fail('ZOTERO_FILE_INVALID', 'Zotero returned an unsupported attachment location.');
    }
    const document = await readResearchSource({ target, root, config, start, maxChars, mode: 'auto', fetchImpl, signal });
    return { itemKey: key, attachmentKey: resolved.attachmentKey, attachmentTitle: resolved.title, locationKind: /^https?:/i.test(target) ? 'url' : 'file', ...(document.kind === 'local' ? {} : { target }), fulltextAvailable: document.fulltextAvailable !== false, document };
  }
  fail('INVALID_INPUT', 'action must be one of: search, collections, item, annotations, read, export.');
}

import { existsSync } from 'node:fs';
import path from 'node:path';
import { asResearchError, fail } from './errors.js';
import { extractAbstract, extractDocument, extractHeadings, extractPdfBytes, windowed } from './extract.js';
import { fetchBytes, fetchText, assertPublicHttpUrl } from './http.js';
import { getWorkByDoi, getArxivById, normalizeArxivId, normalizeDoi, stripMarkup } from './literature.js';
import { cleanText, optionalInteger } from './util.js';

function isExistingFile(root, target) {
  if (typeof target !== 'string') return false;
  if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('arXiv:') || target.startsWith('doi:')) return false;
  return existsSync(path.resolve(root, target));
}

async function readUrl(target, options) {
  const url = assertPublicHttpUrl(target, 'target').toString();
  const { config, start, maxChars, fetchImpl, signal, mode } = options;
  if (mode === 'abstract') {
    const { text, contentType } = await fetchText(fetchImpl, url, { signal, timeoutMs: 30000 });
    const body = contentType.includes('html') ? stripMarkup(text) : cleanText(text);
    return { target, kind: 'url', title: '', text: body.slice(0, 3000), fulltextAvailable: true, note: 'Abstract mode returned only a short preview of fetched content.' };
  }
  const { text, contentType } = await fetchText(fetchImpl, url, { signal, timeoutMs: 30000 });
  const looksPdf = contentType.includes('pdf') || /\.pdf(?:$|[?#])/i.test(url);
  if (looksPdf) {
    const { bytes } = await fetchBytes(fetchImpl, url, { signal });
    const pdf = await extractPdfBytes(bytes, { config });
    const window = windowed(pdf.text, start, maxChars);
    return { target, kind: 'url', url, title: '', pageCount: pdf.pageCount, headings: extractHeadings(pdf.text), abstract: extractAbstract(pdf.text), fulltextAvailable: true, ...window };
  }
  const body = contentType.includes('html') || /^\s*<!doctype html/i.test(text) ? stripMarkup(text) : cleanText(text);
  const window = windowed(body, start, maxChars);
  return { target, kind: 'url', url, title: '', headings: extractHeadings(body), abstract: extractAbstract(body), fulltextAvailable: true, ...window };
}

async function readArxiv(id, options) {
  const { start, maxChars, fetchImpl, signal, mode } = options;
  const meta = await getArxivById(id, { fetchImpl, signal });
  const base = { target: `arXiv:${id}`, kind: 'arxiv', title: meta.title, authors: meta.authors, year: meta.year, abstract: meta.abstract, url: meta.url, doi: meta.doi };
  if (mode === 'abstract') {
    return { ...base, text: meta.abstract || '', fulltextAvailable: false, note: 'Abstract mode requested; full text was not fetched.' };
  }
  try {
    const { text } = await fetchText(fetchImpl, `https://arxiv.org/html/${id}`, { signal, timeoutMs: 30000 });
    const body = cleanText(stripMarkup(text));
    if (body.length < 200) throw new Error('empty HTML rendering');
    const window = windowed(body, start, maxChars);
    return { ...base, fulltextAvailable: true, sourceFormat: 'arxiv-html', headings: extractHeadings(body), ...window };
  } catch (error) {
    if (signal?.aborted) throw error;
    return { ...base, text: meta.abstract || '', fulltextAvailable: false, note: `Full text was unavailable (${asResearchError(error).message}); returned the abstract instead.` };
  }
}

async function readDoi(doi, options) {
  const { start, maxChars, fetchImpl, signal, config, mode } = options;
  const work = await getWorkByDoi(doi, { fetchImpl, signal, mailto: options.mailto });
  const base = { target: `doi:${doi}`, kind: 'doi', title: work.title, authors: work.authors, year: work.year, venue: work.venue, abstract: work.abstract, url: work.url, doi, isRetracted: work.isRetracted };
  if (mode === 'abstract' || !work.openAccessUrl) {
    return {
      ...base,
      text: work.abstract || '',
      fulltextAvailable: false,
      note: work.openAccessUrl ? 'Abstract mode requested.' : 'No open-access full-text URL was found in OpenAlex; returned the available abstract. Use a library-provided PDF if you have authorized access.',
    };
  }
  try {
    const url = assertPublicHttpUrl(work.openAccessUrl, 'openAccessUrl').toString();
    const { bytes, contentType } = await fetchBytes(fetchImpl, url, { signal });
    if (contentType.includes('pdf') || /\.pdf(?:$|[?#])/i.test(url)) {
      const pdf = await extractPdfBytes(bytes, { config });
      const window = windowed(pdf.text, start, maxChars);
      return { ...base, fulltextAvailable: true, sourceFormat: 'open-access-pdf', fulltextUrl: url, pageCount: pdf.pageCount, headings: extractHeadings(pdf.text), ...window };
    }
    const body = stripMarkup(bytes.toString('utf8'));
    const window = windowed(body, start, maxChars);
    return { ...base, fulltextAvailable: true, sourceFormat: 'open-access-html', fulltextUrl: url, headings: extractHeadings(body), ...window };
  } catch (error) {
    if (signal?.aborted) throw error;
    return { ...base, text: work.abstract || '', fulltextAvailable: false, openAccessUrl: work.openAccessUrl, note: `Open-access full text could not be read (${asResearchError(error).message}); returned the abstract instead.` };
  }
}

/**
 * Read a local file, DOI, arXiv paper, or public URL. Returns bounded text and
 * a continuation offset; it never hides a failed access as an empty document.
 */
export async function readResearchSource({ target, root, config = {}, start = 0, maxChars = 12000, mode = 'auto', fetchImpl = globalThis.fetch, signal, mailto } = {}) {
  if (typeof target !== 'string' || !target.trim()) fail('INVALID_INPUT', 'target must be a non-empty DOI, arXiv ID, URL or local document path.');
  if (!['auto', 'abstract'].includes(mode)) fail('INVALID_INPUT', 'mode must be auto or abstract.');
  const value = target.trim();
  const opts = { start, maxChars, fetchImpl, signal, config, mode, mailto };
  if (isExistingFile(root, value) || path.isAbsolute(value) && existsSync(value)) {
    const absolute = path.resolve(root, value);
    const doc = await extractDocument(absolute, { config, start, maxChars });
    return { target: value, kind: 'local', title: path.basename(absolute), ...doc, fulltextAvailable: true };
  }
  const arxiv = normalizeArxivId(value);
  if (arxiv) return readArxiv(arxiv, opts);
  const normalizedDoi = normalizeDoi(value);
  if (normalizedDoi) return readDoi(normalizedDoi, opts);
  if (/^https?:\/\//i.test(value)) return readUrl(value, opts);
  fail('NOT_FOUND', `No local file, DOI, arXiv ID or HTTP(S) URL could be resolved from target: ${value}`);
}

export function formatReadSummary(result) {
  const meta = [result.title, result.year, result.venue].filter(Boolean).join(' · ');
  const header = `[${result.kind}] ${meta || result.target}`;
  const details = [result.pageCount ? `pages: ${result.pageCount}` : '', result.totalChars ? `characters: ${result.totalChars}` : '', result.isTruncated ? `next_start: ${result.nextStart}` : 'complete window'].filter(Boolean).join(' | ');
  return `${header}\n${details}${result.note ? `\nNote: ${result.note}` : ''}\n\n${result.text || '(no text returned)'}`;
}

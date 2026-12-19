import { asResearchError, fail } from './errors.js';
import { fetchJson, fetchText } from './http.js';
import {
  optionalBoolean,
  optionalInteger,
  oneLine,
  requireString,
  cleanText,
  normalizeTitleKey,
  asciiFold,
} from './util.js';

export const DEFAULT_LITERATURE_SOURCES = Object.freeze(['arxiv', 'openalex', 'crossref', 'semanticscholar']);
export const EXTENDED_LITERATURE_SOURCES = Object.freeze(['pubmed', 'europepmc', 'dblp']);
export const LITERATURE_SOURCES = Object.freeze([...DEFAULT_LITERATURE_SOURCES, ...EXTENDED_LITERATURE_SOURCES]);

export function decodeEntities(text) {
  return String(text ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'");
}

export function stripMarkup(text) {
  return cleanText(decodeEntities(String(text ?? '')
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/div|\/section|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')));
}

function xmlTag(block, tag) {
  const match = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i').exec(block);
  return match ? decodeEntities(match[1]).replace(/\s+/g, ' ').trim() : '';
}

export function normalizeDoi(value) {
  if (typeof value !== 'string') return undefined;
  let doi = value.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
  doi = doi.replace(/^[(\[{"']+/, '');
  doi = doi.replace(/[.,;)\]}]+$/g, '');
  return /^10\.\d{4,9}\/\S+$/i.test(doi) ? doi.toLowerCase() : undefined;
}

export function normalizeArxivId(value) {
  if (typeof value !== 'string') return undefined;
  const raw = value.trim().replace(/^arxiv:\s*/i, '').replace(/^https?:\/\/arxiv\.org\/(?:abs|html|pdf)\//i, '').replace(/\.pdf$/i, '').replace(/v\d+$/i, '');
  return /^(?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[a-z-]+)?\/\d{7})$/i.test(raw) ? raw : undefined;
}

export function parseArxivFeed(xml) {
  if (typeof xml !== 'string' || !/<feed\b/i.test(xml)) fail('INVALID_RESPONSE', 'arXiv did not return an Atom feed.');
  const entries = [...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)].map(match => match[1]);
  return entries.map(block => {
    const rawId = xmlTag(block, 'id');
    const arxivId = normalizeArxivId(rawId);
    const authors = [...block.matchAll(/<author\b[^>]*>([\s\S]*?)<\/author>/gi)]
      .map(match => xmlTag(match[1], 'name'))
      .filter(Boolean);
    const published = xmlTag(block, 'published');
    const links = [...block.matchAll(/<link\b[^>]*>/gi)].map(match => match[0]);
    const pdfLink = links.find(link => /\btitle="pdf"/i.test(link));
    const href = value => {
      const match = /\bhref="([^"]+)"/i.exec(value || '');
      return match ? decodeEntities(match[1]) : undefined;
    };
    const doi = normalizeDoi(xmlTag(block, 'arxiv:doi')) || normalizeDoi(xmlTag(block, 'doi'));
    const title = xmlTag(block, 'title');
    return {
      id: arxivId ? `arXiv:${arxivId}` : rawId,
      title,
      authors,
      year: /^\d{4}/.test(published) ? Number(published.slice(0, 4)) : null,
      venue: 'arXiv',
      abstract: xmlTag(block, 'summary'),
      url: arxivId ? `https://arxiv.org/abs/${arxivId}` : rawId,
      doi,
      arxivId,
      openAccessUrl: href(pdfLink) || (arxivId ? `https://arxiv.org/pdf/${arxivId}` : undefined),
      citations: undefined,
      sources: ['arxiv'],
    };
  }).filter(paper => paper.title);
}

async function searchArxiv({ query, limit, fetchImpl, signal }) {
  const url = new URL('https://export.arxiv.org/api/query');
  url.searchParams.set('search_query', `all:${query}`);
  url.searchParams.set('start', '0');
  url.searchParams.set('max_results', String(limit));
  url.searchParams.set('sortBy', 'relevance');
  const { text } = await fetchText(fetchImpl, url, { signal, timeoutMs: 30000 });
  return parseArxivFeed(text);
}

export function reconstructAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const slots = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const position of positions) {
      if (Number.isInteger(position) && position >= 0 && position < 100000) slots[position] = word;
    }
  }
  return slots.filter(Boolean).join(' ').trim();
}

function openAlexPaper(item) {
  const doi = normalizeDoi(item.doi);
  const arxivUrl = [item.primary_location?.landing_page_url, ...(item.locations || []).map(location => location?.landing_page_url)]
    .find(value => typeof value === 'string' && /arxiv\.org\/abs\//i.test(value));
  return {
    id: doi ? `doi:${doi}` : item.id,
    openAlexId: item.id,
    title: cleanText(item.display_name || item.title || ''),
    authors: (item.authorships || []).map(authorship => authorship?.author?.display_name).filter(Boolean),
    year: Number.isInteger(item.publication_year) ? item.publication_year : null,
    venue: item.primary_location?.source?.display_name || item.host_venue?.display_name || '',
    abstract: reconstructAbstract(item.abstract_inverted_index),
    url: item.primary_location?.landing_page_url || (doi ? `https://doi.org/${doi}` : item.id || ''),
    doi,
    arxivId: normalizeArxivId(arxivUrl),
    openAccessUrl: item.best_oa_location?.pdf_url || item.open_access?.oa_url || item.primary_location?.pdf_url || undefined,
    citations: Number.isFinite(item.cited_by_count) ? item.cited_by_count : undefined,
    isRetracted: item.is_retracted === true,
    sources: ['openalex'],
  };
}

async function searchOpenAlex({ query, limit, yearFrom, yearTo, openAccessOnly, fetchImpl, signal, mailto }) {
  const url = new URL('https://api.openalex.org/works');
  url.searchParams.set('search', query);
  url.searchParams.set('per-page', String(limit));
  url.searchParams.set('sort', 'relevance_score:desc');
  url.searchParams.set('select', 'id,doi,display_name,publication_year,authorships,primary_location,best_oa_location,open_access,abstract_inverted_index,cited_by_count,is_retracted');
  const filters = [];
  if (yearFrom !== undefined) filters.push(`from_publication_date:${yearFrom}-01-01`);
  if (yearTo !== undefined) filters.push(`to_publication_date:${yearTo}-12-31`);
  if (openAccessOnly) filters.push('is_oa:true');
  if (filters.length) url.searchParams.set('filter', filters.join(','));
  if (mailto) url.searchParams.set('mailto', mailto);
  const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
  if (!Array.isArray(data?.results)) fail('INVALID_RESPONSE', 'OpenAlex returned no results array.');
  return data.results.map(openAlexPaper);
}

function crossrefPaper(item) {
  const doi = normalizeDoi(item.DOI);
  const dateParts = item.issued?.['date-parts']?.[0] || item.published?.['date-parts']?.[0] || item.created?.['date-parts']?.[0];
  const pdfLink = (item.link || []).find(link => link?.['content-type'] === 'application/pdf' || /\.pdf(?:$|\?)/i.test(link?.URL || ''));
  const title = Array.isArray(item.title) ? item.title[0] : item.title;
  return {
    id: doi ? `doi:${doi}` : item.URL,
    title: stripMarkup(title || ''),
    authors: (item.author || []).map(author => author.name || [author.given, author.family].filter(Boolean).join(' ')).filter(Boolean),
    year: Array.isArray(dateParts) && Number.isInteger(dateParts[0]) ? dateParts[0] : null,
    venue: (Array.isArray(item['container-title']) ? item['container-title'][0] : item['container-title']) || item.event?.name || '',
    abstract: stripMarkup(item.abstract || ''),
    url: item.URL || (doi ? `https://doi.org/${doi}` : ''),
    doi,
    arxivId: undefined,
    openAccessUrl: pdfLink?.URL,
    citations: Number.isFinite(item['is-referenced-by-count']) ? item['is-referenced-by-count'] : undefined,
    sources: ['crossref'],
  };
}

async function searchCrossref({ query, limit, yearFrom, yearTo, fetchImpl, signal, mailto }) {
  const url = new URL('https://api.crossref.org/works');
  url.searchParams.set('query.bibliographic', query);
  url.searchParams.set('rows', String(limit));
  url.searchParams.set('select', 'DOI,title,author,issued,container-title,URL,abstract,is-referenced-by-count,type,link,event');
  const filters = [];
  if (yearFrom !== undefined) filters.push(`from-pub-date:${yearFrom}-01-01`);
  if (yearTo !== undefined) filters.push(`until-pub-date:${yearTo}-12-31`);
  if (filters.length) url.searchParams.set('filter', filters.join(','));
  if (mailto) url.searchParams.set('mailto', mailto);
  const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
  const items = data?.message?.items;
  if (!Array.isArray(items)) fail('INVALID_RESPONSE', 'Crossref returned no message.items array.');
  return items.map(crossrefPaper);
}

function semanticScholarPaper(item) {
  const ids = item.externalIds || {};
  const doi = normalizeDoi(ids.DOI);
  const arxivId = normalizeArxivId(ids.ArXiv);
  return {
    id: doi ? `doi:${doi}` : arxivId ? `arXiv:${arxivId}` : item.paperId,
    title: cleanText(item.title || ''),
    authors: (item.authors || []).map(author => author.name).filter(Boolean),
    year: Number.isInteger(item.year) ? item.year : null,
    venue: item.venue || '',
    abstract: cleanText(item.abstract || ''),
    url: item.url || (doi ? `https://doi.org/${doi}` : ''),
    doi,
    arxivId,
    openAccessUrl: item.openAccessPdf?.url,
    citations: Number.isFinite(item.citationCount) ? item.citationCount : undefined,
    sources: ['semanticscholar'],
  };
}

async function searchSemanticScholar({ query, limit, fetchImpl, signal, mailto }) {
  const url = new URL('https://api.semanticscholar.org/graph/v1/paper/search');
  url.searchParams.set('query', query);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('fields', 'paperId,title,authors,year,venue,abstract,url,externalIds,citationCount,openAccessPdf,publicationDate');
  const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
  if (!Array.isArray(data?.data)) fail('INVALID_RESPONSE', 'Semantic Scholar returned no data array.');
  return data.data.map(semanticScholarPaper);
}

function dblpAuthors(info) {
  const raw = info?.authors?.author;
  if (!raw) return [];
  return (Array.isArray(raw) ? raw : [raw]).map(author => typeof author === 'string' ? author : author?.text ?? author?.['$'] ?? '').map(cleanText).filter(Boolean);
}

async function searchDblp({ query, limit, fetchImpl, signal }) {
  const url = new URL('https://dblp.org/search/publ/api');
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'json');
  url.searchParams.set('h', String(limit));
  const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
  if (!data?.result?.hits) fail('INVALID_RESPONSE', 'DBLP returned no result.hits object.');
  const rawHits = data.result.hits.hit;
  const hits = Array.isArray(rawHits) ? rawHits : rawHits ? [rawHits] : [];
  return hits.map(hit => {
    const info = hit?.info || {};
    const ee = typeof info.ee === 'string' ? info.ee : undefined;
    const title = cleanText(String(info.title || '').replace(/\.$/, ''));
    const authors = dblpAuthors(info);
    const doi = normalizeDoi(info.doi);
    return {
      id: info.key ? `dblp:${info.key}` : (doi ? `doi:${doi}` : ee || title),
      title,
      authors,
      year: /^\d{4}$/.test(String(info.year || '')) ? Number(info.year) : null,
      venue: cleanText(info.venue || ''),
      abstract: '',
      url: ee || (info.key ? `https://dblp.org/rec/${info.key}` : ''),
      doi,
      arxivId: normalizeArxivId(ee),
      openAccessUrl: ee && /\.pdf(?:\?|$)/i.test(ee) ? ee : undefined,
      sources: ['dblp'],
    };
  }).filter(paper => paper.title);
}

async function searchEuropePmc({ query, limit, yearFrom, yearTo, fetchImpl, signal }) {
  const url = new URL('https://www.ebi.ac.uk/europepmc/webservices/rest/search');
  const dateQuery = yearFrom !== undefined || yearTo !== undefined ? ` AND (FIRST_PDATE:[${yearFrom ?? 1800}-01-01 TO ${yearTo ?? 2200}-12-31])` : '';
  url.searchParams.set('query', `${query}${dateQuery}`);
  url.searchParams.set('format', 'json');
  url.searchParams.set('pageSize', String(limit));
  url.searchParams.set('resultType', 'core');
  const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
  const list = data?.resultList?.result;
  if (!Array.isArray(list)) fail('INVALID_RESPONSE', 'Europe PMC returned no resultList.result array.');
  return list.map(record => {
    const links = Array.isArray(record.fullTextUrlList?.fullTextUrl) ? record.fullTextUrlList.fullTextUrl : [];
    const pdf = links.find(link => /pdf/i.test(link?.documentStyle || '') && link?.url);
    const doi = normalizeDoi(record.doi);
    return {
      id: doi ? `doi:${doi}` : (record.pmid ? `pmid:${record.pmid}` : record.id),
      title: stripMarkup(record.title || ''),
      authors: String(record.authorString || '').split(/,\s*/).map(cleanText).filter(Boolean),
      year: /^\d{4}/.test(String(record.pubYear || '')) ? Number(String(record.pubYear).slice(0, 4)) : null,
      venue: cleanText(record.journalInfo?.journal?.title || record.journalTitle || record.bookOrReportDetails?.publisher || record.source || ''),
      abstract: stripMarkup(record.abstractText || ''),
      url: `https://europepmc.org/article/${record.source || 'MED'}/${record.id}`,
      doi,
      pmid: record.pmid || undefined,
      pmcid: record.pmcid || undefined,
      openAccessUrl: pdf?.url || (record.pmcid && record.isOpenAccess === 'Y' ? `https://europepmc.org/articles/${record.pmcid}?pdf=render` : undefined),
      citations: Number.isFinite(Number(record.citedByCount)) ? Number(record.citedByCount) : undefined,
      sources: ['europepmc'],
    };
  }).filter(paper => paper.title);
}

async function searchPubMed({ query, limit, yearFrom, yearTo, fetchImpl, signal }) {
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  const range = yearFrom !== undefined || yearTo !== undefined ? ` AND (${yearFrom ?? 1800}:${yearTo ?? 2200}[dp])` : '';
  searchUrl.searchParams.set('db', 'pubmed');
  searchUrl.searchParams.set('retmode', 'json');
  searchUrl.searchParams.set('retmax', String(limit));
  searchUrl.searchParams.set('sort', 'relevance');
  searchUrl.searchParams.set('term', `${query}${range}`);
  const searchData = await fetchJson(fetchImpl, searchUrl, { signal, timeoutMs: 30000 });
  const ids = searchData?.esearchresult?.idlist;
  if (!Array.isArray(ids)) fail('INVALID_RESPONSE', 'PubMed returned no esearchresult.idlist array.');
  if (ids.length === 0) return [];
  const summaryUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  summaryUrl.searchParams.set('db', 'pubmed');
  summaryUrl.searchParams.set('retmode', 'json');
  summaryUrl.searchParams.set('id', ids.join(','));
  const summaryData = await fetchJson(fetchImpl, summaryUrl, { signal, timeoutMs: 30000 });
  return ids.map(id => {
    const record = summaryData?.result?.[id];
    if (!record) return undefined;
    const doiEntry = (record.articleids || []).find(entry => String(entry.idtype).toLowerCase() === 'doi');
    const doi = normalizeDoi(doiEntry?.value);
    return {
      id: doi ? `doi:${doi}` : `pmid:${id}`,
      pmid: id,
      title: cleanText(String(record.title || '').replace(/\.$/, '')),
      authors: (record.authors || []).map(author => author.name).filter(Boolean),
      year: /^\d{4}/.test(String(record.pubdate || '')) ? Number(String(record.pubdate).slice(0, 4)) : null,
      venue: cleanText(record.fulljournalname || record.source || ''),
      abstract: '',
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
      doi,
      sources: ['pubmed'],
    };
  }).filter(paper => paper && paper.title);
}

const SOURCE_FUNCTIONS = {
  arxiv: searchArxiv,
  openalex: searchOpenAlex,
  crossref: searchCrossref,
  semanticscholar: searchSemanticScholar,
  dblp: searchDblp,
  europepmc: searchEuropePmc,
  pubmed: searchPubMed,
};

/**
 * Merge records across sources. Returns unique works and keeps provenance in
 * `sources`; missing fields from a later record never overwrite earlier values.
 */
export function mergePapers(records) {
  const merged = [];
  const indexes = new Map();
  for (const raw of records) {
    const paper = { ...raw, sources: [...new Set(raw.sources || [])] };
    const keys = [];
    if (paper.doi) keys.push(`doi:${paper.doi}`);
    if (paper.arxivId) keys.push(`arxiv:${paper.arxivId}`);
    if (paper.title) keys.push(`title:${normalizeTitleKey(paper.title)}`);
    let index = keys.map(key => indexes.get(key)).find(value => value !== undefined);
    if (index === undefined) {
      index = merged.length;
      merged.push({ ...paper, _ranks: [] });
    } else {
      const previous = merged[index];
      for (const [field, value] of Object.entries(paper)) {
        if (field === 'sources' || field === '_ranks') continue;
        if (field === 'abstract') {
          if ((value || '').length > (previous.abstract || '').length) previous.abstract = value;
        } else if (field === 'citations') {
          if (Number.isFinite(value) && (!Number.isFinite(previous.citations) || value > previous.citations)) previous.citations = value;
        } else if (field === 'authors') {
          if ((value || []).length > (previous.authors || []).length) previous.authors = value;
        } else if ((previous[field] === undefined || previous[field] === null || previous[field] === '') && value !== undefined && value !== null && value !== '') {
          previous[field] = value;
        }
      }
      previous.sources = [...new Set([...(previous.sources || []), ...paper.sources])];
      if (paper.isRetracted === true) previous.isRetracted = true;
    }
    for (const key of keys) indexes.set(key, index);
    if (Array.isArray(raw._ranks)) merged[index]._ranks.push(...raw._ranks);
  }
  return merged.map(({ _ranks, ...paper }) => ({
    ...paper,
    _bestRank: _ranks.length ? Math.min(..._ranks) : Infinity,
  }));
}

export async function searchLiterature({
  query,
  limit = 10,
  yearFrom,
  yearTo,
  openAccessOnly = false,
  sources = DEFAULT_LITERATURE_SOURCES,
  fetchImpl = globalThis.fetch,
  signal,
  mailto,
} = {}) {
  const normalizedQuery = requireString(query, 'query', { min: 2, max: 500 });
  const n = optionalInteger(limit, 'limit', { min: 1, max: 20, default: 10 });
  const from = optionalInteger(yearFrom, 'year_from', { min: 1800, max: 2200 });
  const to = optionalInteger(yearTo, 'year_to', { min: 1800, max: 2200 });
  if (from !== undefined && to !== undefined && from > to) fail('INVALID_INPUT', 'year_from must not be greater than year_to.');
  const oa = optionalBoolean(openAccessOnly, 'open_access_only', { default: false });
  if (!Array.isArray(sources) || sources.length === 0) fail('INVALID_INPUT', 'sources must be a non-empty array.');
  if (sources.length > LITERATURE_SOURCES.length || sources.some(source => !LITERATURE_SOURCES.includes(source))) {
    fail('INVALID_INPUT', `sources must use: ${LITERATURE_SOURCES.join(', ')}.`);
  }
  if (new Set(sources).size !== sources.length) fail('INVALID_INPUT', 'sources must not contain duplicates.');
  if (typeof fetchImpl !== 'function') fail('INVALID_INPUT', 'A fetch implementation is required.');

  const settled = await Promise.all(sources.map(async (source, sourceIndex) => {
    try {
      const records = await SOURCE_FUNCTIONS[source]({ query: normalizedQuery, limit: n, yearFrom: from, yearTo: to, openAccessOnly: oa, fetchImpl, signal, mailto });
      return {
        name: source,
        status: 'ok',
        returned: records.length,
        records: records.map((record, index) => ({ ...record, _ranks: [{ source, rank: sourceIndex * 100 + index }] })),
      };
    } catch (error) {
      if (signal?.aborted) throw error;
      return { name: source, status: 'error', returned: 0, error: asResearchError(error).message, records: [] };
    }
  }));

  let results = mergePapers(settled.flatMap(entry => entry.records));
  results = results.filter(paper => {
    if (from !== undefined && Number.isInteger(paper.year) && paper.year < from) return false;
    if (to !== undefined && Number.isInteger(paper.year) && paper.year > to) return false;
    if (oa && !paper.openAccessUrl) return false;
    return true;
  });
  results.sort((a, b) => (a._bestRank - b._bestRank) || ((b.citations || 0) - (a.citations || 0)) || (b.year || 0) - (a.year || 0));
  results = results.slice(0, n).map(({ _bestRank, _ranks, ...paper }) => ({
    ...paper,
    authors: paper.authors || [],
    title: paper.title || '(untitled)',
  }));
  return {
    query: normalizedQuery,
    results,
    count: results.length,
    sources: settled.map(({ records, ...entry }) => entry),
  };
}

export async function getWorkByDoi(doi, { fetchImpl = globalThis.fetch, signal, mailto } = {}) {
  const normalized = normalizeDoi(doi);
  if (!normalized) fail('INVALID_INPUT', 'A valid DOI is required.');
  const url = new URL(`https://api.openalex.org/works/https://doi.org/${encodeURIComponent(normalized)}`);
  if (mailto) url.searchParams.set('mailto', mailto);
  try {
    const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
    return openAlexPaper(data);
  } catch (primaryError) {
    if (signal?.aborted) throw primaryError;
    let fallbackError;
    try {
      const fallback = await fetchJson(fetchImpl, `https://api.crossref.org/works/${encodeURIComponent(normalized)}`, { signal, timeoutMs: 30000 });
      if (fallback?.message) return crossrefPaper(fallback.message);
    } catch (error) {
      fallbackError = error;
    }
    fail('NOT_FOUND_OR_UNAVAILABLE', `OpenAlex failed (${asResearchError(primaryError).message}) and Crossref fallback also failed${fallbackError ? ` (${asResearchError(fallbackError).message})` : ''}.`);
  }
}

export async function getArxivById(value, { fetchImpl = globalThis.fetch, signal } = {}) {
  const id = normalizeArxivId(value);
  if (!id) fail('INVALID_INPUT', 'A valid arXiv identifier is required.');
  const url = new URL('https://export.arxiv.org/api/query');
  url.searchParams.set('id_list', id);
  const { text } = await fetchText(fetchImpl, url, { signal, timeoutMs: 30000 });
  const papers = parseArxivFeed(text);
  if (papers.length === 0) fail('NOT_FOUND', `arXiv returned no record for ${id}.`);
  return papers[0];
}

export function formatPapersForDisplay(payload) {
  const lines = [];
  lines.push(`${payload.count ?? payload.results?.length ?? 0} result(s) for “${oneLine(payload.query, 120)}”.`);
  if (Array.isArray(payload.sources)) {
    const failed = payload.sources.filter(source => source.status !== 'ok');
    if (failed.length) lines.push(`Sources unavailable: ${failed.map(source => `${source.name} — ${oneLine(source.error || 'unknown error', 160)}`).join('; ')}. These are unknown, not evidence of absence.`);
  }
  (payload.results || []).forEach((paper, index) => {
    const meta = [paper.year || 'n.d.', paper.venue || '', (paper.authors || []).slice(0, 3).join(', ') + ((paper.authors || []).length > 3 ? ' et al.' : '')].filter(Boolean).join(' · ');
    lines.push(`\n[${index + 1}] ${paper.title}\n${meta}\n${paper.id || paper.url || ''}${paper.openAccessUrl ? '\nOpen access: ' + paper.openAccessUrl : ''}${paper.abstract ? '\n' + oneLine(paper.abstract, 700) : ''}`);
  });
  return lines.join('\n');
}

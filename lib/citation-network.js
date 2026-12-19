import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { asResearchError, fail } from './errors.js';
import { fetchJson } from './http.js';
import { getPaper } from './paper-library.js';
import { getWorkByDoi, normalizeDoi, reconstructAbstract, searchLiterature } from './literature.js';
import { storeDir } from './store.js';
import { optionalInteger, requireString } from './util.js';

const OPENALEX_WORKS = 'https://api.openalex.org/works';
const DEFAULT_SOURCES = ['openalex', 'crossref', 'arxiv', 'semanticscholar'];
const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'using', 'via', 'toward', 'towards', 'based', 'study', 'analysis', 'learning', 'model', 'models', 'method', 'methods', 'research', 'review', 'survey', 'novel', 'new', 'using', 'about', 'over', 'under', 'that', 'this', 'are', 'was', 'were', 'its', 'their']);

function openAlexSelect(extra = '') {
  return ['id', 'doi', 'display_name', 'publication_year', 'authorships', 'primary_location', 'best_oa_location', 'open_access', 'cited_by_count', extra].filter(Boolean).join(',');
}

function normalizeOpenAlexWork(item) {
  const doi = normalizeDoi(item.doi);
  const authors = (item.authorships || []).map(authorship => authorship?.author?.display_name || '').filter(Boolean);
  const venue = item.primary_location?.source?.display_name || '';
  return {
    openAlexId: item.id || '', id: doi ? `doi:${doi}` : item.id || '', title: String(item.display_name || item.title || '').replace(/\s+/g, ' ').trim(), authors,
    year: Number.isInteger(item.publication_year) ? item.publication_year : null, venue, doi,
    url: item.primary_location?.landing_page_url || (doi ? `https://doi.org/${doi}` : item.id || ''),
    openAccessUrl: item.best_oa_location?.pdf_url || item.open_access?.oa_url || item.primary_location?.pdf_url || '',
    citations: Number.isFinite(item.cited_by_count) ? item.cited_by_count : null,
    abstract: reconstructAbstract(item.abstract_inverted_index) || '',
  };
}

function shortOpenAlexId(id) { return String(id || '').split('/').pop(); }

async function resolveSeed(root, args, { fetchImpl, signal, mailto }) {
  if (args.paperId !== undefined) {
    const paper = await getPaper(root, args.paperId);
    if (paper.doi) return { work: await getWorkByDoi(paper.doi, { fetchImpl, signal, mailto }), localPaper: paper };
    if (paper.title) {
      const found = await searchLiterature({ query: paper.title, limit: 1, sources: ['openalex'], fetchImpl, signal, mailto });
      if (found.results.length) return { work: found.results[0], localPaper: paper };
    }
    fail('INVALID_INPUT', 'The local paper has no DOI and OpenAlex did not find a title match. Provide doi or title explicitly.');
  }
  if (args.doi !== undefined) return { work: await getWorkByDoi(args.doi, { fetchImpl, signal, mailto }), localPaper: null };
  if (args.title !== undefined) {
    const found = await searchLiterature({ query: args.title, limit: 1, sources: ['openalex'], fetchImpl, signal, mailto });
    if (!found.results.length) fail('NOT_FOUND_OR_UNAVAILABLE', 'OpenAlex found no work for that title.');
    return { work: found.results[0], localPaper: null };
  }
  fail('INVALID_INPUT', 'Provide paperId (with DOI/title), doi or title for citation tracing.');
}

function cleanLabel(value) { return String(value || '').replace(/["\n\r]/g, ' ').replace(/\|/g, '/').slice(0, 110); }

function graphMermaid(seed, references, citations) {
  const lines = ['flowchart LR', `  S["${cleanLabel(seed.title)}"]`];
  references.forEach((item, index) => { lines.push(`  R${index}["${cleanLabel(item.title)}"]`); lines.push(`  R${index} --> S`); });
  citations.forEach((item, index) => { lines.push(`  C${index}["${cleanLabel(item.title)}"]`); lines.push(`  S --> C${index}`); });
  return `${lines.join('\n')}\n`;
}

export async function traceCitations(root, args = {}, { fetchImpl = globalThis.fetch, signal, mailto } = {}) {
  const limit = optionalInteger(args.limit, 'limit', { min: 1, max: 25, default: 10 });
  const { work, localPaper } = await resolveSeed(root, args, { fetchImpl, signal, mailto });
  const seedShort = shortOpenAlexId(work.openAlexId);
  if (!seedShort) fail('INVALID_RESPONSE', 'OpenAlex seed has no work id.');
  const seedUrl = new URL(`${OPENALEX_WORKS}/${encodeURIComponent(seedShort)}`);
  seedUrl.searchParams.set('select', openAlexSelect('referenced_works'));
  if (mailto) seedUrl.searchParams.set('mailto', mailto);
  const rawSeed = await fetchJson(fetchImpl, seedUrl, { signal, timeoutMs: 30000 });
  const seed = normalizeOpenAlexWork(rawSeed);
  const referenceIds = Array.isArray(rawSeed.referenced_works) ? rawSeed.referenced_works.slice(0, limit) : [];
  const references = [], warnings = [];
  for (const rawId of referenceIds) {
    const id = shortOpenAlexId(rawId);
    try {
      const url = new URL(`${OPENALEX_WORKS}/${encodeURIComponent(id)}`);
      url.searchParams.set('select', openAlexSelect('abstract_inverted_index'));
      if (mailto) url.searchParams.set('mailto', mailto);
      const item = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
      references.push(normalizeOpenAlexWork(item));
    } catch (error) { warnings.push({ relation: 'reference', id, error: asResearchError(error).message }); }
  }
  const citations = [];
  try {
    const url = new URL(OPENALEX_WORKS);
    url.searchParams.set('filter', `cites:${seedShort}`);
    url.searchParams.set('sort', 'cited_by_count:desc');
    url.searchParams.set('per-page', String(limit));
    url.searchParams.set('select', openAlexSelect('abstract_inverted_index'));
    if (mailto) url.searchParams.set('mailto', mailto);
    const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
    citations.push(...(data.results || []).map(normalizeOpenAlexWork));
  } catch (error) { warnings.push({ relation: 'citation', error: asResearchError(error).message }); }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = path.join(storeDir(root, 'citations'), 'traces');
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${seedShort}-${stamp}.json`);
  const trace = { seed: { ...seed, referencedWorkIds: rawSeed.referenced_works || [] }, localPaperId: localPaper?.id || null, references, citations, warnings, source: 'openalex', createdAt: new Date().toISOString(), note: 'OpenAlex citation links are indexed metadata; verify citation direction and coverage against the source. Reference metadata may be incomplete.' };
  await writeFile(file, `${JSON.stringify(trace, null, 2)}\n`, 'utf8');
  return { seed, localPaperId: localPaper?.id || null, references, citations, counts: { references: references.length, citations: citations.length, referencesAvailable: (rawSeed.referenced_works || []).length }, warnings, traceFile: path.relative(root, file).replaceAll('\\', '/'), mermaid: graphMermaid(seed, references, citations), source: 'openalex' };
}

function topCount(entries, limit = 12) { return [...entries.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name, count]) => ({ name, count })); }

function landscapeKeywords(results) {
  const counts = new Map();
  for (const paper of results) {
    const text = String(paper.title || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/-/g, ' ');
    for (const token of text.split(/\s+/)) {
      if (token.length < 3 || STOP_WORDS.has(token)) continue;
      counts.set(token, (counts.get(token) || 0) + 1);
    }
  }
  return topCount(counts, 15);
}

export async function landscapeResearch(root, args = {}, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const query = requireString(args.query, 'query', { min: 2, max: 500 });
  const limit = optionalInteger(args.limit, 'limit', { min: 1, max: 20, default: 10 });
  const sources = Array.isArray(args.sources) ? args.sources : DEFAULT_SOURCES;
  const response = await searchLiterature({ query, limit, yearFrom: args.yearFrom, yearTo: args.yearTo, sources, fetchImpl, signal, mailto: config.contactEmail });
  const results = response.results;
  const byYear = topCount(results.reduce((map, paper) => { if (Number.isInteger(paper.year)) map.set(paper.year, (map.get(paper.year) || 0) + 1); return map; }, new Map()), 30).sort((a, b) => a.name - b.name);
  const venues = topCount(results.reduce((map, paper) => { if (paper.venue) map.set(paper.venue, (map.get(paper.venue) || 0) + 1); return map; }, new Map()), 12);
  const topPapers = [...results].sort((a, b) => (b.citations || 0) - (a.citations || 0)).slice(0, 10).map(paper => ({ title: paper.title, authors: paper.authors, year: paper.year, venue: paper.venue, doi: paper.doi, url: paper.url, citations: paper.citations ?? null }));
  const report = { query, sources, sourceStatus: response.sources, failedSources: response.sources.filter(source => source.status !== 'ok'), count: response.count, byYear, topVenues: venues, topKeywords: landscapeKeywords(results), topPapers, generatedAt: new Date().toISOString(), caveat: 'Landscape counts cover only the returned sample and queried sources; missing sources and query wording change the picture. They are not a systematic review.' };
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = path.join(storeDir(root, 'citations'), 'landscapes');
  await mkdir(dir, { recursive: true });
  const jsonFile = path.join(dir, `${slugifyQuery(query)}-${stamp}.json`);
  const mdFile = path.join(dir, `${slugifyQuery(query)}-${stamp}.md`);
  const md = [`# Research landscape: ${query}`, '', `Sources: ${response.sources.map(source => `${source.name}(${source.status}${source.status === 'ok' ? `, ${source.returned}` : ''})`).join(', ')}`, '', `Returned sample: ${response.count}`, '', '## By year', '', ...(byYear.length ? byYear.map(item => `- ${item.name}: ${item.count}`) : ['- —']), '', '## Top venues', '', ...(venues.length ? venues.map(item => `- ${item.name}: ${item.count}`) : ['- —']), '', '## Keyword frequencies in titles', '', ...(landscapeKeywords(results).length ? landscapeKeywords(results).map(item => `- ${item.name}: ${item.count}`) : ['- —']), '', '## Most-cited papers in the sample', '', ...(topPapers.length ? topPapers.map(item => `- ${item.title}${item.year ? ` (${item.year})` : ''}${item.citations !== null ? ` — cited ${item.citations}` : ''}`) : ['- —']), '', `_${report.caveat}_`, ''].join('\n');
  await writeFile(jsonFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile(mdFile, md, 'utf8');
  return { ...report, jsonFile: path.relative(root, jsonFile).replaceAll('\\', '/'), markdownFile: path.relative(root, mdFile).replaceAll('\\', '/') };
}

function slugifyQuery(value) {
  const ascii = String(value || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return ascii || `query-${Date.now()}`;
}

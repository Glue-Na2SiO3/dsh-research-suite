import { asResearchError, fail } from './errors.js';
import { fetchJson } from './http.js';
import { normalizeDoi } from './literature.js';
import { cleanText, normalizeTitleKey, oneLine, optionalInteger, stringArray } from './util.js';

function yearFromReference(text) {
  const withoutDoi = String(text).replace(/10\.\d{4,9}\/[^\s]+/gi, ' ');
  const matches = [...withoutDoi.matchAll(/\b(1[89]\d{2}|20\d{2})\b/g)].map(match => Number(match[1]));
  return matches.length ? matches[matches.length - 1] : undefined;
}

function crossrefTitle(item) {
  const title = Array.isArray(item?.title) ? item.title[0] : item?.title;
  return cleanText(String(title || '').replace(/<[^>]+>/g, ' '));
}

function crossrefYear(item) {
  const parts = item?.issued?.['date-parts']?.[0] || item?.published?.['date-parts']?.[0] || item?.created?.['date-parts']?.[0];
  return Array.isArray(parts) && Number.isInteger(parts[0]) ? parts[0] : undefined;
}

function crossrefAuthors(item) {
  return (item?.author || []).map(author => author.family || author.name || '').filter(Boolean);
}

function titleCoverage(title, reference) {
  const titleTokens = [...new Set(normalizeTitleKey(title).split(' ').filter(token => token.length > 1))];
  if (titleTokens.length === 0) return 0;
  const referenceTokens = new Set(normalizeTitleKey(reference).split(' '));
  return titleTokens.filter(token => referenceTokens.has(token)).length / titleTokens.length;
}

async function crossrefByDoi(doi, opts) {
  const data = await fetchJson(opts.fetchImpl, `https://api.crossref.org/works/${encodeURIComponent(doi)}`, opts);
  return data?.message;
}

async function crossrefByReference(reference, opts) {
  const url = new URL('https://api.crossref.org/works');
  url.searchParams.set('query.bibliographic', reference);
  url.searchParams.set('rows', '5');
  url.searchParams.set('select', 'DOI,title,author,issued,container-title,URL,type');
  if (opts.mailto) url.searchParams.set('mailto', opts.mailto);
  const data = await fetchJson(opts.fetchImpl, url, { signal: opts.signal, timeoutMs: 30000 });
  const items = data?.message?.items;
  if (!Array.isArray(items)) fail('INVALID_RESPONSE', 'Crossref returned no message.items array.');
  return items;
}

function issuesForReference(reference, item) {
  const issues = [];
  const title = crossrefTitle(item);
  const coverage = titleCoverage(title, reference);
  if (title && coverage < 0.8) issues.push(`title overlap with reference is ${(coverage * 100).toFixed(0)}%`);
  const yearMention = yearFromReference(reference);
  const actualYear = crossrefYear(item);
  if (yearMention !== undefined && actualYear !== undefined && yearMention !== actualYear) issues.push(`year differs (reference ${yearMention}, record ${actualYear})`);
  const firstAuthor = crossrefAuthors(item)[0];
  if (firstAuthor && !normalizeTitleKey(reference).includes(normalizeTitleKey(firstAuthor))) issues.push(`first author '${firstAuthor}' not found in reference text`);
  return { issues, coverage };
}

/**
 * Check references against Crossref. HTTP/network failures are reported as
 * 'unavailable' (unknown), never as 'not_found'.
 */
export async function verifyReferences({ references, fetchImpl = globalThis.fetch, signal, mailto } = {}) {
  const list = stringArray(references, 'references', { min: 1, max: 20, itemMax: 3000 });
  if (typeof fetchImpl !== 'function') fail('INVALID_INPUT', 'A fetch implementation is required.');
  const results = [];
  for (const reference of list) {
    const doiMatch = /10\.\d{4,9}\/[^\s"'<>]+/i.exec(reference);
    const doi = doiMatch ? normalizeDoi(doiMatch[0]) : undefined;
    const base = { input: oneLine(reference, 320), doi: doi || undefined };
    let item;
    let queried = false;
    let failure;
    try {
      if (doi) {
        item = await crossrefByDoi(doi, { fetchImpl, signal, mailto });
        queried = true;
      } else {
        const candidates = await crossrefByReference(reference, { fetchImpl, signal, mailto });
        queried = true;
        const scored = candidates.map(candidate => ({ candidate, coverage: titleCoverage(crossrefTitle(candidate), reference) }))
          .sort((a, b) => b.coverage - a.coverage);
        if (scored[0] && scored[0].coverage >= 0.8) item = scored[0].candidate;
      }
    } catch (error) {
      failure = asResearchError(error);
    }
    if (failure) {
      const notFound = /HTTP 404\b/.test(failure.message) && doi;
      results.push({ ...base, status: notFound ? 'not_found' : 'unavailable', reason: failure.message, issues: [], source: 'Crossref' });
      continue;
    }
    if (!item) {
      results.push({ ...base, status: 'not_found', reason: 'No sufficiently matching Crossref record was returned. This is not proof that the work does not exist.', issues: [], source: 'Crossref' });
      continue;
    }
    const { issues, coverage } = issuesForReference(reference, item);
    let isRetracted;
    let retractionCheck = 'not_run';
    const resolvedDoi = normalizeDoi(item.DOI) || doi;
    if (resolvedDoi) {
      try {
        const openAlexUrl = new URL(`https://api.openalex.org/works/https://doi.org/${encodeURIComponent(resolvedDoi)}`);
        if (mailto) openAlexUrl.searchParams.set('mailto', mailto);
        const openAlex = await fetchJson(fetchImpl, openAlexUrl, { signal, timeoutMs: 20000 });
        isRetracted = openAlex?.is_retracted === true;
        retractionCheck = 'ok';
        if (isRetracted) issues.push('OpenAlex marks this work as retracted');
      } catch (error) {
        if (signal?.aborted) throw error;
        retractionCheck = 'unavailable';
      }
    }
    results.push({
      ...base,
      status: isRetracted ? 'retracted' : issues.length ? 'needs_review' : 'verified',
      matched: { title: crossrefTitle(item), year: crossrefYear(item), firstAuthor: crossrefAuthors(item)[0], doi: resolvedDoi, url: item.URL || (resolvedDoi ? `https://doi.org/${resolvedDoi}` : '') },
      titleCoverage: Number(coverage.toFixed(3)),
      issues,
      retractionCheck,
      source: 'Crossref',
      note: issues.length ? 'Field-level discrepancies were found; inspect the matched record and the original source.' : 'Crossref identity and fields agree with the supplied text. This does not validate the content or citation claims.',
    });
  }
  const counts = {};
  for (const status of ['verified', 'needs_review', 'not_found', 'unavailable', 'retracted']) counts[status] = results.filter(item => item.status === status).length;
  return {
    total: results.length,
    counts,
    results,
    limitations: 'Crossref/OpenAlex coverage is incomplete. Unanswered or unavailable sources are unknown, not evidence that a reference does not exist. Check retraction notices at the publisher before submission.',
  };
}

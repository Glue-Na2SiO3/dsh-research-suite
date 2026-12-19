import { fail } from './errors.js';
import { fetchJson } from './http.js';
import { optionalInteger, requireString } from './util.js';

export const VENUE_TYPES = Object.freeze(['all', 'journal', 'conference', 'repository']);

export async function searchVenues({ query, limit = 10, type = 'all', fetchImpl = globalThis.fetch, signal, mailto } = {}) {
  const q = requireString(query, 'query', { min: 2, max: 200 });
  const n = optionalInteger(limit, 'limit', { min: 1, max: 20, default: 10 });
  if (!VENUE_TYPES.includes(type)) fail('INVALID_INPUT', `type must be one of: ${VENUE_TYPES.join(', ')}.`);
  const url = new URL('https://api.openalex.org/sources');
  url.searchParams.set('search', q);
  url.searchParams.set('per-page', String(n));
  url.searchParams.set('select', 'id,display_name,type,publisher,issn_l,homepage_url,works_count,cited_by_count,summary_stats,is_oa,country_code');
  if (type !== 'all') url.searchParams.set('filter', `type:${type}`);
  if (mailto) url.searchParams.set('mailto', mailto);
  const data = await fetchJson(fetchImpl, url, { signal, timeoutMs: 30000 });
  if (!Array.isArray(data?.results)) fail('INVALID_RESPONSE', 'OpenAlex returned no sources array.');
  return {
    query: q,
    type,
    count: data.results.length,
    results: data.results.map(source => ({
      id: source.id,
      name: source.display_name,
      type: source.type,
      publisher: source.publisher || '',
      issnL: source.issn_l || undefined,
      homepageUrl: source.homepage_url || undefined,
      worksCount: Number.isFinite(source.works_count) ? source.works_count : undefined,
      citedByCount: Number.isFinite(source.cited_by_count) ? source.cited_by_count : undefined,
      hIndex: Number.isFinite(source.summary_stats?.h_index) ? source.summary_stats.h_index : undefined,
      isOpenAccess: source.is_oa === true,
      countryCode: source.country_code || undefined,
    })),
    note: 'Venue metadata comes from OpenAlex. Rankings, acceptance rates, scope fit and current calls for papers must be checked on the official venue website.',
  };
}

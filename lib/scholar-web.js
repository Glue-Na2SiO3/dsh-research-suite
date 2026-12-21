import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail, asResearchError } from './errors.js';
import { downloadPaper } from './download.js';
import { extractPdfBytes } from './extract.js';
import { assertPublicHttpUrl, fetchJson, fetchText } from './http.js';
import { decodeEntities, stripMarkup } from './literature.js';
import { addAttachment, addPaper, getPaper, paperPaths, setPaperTextIndex, summarizePaper } from './paper-library.js';
import { autoClassifyPaper } from './auto-classify.js';
import { bibEntryToPaper, parseBibTeX } from './citations.js';
import { ensureUnder, optionalInteger, requireString, slugify, stringArray } from './util.js';

const SERP_API = 'https://serpapi.com/search.json';
const DEFAULT_SCHOLAR_BASES = ['https://scholar.google.com', 'https://scholar.google.com.hk'];
const CNKI_DEFAULT = 'https://kns.cnki.net';

function envBaseUrls() {
  const raw = process.env.RESEARCH_SCHOLAR_BASE_URLS || '';
  return raw.split(/[;,]/).map(item => item.trim()).filter(Boolean);
}

function configBaseUrls(config = {}) {
  const value = config.scholarBaseUrls;
  const fromConfig = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[;,]/) : [];
  return [...new Set([...fromConfig.map(item => String(item).trim()).filter(Boolean), ...envBaseUrls(), ...DEFAULT_SCHOLAR_BASES])];
}

function serpKey(config = {}) {
  return config.serpApiKey || process.env.SERPAPI_API_KEY || process.env.SERP_API_KEY || '';
}

function baseUrlFrom(config, args, key, fallback) {
  const requested = args?.baseUrl || config[key] || process.env[key === 'cnkiBaseUrl' ? 'RESEARCH_CNKI_BASE_URL' : ''] || fallback;
  return assertPublicHttpUrl(requested, 'baseUrl').toString().replace(/\/+$/, '');
}

function cleanHtml(value) {
  return decodeEntities(stripMarkup(String(value || ''))).replace(/\s+/g, ' ').trim();
}

function yearOf(text) {
  const match = String(text || '').match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function normalizeResult(input, provider) {
  const title = cleanHtml(input.title || '').replace(/^\[(?:PDF|HTML|BOOK|CITATION)\]\s*/i, '').trim();
  const authors = (Array.isArray(input.authors) ? input.authors : typeof input.authors === 'string' ? input.authors.split(/[,;，、]/) : []).map(author => typeof author === 'string' ? author : author?.name || '').map(cleanHtml).filter(Boolean);
  const url = input.url || input.link || '';
  const pdfUrl = input.pdfUrl || input.pdfLink || '';
  return {
    id: input.id || `${provider}:${createHash('sha1').update(`${title}|${url}`).digest('hex').slice(0, 12)}`,
    title, authors, year: Number.isInteger(input.year) ? input.year : yearOf(input.year || input.publicationInfo || ''), venue: cleanHtml(input.venue || ''), abstract: cleanHtml(input.abstract || ''), snippet: cleanHtml(input.snippet || ''),
    url, pdfUrl, openAccessUrl: input.openAccessUrl || pdfUrl || '', citedBy: Number.isFinite(input.citedBy) ? input.citedBy : null,
    source: provider, sources: [provider],
  };
}

function authorsFromSummary(summary) {
  const left = String(summary || '').split(/\s+-\s+/)[0] || '';
  return left.split(/,\s*/).map(item => item.trim()).filter(Boolean);
}

function parseSerpResult(item) {
  const summary = item?.publication_info?.summary || '';
  const parts = summary.split(/\s+-\s+/);
  const authors = (Array.isArray(item.authors) ? item.authors : Array.isArray(item.publication_info?.authors) ? item.publication_info.authors : authorsFromSummary(summary)).map(author => typeof author === 'string' ? author : author?.name || '').filter(Boolean);
  const resources = Array.isArray(item.resources) ? item.resources : [];
  const pdf = resources.find(resource => /pdf/i.test(`${resource.file_format || ''} ${resource.link || ''}`) || /\.pdf(?:$|[?#])/i.test(resource.link || ''))?.link
    || (item.link && /\.pdf(?:$|[?#])/i.test(item.link) ? item.link : '');
  return normalizeResult({
    id: `gscholar:${item.result_id || item.position || item.title}`,
    title: item.title, authors, year: item.publication_info?.year || yearOf(summary), venue: parts.length > 1 ? parts[1].replace(/,\s*(19|20)\d{2}.*$/, '') : (item.publication_info?.venue || summary),
    snippet: item.snippet, url: item.link, pdfUrl: pdf,
    citedBy: item.inline_links?.cited_by?.total ?? item.cited_by?.total ?? null,
  }, 'google_scholar');
}

export async function searchSerpApiScholar({ query, limit = 10, yearFrom, yearTo }, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const key = serpKey(config);
  if (!key) fail('PROVIDER_NOT_CONFIGURED', 'Google Scholar via SerpAPI needs an API key. Set config.serpApiKey or SERPAPI_API_KEY; the suite never uses unofficial reverse-engineered access.');
  const params = new URLSearchParams({ engine: 'google_scholar', q: query, num: String(Math.min(20, Math.max(1, limit))), hl: 'en', api_key: key });
  if (Number.isInteger(yearFrom)) params.set('as_ylo', String(yearFrom));
  if (Number.isInteger(yearTo)) params.set('as_yhi', String(yearTo));
  const data = await fetchJson(fetchImpl, `${SERP_API}?${params.toString()}`, { signal, timeoutMs: 45000 });
  if (data.error) fail('PROVIDER_ERROR', `SerpAPI Google Scholar error: ${String(data.error).slice(0, 500)}`);
  const raw = Array.isArray(data.organic_results) ? data.organic_results.slice(0, limit) : [];
  return { provider: 'google_scholar', query, totalResults: data.search_information?.total_results ?? raw.length, results: raw.map(parseSerpResult), note: 'Google Scholar results via SerpAPI. Metadata may be abbreviated; verify against the publisher or DOI.' };
}

export function parseScholarHtml(html, baseUrl = 'https://scholar.google.com') {
  const blocks = String(html || '').split(/<div[^>]+class=["'][^"']*\bgs_ri\b[^"']*["'][^>]*>/i).slice(1);
  const results = [];
  for (const block of blocks) {
    const head = block.match(/<h3[^>]*class=["'][^"']*\bgs_rt\b[^"']*["'][^>]*>([\s\S]*?)<\/h3>/i);
    if (!head) continue;
    const titleHtml = head[1];
    const title = cleanHtml(titleHtml).replace(/^\[(?:PDF|HTML|BOOK|CITATION)\]\s*/i, '');
    if (!title) continue;
    const titleLink = titleHtml.match(/<a[^>]+href=["']([^"']+)["']/i);
    const link = titleLink ? new URL(decodeEntities(titleLink[1]), baseUrl).toString() : '';
    const metaMatch = block.match(/<div[^>]+class=["'][^"']*\bgs_a\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    const meta = cleanHtml(metaMatch?.[1] || '');
    const segments = meta.split(/\s+-\s+/);
    const authors = (segments[0] || '').split(/,\s*/).map(item => item.trim()).filter(Boolean);
    const venue = segments.length > 1 ? segments[1].replace(/,\s*(19|20)\d{2}.*$/, '') : '';
    const snippetMatch = block.match(/<div[^>]+class=["'][^"']*\bgs_rs\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    let pdfUrl = '';
    for (const match of block.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const href = decodeEntities(match[1]);
      const label = cleanHtml(match[2]);
      if (/\.pdf(?:$|[?#])/i.test(href) || /^\[PDF\]/i.test(label)) { pdfUrl = new URL(href, baseUrl).toString(); break; }
    }
    results.push(normalizeResult({ title, authors, year: yearOf(meta), venue, snippet: cleanHtml(snippetMatch?.[1] || ''), url: link, pdfUrl }, 'google_scholar_web'));
  }
  return results;
}

export async function searchScholarHtml({ query, limit = 10, baseUrls }, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const bases = [...new Set([...(Array.isArray(baseUrls) ? baseUrls : []), ...configBaseUrls(config)].map(item => assertPublicHttpUrl(item, 'scholarBaseUrl').toString().replace(/\/+$/, '')))];
  const attempts = [];
  for (const base of bases) {
    const searchUrl = new URL('/scholar', base);
    searchUrl.searchParams.set('q', query); searchUrl.searchParams.set('hl', 'en'); searchUrl.searchParams.set('num', String(Math.min(20, Math.max(1, limit))));
    try {
      const { text } = await fetchText(fetchImpl, searchUrl.toString(), { signal, timeoutMs: 30000, headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36' }, maxBytes: 4 * 1024 * 1024 });
      if (/unusual traffic|not a robot|sorry\/index|captcha|安全验证/i.test(text)) {
        attempts.push({ base, code: 'PROVIDER_BLOCKED', message: 'Google Scholar returned an anti-bot or verification interstitial.' }); continue;
      }
      const results = parseScholarHtml(text, base).slice(0, limit);
      if (!results.length && /gs_ri|gs_rt/.test(text)) { attempts.push({ base, code: 'INVALID_RESPONSE', message: 'The page structure did not contain parseable results.' }); continue; }
      return { provider: 'google_scholar_web', query, results, totalResults: results.length, sourceBase: base, attempts, note: 'Direct Scholar/mirror HTML can change or require a browser verification. No CAPTCHA bypass is attempted; configure SerpAPI for stable access.' };
    } catch (error) {
      const wrapped = asResearchError(error);
      attempts.push({ base, code: wrapped.code || 'PROVIDER_ERROR', message: wrapped.message });
    }
  }
  fail('PROVIDER_UNAVAILABLE', `Google Scholar direct/mirror search was unavailable in all configured endpoints. ${attempts.map(item => `${item.base}: ${item.code}: ${item.message}`).join(' | ')} Use a SerpAPI key, a user-configured mirror, or import an official export/PDF.`);
}

export function buildCnkiSearchForm(query, { pageSize = 20 } = {}) {
  const queryJson = {
    Platform: '', Resource: 'CROSSDB', Classid: 'WD0FTY92', Products: '',
    QNode: { QGroup: [
      { Key: 'Subject', Title: '', Logic: 0, Items: [], ChildItems: [
        { Key: 'input[data-tipid=gradetxt-1]', Title: '主题', Logic: 0, Items: [
          { Key: 'input[data-tipid=gradetxt-1]', Title: '主题', Logic: 0, Field: 'SU', Operator: 'DEFAULT', Value: query, Value2: '' },
        ], ChildItems: [] },
      ] },
      { Key: 'ControlGroup', Title: '', Logic: 0, Items: [], ChildItems: [] },
    ] },
    ExScope: '0', SearchType: 3, Rlang: 'CHINESE',
    KuaKuCode: 'YSTT4HG0,LSTPFY1C,JUP3MUPD,MPMFIG1A,EMRPGLPA,WQ0UVIAA,BLZOG7CK,PWFIRAGL,NN3FJMUV,NLBO1Z6R',
  };
  return {
    boolSearch: 'true', QueryJson: JSON.stringify(queryJson), pageNum: '1', pageSize: String(Math.min(50, Math.max(10, pageSize))),
    sortField: 'PT', sortType: 'desc', dstyle: 'listmode',
    productStr: 'YSTT4HG0,LSTPFY1C,RMJLXHZ3,JQIRZIYA,JUP3MUPD,1UR4K4HZ,BPBAFJ5S,R79MZMCB,MPMFIG1A,EMRPGLPA,J708GVCE,ML4DRIDX,WQ0UVIAA,NB3BWEHK,XVLO76FD,HR1YT1Z9,BLZOG7CK,PWFIRAGL,NN3FJMUV,NLBO1Z6R,',
    aside: '', searchFrom: '资源范围：总库;  时间范围：更新时间：不限;', CurPage: '1',
  };
}

export function parseCnkiHtml(html, baseUrl = CNKI_DEFAULT) {
  const rows = [...String(html || '').matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map(match => match[1]);
  const results = [];
  for (const row of rows) {
    const linkMatch = row.match(/<a[^>]+(?:class=["'][^"']*fz14[^"']*["'][^>]*)?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i) || row.match(/<a[^>]+href=["']([^"']+)["'][^>]*class=["'][^"']*fz14[^"']*["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!linkMatch) continue;
    const title = cleanHtml(linkMatch[2]);
    if (!title || /^[\d\s]+$/.test(title)) continue;
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(match => cleanHtml(match[1]));
    const authorIndex = cells.findIndex(cell => /^[^*]{2,}(?:;[^;]+)+$/.test(cell) && !/^\d/.test(cell));
    const authorCell = authorIndex >= 0 ? cells[authorIndex] : '';
    const year = Number((cells.find(cell => /\b(19|20)\d{2}\b/.test(cell))?.match(/\b(19|20)\d{2}\b/) || [])[0]) || null;
    const venue = cells.find(cell => /[《\u4e00-\u9fff]/.test(cell) && cell !== authorCell && cell !== title && !/\b(19|20)\d{2}\b/.test(cell)) || '';
    let link = decodeEntities(linkMatch[1]);
    try { link = new URL(link, baseUrl).toString(); } catch { link = ''; }
    results.push(normalizeResult({ title, authors: authorCell.split(/[;；]/).map(item => item.trim()).filter(Boolean), year, venue, url: link }, 'cnki'));
  }
  return results;
}

export async function searchCnki({ query, limit = 10, baseUrl }, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const base = baseUrlFrom(config, { baseUrl }, 'cnkiBaseUrl', CNKI_DEFAULT);
  const form = buildCnkiSearchForm(query, { pageSize: limit });
  try {
    const { text } = await fetchText(fetchImpl, `${base}/kns8s/brief/grid`, {
      method: 'POST', body: new URLSearchParams(form).toString(), signal, timeoutMs: 45000,
      headers: {
        accept: 'text/html, */*; q=0.8', 'content-type': 'application/x-www-form-urlencoded;charset=utf-8',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
        referer: `${base}/kns8s/AdvSearch?classid=WD0FTY92`, origin: base,
      }, maxBytes: 5 * 1024 * 1024,
    });
    if (/安全验证|验证码|captcha|verify|滑动验证/i.test(text) && !/class=["'][^"']*fz14/i.test(text)) {
      fail('PROVIDER_BLOCKED', 'CNKI returned a security verification page. This suite does not solve or bypass anti-bot challenges; use the CNKI handoff links/export or a user-supplied institutional access path.');
    }
    const results = parseCnkiHtml(text, base).slice(0, limit);
    return { provider: 'cnki', query, results, totalResults: results.length, sourceBase: base, note: 'CNKI metadata search. Full text may require institutional or personal access; download via your legitimate access and import the PDF locally.' };
  } catch (error) {
    const wrapped = asResearchError(error);
    if (wrapped.code === 'PROVIDER_BLOCKED') throw wrapped;
    if (wrapped.code === 'HTTP_STATUS' && /HTTP (403|429)/.test(wrapped.message)) fail('PROVIDER_BLOCKED', 'CNKI refused or challenged the request (HTTP 403/429). This suite does not bypass anti-bot verification. Open the CNKI search link directly, export RIS/RefWorks or download a PDF you are entitled to, then import it.');
    throw wrapped;
  }
}

export function scholarLinks({ query = '' } = {}, { config = {} } = {}) {
  const q = encodeURIComponent(query);
  const bases = [...new Set([...configBaseUrls(config).map(item => { try { return assertPublicHttpUrl(item, 'scholarBaseUrl').toString().replace(/\/+$/, ''); } catch { return ''; } }).filter(Boolean)])];
  const cnki = baseUrlFrom(config, {}, 'cnkiBaseUrl', CNKI_DEFAULT);
  return {
    googleScholar: `https://scholar.google.com/scholar?q=${q}`, cnkiSearch: `${cnki}/kns8s/defaultresult/index?kw=${q}`, cnkiAdvSearch: `${cnki}/kns8s/AdvSearch`,
    mirrors: bases.map(base => `${base}/scholar?q=${q}`),
    note: 'Links open in the user browser. Automated search uses SerpAPI or the configured public web endpoints; CNKI verification/paywalls are not bypassed.',
  };
}

export async function searchScholarWeb(root, args = {}, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const provider = args.provider || 'google_scholar';
  const query = requireString(args.query, 'query', { max: 2000 });
  const limit = optionalInteger(args.limit, 'limit', { min: 1, max: 20, default: 10 });
  if (provider === 'google_scholar') return searchSerpApiScholar({ query, limit, yearFrom: args.yearFrom, yearTo: args.yearTo }, { config, fetchImpl, signal });
  if (provider === 'google_scholar_web') return searchScholarHtml({ query, limit, baseUrls: args.baseUrls }, { config, fetchImpl, signal });
  if (provider === 'cnki') return searchCnki({ query, limit, baseUrl: args.baseUrl }, { config, fetchImpl, signal });
  fail('INVALID_INPUT', 'provider must be google_scholar, google_scholar_web or cnki.');
}

function scholarPaper(item) {
  const title = requireString(item.title, 'title', { max: 1000 });
  const text = (value, max = 3000) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const authors = Array.isArray(item.authors) ? item.authors.map(author => typeof author === 'string' ? author : author?.name || '').map(author => author.trim()).filter(Boolean) : [];
  return {
    title, authors,
    year: item.year === undefined || item.year === null ? undefined : optionalInteger(item.year, 'year', { min: 0, max: 9999, default: undefined }),
    venue: text(item.venue, 1000), abstract: text(item.snippet || item.abstract, 20000),
    doi: text(item.doi, 200), arxivId: text(item.arxivId, 100),
    url: text(item.url || item.link, 3000), openAccessUrl: text(item.pdfUrl || item.openAccessUrl, 3000),
    tags: stringArray(item.tags || [], 'tags', { max: 50, itemMax: 80 }),
  };
}

export async function importScholarItems(root, args = {}, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const items = Array.isArray(args.items) ? args.items : args.item ? [args.item] : [];
  if (!items.length) fail('INVALID_INPUT', 'Provide items (an array of normalized search results) to import.');
  if (items.length > 100) fail('INVALID_INPUT', 'At most 100 items can be imported in one call.');
  const imported = [], downloads = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') fail('INVALID_INPUT', 'Each item must be an object.');
    const paper = scholarPaper(item);
    const result = await addPaper(root, paper);
    const paperId = result.paper.id;
    imported.push({ paperId, created: result.created, title: result.paper.title, openAccessUrl: result.paper.openAccessUrl || '' });
    if (args.acquire === true) {
      try {
        const downloaded = await downloadPaper(root, { paperId, indexText: args.indexText !== false, timeoutMs: 120000 }, { fetchImpl, signal, config });
        downloads.push({ paperId, title: result.paper.title, download: downloaded });
      } catch (error) {
        const wrapped = asResearchError(error);
        downloads.push({ paperId, title: result.paper.title, error: wrapped.code || 'DOWNLOAD_FAILED', message: wrapped.message });
      }
    }
  }
  return { importedCount: imported.length, imported, downloads };
}

function parseRis(text) {
  const records = []; let current = null;
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    const match = raw.match(/^([A-Z0-9]{2,3})\s{1,2}-\s?(.*)$/);
    if (!match) continue;
    const [, tag, value] = match;
    if (tag === 'TY') { if (current) records.push(current); current = { type: value.trim(), tags: {} }; continue; }
    if (!current) continue;
    (current.tags[tag] ||= []).push(value.trim());
    if (tag === 'ER') { records.push(current); current = null; }
  }
  if (current) records.push(current);
  return records.map(record => ({
    title: record.tags.TI?.[0] || record.tags.T1?.[0] || '', authors: [...(record.tags.AU || []), ...(record.tags.A1 || [])],
    year: yearOf(record.tags.PY?.[0] || record.tags.Y1?.[0] || ''), venue: record.tags.JO?.[0] || record.tags.JF?.[0] || record.tags.T2?.[0] || '',
    doi: record.tags.DO?.[0] || '', url: record.tags.UR?.[0] || record.tags.LK?.[0] || '', abstract: record.tags.AB?.[0] || record.tags.N2?.[0] || '', tags: record.tags.KW || [],
  })).filter(record => record.title);
}

function parseRefworks(text) {
  const records = []; let current = null;
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    if (!raw.trim()) { if (current) { records.push(current); current = null; } continue; }
    const match = raw.match(/^([A-Z0-9]{2,3})\s+(.*)$/);
    if (!match) continue;
    const [, tag, value] = match;
    if (!current) current = {};
    (current[tag] ||= []).push(value.trim());
  }
  if (current) records.push(current);
  return records.map(record => ({
    title: record.T1?.[0] || record.TI?.[0] || '', authors: [...(record.A1 || []), ...(record.AU || [])],
    year: yearOf(record.YR?.[0] || record.PY?.[0] || ''), venue: record.JF?.[0] || record.JO?.[0] || record.T2?.[0] || '',
    doi: record.DO?.[0] || '', url: record.LK?.[0] || record.UR?.[0] || '', abstract: record.AB?.[0] || '', tags: record.K1 || [],
  })).filter(record => record.title);
}

export function parseRecords(text, format = 'auto') {
  const sample = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!sample) fail('INVALID_INPUT', 'content must not be empty.');
  let chosen = format;
  if (!chosen || chosen === 'auto') chosen = /^TY\s{1,2}-/m.test(sample) ? 'ris' : /^RT\s+/m.test(sample) ? 'refworks' : /^@\w+\{/m.test(sample) ? 'bibtex' : '';
  if (chosen === 'ris') return parseRis(sample);
  if (chosen === 'refworks') return parseRefworks(sample);
  if (chosen === 'bibtex') return parseBibTeX(sample).map(entry => { const paper = bibEntryToPaper(entry); return { ...paper, tags: [] }; });
  fail('INVALID_INPUT', 'Could not detect the record format. Use format ris, refworks or bibtex.');
}

export async function importScholarRecords(root, args = {}, { config = {}, fetchImpl = globalThis.fetch, signal } = {}) {
  const records = parseRecords(args.content, args.format || 'auto');
  if (!records.length) fail('INVALID_INPUT', 'No records were recognized in the supplied content.');
  return importScholarItems(root, { ...args, items: records }, { config, fetchImpl, signal });
}

function looksLikePdf(bytes) { return bytes.subarray(0, Math.min(bytes.length, 1024)).includes(Buffer.from('%PDF-')); }

export async function importPdfBytes(root, input = {}, { config = {}, signal } = {}) {
  if (!input || !Buffer.isBuffer(input.bytes) || !looksLikePdf(input.bytes)) fail('NOT_PDF', 'The supplied local file is not a PDF (missing %PDF- header).');
  if (input.bytes.length > 200 * 1024 * 1024) fail('TOO_LARGE', 'The PDF exceeds the 200 MB import limit.');
  let paper;
  if (input.paperId) paper = await getPaper(root, input.paperId);
  else {
    const metadataInput = { ...(input.metadata || input) };
    if (!metadataInput.title) metadataInput.title = input.title || String(input.filename || 'Imported PDF').replace(/\.pdf$/i, '') || 'Imported PDF';
    const metadata = scholarPaper(metadataInput);
    const added = await addPaper(root, metadata);
    paper = added.paper;
  }
  const bytes = input.bytes;
  const digest = createHash('sha256').update(bytes).digest('hex');
  const paths = paperPaths(root);
  await mkdir(paths.files, { recursive: true });
  const filename = `pdf-${digest.slice(0, 20)}.pdf`;
  const absolutePdf = path.join(paths.files, filename);
  await writeFile(absolutePdf, bytes);
  const persisted = await readFile(absolutePdf);
  if (persisted.length !== bytes.length || createHash('sha256').update(persisted).digest('hex') !== digest) fail('WRITE_VERIFY_FAILED', 'The imported PDF failed its post-write integrity check.');
  const relativePdf = path.relative(root, absolutePdf).replaceAll('\\', '/');
  const attachment = await addAttachment(root, paper.id, {
    kind: 'pdf', path: relativePdf, filename: input.filename || `${slugify(paper.title || paper.id, 'paper', 70)}.pdf`,
    mime: 'application/pdf', bytes: bytes.length, sha256: digest, sourceUrl: input.sourceUrl || '', downloadedAt: new Date().toISOString(), importedLocally: true,
  });
  let extraction = { textIndexed: false };
  if (input.indexText !== false) {
    try {
      const extracted = await extractPdfBytes(bytes, { config, name: filename });
      if (extracted.text && extracted.text.trim()) {
        await mkdir(paths.texts, { recursive: true });
        const textPath = path.join(paths.texts, `pdf-${digest.slice(0, 20)}.txt`);
        await writeFile(textPath, extracted.text, 'utf8');
        const relativeText = path.relative(root, textPath).replaceAll('\\', '/');
        await setPaperTextIndex(root, paper.id, { textFile: relativeText, pageCount: extracted.pageCount, textChars: extracted.text.length });
        extraction = { textIndexed: true, textFile: relativeText, pageCount: extracted.pageCount, textChars: extracted.text.length };
      } else extraction = { textIndexed: false, indexError: 'The PDF contained no extractable text.' };
    } catch (error) { extraction = { textIndexed: false, indexError: `${error?.code || 'EXTRACTION_FAILED'}: ${asResearchError(error).message}` }; }
  }
  const classification = await autoClassifyPaper(root, paper.id);
  const latest = await getPaper(root, paper.id);
  return { paper: summarizePaper(latest), paperId: paper.id, attachment: attachment.attachment, pdfPath: relativePdf, bytes: bytes.length, sha256: digest, ...extraction, classification };
}

export async function importLocalPdf(root, input = {}, { config = {}, signal } = {}) {
  if (input.base64) {
    let bytes; try { bytes = Buffer.from(String(input.base64), 'base64'); } catch { fail('INVALID_INPUT', 'base64 is not valid.'); }
    if (!bytes.length) fail('INVALID_INPUT', 'The uploaded PDF is empty.');
    return importPdfBytes(root, { ...input, bytes }, { config, signal });
  }
  if (!input.path) fail('INVALID_INPUT', 'Provide a workspace PDF path or base64 content.');
  const abs = ensureUnder(root, path.resolve(root, requireString(input.path, 'path', { max: 2000 })));
  const bytes = await readFile(abs);
  const metadata = { ...(input.metadata || input), title: input.title || input.metadata?.title || path.basename(abs, path.extname(abs)) };
  return importPdfBytes(root, { ...input, metadata, bytes, filename: input.filename || path.basename(abs) }, { config, signal });
}

export function scholarStatus({ config = {} } = {}) {
  return {
    serpApiConfigured: Boolean(serpKey(config)),
    scholarBaseUrls: configBaseUrls(config),
    cnkiBaseUrl: config.cnkiBaseUrl || process.env.RESEARCH_CNKI_BASE_URL || CNKI_DEFAULT,
    notes: ['Google Scholar has no official free API. Direct/mirror HTML can require verification; SerpAPI is supported when a user supplies a key. CNKI search may be blocked by security verification; no CAPTCHA/paywall bypass is implemented. Use links, official export import and local PDF import.'],
  };
}

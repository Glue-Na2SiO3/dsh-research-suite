import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { importLocalPdf, importScholarItems, importScholarRecords, parseCnkiHtml, parseRecords, parseScholarHtml, scholarLinks, scholarStatus, searchCnki, searchScholarHtml, searchSerpApiScholar } from '../lib/scholar-web.js';
import { getPaper, searchPapers } from '../lib/paper-library.js';
import { withTempDir } from './helpers.mjs';

const execFileAsync = promisify(execFile);
const PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');

function testPython() {
  if (process.env.RESEARCH_SUITE_PYTHON) return process.env.RESEARCH_SUITE_PYTHON;
  if (process.env.DSH_HOME) {
    const bundled = process.platform === 'win32' ? path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe') : path.join(process.env.DSH_HOME, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3');
    if (existsSync(bundled)) return bundled;
  }
  return process.platform === 'win32' ? 'python.exe' : 'python3';
}

const SERP = {
  search_information: { total_results: 2 },
  organic_results: [
    { position: 1, title: 'Attention Is All You Need', link: 'https://publisher.example/attention', snippet: 'A transformer architecture based solely on attention.', publication_info: { year: 2017, summary: 'Ashish Vaswani, Noam Shazeer - Advances in Neural Information Processing Systems, 2017 - NIPS' }, resources: [{ file_format: 'PDF', link: 'https://example.org/attention.pdf' }], inline_links: { cited_by: { total: 1234 } } },
    { position: 2, title: 'A Survey of Transformers', link: 'https://publisher.example/survey', snippet: 'A survey.', publication_info: { summary: 'Example Author - arXiv, 2021' } },
  ],
};

test('SerpAPI Google Scholar search normalizes results and needs a configured key', async () => {
  let seenUrl = null;
  const fetchImpl = async url => { seenUrl = new URL(String(url)); return new Response(JSON.stringify(SERP), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const result = await searchSerpApiScholar({ query: 'transformer attention', limit: 2 }, { config: { serpApiKey: 'test-key' }, fetchImpl });
  assert.equal(result.provider, 'google_scholar');
  assert.equal(result.results.length, 2);
  assert.equal(seenUrl.searchParams.get('engine'), 'google_scholar');
  assert.equal(seenUrl.searchParams.get('q'), 'transformer attention');
  assert.equal(seenUrl.searchParams.get('api_key'), 'test-key');
  assert.equal(result.results[0].title, 'Attention Is All You Need');
  assert.deepEqual(result.results[0].authors, ['Ashish Vaswani', 'Noam Shazeer']);
  assert.equal(result.results[0].year, 2017);
  assert.equal(result.results[0].pdfUrl, 'https://example.org/attention.pdf');
  assert.equal(result.results[0].citedBy, 1234);
  await assert.rejects(() => searchSerpApiScholar({ query: 'x' }, { config: {}, fetchImpl }), error => error.code === 'PROVIDER_NOT_CONFIGURED');
});

const SCHOLAR_HTML = '<div class="gs_ri"><h3 class="gs_rt"><span class="gs_ct1">[PDF]</span><a href="https://example.org/attention.pdf">Attention Is All You Need</a></h3><div class="gs_a">Ashish Vaswani, Noam Shazeer - Advances in Neural Information Processing Systems, 2017 - NIPS</div><div class="gs_rs">A transformer architecture based solely on attention.</div></div>';

test('Scholar HTML parser and mirror failover return normalized results', async () => {
  const parsed = parseScholarHtml(SCHOLAR_HTML, 'https://mirror.example');
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Attention Is All You Need');
  assert.equal(parsed[0].pdfUrl, 'https://example.org/attention.pdf');
  assert.equal(parsed[0].year, 2017);
  const requests = [];
  const fetchImpl = async url => {
    const u = new URL(String(url)); requests.push(u.hostname);
    if (u.hostname === 'mirror-b.example') return new Response(SCHOLAR_HTML, { status: 200, headers: { 'content-type': 'text/html' } });
    return new Response('Too Many Requests', { status: 429 });
  };
  const result = await searchScholarHtml({ query: 'attention', limit: 3, baseUrls: ['https://mirror-a.example', 'https://mirror-b.example'] }, { config: { scholarBaseUrls: [] }, fetchImpl });
  assert.equal(result.provider, 'google_scholar_web');
  assert.equal(result.sourceBase, 'https://mirror-b.example');
  assert.equal(result.results[0].title, 'Attention Is All You Need');
  assert.deepEqual(requests.slice(0, 2), ['mirror-a.example', 'mirror-b.example']);
  const captchaHtml = '<html><title>Sorry...</title>unusual traffic captcha</html>';
  await assert.rejects(() => searchScholarHtml({ query: 'x', baseUrls: ['https://captcha.example'] }, { config: { scholarBaseUrls: [] }, fetchImpl: async () => new Response(captchaHtml, { status: 200, headers: { 'content-type': 'text/html' } }) }), error => error.code === 'PROVIDER_UNAVAILABLE' && /PROVIDER_BLOCKED/.test(error.message));
});

const CNKI_HTML = '<table><tr><td>1</td><td><a class="fz14" href="/kcms/detail/detail.aspx?dbcode=CJFD&filename=ABC">大语言模型的可复现评测</a></td><td>张三;李四</td><td>计算机学报</td><td>2024-05-01</td></tr></table>';

test('CNKI parser/search uses public search form and reports verification block honestly', async () => {
  const parsed = parseCnkiHtml(CNKI_HTML, 'https://kns.cnki.net');
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, '大语言模型的可复现评测');
  assert.equal(parsed[0].year, 2024);
  assert.equal(parsed[0].venue, '计算机学报');
  assert.match(parsed[0].url, /^https:\/\/kns\.cnki\.net\/kcms\/detail/);
  let bodySeen = '';
  const fetchImpl = async (url, init) => { bodySeen = String(init?.body || ''); assert.equal(String(url), 'https://kns.cnki.net/kns8s/brief/grid'); return new Response(CNKI_HTML, { status: 200, headers: { 'content-type': 'text/html' } }); };
  const result = await searchCnki({ query: '大语言模型', limit: 10 }, { fetchImpl });
  assert.equal(result.provider, 'cnki');
  assert.equal(result.results[0].title, '大语言模型的可复现评测');
  assert.match(bodySeen, /QueryJson=/);
  assert.match(decodeURIComponent(bodySeen.replaceAll('+', ' ')), /"Field":"SU"/);
  await assert.rejects(() => searchCnki({ query: 'x' }, { fetchImpl: async () => new Response('Forbidden', { status: 403 }) }), error => error.code === 'PROVIDER_BLOCKED');
  await assert.rejects(() => searchCnki({ query: 'x' }, { fetchImpl: async () => new Response('<html>安全验证</html>', { status: 200, headers: { 'content-type': 'text/html' } }) }), error => error.code === 'PROVIDER_BLOCKED');
});

test('scholar links/status expose configured endpoints without leaking API keys', () => {
  const config = { serpApiKey: 'top-secret', scholarBaseUrls: ['https://mirror.example'], cnkiBaseUrl: 'https://kns.cnki.net' };
  const links = scholarLinks({ query: '大语言模型' }, { config });
  assert.match(links.googleScholar, /scholar\.google\.com\/scholar\?q=/);
  assert.match(links.cnkiSearch, /kw=/);
  assert.ok(links.mirrors.includes('https://mirror.example/scholar?q=' + encodeURIComponent('大语言模型')));
  const status = scholarStatus({ config });
  assert.equal(status.serpApiConfigured, true);
  assert.doesNotMatch(JSON.stringify(status), /top-secret/);
});

test('RIS, RefWorks and BibTeX imports enter the local paper library', async () => {
  await withTempDir(async root => {
    const ris = 'TY  - JOUR\nTI  - 大语言模型的可复现评测\nAU  - 张三\nAU  - 李四\nPY  - 2024\nJO  - 计算机学报\nDO  - 10.1000/cnki.2024.1\nKW  - 大语言模型\nER  - \n';
    const risRecords = parseRecords(ris, 'auto');
    assert.equal(risRecords.length, 1);
    assert.equal(risRecords[0].title, '大语言模型的可复现评测');
    assert.deepEqual(risRecords[0].authors, ['张三', '李四']);
    const refworks = 'RT Journal Article\nT1 中文论文标题\nA1 王五\nYR 2023\nJF 中国科学\nDO 10.1000/rw.1\nLK https://example.org/rw\nK1 关键词\nER\n';
    const refRecords = parseRecords(refworks, 'auto');
    assert.equal(refRecords[0].title, '中文论文标题');
    assert.equal(refRecords[0].authors[0], '王五');
    const bib = '@article{zhang2024, title={本地论文标题}, author={张三 and 李四}, year={2024}, journal={科研学报}}';
    const bibRecords = parseRecords(bib, 'auto');
    assert.equal(bibRecords[0].title, '本地论文标题');
    const imported = await importScholarRecords(root, { content: ris, format: 'ris' });
    assert.equal(imported.importedCount, 1);
    assert.equal((await searchPapers(root, { query: '可复现评测' })).total, 1);
    await importScholarRecords(root, { content: refworks, format: 'refworks' });
    await importScholarRecords(root, { content: bib, format: 'bibtex' });
    assert.equal((await searchPapers(root, { query: '中文论文标题' })).total, 1);
    assert.equal((await searchPapers(root, { query: '本地论文标题' })).total, 1);
  });
});

test('importing a Scholar result can attempt an OA PDF; local PDF import verifies and indexes it', async () => {
  await withTempDir(async root => {
    const pdfFile = path.join(root, 'cnki-download.pdf');
    const script = 'import sys\nfrom reportlab.pdfgen import canvas\nc=canvas.Canvas(sys.argv[1])\nc.drawString(72,720,"Abstract")\nc.drawString(72,690,"Local Chinese-access PDF imported into the paper library.")\nc.showPage()\nc.drawString(72,720,"Methods")\nc.drawString(72,690,"We verified a local PDF import.")\nc.save()\n';
    await execFileAsync(testPython(), ['-c', script, pdfFile]);
    const generated = await readFile(pdfFile);
    const fetched = [];
    const fetchImpl = async url => { fetched.push(String(url)); return new Response(PDF_BYTES, { status: 200, headers: { 'content-type': 'application/pdf' } }); };
    const imported = await importScholarItems(root, { items: [{ title: 'OA Scholar Paper', authors: ['Ada Lovelace'], year: 2025, url: 'https://publisher.example/paper', pdfUrl: 'https://example.org/paper.pdf' }], acquire: true, indexText: false }, { fetchImpl });
    assert.equal(imported.importedCount, 1);
    assert.equal(imported.downloads[0].download.sha256, createHash('sha256').update(PDF_BYTES).digest('hex'));
    assert.deepEqual(fetched, ['https://example.org/paper.pdf']);
    const importedLocal = await importLocalPdf(root, { base64: generated.toString('base64'), filename: 'cnki-download.pdf', title: '本地导入的知网 PDF', authors: ['张三'], year: 2024, venue: '计算机学报', indexText: true }, { config: { pythonPath: testPython() } });
    assert.equal(importedLocal.bytes, generated.length);
    assert.equal(importedLocal.textIndexed, true);
    assert.ok(importedLocal.pageCount >= 1);
    assert.ok((await readFile(path.join(root, importedLocal.pdfPath))).equals(generated));
    const paper = await getPaper(root, importedLocal.paperId);
    assert.equal(paper.title, '本地导入的知网 PDF');
    assert.equal(paper.attachments[0].importedLocally, true);
    assert.equal((await searchPapers(root, { query: 'Chinese-access PDF' })).total, 1);
  });
});

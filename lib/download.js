import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { asResearchError, fail } from './errors.js';
import { extractPdfBytes } from './extract.js';
import { assertPublicHttpUrl, fetchBytes } from './http.js';
import { getArxivById, getWorkByDoi, normalizeArxivId, normalizeDoi } from './literature.js';
import { addAttachment, addPaper, getPaper, paperPaths, setPaperTextIndex, summarizePaper } from './paper-library.js';
import { autoClassifyPaper } from './auto-classify.js';
import { cleanText, optionalBoolean, optionalInteger, optionalString, slugify } from './util.js';

function paperFromWork(work) {
  return {
    title: work.title,
    authors: work.authors || [],
    year: work.year,
    venue: work.venue,
    abstract: work.abstract,
    doi: work.doi,
    arxivId: work.arxivId,
    url: work.url,
    openAccessUrl: work.openAccessUrl,
  };
}

async function resolvePaper(root, args, { fetchImpl, signal }) {
  if (args.paperId !== undefined) return { paper: await getPaper(root, args.paperId), sourcePaper: undefined };
  if (args.paper && typeof args.paper === 'object') {
    const result = await addPaper(root, args.paper);
    return { paper: result.paper, sourcePaper: args.paper };
  }
  const doi = normalizeDoi(args.doi);
  if (doi) {
    const work = await getWorkByDoi(doi, { fetchImpl, signal, mailto: args.mailto });
    const sourcePaper = paperFromWork(work);
    sourcePaper.doi = doi;
    const result = await addPaper(root, sourcePaper);
    return { paper: result.paper, sourcePaper };
  }
  const arxivId = normalizeArxivId(args.arxivId);
  if (arxivId) {
    const work = await getArxivById(arxivId, { fetchImpl, signal });
    const sourcePaper = paperFromWork(work);
    sourcePaper.arxivId = arxivId;
    const result = await addPaper(root, sourcePaper);
    return { paper: result.paper, sourcePaper };
  }
  fail('INVALID_INPUT', 'Provide paperId, paper metadata, doi, or arxivId to download a paper.');
}

function candidateUrls(paper, args) {
  const urls = [];
  const push = value => {
    if (!value || typeof value !== 'string') return;
    const trimmed = value.trim();
    if (trimmed && !urls.includes(trimmed)) urls.push(trimmed);
  };
  if (args.pdfUrl) push(optionalString(args.pdfUrl, 'pdfUrl', { max: 4000 }));
  if (paper.arxivId) push(`https://arxiv.org/pdf/${normalizeArxivId(paper.arxivId)}`);
  if (paper.openAccessUrl) push(paper.openAccessUrl);
  if (paper.url && /\.pdf(?:$|[?#])/i.test(paper.url)) push(paper.url);
  return urls;
}

function looksLikePdf(bytes) {
  return bytes.subarray(0, Math.min(bytes.length, 1024)).includes(Buffer.from('%PDF-'));
}

/**
 * Download a legally accessible open-access PDF into the local paper library.
 * Metadata with no OA PDF is reported as NO_OPEN_ACCESS; paywalls are never bypassed.
 */
export async function downloadPaper(root, args = {}, { fetchImpl = globalThis.fetch, signal, config = {} } = {}) {
  const timeoutMs = optionalInteger(args.timeoutMs, 'timeoutMs', { min: 1000, max: 300000, default: 120000 });
  const maxBytes = optionalInteger(args.maxBytes, 'maxBytes', { min: 1024, max: 200 * 1024 * 1024, default: 80 * 1024 * 1024 });
  const force = optionalBoolean(args.force, 'force', { default: false });
  const indexText = optionalBoolean(args.indexText, 'indexText', { default: true });
  const { paper } = await resolvePaper(root, args, { fetchImpl, signal });
  const paths = paperPaths(root);
  const existingPdf = (paper.attachments || []).find(attachment => attachment.kind === 'pdf' && attachment.path);
  if (!force && existingPdf) {
    const existingAbsolute = path.resolve(root, existingPdf.path);
    let exists = true;
    try { await access(existingAbsolute); } catch { exists = false; }
    if (exists) {
      if (existingPdf.sha256) {
        const stored = await readFile(existingAbsolute);
        const storedDigest = createHash('sha256').update(stored).digest('hex');
        if (storedDigest !== existingPdf.sha256) fail('PDF_CORRUPT', 'The stored original PDF does not match its recorded SHA-256. Run research_download with force=true to replace it.');
      }
      const classification = await autoClassifyPaper(root, paper.id);
      const refreshed = await getPaper(root, paper.id);
      return {
        alreadyDownloaded: true, paper: summarizePaper(refreshed), paperId: paper.id, attachment: existingPdf,
        pdfPath: existingPdf.path, textIndexed: Boolean(paper.textFile), textFile: paper.textFile, pageCount: paper.pageCount,
        classification,
      };
    }
  }
  const candidates = candidateUrls(paper, args);
  if (candidates.length === 0) {
    fail('NO_OPEN_ACCESS', `No open-access PDF URL is known for ${paper.title || paper.id}. The record may be abstract-only or paywalled; no paywall bypass was attempted. Use an explicit pdfUrl only when you have legitimate access.`);
  }
  const attempts = [];
  let downloaded;
  for (const raw of candidates) {
    let url;
    try {
      url = assertPublicHttpUrl(raw, 'pdfUrl').toString();
      const result = await fetchBytes(fetchImpl, url, { signal, timeoutMs, maxBytes, headers: { accept: 'application/pdf, application/octet-stream;q=0.9, text/html;q=0.1' } });
      if (!looksLikePdf(result.bytes)) {
        attempts.push({ url, code: 'NOT_PDF', message: `The response was not a PDF (${result.contentType || 'unknown content-type'}).` });
        continue;
      }
      downloaded = { url, ...result };
      break;
    } catch (error) {
      const wrapped = asResearchError(error);
      attempts.push({ url: raw, code: wrapped.code, message: wrapped.message });
    }
  }
  if (!downloaded) {
    const error = new Error(`Could not download an open-access PDF. ${attempts.map(item => `${item.code}: ${item.message}`).join(' | ')}`);
    error.code = attempts.some(item => item.code === 'NOT_PDF') ? 'NOT_PDF' : 'DOWNLOAD_FAILED';
    error.attempts = attempts;
    throw error;
  }
  const bytes = downloaded.bytes;
  const digest = createHash('sha256').update(bytes).digest('hex');
  await mkdir(paths.files, { recursive: true });
  const filename = `pdf-${digest.slice(0, 20)}.pdf`;
  const absolutePdf = path.join(paths.files, filename);
  await writeFile(absolutePdf, bytes);
  const persisted = await readFile(absolutePdf);
  if (persisted.length !== bytes.length || createHash('sha256').update(persisted).digest('hex') !== digest) {
    fail('WRITE_VERIFY_FAILED', 'The saved PDF did not pass the post-write integrity check. The file was not registered; retry the download.');
  }
  const relativePdf = path.relative(root, absolutePdf).replaceAll('\\', '/');
  const downloadUrl = downloaded.url;
  const attachment = await addAttachment(root, paper.id, {
    kind: 'pdf', path: relativePdf, filename: `${slugify(paper.title || paper.id, 'paper', 70)}.pdf`,
    mime: 'application/pdf', bytes: bytes.length, sha256: digest, sourceUrl: downloadUrl, downloadedAt: new Date().toISOString(),
  });
  let pdfMeta = { textIndexed: false };
  if (indexText) {
    try {
      const extracted = await extractPdfBytes(bytes, { config, name: filename });
      if (extracted.text && extracted.text.trim()) {
        await mkdir(paths.texts, { recursive: true });
        const textPath = path.join(paths.texts, `pdf-${digest.slice(0, 20)}.txt`);
        await writeFile(textPath, extracted.text, 'utf8');
        const relativeText = path.relative(root, textPath).replaceAll('\\', '/');
        await setPaperTextIndex(root, paper.id, { textFile: relativeText, pageCount: extracted.pageCount, textChars: extracted.text.length });
        pdfMeta = { textIndexed: true, textFile: relativeText, pageCount: extracted.pageCount, textChars: extracted.text.length };
      } else {
        pdfMeta = { textIndexed: false, indexError: 'The PDF contained no extractable text.' };
      }
    } catch (error) {
      pdfMeta = { textIndexed: false, indexError: `${error?.code || 'EXTRACTION_FAILED'}: ${asResearchError(error).message}` };
    }
  }
  const classification = await autoClassifyPaper(root, paper.id);
  const latest = await getPaper(root, paper.id);
  return {
    alreadyDownloaded: false, paper: summarizePaper(latest), paperId: paper.id, attachment: attachment.attachment,
    pdfPath: relativePdf, sourceUrl: downloadUrl, bytes: bytes.length, sha256: digest, attempts: [], ...pdfMeta, classification,
  };
}

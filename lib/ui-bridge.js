import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { asResearchError, fail } from './errors.js';
import { windowed } from './extract.js';
import {
  addAnnotation,
  addNote,
  deleteAnnotation,
  deleteNote,
  getPaper,
  librarySummary,
  searchPapers,
  updatePaper,
} from './paper-library.js';
import { optionalInteger, requireString, stringArray } from './util.js';

function resolveRoot(ctx, payload, config) {
  const sessions = ctx.get?.('sessions');
  const working = ctx.get?.('workingDirectory');
  const session = payload?.sessionId ? sessions?.get?.(payload.sessionId) : undefined;
  if (session && working?.get) return working.get(session);
  if (typeof config?.workspaceRoot === 'string' && config.workspaceRoot.trim()) return path.resolve(config.workspaceRoot);
  if (working?.defaultDirectory) return working.defaultDirectory;
  fail('NO_WORKSPACE', 'The research cockpit could not resolve a live session workspace.');
}

async function paperWithReader(root, payload) {
  const paperId = requireString(payload?.paperId, 'paperId', { max: 500 });
  const paper = await getPaper(root, paperId);
  const start = optionalInteger(payload.start, 'start', { min: 0, max: 100000000, default: 0 });
  const maxChars = optionalInteger(payload.maxChars, 'maxChars', { min: 200, max: 50000, default: 14000 });
  if (!paper.textFile) {
    return { paper, reader: { hasText: false, text: '', start: 0, end: 0, nextStart: null, isTruncated: false, totalChars: 0, note: '此文献还没有可用的文本索引。先调用 research_download（indexText=true），或重新下载生成索引。' } };
  }
  let text;
  try { text = await readFile(path.resolve(root, paper.textFile), 'utf8'); }
  catch { fail('TEXT_MISSING', `Text index is missing: ${paper.textFile}. Re-run research_download with force=true to rebuild it.`); }
  const window = windowed(text, start, maxChars);
  return { paper, reader: { hasText: true, ...window } };
}

async function paperPdf(root, payload) {
  const paperId = requireString(payload?.paperId, 'paperId', { max: 500 });
  const paper = await getPaper(root, paperId);
  const attachment = (paper.attachments || []).find(item => item.kind === 'pdf');
  if (!attachment) fail('NO_PDF_ATTACHMENT', 'This local paper has no stored original PDF attachment.');
  let bytes;
  try { bytes = await readFile(path.resolve(root, attachment.path)); }
  catch { fail('PDF_MISSING', `The stored PDF is missing: ${attachment.path}. Re-run research_download with force=true.`); }
  if (attachment.sha256) {
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (digest !== attachment.sha256) fail('PDF_CORRUPT', 'The stored PDF does not match its library SHA-256. Re-run research_download with force=true before viewing it.');
  }
  if (bytes.length > 30 * 1024 * 1024) fail('TOO_LARGE', 'The PDF is larger than the 30 MB cockpit preview limit; use the stored path with a local viewer instead.');
  return {
    paperId, filename: attachment.filename || 'paper.pdf', mime: 'application/pdf', bytes: bytes.length,
    sha256: attachment.sha256 || '', sourceUrl: attachment.sourceUrl || '', base64: bytes.toString('base64'),
  };
}

export function createResearchUiRpcHandler(ctx, { config = {} } = {}) {
  return async (endpoint, payload = {}, signal, peer) => {
    try {
      if (peer?.principal?.kind !== 'owner') return { ok: false, error: { code: 'FORBIDDEN', message: 'Research cockpit RPC is owner-only.', details: {} } };
      const root = resolveRoot(ctx, payload, config);
      let value;
      if (endpoint === 'library') {
        const query = typeof payload.query === 'string' ? payload.query : '';
        const limit = optionalInteger(payload.limit, 'limit', { min: 1, max: 100, default: 60 });
        const result = await searchPapers(root, { query, tag: payload.tag, collection: payload.collection, status: payload.status, limit });
        value = { ...result, stats: await librarySummary(root), workspace: root };
      } else if (endpoint === 'paper') {
        value = await paperWithReader(root, payload);
      } else if (endpoint === 'pdf') {
        value = await paperPdf(root, payload);
      } else if (endpoint === 'note.add') {
        value = await addNote(root, requireString(payload.paperId, 'paperId', { max: 500 }), requireString(payload.text, 'text', { max: 20000 }), { kind: typeof payload.kind === 'string' ? payload.kind : 'note', tags: stringArray(payload.tags || [], 'tags', { max: 30, itemMax: 80 }) });
      } else if (endpoint === 'note.delete') {
        value = await deleteNote(root, requireString(payload.paperId, 'paperId', { max: 500 }), requireString(payload.noteId, 'noteId', { max: 200 }));
      } else if (endpoint === 'annotation.add') {
        value = await addAnnotation(root, requireString(payload.paperId, 'paperId', { max: 500 }), {
          quote: payload.quote, comment: payload.comment || '', color: payload.color || '#f4d35e', page: payload.page,
          startOffset: payload.startOffset, endOffset: payload.endOffset, tags: payload.tags || [],
        });
      } else if (endpoint === 'annotation.delete') {
        value = await deleteAnnotation(root, requireString(payload.paperId, 'paperId', { max: 500 }), requireString(payload.annotationId, 'annotationId', { max: 200 }));
      } else if (endpoint === 'update') {
        value = await updatePaper(root, requireString(payload.paperId, 'paperId', { max: 500 }), payload.patch || {});
      } else {
        fail('INVALID_INPUT', `Unknown research cockpit endpoint: ${endpoint}`);
      }
      return { ok: true, value };
    } catch (error) {
      const wrapped = asResearchError(error);
      return { ok: false, error: { code: wrapped.code || 'RESEARCH_UI_ERROR', message: wrapped.message, details: {} } };
    }
  };
}

export function registerResearchUiBridge(ctx, { config = {} } = {}) {
  if (typeof ctx?.get !== 'function') return () => {};
  const connection = ctx.get('connection');
  if (!connection?.rpc?.handle) return () => {};
  const handler = createResearchUiRpcHandler(ctx, { config });
  return connection.rpc.handle('/research-suite', handler);
}

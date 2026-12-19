import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { existsSync, readdirSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail } from './errors.js';
import { readJsonFile, writeJsonFile } from './store.js';
import { sha256Hex, stringArray, optionalInteger, optionalBoolean, cleanText, oneLine, ensureUnder } from './util.js';
import { stripMarkup } from './literature.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PYTHON_SCRIPT = path.join(HERE, '..', 'scripts', 'extract_documents.py');
const TEXT_EXTENSIONS = new Set(['.txt', '.md', '.markdown', '.tex', '.rst', '.csv', '.json', '.jsonl', '.xml', '.html', '.htm']);
const BINARY_EXTENSIONS = new Set(['.pdf', '.docx']);
export const SUPPORTED_EXTENSIONS = new Set([...TEXT_EXTENSIONS, ...BINARY_EXTENSIONS]);

export function candidatePython(config = {}) {
  const configured = typeof config.pythonPath === 'string' && config.pythonPath.trim() ? [config.pythonPath.trim()] : [];
  const envPath = process.env.DSH_PYTHON || process.env.RESEARCH_SUITE_PYTHON;
  const candidates = [...configured, ...(envPath ? [envPath] : [])];
  const homes = [...new Set([process.env.DSH_HOME, path.join(homedir(), '.dsh')].filter(Boolean))];
  for (const home of homes) {
    const runtimes = path.join(home, 'dsh-runtimes');
    try {
      for (const entry of readdirSync(runtimes, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const candidate = path.join(runtimes, entry.name, 'dependencies', process.platform === 'win32' ? 'python' : 'python/bin', process.platform === 'win32' ? 'python.exe' : 'python3');
        if (existsSync(candidate)) candidates.push(candidate);
      }
    } catch {
      // Runtime discovery is optional when DSH_PYTHON is configured or python is on PATH.
    }
  }
  candidates.push(process.platform === 'win32' ? 'python.exe' : 'python3');
  return candidates.find(candidate => candidate === 'python.exe' || candidate === 'python3' || existsSync(candidate)) || 'python3';
}

export async function runPythonExtractor(paths, { config = {}, timeoutMs = 120000 } = {}) {
  const python = candidatePython(config);
  let stdout;
  const result = await new Promise((resolve) => {
    let child;
    try {
      child = spawn(python, [PYTHON_SCRIPT], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
    } catch (error) {
      resolve({ code: -1, stdout: '', stderr: '', spawnError: error, timedOut: false });
      return;
    }
    const chunks = [];
    const errors = [];
    let size = 0;
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => { size += chunk.length; if (size <= 64 * 1024 * 1024) chunks.push(chunk); });
    child.stderr.on('data', chunk => { if (errors.length < 50) errors.push(chunk); });
    child.on('error', error => { clearTimeout(timer); resolve({ code: -1, stdout: '', stderr: '', spawnError: error, timedOut }); });
    child.on('close', code => { clearTimeout(timer); resolve({ code, stdout: chunks.join(''), stderr: errors.join(''), timedOut }); });
    child.stdin.on('error', () => {});
    child.stdin.end(JSON.stringify(paths), 'utf8');
  });
  try {
    stdout = result.stdout;
    if (result.spawnError) throw result.spawnError;
    if (result.timedOut) {
      const error = new Error('extractor timeout');
      error.code = 'ETIMEDOUT';
      error.killed = true;
      throw error;
    }
    if (result.code !== 0 && !result.stdout.trim()) {
      const error = new Error(result.stderr || `extractor exited ${result.code}`);
      error.stdout = result.stdout;
      error.stderr = result.stderr;
      throw error;
    }
  } catch (error) {
    const output = String(result.stdout || result.stderr || error?.message || '');
    let parsed;
    try { parsed = JSON.parse(output); } catch { /* not JSON */ }
    if (parsed?.error) fail(parsed.error.code || 'EXTRACTOR_FAILED', parsed.error.message || 'The document extractor failed.');
    if (error?.code === 'ENOENT' || result.spawnError?.code === 'ENOENT') fail('PYTHON_UNAVAILABLE', `Python executable was not found (${python}). Configure pythonPath or install Python for PDF/DOCX extraction.`);
    if (error?.killed) fail('TIMEOUT', `Document extraction exceeded ${timeoutMs} ms.`);
    fail('EXTRACTOR_FAILED', `Document extractor failed: ${oneLine(output, 400)}`);
  }
  let data;
  try { data = JSON.parse(stdout); } catch (error) { fail('INVALID_RESPONSE', 'Document extractor returned malformed JSON.', { cause: error }); }
  if (data?.error) fail(data.error.code || 'EXTRACTOR_FAILED', data.error.message || 'The document extractor failed.');
  if (!Array.isArray(data)) fail('INVALID_RESPONSE', 'Document extractor returned no results array.');
  for (const item of data) {
    if (!item.ok) fail(item.error?.code || 'EXTRACTION_FAILED', `Could not parse ${path.basename(item.path || 'document')}: ${item.error?.message || 'unknown error'}.`);
  }
  return data;
}

export function extractHeadings(text) {
  if (typeof text !== 'string') return [];
  const headings = [];
  const pattern = /^\s*(?:(?:\d+(?:\.\d+){0,3})\.?\s+[A-Z][^\n]{1,110}|(?:abstract|introduction|background|related work|methods?|methodology|materials and methods|results?|discussion|conclusions?|limitations|references|acknowledg(?:e)?ments|appendix|supplementary(?: material)?)\b[^\n]{0,80})\s*$/i;
  let offset = 0;
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.length >= 3 && trimmed.length <= 120 && pattern.test(trimmed) && !/[.;]$/.test(trimmed)) {
      headings.push({ title: trimmed.replace(/\s+/g, ' '), offset });
    }
    offset += line.length + 1;
  }
  if (headings.length === 0) {
    const first = text.split('\n').map(line => line.trim()).find(line => line.length >= 4 && line.length <= 120);
    if (first) headings.push({ title: first, offset: text.indexOf(first) });
  }
  return headings.slice(0, 100);
}

export function extractAbstract(text) {
  const match = /(?:^|\n)\s*(?:abstract|摘要)\s*[:：\-–—]?\s*([\s\S]{50,4000}?)(?=\n\s*(?:(?:keywords?|index terms)\s*[:：]|1\.?\s+introduction\b|introduction\b|引言|关键词\s*[:：])|$)/i.exec(text || '');
  return match ? cleanText(match[1]).slice(0, 3000) : '';
}

function windowed(text, start, maxChars) {
  const s = optionalInteger(start, 'start', { min: 0, max: text.length, default: 0 });
  const n = optionalInteger(maxChars, 'max_chars', { min: 1, max: 50000, default: 12000 });
  const chunk = text.slice(s, s + n);
  return { text: chunk, start: s, end: s + chunk.length, totalChars: text.length, isTruncated: s + chunk.length < text.length, nextStart: s + chunk.length < text.length ? s + chunk.length : null };
}

async function extractOne(file, ext, config) {
  if (BINARY_EXTENSIONS.has(ext)) {
    const [result] = await runPythonExtractor([file], { config });
    const text = result.pages ? cleanText(result.pages.map((page, index) => `\n\n[Page ${index + 1}]\n${page}`).join('\n')) : cleanText(result.text || '');
    return { text, pageCount: result.pageCount, metadata: result.metadata };
  }
  let text = await readFile(file, 'utf8');
  if (ext === '.html' || ext === '.htm' || ext === '.xml') text = stripMarkup(text);
  return { text: cleanText(text) };
}

export async function extractDocument(file, { config = {}, start = 0, maxChars = 12000 } = {}) {
  const absolute = path.resolve(file);
  const ext = path.extname(absolute).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.has(ext)) fail('UNSUPPORTED_FORMAT', `Unsupported document format: ${ext || '(none)'}. Supported: ${[...SUPPORTED_EXTENSIONS].sort().join(', ')}.`);
  let info;
  try { info = await stat(absolute); } catch { fail('FILE_NOT_FOUND', `Document not found: ${absolute}`); }
  if (!info.isFile()) fail('NOT_A_FILE', `Not a regular file: ${absolute}`);
  const result = await extractOne(absolute, ext, config);
  const window = windowed(result.text, start, maxChars);
  return {
    file: absolute,
    extension: ext,
    bytes: info.size,
    modifiedAt: info.mtime.toISOString(),
    pageCount: result.pageCount,
    metadata: result.metadata,
    headings: extractHeadings(result.text),
    abstract: extractAbstract(result.text),
    ...window,
  };
}

async function walkDirectory(directory, recursive, maxDepth = 4) {
  const out = [];
  async function visit(current, depth) {
    let entries;
    try { entries = readdirSync(current, { withFileTypes: true }); } catch (error) { fail('DIRECTORY_READ_FAILED', `Could not list ${current}: ${error.message}`); }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (recursive && depth < maxDepth) await visit(full, depth + 1);
      } else if (entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) out.push(full);
    }
  }
  await visit(directory, 0);
  return out;
}

export async function collectDocumentPaths(root, { paths, directory, recursive = false, limit = 50 } = {}) {
  const list = [];
  if (paths !== undefined) {
    if (!Array.isArray(paths)) fail('INVALID_INPUT', 'paths must be an array of paths.');
    if (paths.length > 100) fail('INVALID_INPUT', 'paths may contain at most 100 files per call.');
    for (const raw of paths) {
      if (typeof raw !== 'string' || !raw.trim()) fail('INVALID_INPUT', 'Each path must be a non-empty string.');
      const absolute = path.resolve(root, raw.trim());
      list.push(absolute);
    }
  }
  if (directory !== undefined) {
    if (typeof directory !== 'string' || !directory.trim()) fail('INVALID_INPUT', 'directory must be a non-empty path.');
    const absolute = path.resolve(root, directory.trim());
    const found = await walkDirectory(absolute, recursive);
    list.push(...found.slice(0, limit));
  }
  if (list.length === 0) fail('INVALID_INPUT', 'Provide paths or a directory containing supported documents.');
  const unique = [...new Set(list.map(item => path.normalize(item)))];
  return unique.slice(0, limit);
}

export async function ingestDocuments(root, { config = {}, paths, directory, recursive = false, limit = 50, maxCharsPerFile = 2000000 } = {}) {
  const files = await collectDocumentPaths(root, { paths, directory, recursive, limit });
  const outDir = path.join(root, '.research-suite', 'parsed');
  await mkdir(outDir, { recursive: true });
  const items = [];
  for (const file of files) {
    try {
      const info = await stat(file);
      if (!info.isFile()) { items.push({ file: path.relative(root, file), status: 'error', code: 'NOT_A_FILE', error: 'Not a regular file.' }); continue; }
      const ext = path.extname(file).toLowerCase();
      if (!SUPPORTED_EXTENSIONS.has(ext)) { items.push({ file: path.relative(root, file), status: 'error', code: 'UNSUPPORTED_FORMAT', error: `Unsupported format ${ext}.` }); continue; }
      const extraction = await extractOne(file, ext, config);
      const full = extraction.text;
      const hash = sha256Hex(full).slice(0, 24);
      const record = {
        version: 1,
        file: path.relative(root, file).replaceAll('\\', '/'),
        extension: ext,
        bytes: info.size,
        modifiedAt: info.mtime.toISOString(),
        sha256: sha256Hex(full),
        chars: full.length,
        pageCount: extraction.pageCount,
        abstract: extractAbstract(full),
        headings: extractHeadings(full),
        text: full.length > maxCharsPerFile ? full.slice(0, maxCharsPerFile) : full,
        truncated: full.length > maxCharsPerFile,
      };
      const parsedFile = path.join(outDir, `${hash}.json`);
      await writeJsonFile(parsedFile, record);
      items.push({ status: 'parsed', file: record.file, chars: record.chars, pageCount: record.pageCount, abstract: record.abstract.slice(0, 400), headings: record.headings.slice(0, 20), parsedFile: path.relative(root, parsedFile).replaceAll('\\', '/'), truncated: record.truncated });
    } catch (error) {
      items.push({ status: 'error', file: path.relative(root, file).replaceAll('\\', '/'), code: error.code || 'EXTRACTION_FAILED', error: error.message || String(error) });
    }
  }
  return { directory: path.join(root, '.research-suite', 'parsed'), total: items.length, parsed: items.filter(item => item.status === 'parsed').length, failed: items.filter(item => item.status === 'error').length, items };
}

export async function readParsedRecord(root, parsedFile) {
  const absolute = path.resolve(root, parsedFile);
  ensureUnder(path.join(root, '.research-suite', 'parsed'), absolute);
  return readJsonFile(absolute, null);
}

export async function extractPdfBytes(bytes, { config = {}, name = 'download.pdf' } = {}) {
  const directory = await mkdtemp(path.join(tmpdir(), 'research-suite-'));
  const file = path.join(directory, name.endsWith('.pdf') ? name : 'download.pdf');
  try {
    await writeFile(file, bytes);
    const [result] = await runPythonExtractor([file], { config });
    return { pages: result.pages || [], pageCount: result.pageCount || 0, text: cleanText((result.pages || []).map((page, index) => `\n\n[Page ${index + 1}]\n${page}`).join('\n')) };
  } finally {
    await rm(directory, { recursive: true, force: true }).catch(() => {});
  }
}

export { windowed };

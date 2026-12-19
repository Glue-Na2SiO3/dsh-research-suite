import { ResearchSuiteError, fail } from './errors.js';
import { oneLine } from './util.js';

const DEFAULT_HEADERS = Object.freeze({
  'user-agent': 'dsh-research-suite/0.1 (local research assistant)',
  accept: 'application/json, application/atom+xml, text/html, text/plain, application/pdf;q=0.9, */*;q=0.1',
});

export function isPrivateHost(hostname) {
  const host = String(hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
  if (!host) return true;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return true;
  if (host === '0.0.0.0' || host === '::' || host === '::1') return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  if (/^fc|^fd|^fe80:/i.test(host)) return true;
  return false;
}

export function assertPublicHttpUrl(value, field = 'url') {
  if (typeof value !== 'string' || !value.trim()) fail('INVALID_INPUT', `${field} must be a non-empty URL.`);
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    fail('INVALID_INPUT', `${field} is not a valid URL.`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') fail('UNSAFE_URL', `${field} must use HTTP or HTTPS.`);
  if (url.username || url.password) fail('UNSAFE_URL', `${field} must not contain credentials.`);
  if (isPrivateHost(url.hostname)) fail('UNSAFE_URL', `${field} points to a local or private network address.`);
  return url;
}

function describeFetchError(error, signal) {
  if (signal?.aborted) return 'request was cancelled';
  const cause = error?.cause;
  const code = cause?.code || error?.code;
  const message = cause?.message || error?.message || String(error);
  return `${code ? `${code}: ` : ''}${message}`.replace(/\s+/g, ' ').slice(0, 320);
}

export async function fetchText(fetchImpl, url, { signal, timeoutMs = 25000, headers = {}, method = 'GET', body, maxBytes = 8 * 1024 * 1024 } = {}) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  let response;
  try {
    response = await fetchImpl(url, {
      method,
      headers: { ...DEFAULT_HEADERS, ...headers },
      body,
      redirect: 'follow',
      signal: combined,
    });
  } catch (error) {
    if (signal?.aborted) fail('ABORTED', 'The request was cancelled.');
    if (timeoutSignal.aborted) fail('TIMEOUT', `Request timed out after ${timeoutMs} ms.`);
    fail('NETWORK', `Could not reach ${new URL(url).host}: ${describeFetchError(error, signal)}`);
  }
  const contentLength = Number(response.headers?.get?.('content-length') || NaN);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    fail('TOO_LARGE', `Response is too large (${contentLength} bytes; limit ${maxBytes}).`);
  }
  let text;
  try {
    text = await response.text();
  } catch (error) {
    if (signal?.aborted) fail('ABORTED', 'The request was cancelled.');
    if (timeoutSignal.aborted) fail('TIMEOUT', `Request timed out after ${timeoutMs} ms.`);
    fail('NETWORK', `Could not read the response from ${new URL(url).host}: ${describeFetchError(error, signal)}`);
  }
  if (Buffer.byteLength(text, 'utf8') > maxBytes) fail('TOO_LARGE', `Response text exceeds the ${maxBytes}-byte limit.`);
  if (!response.ok) {
    const message = oneLine(text, 300);
    fail('HTTP_STATUS', `HTTP ${response.status} from ${new URL(url).host}${message ? `: ${message}` : ''}`);
    // The following assignment is intentionally unreachable; it documents the error shape.
  }
  return { response, text, contentType: response.headers?.get?.('content-type') || '' };
}

export async function fetchJson(fetchImpl, url, options = {}) {
  const { text } = await fetchText(fetchImpl, url, {
    ...options,
    headers: { accept: 'application/json', ...(options.headers || {}) },
  });
  try {
    return JSON.parse(text);
  } catch (error) {
    fail('INVALID_RESPONSE', `Expected JSON from ${new URL(url).host} but got an unparseable response.`, { cause: error });
  }
}

export async function fetchBytes(fetchImpl, url, { signal, timeoutMs = 30000, headers = {}, maxBytes = 30 * 1024 * 1024 } = {}) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  let response;
  try {
    response = await fetchImpl(url, { headers: { ...DEFAULT_HEADERS, ...headers }, redirect: 'follow', signal: combined });
  } catch (error) {
    if (signal?.aborted) fail('ABORTED', 'The request was cancelled.');
    if (timeoutSignal.aborted) fail('TIMEOUT', `Request timed out after ${timeoutMs} ms.`);
    fail('NETWORK', `Could not reach ${new URL(url).host}: ${describeFetchError(error, signal)}`);
  }
  if (!response.ok) fail('HTTP_STATUS', `HTTP ${response.status} from ${new URL(url).host}.`);
  const length = Number(response.headers?.get?.('content-length') || NaN);
  if (Number.isFinite(length) && length > maxBytes) fail('TOO_LARGE', `Download is too large (${length} bytes; limit ${maxBytes}).`);
  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength > maxBytes) fail('TOO_LARGE', `Download exceeds the ${maxBytes}-byte limit.`);
  return { bytes: Buffer.from(arrayBuffer), contentType: response.headers?.get?.('content-type') || '', url: response.url || url };
}

export { ResearchSuiteError };

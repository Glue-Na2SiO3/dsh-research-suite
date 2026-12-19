import { createHash, randomBytes } from 'node:crypto';
import path from 'node:path';
import { ResearchSuiteError, fail } from './errors.js';

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function requireObject(value, field = 'arguments') {
  if (!isPlainObject(value)) fail('INVALID_INPUT', `${field} must be an object.`);
  return value;
}

export function requireString(value, field, { min = 1, max = 20000, trim = true } = {}) {
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = trim ? value.trim() : value;
  if (text.length < min) fail('INVALID_INPUT', `${field} must contain at least ${min} character(s).`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} character(s).`);
  return text;
}

export function optionalString(value, field, { max = 20000 } = {}) {
  if (value === undefined || value === null) return undefined;
  return requireString(value, field, { max });
}

export function optionalInteger(value, field, { min = -Infinity, max = Infinity, default: fallback } = {}) {
  if (value === undefined || value === null) return fallback;
  if (!Number.isInteger(value)) fail('INVALID_INPUT', `${field} must be an integer.`);
  if (value < min || value > max) fail('INVALID_INPUT', `${field} must be between ${min} and ${max}.`);
  return value;
}

export function optionalBoolean(value, field, { default: fallback } = {}) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'boolean') fail('INVALID_INPUT', `${field} must be a boolean.`);
  return value;
}

export function stringArray(value, field, { min = 0, max = 100, itemMax = 4000, unique = false } = {}) {
  if (!Array.isArray(value)) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  if (value.length < min || value.length > max) fail('INVALID_INPUT', `${field} must contain ${min}–${max} items.`);
  const out = value.map((item, index) => requireString(item, `${field}[${index}]`, { max: itemMax }));
  return unique ? [...new Set(out)] : out;
}

export function cleanText(value) {
  return String(value ?? '').replace(/\u0000/g, '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function oneLine(value, max = 240) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function asciiFold(value) {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function normalizeTitleKey(value) {
  return asciiFold(value).replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim();
}

export function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function randomId(prefix, bytes = 4) {
  return `${prefix}_${Date.now().toString(36)}_${randomBytes(bytes).toString('hex')}`;
}

export function slugify(value, fallback = 'item', maxLength = 60) {
  const slug = asciiFold(value).replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').replace(/^-+|-+$/g, '').slice(0, maxLength);
  return slug || fallback;
}

export function clampLimit(value, field, { default: fallback = 10, min = 1, max = 20 } = {}) {
  return optionalInteger(value, field, { min, max, default: fallback });
}

export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function errorText(error) {
  if (error instanceof ResearchSuiteError) return `${error.code}: ${error.message}`;
  return error instanceof Error ? error.message : String(error);
}

export function ensureUnder(parent, child) {
  const relative = path.relative(parent, child);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    fail('PATH_ESCAPE', 'The path escapes the configured workspace directory.');
  }
  return child;
}

export function toArray(value) {
  return Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];
}

export function chunk(array, size) {
  if (!Number.isInteger(size) || size < 1) fail('INVALID_INPUT', 'chunk size must be a positive integer.');
  const out = [];
  for (let i = 0; i < array.length; i += size) out.push(array.slice(i, i + size));
  return out;
}

import { fail } from './errors.js';
import { cleanText, optionalInteger, requireString } from './util.js';

export function tokenize(text) {
  const normalized = String(text ?? '').normalize('NFKC').toLowerCase();
  const raw = normalized.match(/[\p{L}\p{N}]+/gu) || [];
  const tokens = [];
  for (const token of raw) {
    if (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+$/u.test(token)) {
      for (const character of token) tokens.push(character);
    } else tokens.push(token);
  }
  return tokens;
}

export function shingles(text, n = 6) {
  if (!Number.isInteger(n) || n < 2 || n > 20) fail('INVALID_INPUT', 'shingle size must be an integer from 2 to 20.');
  const tokens = tokenize(text);
  const values = new Set();
  for (let index = 0; index + n <= tokens.length; index += 1) values.add(tokens.slice(index, index + n).join(' '));
  if (tokens.length > 0 && tokens.length < n) values.add(tokens.join(' '));
  return values;
}

export function overlapRatio(queryShingles, targetShingles) {
  if (queryShingles.size === 0) return 0;
  let common = 0;
  for (const shingle of queryShingles) if (targetShingles.has(shingle)) common += 1;
  return common / queryShingles.size;
}

function splitPassages(text) {
  const cleaned = cleanText(text);
  return cleaned
    .split(/\n\s*\n|(?<=[.!?。！？])\s+/u)
    .map(passage => passage.trim())
    .filter(passage => passage.length >= 40);
}

/**
 * Local lexical-overlap triage. This is not a plagiarism database and cannot
 * prove originality or misconduct; it only highlights matching word sequences.
 */
export function similarityReport(text, sources, { n = 6, top = 10 } = {}) {
  const query = requireString(text, 'text', { min: 20, max: 2000000 });
  const size = optionalInteger(n, 'shingle_size', { min: 3, max: 12, default: 6 });
  const max = optionalInteger(top, 'top', { min: 1, max: 50, default: 10 });
  if (!Array.isArray(sources) || sources.length === 0) fail('INVALID_INPUT', 'sources must be a non-empty array.');
  if (sources.length > 100) fail('INVALID_INPUT', 'At most 100 comparison sources are supported.');
  const queryShingles = shingles(query, size);
  const sourceSets = sources.map((source, index) => {
    if (!source || typeof source.text !== 'string') fail('INVALID_INPUT', `sources[${index}].text must be a string.`);
    return { id: source.id || `source-${index + 1}`, label: source.label || source.id || `source-${index + 1}`, set: shingles(source.text, size), chars: source.text.length };
  });
  const combined = new Set();
  for (const source of sourceSets) for (const shingle of source.set) combined.add(shingle);
  const matches = sourceSets.map(source => {
    const common = new Set();
    for (const shingle of queryShingles) if (source.set.has(shingle)) common.add(shingle);
    return { id: source.id, label: source.label, overlap: Number(overlapRatio(queryShingles, source.set).toFixed(4)), matchedShingles: common.size, examples: [...common].slice(0, 5) };
  }).sort((a, b) => b.overlap - a.overlap);
  const suspicious = splitPassages(query).map(passage => {
    const passSet = shingles(passage, size);
    return { passage, overlap: Number(overlapRatio(passSet, combined).toFixed(4)), characters: passage.length };
  }).filter(item => item.overlap >= 0.25).sort((a, b) => b.overlap - a.overlap).slice(0, max);
  return {
    method: 'local lexical shingles',
    shingleSize: size,
    queryChars: query.length,
    queryShingles: queryShingles.size,
    overallOverlap: Number(overlapRatio(queryShingles, combined).toFixed(4)),
    matches,
    suspiciousPassages: suspicious,
    disclaimer: 'This local overlap check only compares the supplied text against the supplied sources. It is not a Turnitin/CNKI/iThenticate report and cannot establish plagiarism or originality.',
  };
}

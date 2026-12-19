import test from 'node:test';
import assert from 'node:assert/strict';
import { overlapRatio, shingles, similarityReport, tokenize } from '../lib/similarity.js';

const BASE = 'We present a reproducible side-channel evaluation of the ML-KEM decapsulation implementation under controlled conditions.';

test('tokenize lowercases and separates Latin words', () => {
  assert.deepEqual(tokenize('Hello, World! It is 2025.'), ['hello', 'world', 'it', 'is', '2025']);
});

test('tokenize splits Chinese characters into individual tokens', () => {
  assert.deepEqual(tokenize('后量子密码'), ['后', '量', '子', '密', '码']);
});

test('shingles produces overlapping word n-grams', () => {
  const values = shingles('one two three four five', 3);
  assert.deepEqual([...values], ['one two three', 'two three four', 'three four five']);
});

test('shingles handles texts shorter than n', () => {
  assert.deepEqual([...shingles('one two', 6)], ['one two']);
  assert.equal(shingles('', 3).size, 0);
});

test('shingles rejects an invalid size', () => {
  assert.throws(() => shingles('text', 1), error => error.code === 'INVALID_INPUT');
  assert.throws(() => shingles('text', 21), error => error.code === 'INVALID_INPUT');
});

test('overlapRatio computes exact and partial overlap', () => {
  const q = new Set(['a', 'b', 'c', 'd']);
  assert.equal(overlapRatio(q, new Set(['a', 'b', 'c', 'd'])), 1);
  assert.equal(overlapRatio(q, new Set(['a', 'b', 'x', 'y'])), 0.5);
  assert.equal(overlapRatio(q, new Set(['x'])), 0);
  assert.equal(overlapRatio(new Set(), new Set(['a'])), 0);
});

test('similarityReport returns 1 for an identical source', () => {
  const report = similarityReport(BASE, [{ id: 'src', text: BASE }]);
  assert.equal(report.overallOverlap, 1);
  assert.equal(report.matches[0].overlap, 1);
  assert.equal(report.method, 'local lexical shingles');
  assert.match(report.disclaimer, /not a Turnitin/i);
});

test('similarityReport returns 0 for disjoint texts', () => {
  const report = similarityReport(BASE, [{ id: 'x', text: 'A completely unrelated discussion of medieval poetry, ocean navigation, and musical composition.' }]);
  assert.equal(report.overallOverlap, 0);
  assert.equal(report.suspiciousPassages.length, 0);
});

test('similarityReport surfaces copied passages above the threshold', () => {
  const draft = `Original introduction text that is entirely new. ${BASE} Original closing discussion.`;
  const report = similarityReport(draft, [{ id: 'source', label: 'Source', text: BASE }]);
  assert.ok(report.overallOverlap > 0);
  assert.ok(report.suspiciousPassages.length >= 1);
  assert.ok(report.suspiciousPassages[0].overlap >= 0.25);
});

test('similarityReport handles Chinese text', () => {
  const chinese = '本文研究后量子密码算法在嵌入式设备上的常数时间实现，并给出可复现实验评估与安全性分析。';
  const report = similarityReport(chinese, [{ id: 'cn', text: chinese }]);
  assert.equal(report.overallOverlap, 1);
});

test('similarityReport distinguishes multiple sources', () => {
  const report = similarityReport(BASE, [{ id: 'same', text: BASE }, { id: 'other', text: 'No overlap at all here in this unrelated sentence.' }]);
  assert.equal(report.matches[0].id, 'same');
  assert.ok(report.matches[0].overlap > report.matches[1].overlap);
});

test('similarityReport validates inputs and source count', () => {
  assert.throws(() => similarityReport('too short', [{ id: 'x', text: 'anything' }]), error => error.code === 'INVALID_INPUT');
  assert.throws(() => similarityReport(BASE, []), error => error.code === 'INVALID_INPUT');
  assert.throws(() => similarityReport(BASE, Array.from({ length: 101 }, (_, i) => ({ id: String(i), text: 'something useful here' }))), error => error.code === 'INVALID_INPUT');
  assert.throws(() => similarityReport(BASE, [{ id: 'x', text: 4 }]), error => error.code === 'INVALID_INPUT');
});

test('similarityReport caps suspicious passages at top', () => {
  const report = similarityReport(`${BASE}\n\n${BASE}\n\n${BASE}`, [{ id: 'x', text: BASE }], { top: 2 });
  assert.ok(report.suspiciousPassages.length <= 2);
});

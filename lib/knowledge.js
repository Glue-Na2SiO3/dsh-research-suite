import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { getPaper } from './paper-library.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { ensureUnder, optionalInteger, randomId, requireString, slugify, stringArray } from './util.js';

const TYPES = ['concept', 'method', 'dataset', 'metric', 'question', 'finding', 'term', 'note'];
const FORMATS = ['markdown', 'json', 'mermaid'];

function registryFile(root) { return path.join(storeDir(root, 'knowledge'), 'cards.json'); }
function empty() { return { version: 1, updatedAt: null, cards: [] }; }

async function load(root) {
  const data = await readJsonFile(registryFile(root), empty);
  if (!data || !Array.isArray(data.cards)) fail('STORE_CORRUPT', 'knowledge/cards.json must contain a cards array.');
  return data;
}
async function save(root, data) { data.version = 1; data.updatedAt = new Date().toISOString(); await writeJsonFile(registryFile(root), data); }

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) { if (required) fail('INVALID_INPUT', `${field} is required.`); return ''; }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim();
  if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`);
  return text;
}

function typeOf(value) { if (!TYPES.includes(value)) fail('INVALID_INPUT', `type must be one of: ${TYPES.join(', ')}.`); return value; }
function uniqueStrings(value, field, max = 100) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  return [...new Set(value.map(item => item.trim()).filter(Boolean))].slice(0, max);
}

async function checkPaperIds(root, ids) {
  const resolved = [];
  for (const id of ids) {
    try { const paper = await getPaper(root, id); resolved.push(paper.id); }
    catch (error) { if (error.code === 'NOT_FOUND') fail('NOT_FOUND', `Knowledge card references unknown local paper: ${id}`); throw error; }
  }
  return [...new Set(resolved)];
}

function view(card) { return { ...card, linkCount: card.links.length, paperCount: card.paperIds.length }; }
function locate(registry, id) { const card = registry.cards.find(item => item.id === id); if (!card) fail('NOT_FOUND', `No knowledge card with id ${JSON.stringify(id)}.`); return card; }

export async function addCard(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const now = new Date().toISOString();
    const paperIds = await checkPaperIds(root, uniqueStrings(input.paperIds, 'paperIds', 100));
    const card = {
      id: randomId('card'), title: textOf(input.title, 'title', 500, { required: true }), type: input.type === undefined ? 'concept' : typeOf(input.type),
      summary: textOf(input.summary, 'summary', 5000), body: textOf(input.body, 'body', 30000), question: textOf(input.question, 'question', 5000), answer: textOf(input.answer, 'answer', 20000),
      sourceQuote: textOf(input.sourceQuote, 'sourceQuote', 10000), page: input.page === undefined ? null : optionalInteger(input.page, 'page', { min: 0, max: 100000 }),
      tags: uniqueStrings(input.tags, 'tags', 50), paperIds, links: uniqueStrings(input.links, 'links', 200),
      reviewCount: 0, lastReviewedAt: null, createdAt: now, updatedAt: now,
    };
    registry.cards.push(card);
    await save(root, registry);
    return { card: view(card), total: registry.cards.length };
  });
}

export async function getCard(root, id) { return view(locate(await load(root), requireString(id, 'cardId', { max: 200 }))); }

export async function listCards(root, { query = '', type, tag, paperId, limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = registry.cards.map(view).filter(card => {
    if (type && card.type !== type) return false;
    if (tag && !card.tags.some(item => item.toLowerCase() === String(tag).toLowerCase())) return false;
    if (paperId && !card.paperIds.includes(paperId)) return false;
    if (!terms.length) return true;
    const hay = [card.title, card.summary, card.body, card.question, card.answer, card.sourceQuote, ...card.tags, ...card.links].join(' ').toLowerCase();
    return terms.every(term => hay.includes(term));
  }).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, cards: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 500, default: 100 })) };
}

export async function updateCard(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const card = locate(registry, requireString(id, 'cardId', { max: 200 }));
    for (const [field, max] of [['title', 500], ['summary', 5000], ['body', 30000], ['question', 5000], ['answer', 20000], ['sourceQuote', 10000]]) if (patch[field] !== undefined) card[field] = textOf(patch[field], field, max, { required: field === 'title' });
    if (patch.type !== undefined) card.type = typeOf(patch.type);
    if (patch.page !== undefined) card.page = patch.page === null ? null : optionalInteger(patch.page, 'page', { min: 0, max: 100000 });
    if (patch.tags !== undefined) card.tags = uniqueStrings(patch.tags, 'tags', 50);
    if (patch.links !== undefined) card.links = uniqueStrings(patch.links, 'links', 200);
    if (patch.paperIds !== undefined) card.paperIds = await checkPaperIds(root, uniqueStrings(patch.paperIds, 'paperIds', 100));
    card.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { card: view(card) };
  });
}

export async function removeCard(root, id) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const index = registry.cards.findIndex(card => card.id === requireString(id, 'cardId', { max: 200 }));
    if (index < 0) fail('NOT_FOUND', `No knowledge card with id ${JSON.stringify(id)}.`);
    const [removed] = registry.cards.splice(index, 1);
    await save(root, registry);
    return { removed: view(removed), total: registry.cards.length };
  });
}

export async function buildGraph(root) {
  const registry = await load(root);
  const nodes = new Map(), edges = [];
  const addNode = (id, label, kind, extra = {}) => { if (!nodes.has(id)) nodes.set(id, { id, label, type: kind, ...extra }); };
  const titleMap = new Map();
  for (const card of registry.cards) {
    addNode(`card:${card.id}`, card.title, card.type, { cardId: card.id, tags: card.tags });
    titleMap.set(card.title.toLowerCase(), `card:${card.id}`);
  }
  for (const card of registry.cards) {
    const source = `card:${card.id}`;
    for (const tag of card.tags) { const target = `tag:${slugify(tag, 'tag', 60)}`; addNode(target, tag, 'tag'); edges.push({ from: source, to: target, kind: 'tagged' }); }
    for (const paperId of card.paperIds) {
      let title = paperId;
      try { title = (await getPaper(root, paperId)).title; } catch { /* keep id */ }
      const target = `paper:${paperId}`; addNode(target, title, 'paper', { paperId }); edges.push({ from: source, to: target, kind: 'mentions' });
    }
    for (const link of card.links) {
      let target = '';
      if (link.startsWith('card:')) target = link;
      else if (registry.cards.some(other => other.id === link)) target = `card:${link}`;
      else target = titleMap.get(link.toLowerCase()) || '';
      if (target && nodes.has(target)) edges.push({ from: source, to: target, kind: 'related' });
      else { const label = link; const id = `concept:${slugify(label, 'concept', 70)}`; addNode(id, label, 'concept'); edges.push({ from: source, to: id, kind: 'relates_to' }); }
    }
  }
  return { nodes: [...nodes.values()], edges, counts: { cards: registry.cards.length, nodes: nodes.size, edges: edges.length } };
}

function mermaidText(graph) {
  const idFor = id => `N_${Buffer.from(id).toString('hex').slice(0, 32)}`;
  const esc = value => String(value || '').replace(/["\n\r]/g, ' ').replace(/\|/g, '/').slice(0, 120);
  const lines = ['flowchart LR'];
  for (const node of graph.nodes) lines.push(`  ${idFor(node.id)}["${esc(node.label)}"]`);
  for (const edge of graph.edges) lines.push(`  ${idFor(edge.from)} -->|${edge.kind}| ${idFor(edge.to)}`);
  return `${lines.join('\n')}\n`;
}

function cardsMarkdown(cards, graph) {
  const lines = ['# Knowledge cards and concept graph', '', `Cards: ${cards.length}; graph nodes: ${graph.nodes.length}; edges: ${graph.edges.length}`, ''];
  for (const type of [...new Set(cards.map(card => card.type))]) {
    lines.push(`## ${type}`, '');
    for (const card of cards.filter(item => item.type === type)) {
      lines.push(`### ${card.title}`, '');
      if (card.summary) lines.push(card.summary, '');
      if (card.question) lines.push(`**Question:** ${card.question}`, '');
      if (card.answer) lines.push(`**Answer:** ${card.answer}`, '');
      if (card.body) lines.push(card.body, '');
      if (card.sourceQuote) lines.push(`> ${card.sourceQuote}${card.page !== null && card.page !== undefined ? ` (p. ${card.page})` : ''}`, '');
      if (card.tags.length) lines.push(`Tags: ${card.tags.join(', ')}`, '');
      if (card.paperIds.length) lines.push(`Papers: ${card.paperIds.join(', ')}`, '');
      if (card.links.length) lines.push(`Links: ${card.links.join(', ')}`, '');
    }
  }
  lines.push('## Concept graph', '', '```mermaid', mermaidText(graph).trimEnd(), '```', '', 'Cards and edges are local researcher-entered knowledge links; they are not evidence by themselves.', '');
  return lines.join('\n');
}

export async function exportKnowledge(root, args = {}) {
  const registry = await load(root);
  const graph = await buildGraph(root);
  const formats = args.formats || (args.format ? [args.format] : ['markdown']);
  if (!Array.isArray(formats) || !formats.length || formats.some(format => !FORMATS.includes(format)) || new Set(formats).size !== formats.length) fail('INVALID_INPUT', 'formats must be a non-empty unique list of markdown, json, mermaid.');
  let base;
  if (args.output) {
    const raw = requireString(args.output, 'output', { max: 1500 }).replaceAll('\\', '/').replace(/\.(md|markdown|json|mmd)$/i, '');
    base = ensureUnder(root, path.resolve(root, raw));
  } else {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    base = path.resolve(root, `.research-suite/knowledge/exports/knowledge-${stamp}`);
  }
  await mkdir(path.dirname(base), { recursive: true });
  const files = [];
  const push = async (file, content) => { await writeFile(file, content, 'utf8'); files.push({ path: path.relative(root, file).replaceAll('\\', '/'), bytes: (await stat(file)).size }); };
  for (const format of formats) {
    if (format === 'markdown') await push(`${base}.md`, cardsMarkdown(registry.cards.map(view), graph));
    else if (format === 'json') await push(`${base}.json`, `${JSON.stringify({ exportedAt: new Date().toISOString(), cards: registry.cards.map(view), graph }, null, 2)}\n`);
    else await push(`${base}.mmd`, mermaidText(graph));
  }
  return { files, counts: { ...graph.counts } };
}

export async function reviewCards(root, { tag, limit = 20 } = {}) {
  const registry = await load(root);
  const rows = registry.cards.filter(card => card.type === 'question' && card.question && (!tag || card.tags.some(item => item.toLowerCase() === String(tag).toLowerCase()))).sort((a, b) => String(a.lastReviewedAt || '').localeCompare(String(b.lastReviewedAt || '')) || String(a.createdAt).localeCompare(String(b.createdAt)));
  return { total: rows.length, cards: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 100, default: 20 })).map(card => ({ id: card.id, title: card.title, question: card.question, answer: card.answer, tags: card.tags, lastReviewedAt: card.lastReviewedAt, reviewCount: card.reviewCount })) };
}

export async function markCardReviewed(root, id) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const card = locate(registry, requireString(id, 'cardId', { max: 200 }));
    card.lastReviewedAt = new Date().toISOString();
    card.reviewCount = (card.reviewCount || 0) + 1;
    card.updatedAt = card.lastReviewedAt;
    await save(root, registry);
    return { card: view(card) };
  });
}

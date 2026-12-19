import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { apply, createResearchTools } from '../index.js';
import { researchSkillRegistrations, SKILLS } from '../lib/skills.js';
import { jsonResponse, withTempDir, SAMPLE_PAPER, textResponse } from './helpers.mjs';

function mockContext(root) {
  const tools = [];
  const skills = [];
  const ctx = {
    tools: { register(definition) { tools.push(definition); return () => {}; } },
    skills: { register(definition) { skills.push(definition); return () => {}; } },
    get(name) {
      if (name === 'workingDirectory') return { get: () => root, defaultDirectory: root };
      return undefined;
    },
  };
  return { ctx, tools, skills };
}

function findTool(tools, name) {
  const value = tools.find(tool => tool.name === name);
  assert.ok(value, `missing tool ${name}`);
  return value;
}

test('apply registers all 32 research tools and the full prompt set', async () => {
  await withTempDir(async root => {
    const { ctx, tools, skills } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    assert.deepEqual(tools.map(tool => tool.name), ['research_search', 'research_queries', 'research_read', 'research_cite', 'research_verify', 'research_bib', 'research_ingest', 'research_venue', 'research_library', 'research_download', 'research_scholar', 'research_repro', 'research_idea', 'research_data', 'research_plot', 'research_manuscript', 'research_review', 'research_design', 'research_dataset', 'research_submission', 'research_report', 'research_knowledge', 'research_citations', 'research_evidence', 'research_protocol', 'research_proposal', 'research_lab', 'research_project', 'research_log', 'research_claim', 'research_experiment', 'research_similarity']);
    assert.equal(skills.length, SKILLS.length);
    assert.ok(skills.length >= 20);
  });
});

test('registered tools are well-formed and have unique names', async () => {
  const tools = createResearchTools({ resolveRoot: () => process.cwd(), config: {} });
  assert.equal(new Set(tools.map(tool => tool.name)).size, tools.length);
  for (const tool of tools) {
    assert.equal(typeof tool.description, 'string');
    assert.equal(tool.parameters.type, 'object');
    assert.equal(typeof tool.output.render, 'function');
    assert.equal(tool.output.schema.type, 'object');
    assert.equal(typeof tool.execute, 'function');
    assert.equal(typeof tool.presentCall, 'function');
  }
});

test('all skills are valid registrations with prompts and invocation metadata', () => {
  const registrations = researchSkillRegistrations();
  assert.equal(new Set(registrations.map(item => item.name)).size, registrations.length);
  assert.ok(registrations.every(item => item.name.startsWith('research-')));
  assert.ok(registrations.every(item => item.content.includes('不编造')));
  assert.ok(registrations.every(item => item.invocation.modelInvocable === true && item.invocation.userInvocable === true));
  assert.ok(registrations.some(item => item.name === 'research-literature-search'));
  assert.ok(registrations.some(item => item.name === 'research-formula-derivation'));
  assert.ok(registrations.some(item => item.name === 'research-grant-proposal'));
  assert.ok(registrations.some(item => item.name === 'research-similarity-audit'));
});

test('research_cite tool formats supplied metadata without a network call', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const cite = findTool(tools, 'research_cite');
    const result = await cite.execute({ format: 'apa', paper: SAMPLE_PAPER }, { signal: new AbortController().signal });
    assert.match(result.citation, /^Doe, A\., Li, B\., & Zhang, C\./);
    assert.equal(cite.output.render({}, result)[0].type, 'text');
    await assert.rejects(() => cite.execute({ format: 'bogus', paper: SAMPLE_PAPER }, {}), error => error.code === 'INVALID_INPUT');
  });
});

test('research_project and research_log tools persist and search records', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const project = findTool(tools, 'research_project');
    const log = findTool(tools, 'research_log');
    const created = await project.execute({ action: 'create', id: 'suite', title: 'Research Suite evaluation' }, {});
    assert.equal(created.project.id, 'suite');
    await log.execute({ action: 'add', projectId: 'suite', title: 'Baseline measurement', content: 'A stable baseline was observed.', kind: 'experiment' }, {});
    const hits = await log.execute({ action: 'search', query: 'baseline stable', projectId: 'suite' }, {});
    assert.equal(hits.entries.length, 1);
    const listed = await project.execute({ action: 'list' }, {});
    assert.equal(listed.projects.length, 1);
  });
});

test('research_project rejects an invalid action', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    await assert.rejects(() => findTool(tools, 'research_project').execute({ action: 'explode' }, {}), error => error.code === 'INVALID_INPUT');
  });
});

test('research_bib tool adds, lists, searches and exports entries', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const bib = findTool(tools, 'research_bib');
    const added = await bib.execute({ action: 'add', paper: SAMPLE_PAPER, key: 'sample' }, {});
    assert.equal(added.key, 'sample');
    const listed = await bib.execute({ action: 'list' }, {});
    assert.equal(listed.count, 1);
    const search = await bib.execute({ action: 'search', query: 'side-channel' }, {});
    assert.equal(search.count, 1);
    const exported = await bib.execute({ action: 'export', format: 'bibtex', output_file: 'exports/library.bib' }, {});
    assert.equal(exported.count, 1);
    assert.match(await readFile(path.join(root, 'exports/library.bib'), 'utf8'), /^@article\{sample,/);
    assert.equal(exported.content, undefined);
  });
});

test('research_bib import, dedupe and remove work through the tool surface', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const bib = findTool(tools, 'research_bib');
    const imported = await bib.execute({ action: 'import', content: '@article{a, title={Same Title for Dedupe Test}, year={2024}, author={A B}}\n@article{b, title={Same Title for Dedupe Test}, year={2024}, author={A B}}' }, {});
    assert.equal(imported.added, 2);
    const deduped = await bib.execute({ action: 'dedupe' }, {});
    assert.equal(deduped.removed, 1);
    const removed = await bib.execute({ action: 'remove', key: 'a' }, {});
    assert.equal(removed.removed, true);
  });
});

test('research_ingest and research_read work on a workspace document via tools', async () => {
  await withTempDir(async root => {
    await mkdir(path.join(root, 'docs'), { recursive: true });
    await writeFile(path.join(root, 'docs', 'note.md'), 'Abstract\nThis note studies reproducible timing measurements in cryptographic software.\n\n1. Introduction\nMore detail follows here.', 'utf8');
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const ingest = findTool(tools, 'research_ingest');
    const parsed = await ingest.execute({ directory: 'docs' }, {});
    assert.equal(parsed.parsed, 1);
    assert.match(parsed.items[0].parsedFile, /^\.research-suite\/parsed\//);
    const read = findTool(tools, 'research_read');
    const result = await read.execute({ target: 'docs/note.md', max_chars: 230 }, { signal: new AbortController().signal });
    assert.match(result.text, /reproducible timing measurements/);
    assert.equal(result.kind, 'local');
  });
});

test('research_ingest reports missing paths as per-file errors instead of throwing the batch', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const result = await findTool(tools, 'research_ingest').execute({ paths: ['missing.txt'] }, {});
    assert.equal(result.total, 1);
    assert.equal(result.failed, 1);
    assert.equal(result.items[0].status, 'error');
  });
});

test('research_search tool uses the injected fetch implementation and renders results', async () => {
  await withTempDir(async root => {
    const fetchImpl = async (input) => {
      const url = new URL(String(input));
      if (url.hostname === 'api.crossref.org') return jsonResponse({ message: { items: [{ DOI: '10.1000/it.1', title: ['An Integration Test Paper'], author: [{ given: 'Ada', family: 'Lovelace' }], issued: { 'date-parts': [[2024]] }, 'container-title': ['Testing Quarterly'], URL: 'https://doi.org/10.1000/it.1' }] } });
      return textResponse('unmocked', 500);
    };
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root, fetchImpl });
    const result = await findTool(tools, 'research_search').execute({ query: 'integration testing', sources: ['crossref'] }, { signal: new AbortController().signal });
    assert.equal(result.count, 1);
    assert.equal(result.results[0].doi, '10.1000/it.1');
    assert.match(findTool(tools, 'research_search').output.render({}, result)[0].text, /An Integration Test Paper/);
  });
});

test('research_venue tool reports metadata and source caveat', async () => {
  await withTempDir(async root => {
    const fetchImpl = async () => jsonResponse({ results: [{ id: 'S1', display_name: 'Journal of Testing', type: 'journal', publisher: 'Test Press', issn_l: '1234-5678', homepage_url: 'https://example.org', works_count: 100, cited_by_count: 500, summary_stats: { h_index: 20 }, is_oa: false }] });
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root, fetchImpl });
    const result = await findTool(tools, 'research_venue').execute({ query: 'testing journal' }, { signal: new AbortController().signal });
    assert.equal(result.count, 1);
    assert.equal(result.results[0].hIndex, 20);
    assert.match(result.note, /official venue website/i);
  });
});

test('research_similarity tool works with inline draft and source text', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const text = 'We present a reproducible side-channel evaluation of the ML-KEM decapsulation implementation under controlled conditions.';
    const result = await findTool(tools, 'research_similarity').execute({ text, sources: [{ id: 'copy', text }] }, {});
    assert.equal(result.overallOverlap, 1);
    assert.match(result.disclaimer, /not a Turnitin/i);
  });
});

test('research_similarity tool reads draft and sources from paths', async () => {
  await withTempDir(async root => {
    const text = 'We present a reproducible side-channel evaluation of the ML-KEM decapsulation implementation under controlled conditions.';
    await writeFile(path.join(root, 'draft.txt'), text, 'utf8');
    await writeFile(path.join(root, 'source.txt'), text, 'utf8');
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const result = await findTool(tools, 'research_similarity').execute({ path: 'draft.txt', source_paths: ['source.txt'] }, {});
    assert.equal(result.overallOverlap, 1);
  });
});

test('tool execution without an agent Session uses the configured workspace fallback', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const created = await findTool(tools, 'research_experiment').execute({ action: 'add', title: 'Fallback path experiment' }, {});
    assert.equal(created.experiment.title, 'Fallback path experiment');
    assert.equal((await findTool(tools, 'research_experiment').execute({ action: 'list' }, {})).experiments.length, 1);
  });
});

test('tool outputs are JSON-clean after execution', async () => {
  await withTempDir(async root => {
    const { ctx, tools } = mockContext(root);
    apply(ctx, { workspaceRoot: root });
    const created = await findTool(tools, 'research_project').execute({ action: 'create', title: 'JSON clean test', question: undefined }, {});
    assert.equal(JSON.parse(JSON.stringify(created)).project.title, 'JSON clean test');
    assert.equal('question' in created.project, true);
  });
});

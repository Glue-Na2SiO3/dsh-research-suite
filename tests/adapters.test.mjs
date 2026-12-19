import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withTempDir, SAMPLE_PAPER } from './helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mcp = path.join(root, 'bin', 'research-suite-mcp.mjs');
const cli = path.join(root, 'bin', 'research-suite-call.mjs');

async function startMcp(workspace) {
  const child = spawn(process.execPath, [mcp, '--workspace', workspace], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  const responses = [];
  const waiters = new Set();
  const stderrChunks = [];
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', chunk => stderrChunks.push(chunk));
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  lines.on('line', line => {
    try {
      const value = JSON.parse(line);
      responses.push(value);
      for (const waiter of [...waiters]) if (waiter.check(value)) { waiters.delete(waiter); waiter.resolve(value); }
    } catch { /* not protocol */ }
  });
  let nextId = 1;
  function request(method, params = {}) {
    const id = nextId++;
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { waiters.delete(waiter); reject(new Error(`Timed out waiting for ${method}; stderr=${stderrChunks.join('')}`)); }, 10000);
      const waiter = { check: value => value.id === id, resolve: value => { clearTimeout(timer); resolve(value); } };
      waiters.add(waiter);
      if (responses.find(value => value.id === id)) { waiters.delete(waiter); clearTimeout(timer); resolve(responses.find(value => value.id === id)); }
    });
  }
  return { child, request, stderrChunks, close: async () => { child.stdin.end(); await new Promise(resolve => { child.once('exit', resolve); setTimeout(() => { child.kill(); resolve(); }, 1500); }); } };
}

test('MCP initialize negotiates a protocol and advertises tools and prompts', async () => {
  await withTempDir(async workspace => {
    const server = await startMcp(workspace);
    try {
      const init = await server.request('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
      assert.equal(init.result.protocolVersion, '2024-11-05');
      assert.equal(init.result.serverInfo.name, 'dsh-research-suite');
      assert.equal(init.result.capabilities.tools.listChanged, false);
      assert.equal(init.result.capabilities.prompts.listChanged, false);
    } finally { await server.close(); }
  });
});

test('MCP tools/list exposes 32 tools with JSON Schemas', async () => {
  await withTempDir(async workspace => {
    const server = await startMcp(workspace);
    try {
      const list = await server.request('tools/list');
      assert.equal(list.result.tools.length, 32);
      assert.equal(new Set(list.result.tools.map(tool => tool.name)).size, 32);
      assert.equal(list.result.tools.find(tool => tool.name === 'research_search').inputSchema.type, 'object');
      assert.ok(list.result.tools.find(tool => tool.name === 'research_search').inputSchema.required.includes('query'));
    } finally { await server.close(); }
  });
});

test('MCP prompts/list and prompts/get expose the research workflow prompt set', async () => {
  await withTempDir(async workspace => {
    const server = await startMcp(workspace);
    try {
      const list = await server.request('prompts/list');
      assert.equal(list.result.prompts.length, 25);
      const got = await server.request('prompts/get', { name: 'research-literature-search', arguments: { task: 'Find papers on ML-KEM' } });
      assert.match(got.result.messages[0].content.text, /科研/);
      assert.match(got.result.messages[0].content.text, /Find papers on ML-KEM/);
    } finally { await server.close(); }
  });
});

test('MCP tools/call runs a local tool and returns rendered content plus structured output', async () => {
  await withTempDir(async workspace => {
    const server = await startMcp(workspace);
    try {
      const created = await server.request('tools/call', { name: 'research_project', arguments: { action: 'create', id: 'mcp-test', title: 'MCP Workspace Test' } });
      assert.equal(created.result.isError, false);
      assert.equal(created.result.structuredContent.project.id, 'mcp-test');
      assert.equal(created.result.content[0].type, 'text');
      const list = await server.request('tools/call', { name: 'research_project', arguments: { action: 'list' } });
      assert.equal(list.result.structuredContent.projects.length, 1);
    } finally { await server.close(); }
  });
});

test('MCP tools/call surfaces validation errors as tool errors', async () => {
  await withTempDir(async workspace => {
    const server = await startMcp(workspace);
    try {
      const result = await server.request('tools/call', { name: 'research_search', arguments: { query: 'x' } });
      assert.equal(result.result.isError, true);
      assert.match(result.result.content[0].text, /INVALID_INPUT/);
      const unknown = await server.request('tools/call', { name: 'no_such_tool', arguments: {} });
      assert.equal(unknown.result.isError, true);
    } finally { await server.close(); }
  });
});

test('MCP responds with JSON-RPC method-not-found for unknown methods', async () => {
  await withTempDir(async workspace => {
    const server = await startMcp(workspace);
    try {
      const result = await server.request('nonexistent/method');
      assert.equal(result.error.code, -32601);
    } finally { await server.close(); }
  });
});

test('CLI --list prints the provider-neutral tool catalog', async () => {
  const result = spawnSync(process.execPath, [cli, '--list'], { cwd: root, encoding: 'utf8', timeout: 15000 });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /research_search/);
  assert.match(result.stdout, /research_ingest/);
  assert.equal(result.stdout.trim().split('\n').length, 32);
});

test('CLI one-shot call returns JSON for a local tool', async () => {
  await withTempDir(async workspace => {
    const result = spawnSync(process.execPath, [cli, 'research_cite', JSON.stringify({ paper: SAMPLE_PAPER, format: 'apa' }), '--workspace', workspace], { cwd: root, encoding: 'utf8', timeout: 15000 });
    assert.equal(result.status, 0, result.stderr);
    assert.match(JSON.parse(result.stdout).citation, /^Doe, A\./);
  });
});

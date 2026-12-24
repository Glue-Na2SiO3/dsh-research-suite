import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createResearchUiRpcHandler } from '../lib/ui-bridge.js';
import { withTempDir } from './helpers.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OWNER = { principal: { kind: 'owner' } };
const GUEST = { principal: { kind: 'guest' } };
const SESSION = 'session-security-matrix';

async function endpointNames() {
  const source = await readFile(path.join(HERE, '..', 'lib', 'ui-bridge.js'), 'utf8');
  return [...new Set([...source.matchAll(/endpoint === '([^']+)'/g)].map(match => match[1]))].sort();
}

function makeCtx(root) {
  const session = { id: SESSION };
  return { get(name) {
    if (name === 'sessions') return { get: id => id === SESSION ? session : undefined };
    if (name === 'workingDirectory') return { get: () => root };
    return undefined;
  } };
}

test('all exposed RPC endpoints reject non-owner callers with FORBIDDEN', async () => {
  const endpoints = await endpointNames();
  assert.equal(endpoints.length, 156);
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    for (const endpoint of endpoints) {
      const result = await handler(endpoint, { sessionId: SESSION }, undefined, GUEST);
      assert.equal(result.ok, false, `${endpoint} unexpectedly allowed a guest`);
      assert.equal(result.error?.code, 'FORBIDDEN', `${endpoint} returned ${JSON.stringify(result)}`);
      assert.equal(typeof result.error?.message, 'string');
    }
  });
});

test('all exposed RPC endpoints handle empty payloads without throwing or non-JSON responses', async () => {
  const endpoints = await endpointNames();
  await withTempDir(async root => {
    const handler = createResearchUiRpcHandler(makeCtx(root));
    let okResponses = 0; let rejected = 0;
    for (const endpoint of endpoints) {
      const result = await handler(endpoint, { sessionId: SESSION }, undefined, OWNER);
      assert.equal(typeof result.ok, 'boolean', `${endpoint} returned no ok flag`);
      if (result.ok) okResponses += 1; else {
        rejected += 1;
        assert.ok(result.error?.code, `${endpoint} failed without an error code`);
        assert.equal(typeof result.error?.message, 'string');
      }
      const serialized = JSON.stringify(result);
      assert.equal(typeof serialized, 'string');
      assert.ok(serialized.length > 2);
      assert.deepEqual(JSON.parse(serialized), result);
    }
    assert.ok(okResponses >= 8, `expected stateless/list endpoints to succeed with empty payload, got ${okResponses}`);
    assert.ok(rejected >= 100, `expected most endpoints to reject empty payload, got ${rejected}`);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createResearchTools } from '../lib/tools.js';
import { withTempDir } from './helpers.mjs';

test('all research tools return JSON-clean results or typed serializable errors for empty and null inputs', async () => {
  await withTempDir(async root => {
    const tools = createResearchTools({
      config: {}, resolveRoot: () => root,
      fetchImpl: async () => { throw new Error('network disabled in error-contract audit'); }, extractConfig: {},
    });
    let audited = 0;
    for (const tool of tools) {
      for (const args of [{}, null]) {
        audited++;
        let result, error;
        try { result = await tool.execute(args, { signal: new AbortController().signal }); }
        catch (caught) { error = caught; }
        if (error) {
          assert.ok(error instanceof Error, `${tool.name} must throw an Error`);
          assert.equal(typeof error.code, 'string', `${tool.name} error code must be a string`);
          assert.ok(error.code.trim(), `${tool.name} error code must not be empty`);
          assert.equal(typeof error.message, 'string');
          assert.doesNotThrow(() => JSON.stringify({ code: error.code, message: error.message, name: error.name }));
        } else {
          assert.doesNotThrow(() => JSON.stringify(result), `${tool.name} result must be JSON-serializable`);
        }
      }
    }
    assert.equal(tools.length, 32);
    assert.equal(audited, 64);
  });
});

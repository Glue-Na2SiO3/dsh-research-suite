import test from 'node:test';
import assert from 'node:assert/strict';
import { createResearchTools } from '../lib/tools.js';
import { withTempDir } from './helpers.mjs';

function wrongType(field) {
  if (field.enum) return 12345;
  if (field.type === 'string') return 12345;
  if (field.type === 'integer' || field.type === 'number') return 'not-a-number';
  if (field.type === 'boolean') return 'not-a-boolean';
  if (field.type === 'array') return 'not-an-array';
  if (field.type === 'object') return 'not-an-object';
  return 12345;
}

test('schema-derived malformed inputs yield JSON-clean results or typed serializable tool errors', async () => {
  await withTempDir(async root => {
    const tools = createResearchTools({
      config: {}, resolveRoot: () => root,
      fetchImpl: async () => { throw new Error('network disabled in schema-adversarial audit'); }, extractConfig: {},
    });
    let audited = 0, successes = 0, typedErrors = 0;
    for (const tool of tools) {
      const schema = tool.parameters || {};
      const props = schema.properties || {};
      const actions = props.action?.enum || null;
      const base = actions ? { action: actions[0] } : {};
      const cases = [];
      for (const [key, field] of Object.entries(props)) cases.push({ label: `wrong-type:${key}`, args: { ...base, [key]: wrongType(field) } });
      if (actions) cases.push({ label: 'action:invalid-enum', args: { action: '__INVALID_ACTION__' } });
      for (const required of schema.required || []) {
        const field = props[required] || {};
        if (field.type === 'string' && !field.enum) cases.push({ label: `required-empty:${required}`, args: { ...base, [required]: '' } });
        if (field.type === 'array') cases.push({ label: `required-empty-array:${required}`, args: { ...base, [required]: [] } });
      }
      for (const [key, field] of Object.entries(props)) {
        if (typeof field.minimum === 'number') cases.push({ label: `below-min:${key}`, args: { ...base, [key]: field.minimum - 1 } });
        if (typeof field.maximum === 'number') cases.push({ label: `above-max:${key}`, args: { ...base, [key]: field.maximum + 1 } });
      }
      for (const entry of cases) {
        audited++;
        let result, error;
        try { result = await tool.execute(entry.args, { signal: new AbortController().signal }); }
        catch (caught) { error = caught; }
        if (error) {
          assert.ok(error instanceof Error, `${tool.name} ${entry.label}: error must be an Error`);
          assert.equal(typeof error.code, 'string', `${tool.name} ${entry.label}: error.code must be a string`);
          assert.ok(error.code.trim(), `${tool.name} ${entry.label}: error.code must not be empty`);
          assert.equal(typeof error.message, 'string');
          assert.doesNotThrow(() => JSON.stringify({ code: error.code, message: error.message, name: error.name }), `${tool.name} ${entry.label}: error must be JSON-serializable`);
          typedErrors++;
        } else {
          assert.doesNotThrow(() => JSON.stringify(result), `${tool.name} ${entry.label}: successful result must be JSON-serializable`);
          successes++;
        }
      }
    }
    assert.equal(tools.length, 32);
    assert.ok(audited >= 500);
    assert.ok(typedErrors > 0);
    assert.equal(successes + typedErrors, audited);
  });
});

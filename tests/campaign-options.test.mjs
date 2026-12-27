import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCampaignOptions } from '../lib/campaign-options.js';
import { withTempDir } from './helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('campaign options preserve defaults and honor explicit CLI and environment overrides', () => {
  assert.deepEqual(readCampaignOptions({ env: {}, argv: ['node', 'script'] }), {
    rounds: 1500, seed: 0x1500c0de, slowMs: 2000, label: 'latest', outputDir: '',
  });
  const out = path.join(os.tmpdir(), 'campaign-guardrail-out');
  const custom = readCampaignOptions({
    env: { CAMPAIGN_ROUNDS: '20', CAMPAIGN_SEED: '12345', CAMPAIGN_SLOW_MS: '5000', CAMPAIGN_LABEL: 'from-env', CAMPAIGN_OUTPUT_DIR: out },
    argv: ['node', 'script', 'from-cli'],
  });
  assert.equal(custom.rounds, 20);
  assert.equal(custom.seed, 12345);
  assert.equal(custom.slowMs, 5000);
  assert.equal(custom.label, 'from-cli');
  assert.equal(custom.outputDir, path.resolve(out));
  const boundary = readCampaignOptions({ env: { CAMPAIGN_ROUNDS: '100000', CAMPAIGN_SEED: String(0xffffffff), CAMPAIGN_SLOW_MS: '3600000' }, argv: ['node', 'script'] });
  assert.equal(boundary.rounds, 100000);
  assert.equal(boundary.seed, 0xffffffff);
  assert.equal(boundary.slowMs, 3600000);
});

test('campaign options reject non-integer and out-of-range environment values', () => {
  const invalid = [
    ['CAMPAIGN_ROUNDS', '0'], ['CAMPAIGN_ROUNDS', '100001'], ['CAMPAIGN_ROUNDS', '1.5'],
    ['CAMPAIGN_SEED', 'abc'], ['CAMPAIGN_SEED', '-1'], ['CAMPAIGN_SEED', '4294967296'], ['CAMPAIGN_SEED', ' 7 '],
    ['CAMPAIGN_SLOW_MS', '0'], ['CAMPAIGN_SLOW_MS', '3600001'],
  ];
  for (const [name, value] of invalid) {
    assert.throws(() => readCampaignOptions({ env: { [name]: value }, argv: ['node', 'script'] }), new RegExp(name), `${name}=${value}`);
  }
});

test('campaign runner records configured seed and threshold in a custom report directory', async () => {
  await withTempDir(async root => {
    const run = spawnSync(process.execPath, ['scripts/campaign-1500.mjs', 'guardrail-smoke'], {
      cwd: ROOT, encoding: 'utf8', timeout: 180000,
      env: { ...process.env, CAMPAIGN_ROUNDS: '3', CAMPAIGN_SEED: '424242', CAMPAIGN_SLOW_MS: '7777', CAMPAIGN_OUTPUT_DIR: root },
    });
    assert.equal(run.status, 0, run.stderr);
    const report = JSON.parse(readFileSync(path.join(root, 'campaign-1500-guardrail-smoke.json'), 'utf8'));
    assert.equal(report.rounds, 3);
    assert.equal(report.seed, 424242);
    assert.equal(report.slowThresholdMs, 7777);
    assert.equal(report.issues.length, 0);
    assert.equal(report.critical, 0);
    assert.ok(Object.keys(report.byProbe).length > 0);
  });
});

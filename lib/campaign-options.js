import path from 'node:path';

export function campaignInteger(env, name, fallback, { min, max }) {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  if (!/^\d+$/.test(String(raw))) throw new Error(`${name} must be a non-negative integer.`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(`${name} must be between ${min} and ${max}.`);
  return value;
}

export function readCampaignOptions({ env = process.env, argv = process.argv } = {}) {
  const outputDir = typeof env.CAMPAIGN_OUTPUT_DIR === 'string' && env.CAMPAIGN_OUTPUT_DIR.trim() ? path.resolve(env.CAMPAIGN_OUTPUT_DIR.trim()) : '';
  return {
    rounds: campaignInteger(env, 'CAMPAIGN_ROUNDS', 1500, { min: 1, max: 100000 }),
    seed: campaignInteger(env, 'CAMPAIGN_SEED', 0x1500c0de, { min: 0, max: 0xffffffff }),
    slowMs: campaignInteger(env, 'CAMPAIGN_SLOW_MS', 2000, { min: 1, max: 3600000 }),
    label: argv?.[2] || env.CAMPAIGN_LABEL || 'latest',
    outputDir,
  };
}

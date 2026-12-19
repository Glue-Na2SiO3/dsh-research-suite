import { fail } from './errors.js';
import { requireString } from './util.js';

function num(value) { return typeof value === 'number' && Number.isFinite(value) ? value : null; }
function lowerBetter(name) { return /(^|[_\s-])(loss|error|err|rmse|mae|mse|perplexity|latency|time|cost)([_\s-]|$)/i.test(name); }
function meanStd(values) { if (!values.length) return { mean: null, std: null }; const mean = values.reduce((sum, value) => sum + value, 0) / values.length; const variance = values.length > 1 ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1) : 0; return { mean, std: Math.sqrt(variance) }; }

export function compareRuns(args = {}) {
  const runs = Array.isArray(args.runs) ? args.runs : [];
  if (runs.length < 2) fail('INVALID_INPUT', 'Provide at least two runs: [{name, metrics:{...}, config?}].');
  if (runs.length > 100) fail('INVALID_INPUT', 'At most 100 runs can be compared.');
  const normalized = runs.map((run, index) => {
    if (!run || typeof run !== 'object' || Array.isArray(run)) fail('INVALID_INPUT', `runs[${index}] must be an object.`);
    if (!run.metrics || typeof run.metrics !== 'object' || Array.isArray(run.metrics)) fail('INVALID_INPUT', `runs[${index}].metrics must be an object.`);
    return { name: requireString(run.name ?? `run-${index + 1}`, `runs[${index}].name`, { max: 300 }), metrics: run.metrics, config: run.config && typeof run.config === 'object' && !Array.isArray(run.config) ? run.config : {} };
  });
  const metricNames = [...new Set(normalized.flatMap(run => Object.keys(run.metrics)))].sort();
  const baselineName = args.baseline ? requireString(args.baseline, 'baseline', { max: 300 }) : normalized[0].name;
  if (!normalized.some(run => run.name === baselineName)) fail('INVALID_INPUT', `baseline ${baselineName} is not a run name.`);
  const baseline = normalized.find(run => run.name === baselineName);
  const lowerSet = new Set(Array.isArray(args.lowerIsBetter) ? args.lowerIsBetter.map(String) : []);
  const summary = metricNames.map(metric => {
    const values = normalized.map(run => num(run.metrics[metric])).filter(value => value !== null);
    const lower = lowerSet.has(metric) || lowerBetter(metric);
    const bestRun = normalized.filter(run => num(run.metrics[metric]) !== null).reduce((best, run) => best === null || (lower ? num(run.metrics[metric]) < num(best.metrics[metric]) : num(run.metrics[metric]) > num(best.metrics[metric])) ? run : best, null);
    const base = num(baseline.metrics[metric]);
    return { metric, direction: lower ? 'lower-is-better' : 'higher-is-better', count: values.length, ...meanStd(values), min: values.length ? Math.min(...values) : null, max: values.length ? Math.max(...values) : null, bestRun: bestRun?.name || null, bestValue: bestRun ? num(bestRun.metrics[metric]) : null, baselineValue: base, baselineRun: baselineName };
  });
  const table = normalized.map(run => {
    const row = { name: run.name, isBaseline: run.name === baselineName };
    for (const metric of metricNames) { const value = num(run.metrics[metric]); const base = num(baseline.metrics[metric]); row[metric] = value; row[`${metric}__relativeToBaseline`] = value === null || base === null || base === 0 ? null : (lowerSet.has(metric) || lowerBetter(metric) ? (base - value) / Math.abs(base) : (value - base) / Math.abs(base)); }
    return row;
  });
  const configKeys = [...new Set(normalized.flatMap(run => Object.keys(run.config)))].sort();
  const configDiff = configKeys.map(key => { const entries = normalized.map(run => ({ run: run.name, value: run.config[key] === undefined ? null : run.config[key] })); const distinct = new Set(entries.map(entry => JSON.stringify(entry.value))).size > 1; return { key, differs: distinct, entries }; }).filter(item => item.differs);
  const caveat = 'This table summarizes supplied metrics/config only; it does not infer statistical significance or establish reproducibility. Missing metrics are null, not zero. Direction defaults from metric names and can be overridden with lowerIsBetter.';
  return { runCount: normalized.length, baseline: baselineName, metrics: metricNames, summary, table, configDiff, caveat };
}

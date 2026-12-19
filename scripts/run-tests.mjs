import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageVersion = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const testFiles = readdirSync(path.join(root, 'tests'))
  .filter(name => name.endsWith('.test.mjs'))
  .sort()
  .map(name => path.join('tests', name));
const startedAt = new Date().toISOString();
const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...testFiles], {
  cwd: root,
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
  env: { ...process.env },
});
const tap = `${result.stdout || ''}${result.stderr || ''}`;
const tests = [...tap.matchAll(/^(ok|not ok) (\d+) - (.+)$/gm)].map(match => ({ ok: match[1] === 'ok', index: Number(match[2]), name: match[3].replace(/\s+/g, ' ').trim() }));
const numeric = name => {
  const match = new RegExp(`^# ${name} (\\d+)$`, 'm').exec(tap);
  return match ? Number(match[1]) : undefined;
};
const report = {
  suite: 'dsh-research-suite',
  version: packageVersion,
  startedAt,
  finishedAt: new Date().toISOString(),
  node: process.version,
  testFiles,
  tests: numeric('tests') ?? tests.length,
  pass: numeric('pass') ?? tests.filter(test => test.ok).length,
  fail: numeric('fail') ?? tests.filter(test => !test.ok).length,
  exitCode: result.status,
  cases: tests,
};
const reportDirectory = path.join(root, 'reports');
mkdirSync(reportDirectory, { recursive: true });
writeFileSync(path.join(reportDirectory, 'test-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
writeFileSync(path.join(reportDirectory, 'test-report.tap.txt'), tap, 'utf8');
console.log(JSON.stringify({ tests: report.tests, pass: report.pass, fail: report.fail, exitCode: report.exitCode, report: 'reports/test-report.json' }, null, 2));
if (report.fail > 0) {
  for (const test of tests.filter(test => !test.ok)) console.error(`FAIL: ${test.name}`);
}
process.exit(result.status || 0);

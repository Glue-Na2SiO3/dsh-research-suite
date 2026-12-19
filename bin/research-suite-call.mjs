#!/usr/bin/env node
/** One-shot platform-neutral CLI for calling any research-suite tool. */
import process from 'node:process';
import path from 'node:path';
import { createResearchTools } from '../lib/tools.js';
import { errorMessage } from '../lib/errors.js';

const argv = process.argv.slice(2);
let workspace = process.env.RESEARCH_SUITE_WORKSPACE || process.cwd();
let toolName;
let argsText;
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--workspace' && argv[i + 1]) { workspace = path.resolve(argv[i + 1]); i += 1; continue; }
  if (argv[i] === '--list') {
    const tools = createResearchTools({ resolveRoot: () => workspace, config: {} });
    process.stdout.write(`${tools.map(tool => `${tool.name} — ${tool.description.split('.')[0]}.`).join('\n')}\n`);
    process.exit(0);
  }
  if (argv[i] === '--help' || argv[i] === '-h') {
    process.stderr.write('Usage: dsh-research-suite-call <tool> [json-args] [--workspace <dir>]\n       dsh-research-suite-call --list\n');
    process.exit(0);
  }
  if (!toolName) toolName = argv[i];
  else argsText = argv[i];
}
if (!toolName) { process.stderr.write('Missing tool name. Use --list.\n'); process.exit(2); }

let args = {};
if (argsText && argsText.trim()) {
  try { args = JSON.parse(argsText); }
  catch (error) { process.stderr.write(`Invalid JSON arguments: ${errorMessage(error)}\n`); process.exit(2); }
} else if (!process.stdin.isTTY) {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  if (input.trim()) {
    try { args = JSON.parse(input); }
    catch (error) { process.stderr.write(`Invalid JSON on stdin: ${errorMessage(error)}\n`); process.exit(2); }
  }
}
const tools = createResearchTools({ resolveRoot: () => workspace, config: {} });
const tool = tools.find(item => item.name === toolName);
if (!tool) { process.stderr.write(`Unknown tool: ${toolName}\n`); process.exit(2); }
try {
  const result = await tool.execute(args, { signal: undefined });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`${error?.code || 'ERROR'}: ${errorMessage(error)}\n`);
  process.exit(1);
}

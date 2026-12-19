import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createResearchTools } from '../lib/tools.js';
import { SKILLS, researchSkillRegistrations } from '../lib/skills.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tools = createResearchTools({ resolveRoot: () => process.cwd(), config: {} });
const directory = path.join(root, 'dist');
mkdirSync(directory, { recursive: true });
const manifest = {
  name: 'dsh-research-suite',
  version: '0.2.0',
  transport: ['mcp-stdio', 'cli-json'],
  mcpCommand: 'node',
  mcpArgs: ['bin/research-suite-mcp.mjs', '--workspace', '<research-workspace>'],
  tools: tools.map(tool => ({ name: tool.name, description: tool.description, inputSchema: tool.parameters })),
  prompts: SKILLS.map(skill => ({ name: `research-${skill.id}`, title: skill.title, description: skill.description, file: `prompts/research-${skill.id}.md` })),
};
writeFileSync(path.join(directory, 'tool-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
writeFileSync(path.join(directory, 'openai-tools.json'), `${JSON.stringify(tools.map(tool => ({ type: 'function', function: { name: tool.name, description: tool.description, parameters: tool.parameters } })), null, 2)}\n`, 'utf8');
writeFileSync(path.join(directory, 'prompts.json'), `${JSON.stringify(researchSkillRegistrations().map(skill => ({ name: skill.name, description: skill.description, whenToUse: skill.whenToUse, content: skill.content })), null, 2)}\n`, 'utf8');
console.log(`Exported ${tools.length} tools and ${SKILLS.length} prompts to dist/.`);

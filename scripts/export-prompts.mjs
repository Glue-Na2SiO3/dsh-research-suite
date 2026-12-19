import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SKILLS, researchSkillRegistrations } from '../lib/skills.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, 'prompts');
mkdirSync(directory, { recursive: true });
const registrations = new Map(researchSkillRegistrations().map(item => [item.name, item]));
const index = ['# 提示词集（自动生成）', '', '本目录由 `node scripts/export-prompts.mjs` 从 `lib/skills.js` 生成；请修改源文件后重新生成。', '', '| 名称 | 技能 | 用途 |', '| --- | --- | --- |'];
for (const skill of SKILLS) {
  const name = `research-${skill.id}`;
  const registration = registrations.get(name);
  writeFileSync(path.join(directory, `${name}.md`), `${registration.content}\n`, 'utf8');
  index.push(`| [${name}](./${name}.md) | ${skill.title} | ${skill.description.replace(/\|/g, '\\|')} |`);
}
writeFileSync(path.join(directory, 'README.md'), `${index.join('\n')}\n`, 'utf8');
console.log(`Exported ${SKILLS.length} skill prompts to prompts/.`);

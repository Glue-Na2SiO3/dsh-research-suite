import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';
import { readJsonFile, storeDir, withFileLock, writeJsonFile } from './store.js';
import { optionalInteger, randomId, requireString, stringArray } from './util.js';

const STATUSES = ['draft', 'active', 'completed', 'archived'];

function registryFile(root) {
  return path.join(storeDir(root, 'designs'), 'designs.json');
}

function designDir(root, id) {
  return path.join(storeDir(root, 'designs'), id);
}

function emptyRegistry() {
  return { version: 1, updatedAt: null, designs: [] };
}

async function load(root) {
  const data = await readJsonFile(registryFile(root), emptyRegistry);
  if (!data || !Array.isArray(data.designs)) fail('STORE_CORRUPT', 'designs/designs.json must contain a designs array.');
  return data;
}

async function save(root, data) {
  data.version = 1;
  data.updatedAt = new Date().toISOString();
  await writeJsonFile(registryFile(root), data);
}

function textOf(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) fail('INVALID_INPUT', `${field} is required.`);
    return '';
  }
  if (typeof value !== 'string') fail('INVALID_INPUT', `${field} must be a string.`);
  const text = value.trim();
  if (required && !text) fail('INVALID_INPUT', `${field} must not be empty.`);
  if (text.length > max) fail('INVALID_INPUT', `${field} must contain at most ${max} characters.`);
  return text;
}

function stringsOf(value, field, { max = 100, itemMax = 500 } = {}) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) fail('INVALID_INPUT', `${field} must be an array of strings.`);
  return stringArray(value, field, { max, itemMax }).map(item => item.trim()).filter(Boolean);
}

function objectOf(value, field) {
  if (value === undefined || value === null) return {};
  if (typeof value !== 'object' || Array.isArray(value)) fail('INVALID_INPUT', `${field} must be an object.`);
  return JSON.parse(JSON.stringify(value));
}

function statusOf(value) {
  if (!STATUSES.includes(value)) fail('INVALID_INPUT', `status must be one of: ${STATUSES.join(', ')}.`);
  return value;
}

function completeness(design) {
  const items = [
    ['question', 'Research question', Boolean(design.question)],
    ['designType', 'Study design', Boolean(design.designType)],
    ['hypothesis', 'Falsifiable hypothesis', Boolean(design.hypothesis)],
    ['primaryOutcome', 'Primary outcome', Boolean(design.primaryOutcome)],
    ['analysisPlan', 'Analysis plan', Boolean(design.analysisPlan)],
    ['sampleSize', 'Sample size / power plan', Boolean(design.sampleSizePlan || design.powerAnalysis)],
    ['eligibility', 'Inclusion and exclusion criteria', design.inclusionCriteria.length > 0 && design.exclusionCriteria.length > 0],
    ['ethics', 'Ethics approval / consent / data protection', Boolean(design.ethics.required === false || design.ethics.approvalId || design.ethics.approvalStatus === 'not_required') && Boolean(design.ethics.consentProcedure) && Boolean(design.ethics.dataProtection)],
  ];
  const resolved = items.map(([field, label, done]) => ({ field, label, done }));
  const completed = resolved.filter(item => item.done).length;
  return { items: resolved, completed, total: resolved.length, percent: Math.round((completed / resolved.length) * 100), readyForPreregistration: completed === resolved.length };
}

function view(design) {
  return { ...design, completeness: completeness(design) };
}

function summary(design) {
  const c = completeness(design);
  return { id: design.id, title: design.title, designType: design.designType, projectId: design.projectId || '', status: design.status, updatedAt: design.updatedAt, percentComplete: c.percent, readyForPreregistration: c.readyForPreregistration, registeredAt: design.registration.registeredAt || null };
}

function locate(registry, id) {
  const design = registry.designs.find(item => item.id === id);
  if (!design) fail('NOT_FOUND', `No study design with id ${JSON.stringify(id)}.`);
  return design;
}

function normalizeEthics(value, previous = {}) {
  const source = value === undefined ? {} : objectOf(value, 'ethics');
  const merged = { ...previous, ...source };
  if (merged.required !== undefined && typeof merged.required !== 'boolean') fail('INVALID_INPUT', 'ethics.required must be a boolean.');
  for (const field of ['approvalId', 'approvalStatus', 'consentProcedure', 'dataProtection']) if (source[field] !== undefined) merged[field] = textOf(source[field], `ethics.${field}`, field === 'consentProcedure' || field === 'dataProtection' ? 10000 : 500);
  for (const field of ['risks', 'mitigations']) if (source[field] !== undefined) merged[field] = stringsOf(source[field], `ethics.${field}`, { max: 100, itemMax: 2000 });
  return { required: merged.required ?? true, approvalId: merged.approvalId || '', approvalStatus: merged.approvalStatus || '', consentProcedure: merged.consentProcedure || '', dataProtection: merged.dataProtection || '', risks: merged.risks || [], mitigations: merged.mitigations || [] };
}

export async function createDesign(root, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const now = new Date().toISOString();
    const design = {
      id: randomId('design'), title: textOf(input.title, 'title', 500, { required: true }), projectId: textOf(input.projectId, 'projectId', 200), question: textOf(input.question, 'question', 5000),
      designType: textOf(input.designType, 'designType', 300), hypothesis: textOf(input.hypothesis, 'hypothesis', 10000),
      primaryOutcome: textOf(input.primaryOutcome, 'primaryOutcome', 5000), secondaryOutcomes: stringsOf(input.secondaryOutcomes, 'secondaryOutcomes', { max: 100, itemMax: 1000 }),
      analysisPlan: textOf(input.analysisPlan, 'analysisPlan', 50000), sampleSizePlan: textOf(input.sampleSizePlan, 'sampleSizePlan', 20000),
      randomization: textOf(input.randomization, 'randomization', 10000), blinding: textOf(input.blinding, 'blinding', 10000), stoppingRules: textOf(input.stoppingRules, 'stoppingRules', 10000),
      inclusionCriteria: stringsOf(input.inclusionCriteria, 'inclusionCriteria', { max: 100, itemMax: 2000 }), exclusionCriteria: stringsOf(input.exclusionCriteria, 'exclusionCriteria', { max: 100, itemMax: 2000 }),
      powerAnalysis: objectOf(input.powerAnalysis, 'powerAnalysis'), ethics: normalizeEthics(input.ethics),
      registration: { platform: '', identifier: '', url: '', registeredAt: null, snapshotFile: '', snapshotMarkdown: '' },
      status: input.status === undefined ? 'draft' : statusOf(input.status), createdAt: now, updatedAt: now,
    };
    await mkdir(designDir(root, design.id), { recursive: true });
    registry.designs.push(design);
    await save(root, registry);
    return { created: true, design: view(design), dir: path.relative(root, designDir(root, design.id)).replaceAll('\\', '/') };
  });
}

export async function getDesign(root, id) {
  return view(locate(await load(root), requireString(id, 'designId', { max: 200 })));
}

export async function listDesigns(root, { query = '', status, limit = 100 } = {}) {
  const registry = await load(root);
  const terms = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const rows = registry.designs.filter(design => {
    if (status && design.status !== status) return false;
    if (!terms.length) return true;
    return terms.every(term => [design.title, design.question, design.designType, design.hypothesis, design.primaryOutcome, design.analysisPlan].join(' ').toLowerCase().includes(term));
  }).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return { total: rows.length, designs: rows.slice(0, optionalInteger(limit, 'limit', { min: 1, max: 200, default: 100 })).map(summary) };
}

export async function updateDesign(root, id, patch = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const design = locate(registry, requireString(id, 'designId', { max: 200 }));
    for (const field of ['title', 'question', 'designType', 'hypothesis', 'primaryOutcome', 'analysisPlan', 'sampleSizePlan', 'randomization', 'blinding', 'stoppingRules']) {
      if (patch[field] === undefined) continue;
      design[field] = textOf(patch[field], field, field === 'analysisPlan' ? 50000 : field === 'sampleSizePlan' ? 20000 : field === 'primaryOutcome' ? 5000 : 10000, { required: field === 'title' });
    }
    for (const field of ['secondaryOutcomes', 'inclusionCriteria', 'exclusionCriteria']) if (patch[field] !== undefined) design[field] = stringsOf(patch[field], field, { max: 100, itemMax: 2000 });
    if (patch.powerAnalysis !== undefined) design.powerAnalysis = objectOf(patch.powerAnalysis, 'powerAnalysis');
    if (patch.ethics !== undefined) design.ethics = normalizeEthics(patch.ethics, design.ethics);
    if (patch.status !== undefined) design.status = statusOf(patch.status);
    if (patch.projectId !== undefined) design.projectId = textOf(patch.projectId, 'projectId', 200);
    design.updatedAt = new Date().toISOString();
    await save(root, registry);
    return { design: view(design) };
  });
}

function designMarkdown(design, snapshotAt) {
  return [
    `# ${design.title}`, '', `Local pre-registration snapshot · ${snapshotAt}`, '',
    `**Research question:** ${design.question || '—'}`, '', `**Design:** ${design.designType || '—'}`, '', `**Hypothesis:** ${design.hypothesis || '—'}`, '',
    `**Primary outcome:** ${design.primaryOutcome || '—'}`, '', `**Secondary outcomes:** ${design.secondaryOutcomes.length ? design.secondaryOutcomes.join('; ') : '—'}`, '',
    '## Analysis plan', '', design.analysisPlan || '—', '', '## Sample size and power', '', design.sampleSizePlan || '—', '',
    design.powerAnalysis && Object.keys(design.powerAnalysis).length ? `\`\`\`json\n${JSON.stringify(design.powerAnalysis, null, 2)}\n\`\`\`` : '', '',
    '## Inclusion criteria', '', ...(design.inclusionCriteria.length ? design.inclusionCriteria.map(item => `- ${item}`) : ['- —']), '',
    '## Exclusion criteria', '', ...(design.exclusionCriteria.length ? design.exclusionCriteria.map(item => `- ${item}`) : ['- —']), '',
    '## Randomization, blinding and stopping', '', `- Randomization: ${design.randomization || '—'}`, `- Blinding: ${design.blinding || '—'}`, `- Stopping rules: ${design.stoppingRules || '—'}`, '',
    '## Ethics and data protection', '', `- Approval id: ${design.ethics.approvalId || '—'}`, `- Approval status: ${design.ethics.approvalStatus || '—'}`, `- Consent: ${design.ethics.consentProcedure || '—'}`, `- Data protection: ${design.ethics.dataProtection || '—'}`, `- Risks: ${design.ethics.risks.length ? design.ethics.risks.join('; ') : '—'}`, `- Mitigations: ${design.ethics.mitigations.length ? design.ethics.mitigations.join('; ') : '—'}`, '',
    `Completeness at snapshot: ${completeness(design).completed}/${completeness(design).total}. This is a local immutable snapshot, not a submission to an external registry.`, '',
  ].join('\n');
}

export async function preregisterDesign(root, id, input = {}) {
  const file = registryFile(root);
  return withFileLock(file, async () => {
    const registry = await load(root);
    const design = locate(registry, requireString(id, 'designId', { max: 200 }));
    const now = new Date().toISOString();
    const snapshotId = randomId('prereg');
    const snapshotFile = `.research-suite/designs/${design.id}/preregistration-${snapshotId}.json`;
    const markdownFile = `.research-suite/designs/${design.id}/preregistration-${snapshotId}.md`;
    const snapshot = { ...design, snapshot: { id: snapshotId, createdAt: now, platform: input.platform || '', identifier: input.identifier || '', completeness: completeness(design) } };
    await writeJsonFile(path.resolve(root, snapshotFile), snapshot);
    await writeFile(path.resolve(root, markdownFile), designMarkdown(design, now), 'utf8');
    design.registration = {
      platform: textOf(input.platform, 'platform', 300), identifier: textOf(input.identifier, 'identifier', 500), url: textOf(input.url, 'url', 2000),
      registeredAt: now, snapshotFile, snapshotMarkdown: markdownFile,
    };
    design.updatedAt = now;
    await save(root, registry);
    return { design: view(design), registration: design.registration, readme: 'Local pre-registration snapshot only; it is not submitted to any external registry.' };
  });
}

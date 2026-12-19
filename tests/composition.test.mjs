import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the suite bundle composes the migrated Zotero core, library panel, reader and scholarly components', async () => {
  const patch = await readFile(path.join(root, 'cordis.patch.yml'), 'utf8');
  for (const id of ['zotero', 'library', 'scholarly', 'enrichment', 'reader']) assert.match(patch, new RegExp(`- id: ${id}\\b`));
  assert.match(patch, /name: dsh-zotero\b/);
  assert.match(patch, /name: dsh-zotero\/library/);
  assert.match(patch, /name: dsh-zotero\/reader/);
  assert.match(patch, /name: dsh-zotero\/scholarly/);
  assert.match(patch, /rightSidebarEnabled: true/);
});

test('Zotero is an internal dependency of the single research suite package', async () => {
  const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.dependencies['dsh-zotero'], '1.6.1');
  assert.equal(manifest.name, 'dsh-research-suite');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the suite bundle is self-contained and mounts only its own research plugin', async () => {
  const patch = await readFile(path.join(root, 'cordis.patch.yml'), 'utf8');
  assert.match(patch, /- id: research-suite\b/);
  assert.match(patch, /name: dsh-research-suite\b/);
  assert.doesNotMatch(patch, /zotero/i);
});

test('the package manifest has no Zotero or legacy research plugin dependency', async () => {
  const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.name, 'dsh-research-suite');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dependencies?.['dsh-zotero'], undefined);
  assert.equal(manifest.optionalDependencies?.['dsh-zotero'], undefined);
  assert.equal(manifest.devDependencies?.['dsh-zotero'], undefined);
});

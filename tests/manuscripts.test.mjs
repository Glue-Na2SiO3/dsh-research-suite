import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { importBibliography } from '../lib/bibliography.js';
import { candidatePython } from '../lib/extract.js';
import { compileManuscript, createManuscript, deleteSection, exportManuscript, getManuscript, listManuscripts, snapshotManuscript, updateManuscript, upsertSection } from '../lib/manuscripts.js';
import { withTempDir } from './helpers.mjs';

const BIB = [
  '@article{vaswani2017, title={Attention Is All You Need}, author={Ashish Vaswani and Noam Shazeer and Niki Parmar}, year={2017}, journal={NeurIPS}}',
  '@book{knuth1997, title={The Art of Computer Programming}, author={Donald E. Knuth}, year={1997}, publisher={Addison-Wesley}}',
].join('\n');

test('manuscript create stores metadata and ordered sections', async () => {
  await withTempDir(async root => {
    const { manuscript, created, dir } = await createManuscript(root, {
      title: 'A Structured Manuscript', subtitle: 'Local-first research writing', authors: ['Ada Lovelace', 'Alan Turing'],
      abstract: 'We study a reproducible workflow.', keywords: ['workflow', 'reproducibility'],
      sections: [{ title: 'Introduction', content: 'First paragraph.' }, { title: 'Methods', content: 'Second paragraph.' }], citationStyle: 'apa',
    });
    assert.equal(created, true);
    assert.match(manuscript.id, /^ms_/);
    assert.equal(manuscript.sections.length, 2);
    assert.equal(manuscript.sections[0].title, 'Introduction');
    assert.ok(manuscript.wordCount > 10);
    assert.match(dir, /^\.research-suite\/manuscripts\/ms_/);
    assert.equal((await stat(path.join(root, dir))).isDirectory(), true);
    assert.equal((await getManuscript(root, manuscript.id)).authors[1], 'Alan Turing');
    assert.equal((await listManuscripts(root, { query: 'reproducible' })).total, 1);
  });
});

test('manuscript update, section upsert and delete enforce structure', async () => {
  await withTempDir(async root => {
    const { manuscript } = await createManuscript(root, { title: 'Draft', sections: [{ title: 'Introduction', content: 'Old intro.' }] });
    const updated = await updateManuscript(root, manuscript.id, { title: 'Revised Draft', authors: ['Author One'], status: 'revising', citationStyle: 'ieee', keywords: ['k1'] });
    assert.equal(updated.manuscript.title, 'Revised Draft');
    assert.equal(updated.manuscript.status, 'revising');
    assert.equal(updated.manuscript.citationStyle, 'ieee');
    const same = await upsertSection(root, manuscript.id, { title: 'Introduction', content: 'New intro.' });
    assert.equal(same.manuscript.sections.length, 1);
    assert.equal(same.section.content, 'New intro.');
    const added = await upsertSection(root, manuscript.id, { title: 'Methods', content: 'Methods text.', position: 1 });
    assert.equal(added.manuscript.sections[0].title, 'Methods');
    assert.equal(added.manuscript.sections.length, 2);
    await assert.rejects(() => upsertSection(root, manuscript.id, { sectionId: same.section.id, title: 'methods', content: 'Duplicate.' }), error => error.code === 'DUPLICATE_SECTION');
    const removed = await deleteSection(root, manuscript.id, same.section.id);
    assert.equal(removed.manuscript.sections.length, 1);
    assert.equal(removed.removed.title, 'Introduction');
  });
});

test('manuscript citations resolve from the local bibliography and export Markdown/LaTeX', async () => {
  await withTempDir(async root => {
    await importBibliography(root, BIB, { format: 'bibtex' });
    const { manuscript } = await createManuscript(root, {
      title: 'Citation Paper', authors: ['Researcher'], abstract: 'Background {{cite:vaswani2017}}.',
      keywords: ['nlp'], citationStyle: 'apa',
      sections: [{ title: 'Introduction', content: 'Transformers changed the field {{cite:vaswani2017,knuth1997}}. Math stays: $E=mc^2$.\n\n- first point\n- second point' }],
      references: ['knuth1997'],
    });
    const compiled = await compileManuscript(root, manuscript.id);
    assert.equal(compiled.referencesResolved.length, 2);
    assert.match(compiled.abstract, /\(Vaswani et al\., 2017\)/);
    assert.match(compiled.sections[0].content, /\(Vaswani et al\., 2017; Knuth, 1997\)/);
    const exported = await exportManuscript(root, manuscript.id, { formats: ['markdown', 'latex'], output: '.research-suite/manuscripts/citation-paper' });
    assert.equal(exported.files.length, 2);
    assert.equal(exported.referenceCount, 2);
    const md = await readFile(path.join(root, exported.files.find(file => file.format === 'markdown').path), 'utf8');
    assert.match(md, /^# Citation Paper/);
    assert.match(md, /## Introduction/);
    assert.match(md, /\(Vaswani et al\., 2017; Knuth, 1997\)/);
    assert.doesNotMatch(md, /\{\{cite:/);
    assert.match(md, /## References/);
    assert.match(md, /Vaswani/);
    assert.match(md, /Knuth/);
    const tex = await readFile(path.join(root, exported.files.find(file => file.format === 'latex').path), 'utf8');
    assert.match(tex, /\\documentclass\[11pt\]\{article\}/);
    assert.match(tex, /\\section\*\{Introduction\}/);
    assert.match(tex, /\$E=mc\^2\$/);
    assert.match(tex, /\\begin\{itemize\}/);
    assert.match(tex, /\\bibitem\{vaswani2017\}/);
    assert.match(tex, /\\bibitem\{knuth1997\}/);
    assert.doesNotMatch(tex, /\{\{cite:/);
  });
});

test('manuscript export writes styled DOCX with resolved numeric citations and references', async () => {
  await withTempDir(async root => {
    await importBibliography(root, BIB, { format: 'bibtex' });
    const { manuscript } = await createManuscript(root, {
      title: 'DOCX Paper', authors: ['Ada Lovelace'], abstract: 'Abstract text.', citationStyle: 'ieee',
      sections: [{ title: 'Introduction', content: 'First citation {{cite:knuth1997}} and second {{cite:vaswani2017}}.' }, { title: 'Results', content: 'Results body.' }],
    });
    const exported = await exportManuscript(root, manuscript.id, { formats: ['docx', 'markdown'], output: '.research-suite/manuscripts/docx-paper' });
    const docxFile = exported.files.find(file => file.format === 'docx');
    assert.ok(docxFile.bytes > 10000);
    const zip = await readFile(path.join(root, docxFile.path));
    assert.equal(zip[0], 0x50); assert.equal(zip[1], 0x4b);
    const md = await readFile(path.join(root, exported.files.find(file => file.format === 'markdown').path), 'utf8');
    assert.match(md, /\[1\] and second \[2\]/);
    assert.match(md, /1\. .*Knuth/);
    const python = candidatePython();
    const script = "import json,sys; from docx import Document; d=Document(sys.argv[1]); print(json.dumps({'paragraphs':[p.text for p in d.paragraphs],'styles':[p.style.name for p in d.paragraphs]}, ensure_ascii=False))";
    const checked = spawnSync(python, ['-c', script, path.join(root, docxFile.path)], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
    assert.equal(checked.status, 0, checked.stderr);
    const parsed = JSON.parse(checked.stdout);
    const text = parsed.paragraphs.join('\n');
    assert.match(text, /^DOCX Paper/);
    assert.match(text, /Abstract text\./);
    assert.match(text, /First citation \[1\] and second \[2\]\./);
    assert.match(text, /Results body\./);
    assert.match(text, /1\. .*Knuth/);
    assert.ok(parsed.styles.includes('Title'));
    assert.ok(parsed.styles.includes('Heading 1'));
  });
});

test('manuscript unresolved citations fail loudly and do not invent references', async () => {
  await withTempDir(async root => {
    const { manuscript } = await createManuscript(root, { title: 'Missing Cite', sections: [{ title: 'Intro', content: 'Claim {{cite:doesNotExist}}.' }] });
    await assert.rejects(() => compileManuscript(root, manuscript.id), error => error.code === 'UNRESOLVED_CITATION' && /doesNotExist/.test(error.message));
    await assert.rejects(() => exportManuscript(root, manuscript.id, { formats: ['markdown'], output: '.research-suite/manuscripts/missing-cite' }), error => error.code === 'UNRESOLVED_CITATION');
    await assert.rejects(() => stat(path.join(root, '.research-suite/manuscripts/missing-cite.md')), /ENOENT/);
  });
});

test('manuscript snapshots capture immutable versions and list summary', async () => {
  await withTempDir(async root => {
    const { manuscript } = await createManuscript(root, { title: 'Versioned Paper', sections: [{ title: 'Introduction', content: 'Version one.' }] });
    const first = await snapshotManuscript(root, manuscript.id, { label: 'pre-review', note: 'First complete draft.' });
    assert.equal(first.version.label, 'pre-review');
    assert.match(first.version.snapshotFile, /\/versions\/ver_/);
    await upsertSection(root, manuscript.id, { title: 'Introduction', content: 'Version two.' });
    const second = await snapshotManuscript(root, manuscript.id, { label: 'post-review' });
    const snapOne = JSON.parse(await readFile(path.join(root, first.version.snapshotFile), 'utf8'));
    const snapTwo = JSON.parse(await readFile(path.join(root, second.version.snapshotFile), 'utf8'));
    assert.equal(snapOne.sections[0].content, 'Version one.');
    assert.equal(snapTwo.sections[0].content, 'Version two.');
    assert.equal((await getManuscript(root, manuscript.id)).versionCount, 2);
    const listed = await listManuscripts(root, { status: 'draft' });
    assert.equal(listed.manuscripts[0].versionCount, 2);
  });
});

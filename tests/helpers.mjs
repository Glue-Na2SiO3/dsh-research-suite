import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function withTempDir(fn) {
  const directory = await mkdtemp(path.join(tmpdir(), 'dsh-research-suite-test-'));
  try {
    return await fn(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
}

export function textResponse(data, status = 200, contentType = 'text/plain') {
  return new Response(data, { status, headers: { 'content-type': contentType } });
}

export const SAMPLE_PAPER = {
  title: 'A Practical Study of Side-Channel Resistant Implementations',
  authors: ['Alice Doe', 'Bob Li', 'Carol Zhang'],
  year: 2025,
  venue: 'Journal of Cryptographic Engineering',
  volume: '12',
  issue: '3',
  pages: '101-120',
  doi: '10.1000/jce.2025.01',
  url: 'https://doi.org/10.1000/jce.2025.01',
  type: 'article',
};

export function arxivAtom({ id = '2404.13544v2', title = 'A Practical Study', summary = 'We study side-channel resistance.', doi = '10.1000/jce.2025.01' } = {}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>ArXiv Query</title>
  <entry>
    <id>http://arxiv.org/abs/${id}</id>
    <published>2024-04-20T12:00:00Z</published>
    <title>${title}</title>
    <summary>${summary}</summary>
    <author><name>Alice Doe</name></author>
    <author><name>Bob Li</name></author>
    <link title="pdf" href="http://arxiv.org/pdf/${id}"/>
    <arxiv:doi xmlns:arxiv="http://arxiv.org/schemas/atom">${doi}</arxiv:doi>
  </entry>
</feed>`;
}

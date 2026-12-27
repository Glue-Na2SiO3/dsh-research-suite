#!/usr/bin/env node
// Real Edge headless CSS smoke + honest DSH auth probe. Does not claim full UI coverage.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const edgeCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Mozilla Firefox\\firefox.exe',
];
const browser = edgeCandidates.find(candidate => existsSync(candidate)) || '';
const client = readFileSync(path.join(ROOT, 'client.js'), 'utf8');
const staticChecks = {
  webkitBackgroundClip: client.includes('-webkit-background-clip:text'),
  standardBackgroundClip: client.includes('background-clip:text'),
  backdropFallback: client.includes('@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))'),
  standardScrollbar: client.includes('scrollbar-width:thin') && client.includes('scrollbar-color'),
  webkitScrollbar: client.includes('::-webkit-scrollbar-thumb'),
  reducedMotion: client.includes('prefers-reduced-motion: reduce'),
};
let browserChecks = null;
let browserError = '';
let dshProbe = { url: null, status: null, note: '' };
const dshUrl = process.env.DSH_WEB_URL || process.env.DSH_LOCAL_URL || '';
let tmp = '';
try {
  if (browser) {
    tmp = mkdtempSync(path.join(os.tmpdir(), 'rs-compat-'));
    const html = path.join(tmp, 'probe.html');
    writeFileSync(html, '<!doctype html><meta charset="utf-8"><body><pre id="out"></pre><script>const r={scrollbarColor:CSS.supports("scrollbar-color","red blue")||CSS.supports("scrollbar-color","auto"),scrollbarWidth:CSS.supports("scrollbar-width","thin"),backdropFilter:CSS.supports("backdrop-filter","blur(1px)")||CSS.supports("-webkit-backdrop-filter","blur(1px)"),conicGradient:CSS.supports("background","conic-gradient(red, blue)"),flexGap:CSS.supports("gap","1px"),grid:CSS.supports("display","grid"),optionalChaining:(()=>{try{return (null)?.x===undefined}catch{return false}})()};document.getElementById("out").textContent=JSON.stringify(r);</script></body>', 'utf8');
    const run = spawnSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${path.join(tmp, 'profile')}`, '--dump-dom', `file:///${html.replace(/\\/g, '/')}`], { encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024 });
    browserError = (run.stderr || '').slice(-500);
    const match = (run.stdout || '').match(/<pre id="out">(\{.*?\})<\/pre>/s);
    if (match) browserChecks = JSON.parse(match[1]);
  }
  if (dshUrl) {
    try {
      const response = await fetch(dshUrl, { signal: AbortSignal.timeout(10000) });
      dshProbe = { url: dshUrl, status: response.status, note: response.status === 401 ? 'DSH local web requires its Electron/session auth; full plugin UI cannot be loaded in a standalone browser.' : 'DSH local URL responded; standalone plugin UI was not executed by this script.' };
    } catch (error) {
      dshProbe = { url: dshUrl, status: null, note: `DSH local URL probe failed for ${dshUrl}: ${error.message}` };
    }
  } else {
    dshProbe = { url: null, status: null, note: 'DSH_WEB_URL / DSH_LOCAL_URL was not set; local DSH auth probe skipped.' };
  }
  const report = { generatedAt: new Date().toISOString(), browser: browser || null, staticChecks, browserChecks, browserError, dshProbe, limitation: 'Only real headless Edge/Chrome CSS feature checks and static fallback checks were performed; full UI was only verified in the DSH Electron Chromium window earlier. Firefox/WebKit remain untested.' };
  mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
  writeFileSync(path.join(ROOT, 'reports', 'compatibility-audit.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
  const badStatic = Object.entries(staticChecks).filter(([, value]) => !value).map(([key]) => key);
  const badBrowser = browserChecks ? Object.entries(browserChecks).filter(([, value]) => !value).map(([key]) => key) : ['browser-probe-missing'];
  if (badStatic.length || badBrowser.length) process.exitCode = 1;
} finally {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}

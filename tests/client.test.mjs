import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadClientPlugin({ initialStorage = {} } = {}) {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  let loaded;
  const storage = new Map(Object.entries(initialStorage));
  const fakeWindow = {
    __ModuleLoader__: { load(definition) { loaded = definition; } },
    localStorage: { getItem: key => storage.has(key) ? storage.get(key) : null, setItem: (key, value) => storage.set(key, String(value)) },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  };
  // The browser loader evaluates this self-contained script; vm/Function mirrors that without adding a bundler.
  new Function('window', code)(fakeWindow);
  assert.equal(loaded.id, 'dsh-research-suite');
  const hooks = [];
  const effects = [];
  let cursor = 0;
  const fakeReact = {
    createElement: (type, props, ...children) => ({ type, props: { ...(props || {}), children } }),
    useSyncExternalStore: (_subscribe, get) => { cursor++; return get(); },
    useRef: value => { const index = cursor++; if (!(index in hooks)) hooks[index] = { current: value }; return hooks[index]; },
    useEffect: fn => { cursor++; effects.push(fn); },
    useState: initial => {
      const index = cursor++;
      if (!(index in hooks)) hooks[index] = typeof initial === 'function' ? initial() : initial;
      return [hooks[index], next => { hooks[index] = typeof next === 'function' ? next(hooks[index]) : next; }];
    },
  };
  const plugin = loaded.factory(id => {
    if (id === 'react') return fakeReact;
    throw new Error(`unexpected require: ${id}`);
  });
  Object.defineProperty(plugin, '__testRuntime', { value: {
    beginRender: () => { cursor = 0; },
    hookCount: () => cursor,
    getStateAt: index => hooks[index],
    getStorage: key => storage.get(key),
    effects: () => effects,
    stateSetter: index => next => { hooks[index] = typeof next === 'function' ? next(hooks[index]) : next; },
  } });
  return plugin;
}

test('client module registers the research-mode overlay and sidebar launcher', async () => {
  const plugin = await loadClientPlugin();
  assert.deepEqual(plugin.inject, ['slots', 'locale']);
  const injections = [];
  const registrations = [];
  let dict = {};
  const ctx = {
    locale: {
      register(ns, dicts) { assert.equal(ns, 'researchSuiteUi'); assert.equal(typeof dicts.zh.returnFull, 'string'); assert.equal(dicts.zh.cards, undefined); dict = dicts.zh; },
      bind() { return key => dict[key] ?? key; },
      getLocale() { return { active: 'zh' }; },
    },
    effect(fn) { return fn(); },
    slots: {
      inject(slotName, callback) { injections.push(slotName); return callback(); },
      register(options, component) { registrations.push({ options, component }); return () => {}; },
    },
  };
  plugin.apply(ctx);
  assert.deepEqual(injections, ['shell.overlay', 'sidebar.footer.action']);
  const overlay = registrations.find(item => item.options.name === 'shell.overlay');
  const launcher = registrations.find(item => item.options.name === 'sidebar.footer.action');
  assert.equal(overlay.options.id, 'research-suite-mode');
  assert.equal(launcher.options.id, 'research-suite-mode');
  assert.equal(launcher.options.label, '科研模式');
  for (const registration of registrations) assert.equal(typeof registration.component, 'function');
});

test('enabled research-mode overlay renders without late handler initialization errors', async () => {
  const plugin = await loadClientPlugin({ initialStorage: { 'dsh-research-suite:research-mode': '1' } });
  const registrations = [];
  let dict = {};
  const ctx = {
    locale: {
      register(_ns, dicts) { dict = dicts.zh; },
      bind() { return key => dict[key] ?? key; },
      getLocale() { return { active: 'zh' }; },
    },
    effect(fn) { return fn(); },
    slots: {
      inject(_slotName, callback) { return callback(); },
      register(options, component) { registrations.push({ options, component }); return () => {}; },
    },
  };
  plugin.apply(ctx);
  const overlay = registrations.find(item => item.options.name === 'shell.overlay');
  assert.equal(typeof overlay.component, 'function');
  const element = overlay.component();
  assert.equal(typeof element.type, 'function');
  let tree;
  assert.doesNotThrow(() => { tree = element.type(element.props); });
  assert.ok(tree);
  assert.equal(tree.type, 'div');
  assert.equal(tree.props.role, 'dialog');
  assert.match(tree.props.className, /rs-overlay/);
});

test('research-mode overlay keeps hook order stable across close and reopen', async () => {
  const plugin = await loadClientPlugin({ initialStorage: { 'dsh-research-suite:research-mode': '1' } });
  const runtime = plugin.__testRuntime;
  const registrations = [];
  let dict = {};
  const ctx = {
    locale: { register(_ns, dicts) { dict = dicts.zh; }, bind() { return key => dict[key] ?? key; }, getLocale() { return { active: 'zh' }; } },
    effect(fn) { return fn(); },
    slots: { inject(_slot, callback) { return callback(); }, register(options, component) { registrations.push({ options, component }); return () => {}; } },
  };
  plugin.apply(ctx);
  const overlay = registrations.find(item => item.options.name === 'shell.overlay');
  const launcher = registrations.find(item => item.options.name === 'sidebar.footer.action');
  const overlayElement = overlay.component();
  const store = launcher.component().props.store;
  const render = () => { runtime.beginRender(); return overlayElement.type(overlayElement.props); };
  const opened = render();
  const openedHooks = runtime.hookCount();
  assert.ok(opened);
  store.set(false);
  assert.equal(render(), null);
  const closedHooks = runtime.hookCount();
  assert.equal(closedHooks, openedHooks, 'closing must not change the overlay hook count');
  store.set(true);
  const reopened = render();
  assert.ok(reopened);
  assert.match(reopened.props.className, /rs-overlay/);
  assert.equal(runtime.hookCount(), openedHooks);
});

test('focused reading view hides normal research chrome and returns to the library', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  const plugin = await loadClientPlugin({ initialStorage: { 'dsh-research-suite:research-mode': '1' } });
  const runtime = plugin.__testRuntime;
  const registrations = [];
  let dict = {};
  const ctx = {
    locale: { register(_ns, dicts) { dict = dicts.zh; }, bind() { return key => dict[key] ?? key; }, getLocale() { return { active: 'zh' }; } },
    effect(fn) { return fn(); },
    slots: { inject(_slot, callback) { return callback(); }, register(options, component) { registrations.push({ options, component }); return () => {}; } },
  };
  plugin.apply(ctx);
  const overlay = registrations.find(item => item.options.name === 'shell.overlay');
  const launcher = registrations.find(item => item.options.name === 'sidebar.footer.action');
  const overlayElement = overlay.component();
  const store = launcher.component().props.store;
  const render = () => { runtime.beginRender(); return overlayElement.type(overlayElement.props); };
  const walk = (node, out = []) => { if (!node || typeof node !== 'object') return out; out.push(node); for (const child of node.props?.children || []) walk(child, out); return out; };
  const textOf = node => typeof node === 'string' ? node : (!node || typeof node !== 'object' ? '' : Array.isArray(node) ? node.map(textOf).join('') : textOf(node.props?.children));
  const button = (tree, includes) => walk(tree).find(node => node.type === 'button' && textOf(node).includes(includes));
  const start = code.indexOf('function ResearchModeOverlay');
  const marker = name => code.indexOf(`const [${name}, set`, start);
  const stateIndex = name => [...code.slice(start, marker(name)).matchAll(/React\.(useState|useRef|useEffect|useSyncExternalStore)\(/g)].length;
  const setState = (name, value) => runtime.stateSetter(stateIndex(name))(value);
  assert.ok(render());
  setState('view', 'library');
  assert.equal(runtime.getStateAt(stateIndex('view')), 'library');
  setState('activityLog', [{ at: '2026-12-28T00:00:00Z', kind: 'view', detail: 'home' }]);
  setState('records', {
    figures: [{ id: 'fig-1', title: 'Calibration curve', type: 'bar', createdAt: '2026-12-28T00:00:00Z', files: [], preview: '' }],
    proposals: [{ id: 'proposal-1', title: 'Follow-up grant', type: 'grant', status: 'draft', funder: 'Lab', deadline: '2099-01-01', sections: [] }],
    projects: [{ id: 'project-1', title: 'Reading project', status: 'active', deadline: '2099-01-01' }],
    submissions: [{ id: 'submission-1', title: 'Conference paper', venue: 'Venue', status: 'preparing', deadline: '2099-01-01' }],
  });
  setState('selectedId', 'arxiv:1706.03762');
  setState('selectedPaper', { id: 'arxiv:1706.03762', title: 'Attention Is All You Need', authors: ['Ashish Vaswani'], year: 2017, venue: 'arXiv', status: 'unread', favorite: false, tags: [], attachments: [{ id: 'pdf-att', kind: 'pdf', filename: 'paper.pdf', bytes: 100 }], notes: [], annotations: [], textChars: 39882, pageCount: 15 });
  assert.equal(runtime.getStateAt(stateIndex('selectedPaper')).title, 'Attention Is All You Need');
  assert.ok(Array.isArray(runtime.getStateAt(stateIndex('records')).proposals));
  const library = render();
  const enter = button(library, '专注阅读');
  assert.ok(enter, 'selected paper exposes a dedicated Focus reading entry');
  enter.props.onClick();
  const focused = render();
  assert.match(focused.props.className, /rs-focus-reading/);
  assert.equal(focused.props['data-reader-focus'], 'true');
  for (const label of ['返回文献库', '文本精读', '原版 PDF', 'PDF 划词', '退出科研模式']) assert.ok(button(focused, label), `focused reading exposes ${label}`);
  assert.equal(button(focused, '快速前往'), undefined, 'normal header is hidden in focus mode');
  assert.equal(button(focused, '调色'), undefined, 'theme palette control is hidden in focus mode');
  setState('readerFormat', 'pdf');
  setState('pdfUrl', 'blob:http://local/paper-pdf');
  setState('pdfStatus', 'ready');
  const focusedPdf = render();
  const focusedFrame = () => walk(focusedPdf).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame');
  assert.equal(focusedFrame().props.src, 'blob:http://local/paper-pdf#toolbar=0&navpanes=0&page=1&view=FitH');
  assert.equal(focusedFrame().props.key, 'focused-original-pdf-1-fit');
  const pdfBar = walk(focusedPdf).find(node => node.props && node.props.className === 'rs-focus-pdfbar');
  assert.ok(pdfBar, 'focused original PDF exposes its own compact toolbar');
  const pdfBarButton = label => walk(pdfBar).find(node => node.type === 'button' && (node.props['aria-label'] === label || textOf(node) === label));
  const pageInput = walk(pdfBar).find(node => node.type === 'input');
  assert.equal(pageInput.props.value, '1');
  assert.ok(pdfBarButton('下一页'));
  assert.equal(pdfBarButton('上一页').props.disabled, true);
  pdfBarButton('下一页').props.onClick();
  let advancedPdf = render();
  let advancedBar = walk(advancedPdf).find(node => node.props && node.props.className === 'rs-focus-pdfbar');
  let advancedInput = walk(advancedBar).find(node => node.type === 'input');
  assert.equal(advancedInput.props.value, '2');
  assert.match(walk(advancedPdf).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame').props.src, /#toolbar=0&navpanes=0&page=2&view=FitH$/);
  pageInput.props.onChange({ target: { value: '15' } });
  let lastPage = render();
  let lastBar = walk(lastPage).find(node => node.props && node.props.className === 'rs-focus-pdfbar');
  assert.equal(walk(lastBar).find(node => node.type === 'input').props.value, '15');
  let lastButton = label => walk(lastBar).find(node => node.type === 'button' && (node.props['aria-label'] === label || textOf(node) === label));
  assert.equal(lastButton('下一页').props.disabled, true);
  lastButton('上一页').props.onClick();
  let backOnePage = render();
  let backBar = walk(backOnePage).find(node => node.props && node.props.className === 'rs-focus-pdfbar');
  assert.equal(walk(backBar).find(node => node.type === 'input').props.value, '14');
  let zoomIn = walk(backBar).find(node => node.type === 'button' && node.props['aria-label'] === '放大 PDF');
  zoomIn.props.onClick();
  let zoomed = render();
  let zoomedFrame = walk(zoomed).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame');
  assert.match(zoomedFrame.props.src, /#toolbar=0&navpanes=0&page=14&zoom=200$/);
  assert.match(zoomedFrame.props.key, /-14-200$/);
  let zoomedBar = walk(zoomed).find(node => node.props && node.props.className === 'rs-focus-pdfbar');
  assert.equal(textOf(walk(zoomedBar).find(node => node.type === 'output')), '200%');
  walk(zoomedBar).find(node => node.type === 'button' && textOf(node) === '适合宽度').props.onClick();
  let fitAgain = render();
  assert.match(walk(fitAgain).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame').props.src, /#toolbar=0&navpanes=0&page=14&view=FitH$/);
  let fitAgainBar = walk(fitAgain).find(node => node.props && node.props.className === 'rs-focus-pdfbar');
  walk(fitAgainBar).find(node => node.type === 'button' && node.props['aria-label'] === '缩小 PDF').props.onClick();
  let zoomedOut = render();
  assert.match(walk(zoomedOut).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame').props.src, /#toolbar=0&navpanes=0&page=14&zoom=150$/);
  const savedPositions = JSON.parse(runtime.getStorage('dsh-research-suite:pdf-reading-position'));
  assert.equal(savedPositions.positions['arxiv:1706.03762'].page, 14);
  assert.equal(savedPositions.positions['arxiv:1706.03762'].zoom, 150);
  button(focused, '返回文献库').props.onClick();
  const returned = render();
  assert.match(returned.props.className, /rs-overlay/);
  assert.doesNotMatch(returned.props.className, /rs-focus-reading/);
  const normalFrame = walk(returned).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame');
  assert.equal(normalFrame.props.src, 'blob:http://local/paper-pdf');
  assert.equal(normalFrame.props.key, 'normal-original-pdf');
  button(returned, '专注阅读').props.onClick();
  button(render(), '退出科研模式').props.onClick();
  assert.equal(store.get(), false);
  assert.equal(render(), null);
  store.set(true);
  const reopened = render();
  assert.ok(reopened);
  assert.doesNotMatch(reopened.props.className, /rs-focus-reading/);
  const styles = code.slice(code.indexOf('const FOCUS_STYLE'), code.indexOf('function currentSessionId'));
  assert.match(styles, /\.rs-focus-reading \{[^}]*height:100vh/);
  assert.match(styles, /\.rs-focus-main > \.rs-pdf-frame \{[^}]*flex:1/);
  assert.match(styles, /\.rs-focus-reading \.rs-pdf-page-wrap \{ width:min\(100%, 1400px\)/);
});

test('focused original PDF restores the saved page and zoom for the selected paper', async () => {
  const saved = JSON.stringify({ version: 1, positions: { 'arxiv:1706.03762': { page: 7, zoom: 250, updatedAt: '2026-12-31T00:00:00Z' } } });
  const plugin = await loadClientPlugin({ initialStorage: { 'dsh-research-suite:research-mode': '1', 'dsh-research-suite:pdf-reading-position': saved } });
  const runtime = plugin.__testRuntime;
  const registrations = [];
  let dict = {};
  const ctx = {
    locale: { register(_ns, dicts) { dict = dicts.zh; }, bind() { return key => dict[key] ?? key; }, getLocale() { return { active: 'zh' }; } },
    effect(fn) { return fn(); },
    slots: { inject(_slot, callback) { return callback(); }, register(options, component) { registrations.push({ options, component }); return () => {}; } },
  };
  plugin.apply(ctx);
  const overlay = registrations.find(item => item.options.name === 'shell.overlay');
  const overlayElement = overlay.component();
  const render = () => { runtime.beginRender(); return overlayElement.type(overlayElement.props); };
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  const start = code.indexOf('function ResearchModeOverlay');
  const stateIndex = name => [...code.slice(start, code.indexOf(`const [${name}, set`, start)).matchAll(/React\.(useState|useRef|useEffect|useSyncExternalStore)\(/g)].length;
  const setState = (name, value) => runtime.stateSetter(stateIndex(name))(value);
  render();
  setState('view', 'library');
  setState('selectedId', 'arxiv:1706.03762');
  setState('selectedPaper', { id: 'arxiv:1706.03762', title: 'Attention Is All You Need', authors: ['Ashish Vaswani'], year: 2017, venue: 'arXiv', status: 'unread', favorite: false, tags: [], attachments: [{ id: 'pdf-att', kind: 'pdf', filename: 'paper.pdf', bytes: 100 }], notes: [], annotations: [], textChars: 39882, pageCount: 15 });
  render();
  const restore = [...runtime.effects()].reverse().find(fn => String(fn).includes('readPdfPosition(selectedId)'));
  assert.ok(restore, 'selected-paper restore effect is registered');
  restore();
  assert.equal(runtime.getStateAt(stateIndex('originalPdfPage')), 7);
  assert.equal(runtime.getStateAt(stateIndex('originalPdfZoom')), 250);
  setState('readerFormat', 'pdf');
  setState('pdfUrl', 'blob:http://local/restored-pdf');
  setState('pdfStatus', 'ready');
  let library = render();
  const walk = (node, out = []) => { if (!node || typeof node !== 'object') return out; out.push(node); for (const child of node.props?.children || []) walk(child, out); return out; };
  const enter = walk(library).find(node => node.type === 'button' && String(node.props.children || '').includes('专注阅读'));
  assert.ok(enter);
  enter.props.onClick();
  library = render();
  const frame = walk(library).find(node => node.type === 'iframe' && node.props.className === 'rs-pdf-frame');
  assert.equal(frame.props.src, 'blob:http://local/restored-pdf#toolbar=0&navpanes=0&page=7&zoom=250');
  assert.equal(frame.props.key, 'focused-original-pdf-7-250');
});

test('research-mode polish restores preferences, shows resume state, and exposes the 30 selected refinements', async () => {
  const positions = {
    'arxiv:1706.03762': { page: 5, zoom: 200, updatedAt: '2027-01-01T00:03:00Z' },
    'paper:older': { page: 2, zoom: 'fit', updatedAt: '2027-01-01T00:01:00Z' },
  };
  const plugin = await loadClientPlugin({ initialStorage: {
    'dsh-research-suite:research-mode': '1',
    'dsh-research-suite:active-view': 'library',
    'dsh-research-suite:selected-paper': 'arxiv:1706.03762',
    'dsh-research-suite:library-sort': 'recent-read',
    'dsh-research-suite:pdf-reading-position': JSON.stringify({ version: 1, positions }),
  } });
  const runtime = plugin.__testRuntime;
  const registrations = [];
  let dict = {};
  const ctx = {
    locale: { register(_ns, dicts) { dict = dicts.zh; }, bind() { return key => dict[key] ?? key; }, getLocale() { return { active: 'zh' }; } },
    effect(fn) { return fn(); },
    slots: { inject(_slot, callback) { return callback(); }, register(options, component) { registrations.push({ options, component }); return () => {}; } },
  };
  plugin.apply(ctx);
  const overlay = registrations.find(item => item.options.name === 'shell.overlay');
  const overlayElement = overlay.component();
  const render = () => { runtime.beginRender(); return overlayElement.type(overlayElement.props); };
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  const start = code.indexOf('function ResearchModeOverlay');
  const stateIndex = name => [...code.slice(start, code.indexOf(`const [${name}, set`, start)).matchAll(/React\.(useState|useRef|useEffect|useSyncExternalStore)\(/g)].length;
  const setState = (name, value) => runtime.stateSetter(stateIndex(name))(value);
  const walk = (node, out = []) => { if (!node || typeof node !== 'object') return out; out.push(node); for (const child of node.props?.children || []) walk(child, out); return out; };
  const textOf = node => typeof node === 'string' ? node : (!node || typeof node !== 'object' ? '' : Array.isArray(node) ? node.map(textOf).join('') : textOf(node.props?.children));
  let tree = render();
  assert.equal(runtime.getStateAt(stateIndex('view')), 'library');
  assert.equal(runtime.getStateAt(stateIndex('selectedId')), 'arxiv:1706.03762');
  assert.equal(runtime.getStateAt(stateIndex('libSortMode')), 'recent-read');
  const liveView = walk(tree).find(node => node.props && node.props['data-rs-current-view'] === 'library');
  assert.ok(liveView);
  assert.equal(liveView.props.role, 'status');
  assert.match(textOf(liveView), /当前视图：文献与阅读/);
  setState('libStatus', 'ready');
  setState('papers', [
    { id: 'paper:older', title: 'Older reading', year: 2020, authors: ['Older Author'], status: 'reading', notes: 0, annotations: 0, attachments: 0 },
    { id: 'arxiv:1706.03762', title: 'Attention Is All You Need', year: 2017, authors: ['Ashish Vaswani', 'Noam Shazeer', 'Niki Parmar'], status: 'reading', notes: 0, annotations: 0, attachments: 1 },
  ]);
  tree = render();
  const rows = walk(tree).filter(node => node.type === 'button' && node.props.className === 'rs-lib-item');
  assert.equal(rows.length, 2);
  assert.match(textOf(rows[0]), /Attention Is All You Need/);
  assert.match(textOf(rows[0]), /读到 5 页 · 200%/);
  assert.equal(rows[0].props.title, 'Attention Is All You Need');
  assert.equal(typeof rows[0].props.onKeyDown, 'function');
  assert.match(textOf(rows[1]), /Older reading/);
  assert.match(textOf(rows[1]), /读到 2 页 · 自适应/);
  setState('libQuery', 'zzzz-no-match');
  setState('papers', []);
  tree = render();
  const clearEmpty = walk(tree).find(node => node.type === 'button' && textOf(node).includes('清除筛选并显示全部文献'));
  assert.ok(clearEmpty);
  clearEmpty.props.onClick();
  assert.equal(runtime.getStateAt(stateIndex('libQuery')), '');
  assert.equal(runtime.getStateAt(stateIndex('libSortMode')), 'default');
  for (const snippet of [
    "const VIEW_KEY = 'dsh-research-suite:active-view'",
    "const PAPER_KEY = 'dsh-research-suite:selected-paper'",
    "const LIB_SORT_KEY = 'dsh-research-suite:library-sort'",
    "const search = document.getElementById(view === 'library' ? 'rs-library-search' : 'rs-record-filter');",
    "else if (view === 'library' && libQuery) { setLibQuery('');",
    "if (quickNavQuery.trim()) { setQuickNavQuery(''); setQuickNavActiveIndex(0); } else setQuickNavOpen(false);",
    "const lastReadTime = paperId",
    "if (event.key === 'Home') { event.preventDefault(); changeOriginalPdfPage(1); return; }",
    "if (event.key === 'End') { event.preventDefault(); changeOriginalPdfPage(pageCount); return; }",
    "setReaderFontSize(size => Math.min(22, size + 1))",
    'className: \'rs-focus-fontsize\'',
    'className: \'rs-focus-pdfprogress\'',
    'className: \'rs-focus-progress-row\'',
    'className: \'rs-note-counter\'',
    'maxLength: 20000',
    'disabled: bridgeBusy || !noteDraft.trim()',
    "toast.tone === 'error' ? 8000 : 3200",
    'className: \'rs-toast-close\'',
    "const activateViewTab = (key) => {",
    "const viewAnnouncement = h('span'",
    '.rs-hero { padding:clamp(20px,3vw,38px) 0 16px; }',
    '.rs-title { font-size:clamp(28px,3.4vw,46px); }',
    '.rs-focus-reading .rs-focus-main { padding:8px clamp(10px,1.5vw,18px) 8px; }',
    '@media (max-width:820px) { .rs-focus-reading .rs-focus-meta { display:none; }',
  ]) assert.ok(code.includes(snippet), `missing refinement: ${snippet}`);
});

test('whole-workbench refinements cover non-reading modules with shortcuts, counters and progressive disclosure', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  for (const snippet of [
    "const nextView = RESEARCH_VIEW_IDS[Number(event.key) - 1];",
    "title: `${L('切换到', 'Switch to')} ${item[1]} · Alt+${index + 1}`",
    "'aria-keyshortcuts': `Alt+${index + 1}`",
    "if (event.altKey && !event.ctrlKey && !event.metaKey && /^[1-7]$/.test(String(event.key || '')))",
    "if (view === 'home') { setQuickNavOpen(true); setQuickNavQuery(''); setQuickNavActiveIndex(0); setPaletteOpen(false); setSettingsOpen(false); return; }",
    "const search = document.getElementById(view === 'library' ? 'rs-library-search' : 'rs-record-filter');",
    "if (mode) setRecordFilterQuery('');",
    "else if (view !== 'home' && view !== 'library' && recordFilterQuery) { setRecordFilterQuery(''); }",
    "event.stopPropagation(); setRecordFilterQuery('');",
    "id: 'rs-record-filter'",
    "title: L('按 / 聚焦筛选；Esc 清空', 'Press / to focus; Esc to clear')",
    "if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); generateWorkbenchChart(); }",
    'const resetChartParameters = () => {',
    "setChartType('bar'); setChartX(''); setChartY(''); setChartGroup('');",
    'value: chartTitle, maxLength: 300',
    'value: chartXLabel, maxLength: 200',
    'value: chartYLabel, maxLength: 200',
    'disabled: chartBusy || !chartMeta || !chartPath.trim()',
    "title: L('Ctrl / ⌘ + Enter 登记', 'Ctrl / ⌘ + Enter to register')",
    '${datasetForm.description.length}/10000',
    "if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); runCompareAnalysis(); }",
    "if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); runCorrelateAnalysis(); }",
    "if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); runPowerCalc(); }",
    "title: L('Ctrl / ⌘ + Enter 运行', 'Ctrl / ⌘ + Enter to run')",
    "statsBusy && statsOperation === 'compare' ? L('运行中…', 'Running…') : L('运行组间比较', 'Run comparison')",
    "statsBusy && statsOperation === 'correlate' ? L('计算中…', 'Calculating…') : L('运行相关分析', 'Run correlation')",
    "statsBusy && statsOperation === 'power' ? L('计算中…', 'Calculating…') : L('计算功效/样本量', 'Calculate power / n')",
    'manuscriptSectionContent.trim().length',
    'proposalSectionContent.trim().length',
    'const [hideDoneTasks, setHideDoneTasks] = React.useState(false);',
    "(!hideDoneTasks || (task.status || 'todo') !== 'done')",
    "'aria-pressed': hideDoneTasks",
    'setHideDoneTasks(value => !value)',
    'setHideDoneTasks(false);',
    'const hiddenDoneTaskCount = hideDoneTasks ? taskList.filter(item => item.status === \'done\').length : 0;',
    "L('已隐藏已完成任务', 'Completed tasks hidden')",
    'const [showAllSuggestions, setShowAllSuggestions] = React.useState(false);',
    'const [showAllActivity, setShowAllActivity] = React.useState(false);',
    'suggestionItems.length > 8 ? h(\'button\'',
    "activityLog.length > 10 ? h('button'",
    "'aria-expanded': showAllSuggestions",
    "showAllActivity ? L('收起动态', 'Show fewer events')",
    '.rs-writing-count {',
    '.rs-task-hidden-note {',
    '.rs-dashboard-more {',
  ]) assert.ok(code.includes(snippet), `missing workbench refinement: ${snippet}`);
});

test('dogfooded workbench editors and results are revealed after opening without stealing focus or changing data', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  for (const snippet of [
    'const revealWorkbench = (targetKey, { highlight = false } = {}) => {',
    "if (targetKey.startsWith('.') || targetKey.startsWith('#') || targetKey.startsWith('[')) target = root.querySelector(targetKey);",
    'window.setTimeout(locate, 80);',
    'window.setTimeout(locate, 400);',
    "behavior: prefersReducedMotion() ? 'auto' : 'smooth'",
    "if (!(typeof top === 'number' && top >= -8 && top <= 120)) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });",
    ".rs-writing-workbench, .rs-chart-panel, .rs-stats-result, .rs-preflight-result { scroll-margin-top:96px; }",
    "id: 'rs-chart-panel'",
    "'aria-expanded': chartPanelOpen, 'aria-controls': 'rs-chart-panel'",
    "chartPanelOpen ? L('查看图表工作台', 'View chart workbench') : L('打开图表工作台', 'Open chart workbench')",
    "if (chartPanelOpen) revealWorkbench('.rs-chart-panel'); else openChartWorkbench();",
    'revealWorkbench(\'.rs-stats-result\');',
    "revealWorkbench(L('手稿工作台', 'Manuscript workbench'));",
    "revealWorkbench(L('系统综述工作台', 'Systematic review workbench'));",
    "revealWorkbench(L('科研项目管理', 'Research project management'));",
    "revealWorkbench(L('数据集管理', 'Dataset management'));",
    "revealWorkbench(L('研究设计与预注册', 'Study design & preregistration'));",
    "revealWorkbench(L('投稿清单与审稿回复', 'Submission checklist & reviewer replies'));",
    "revealWorkbench(L('报告内容', 'Report content'));",
    "revealWorkbench(L('申报书编辑器', 'Proposal editor'));",
    "revealWorkbench(L('协议编辑器', 'Protocol editor'));",
    "revealWorkbench(L('实验记录编辑器', 'Experiment editor'));",
    "revealWorkbench(L('复现实验项目', 'Reproduction projects'));",
    "if (event.altKey && !event.ctrlKey && !event.metaKey && /^[1-7]$/.test(String(event.key || '')))",
    "if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey)",
    "if ((event.ctrlKey || event.metaKey) && String(event.key || '').toLowerCase() === 'k')",
  ]) assert.ok(code.includes(snippet), `missing dogfood refinement: ${snippet}`);
  assert.ok((code.match(/revealWorkbench\(/g) || []).length >= 16, 'all major editors/results should use the shared reveal helper');
  const readerFocusBranch = code.indexOf('if (readerFocus) {');
  const altSwitchBranch = code.indexOf("if (event.altKey && !event.ctrlKey && !event.metaKey && /^[1-7]$/");
  assert.ok(readerFocusBranch >= 0 && altSwitchBranch > readerFocusBranch, 'focused reader keyboard takes precedence over view switching');
  assert.ok(!/\.focus\(\)[^;\n]*scrollIntoView/.test(code), 'reveal helper scrolls without programmatic focus stealing');
});

test('statistics dogfooding fixes column recommendation, precise missing fields, per-operation busy state and readable summary', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  for (const snippet of [
    'const [statsOperation, setStatsOperation] = React.useState(\'\');',
    "const runStatsTask = async (operation, kind = '') => {",
    'setStatsBusy(true); setStatsOperation(kind);',
    "setStatsBusy(false); setStatsOperation('');",
    'const profileByName = new Map(',
    "column.role === 'outcome'",
    "column.role === 'grouping'",
    "kindOf(column) === 'numeric'",
    "kindOf(column) === 'categorical'",
    'str\\b',
    'const suggestions = [numeric[0]',
    "const missing = [!pathValue ? L('数据路径', 'data path')",
    "const missing = [!pathValue ? L('数据路径', 'data path') : '', !xColumn ? L('X 列', 'X column') : ''",
    '组间比较缺少：${missing.join',
    "}, 'compare');",
    "}, 'correlate');",
    "}, 'power');",
    "statsBusy && statsOperation === 'compare' ? L('运行中…'",
    "statsBusy && statsOperation === 'correlate' ? L('计算中…'",
    "statsBusy && statsOperation === 'power' ? L('计算中…'",
    'const statsReadableSummary = (() => {',
    'result.effectSize?.name',
    'result.significant',
    'result.linearFit',
    'result.requiredNPerGroup',
    'result.achievedPower',
    "className: 'rs-stats-summary'",
    '.rs-stats-summary {',
  ]) assert.ok(code.includes(snippet), `missing statistics dogfood fix: ${snippet}`);
});

test('in-app quick help and writing preflight feedback are discoverable without duplicate scroll logic', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  for (const snippet of [
    'const [helpOpen, setHelpOpen] = React.useState(false);',
    "if (event.key === '?' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey)",
    'setHelpOpen(open => !open); setQuickNavOpen(false); setPaletteOpen(false); setSettingsOpen(false);',
    'if (helpOpen) setHelpOpen(false);',
    'const helpGroups = [',
    "className: 'rs-palette-panel rs-help-panel'",
    "L('快捷帮助（?）', 'Quick help (?)')",
    "'aria-keyshortcuts': '?'",
    'settingsPanel, quickNavPanel, helpPanel',
    '.rs-help-panel { width:min(470px',
    '.rs-help-row { display:flex',
    "revealWorkbench('.rs-preflight-result');",
    "revealWorkbench(L('投稿记录快速创建', 'Quick submission entry'));",
  ]) assert.ok(code.includes(snippet), `missing help/preflight refinement: ${snippet}`);
  assert.ok(!code.includes("const targetLabel = L('投稿记录快速创建', 'Quick submission entry')"), 'submission prefill should reuse revealWorkbench instead of duplicate scroll code');
});

test('round-2 help controls, panel ids and reveal consolidation stay consistent', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  for (const snippet of [
    'const revealWorkbench = (targetKey, { highlight = false } = {}) => {',
    "target.classList.add('rs-workbench-focus');",
    "window.setTimeout(() => target.classList.remove('rs-workbench-focus'), 1400);",
    'const focusQuickWorkbench = (label) => revealWorkbench(label, { highlight: true });',
    "revealWorkbench('.rs-review-screen-form');",
    "revealWorkbench('.rs-review-matrix-form');",
    "revealWorkbench('.rs-review-bias-form');",
    "revealWorkbench(L('知识卡片与概念图', 'Knowledge cards & concept graph'));",
    "revealWorkbench('.rs-reader-head');",
    "id: 'rs-settings-dialog'",
    "id: 'rs-quicknav-dialog'",
    "id: 'rs-help-dialog'",
    "id: 'rs-palette-dialog'",
    "'aria-controls': 'rs-quicknav-dialog'",
    "'aria-controls': 'rs-palette-dialog'",
    "'aria-controls': 'rs-settings-dialog'",
    "'aria-controls': 'rs-help-dialog'",
    "setHelpOpen(open => !open); setQuickNavOpen(false); setPaletteOpen(false); setSettingsOpen(false);",
    "L('关闭帮助', 'Close help')",
    "L('帮助', 'Help'), h('kbd', { className: 'rs-shortcut-key' }, '?')",
    '.rs-help-actions {',
    '.rs-review-screen-form, .rs-review-matrix-form, .rs-review-bias-form { scroll-margin-top:96px; }',
    '.rs-reader-head { scroll-margin-top:96px; }',
  ]) assert.ok(code.includes(snippet), `missing round-2 consistency snippet: ${snippet}`);
  assert.ok(!code.includes("scrollIntoView({ behavior: 'smooth'"), 'manual smooth scrolling should be consolidated into revealWorkbench');
  assert.equal((code.match(/const focusQuickWorkbench =/g) || []).length, 1, 'the legacy helper should remain a single alias, not a second scroll implementation');
});

test('client calls the exact same-origin bridge route and retains a legacy rpc fallback', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  assert.match(code, /fetch\('api\/research-suite'/);
  assert.match(code, /callLocalFetch/);
  assert.match(code, /error\.status === 404 \|\| error\.status === 405/);
  assert.match(code, /connection\.rpc\.call\('\/research-suite', endpoint, requestPayload\)/);
});

test('client contains an explicit way back to the full DSH view', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  assert.match(code, /切回完整 DSH/);
  assert.match(code, /Back to full DSH/);
  assert.match(code, /store\.set\(false\)/);
  assert.match(code, /shell\.overlay/);
});

test('research-mode state is persisted under a namespaced browser key', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  assert.match(code, /dsh-research-suite:research-mode/);
  assert.match(code, /localStorage\.getItem\(STORAGE_KEY\)/);
  assert.match(code, /writeStored\(STORAGE_KEY/);
});

test('research mode exposes curated color themes and custom accent persistence', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  for (const token of ['graphite', 'paper', 'forest', 'nebula', 'sakura']) assert.match(code, new RegExp(`id: '${token}'`));
  assert.match(code, /dsh-research-suite:research-theme/);
  assert.match(code, /dsh-research-suite:research-accent/);
  assert.match(code, /界面调色台/);
  assert.match(code, /type: 'color'/);
});

test('research mode includes colored annotations with local persistence and delete', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  assert.match(code, /dsh-research-suite:annotations/);
  assert.match(code, /批注与高亮/);
  for (const color of ['#f4d35e', '#65d8ae', '#73c4ff', '#ff8eaa', '#c0a2ff']) assert.ok(code.includes(color));
  assert.match(code, /onMouseUp: captureSelection/);
  assert.match(code, /rs-note-delete/);
  assert.match(code, /--rs-note-color/);
});

test('research mode includes the self-contained local library cockpit and host bridge', async () => {
  const code = await readFile(path.join(root, 'client.js'), 'utf8');
  assert.match(code, /我的本地文献库/);
  assert.match(code, /rs-cockpit/);
  assert.match(code, /当前会话|currentSessionId/);
  assert.match(code, /connection\.rpc\.call\('\/research-suite'/);
  assert.match(code, /rs-reader-pane/);
  assert.match(code, /rs-doc/);
  assert.match(code, /rs-pdf-frame/);
  assert.match(code, /原版 PDF/);
  assert.match(code, /showOriginalPdf/);
  assert.match(code, /rs-filter-grid/);
  assert.match(code, /libCollectionFilter/);
  assert.match(code, /libTagFilter/);
  assert.match(code, /libFavoriteFilter/);
  assert.match(code, /notes\.export/);
  assert.match(code, /导出笔记 MD/);
  assert.match(code, /exportLibraryNotes/);
  assert.match(code, /联网检索/);
  assert.match(code, /rs-web-panel/);
  assert.match(code, /scholar\.search/);
  assert.match(code, /scholar\.import/);
  assert.match(code, /scholar\.import_records/);
  assert.match(code, /pdf\.import/);
  assert.match(code, /导入 PDF/);
  assert.match(code, /导入题录/);
  assert.match(code, /rs-rating-row/);
  assert.match(code, /setPaperRating/);
  assert.match(code, /rs-figure-panel/);
  assert.match(code, /toggleFigureGallery/);
  assert.match(code, /figures\.list/);
  assert.match(code, /figures\.image/);
  assert.match(code, /图库/);
  assert.match(code, /rs-card-action/);
  assert.match(code, /rs-area-panel/);
  assert.match(code, /areaCopy/);
  assert.match(code, /workspace\.overview/);
  assert.match(code, /app\.status/);
  assert.match(code, /toggleFigureGallery/);
  assert.match(code, /pdf\.page/);
  assert.match(code, /rs-pdf-text-layer/);
  assert.match(code, /rs-pdf-word/);
  assert.match(code, /PDF 划词/);
  assert.match(code, /pdf-interactive/);
  assert.match(code, /libQuotePage/);
  assert.match(code, /图表工作台/);
  assert.match(code, /rs-chart-panel/);
  assert.match(code, /chart\.sources/);
  assert.match(code, /chart\.inspect/);
  assert.match(code, /chart\.generate/);
  assert.match(code, /generateWorkbenchChart/);
  assert.match(code, /workspace\.records/);
  assert.match(code, /数据与实验/);
  assert.match(code, /写作与投稿/);
  assert.match(code, /项目与证据/);
  assert.match(code, /汇报与申报/);
  assert.match(code, /rs-area-page/);
  assert.match(code, /rs-module-card/);
  assert.match(code, /rs-dashboard/);
  assert.match(code, /rs-asset-bars/);
  assert.match(code, /rs-gallery-showcase/);
  assert.match(code, /rs-task-board-shell/);
  assert.match(code, /rs-idea-board-shell/);
  assert.match(code, /rs-chip-link/);
  assert.match(code, /rs-idea-card/);
  assert.match(code, /rs-skeleton-card/);
  assert.match(code, /rs-skeleton-pulse/);
  assert.match(code, /translateY\(-2px\)/);
  assert.match(code, /rs-settings-panel/);
  assert.match(code, /exportCockpitConfig/);
  assert.match(code, /importCockpitConfig/);
  assert.match(code, /exportActivityLog/);
  assert.match(code, /FONT_KEY/);
  assert.match(code, /ACTIVITY_KEY/);
  assert.match(code, /rs-progress-bar/);
  assert.match(code, /scrollbar-color/);
  assert.match(code, /Config file exceeds the 2MB limit/);
  assert.match(code, /CLIENT_TIMEOUT/);
  assert.match(code, /maxLength: 10000/);
  assert.match(code, /exportTaskBoard/);
  assert.match(code, /research-task-board/);
  assert.match(code, /editingTaskId/);
  assert.match(code, /startEditingTask/);
  assert.match(code, /保存修改/);
  assert.match(code, /bulkWorkspaceTaskStatus/);
  assert.match(code, /workspace\.taskBulkStatus/);
  assert.match(code, /rs-toast/);
  assert.match(code, /showToast/);
  assert.match(code, /addWorkspaceIdea/);
  assert.match(code, /rs-idea-composer/);
  assert.match(code, /scoreWorkspaceIdea/);
  assert.match(code, /workspace\.ideaScore/);
  assert.match(code, /rs-idea-score-grid/);
  assert.match(code, /taskQuery/);
  assert.match(code, /visibleTaskList/);
  assert.match(code, /rs-task-search/);
  assert.match(code, /ideaQuery/);
  assert.match(code, /visibleIdeaList/);
  assert.match(code, /筛选 Idea/);
  assert.match(code, /showToast\(error\.message \|\| String\(error\), 'error'\)/);
  assert.match(code, /rs-task-search-clear/);
  assert.match(code, /onViewTabKeyDown/);
  assert.match(code, /ArrowRight/);
  assert.match(code, /tabIndex: view === item\[0\] \? 0 : -1/);
  assert.match(code, /event\.key === 'Escape'/);
  assert.match(code, /rs-idea-score-link/);
  assert.match(code, /rs-task-field-title input/);
  assert.match(code, /event\.key === 'Escape' && editingTaskId/);
  assert.match(code, /完成可见/);
  assert.match(code, /完成当前筛选结果/);
  assert.match(code, /导出筛选 CSV/);
  assert.match(code, /导出筛选 MD/);
  assert.match(code, /setIdeaScoreId\(created && created\.idea \? created\.idea\.id : ''\)/);
  assert.match(code, /onTaskComposerKeyDown/);
  assert.match(code, /event\.target\.tagName === 'INPUT'/);
  assert.match(code, /preventDefault\(\); addWorkspaceIdea\(\);/);
  assert.match(code, /event\.ctrlKey \|\| event\.metaKey/);
  assert.match(code, /const ideaSelect = panel\.querySelector\('select'\)/);
  assert.match(code, /rs-idea-score-link', 'aria-label'/);
  assert.match(code, /function prefersReducedMotion\(\)/);
  assert.match(code, /prefersReducedMotion\(\) \? 'auto' : 'smooth'/);
  assert.match(code, /项匹配/);
  assert.match(code, /event\.isComposing \|\| event\.keyCode === 229/);
  assert.ok((code.match(/event\.isComposing \|\| event\.keyCode === 229/g) || []).length >= 5);
  assert.ok((code.match(/'aria-atomic': 'true'/g) || []).length >= 2);
  assert.match(code, /workspace\.taskAdd/);
  assert.match(code, /workspace\.taskUpdate/);
  assert.match(code, /添加任务/);
  assert.match(code, /launcher: '科研模式'/);
  assert.match(code, /LAUNCHER_STYLE/);
  assert.match(code, /rs-launcher-v2/);
  assert.match(code, /rs-launcher-orbit/);
  assert.match(code, /rs-launcher-label.*t\('launcher'\)/);
  assert.match(code, /@keyframes rs-launcher-shine/);
  assert.match(code, /@keyframes rs-launcher-breathe/);
  assert.match(code, /library\.discover/);
  assert.match(code, /library\.acquire/);
  assert.match(code, /library\.classify/);
  assert.match(code, /library\.download/);
  assert.match(code, /acquireDiscoveryResult/);
  assert.match(code, /下载 PDF 并入库/);
  assert.match(code, /自动分类/);
  assert.match(code, /discoverSort/);
  assert.match(code, /discoverSourceFilter/);
  assert.match(code, /discoverLimit/);
  assert.match(code, /加载更多（最多 20 条）/);
  assert.match(code, /按来源筛选/);
  assert.match(code, /discoverYearFrom/);
  assert.match(code, /起始年份/);
  assert.match(code, /起始年份不能晚于结束年份/);
  assert.match(code, /DISCOVER_HISTORY_KEY/);
  assert.match(code, /discoverHistory/);
  assert.match(code, /最近检索/);
  assert.match(code, /runDiscovery\(10, query\)/);
  assert.match(code, /discoverRetryPaperId/);
  assert.match(code, /retryDiscoveryPdf/);
  assert.match(code, /重试 PDF 下载/);
  assert.match(code, /rs-lib-search-row/);
  assert.match(code, /rs-lib-bridge/);
  assert.match(code, /用当前关键词检索开放获取文献/);
  assert.match(code, /classifyAllLibraryPapers/);
  assert.match(code, /library\.classifyAll/);
  assert.match(code, /批量自动分类未分类文献/);
  assert.match(code, /rs-lib-classify-all/);
  assert.match(code, /writing\.manuscriptCreate/);
  assert.match(code, /writing\.sectionSave/);
  assert.match(code, /manuscriptWorkbench/);
  assert.match(code, /保存手稿元数据/);
  assert.match(code, /预检引用与占位符/);
  assert.match(code, /章节编辑器/);
  assert.match(code, /workspace\.logAdd/);
  assert.match(code, /workspace\.claimAdd/);
  assert.match(code, /evidence\.add/);
  assert.match(code, /recordQuickWorkbench/);
  assert.match(code, /新增项目日志/);
  assert.match(code, /新增主张与假设/);
  assert.match(code, /新增证据台账/);
});

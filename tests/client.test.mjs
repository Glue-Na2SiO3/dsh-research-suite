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
  let cursor = 0;
  const fakeReact = {
    createElement: (type, props, ...children) => ({ type, props: { ...(props || {}), children } }),
    useSyncExternalStore: (_subscribe, get) => get(),
    useRef: value => ({ current: value }),
    useEffect: () => {},
    useState: initial => {
      const index = cursor++;
      if (!(index in hooks)) hooks[index] = typeof initial === 'function' ? initial() : initial;
      return [hooks[index], () => {}];
    },
  };
  return loaded.factory(id => {
    if (id === 'react') return fakeReact;
    throw new Error(`unexpected require: ${id}`);
  });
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

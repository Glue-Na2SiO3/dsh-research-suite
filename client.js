/* Research Suite — focused research mode for the DSH Web client. */
window.__ModuleLoader__.load({
  id: 'dsh-research-suite',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const STORAGE_KEY = 'dsh-research-suite:research-mode';
    const NS = 'researchSuiteUi';

    const COPY = {
      zh: {
        launcher: '科研模式',
        launcherHint: '进入专注科研的窗口；随时可以切回完整 DSH',
        badge: '专注科研',
        brand: '科研模式',
        returnFull: '切回完整 DSH',
        returnHint: '关闭科研模式，回到你原来的 DSH 界面',
        kicker: 'RESEARCH SUITE · 一体化科研工作台',
        headline: '把注意力留给研究问题。',
        lead: '这里收起了开发与调试界面。文献检索、精读、引文、写作、实验与分析，都在同一套科研工作流中。',
        continue: '返回当前对话',
        hint: '你的会话、文件和设置都保持原样；这只是视图层，不会删除或改动工作区。需要完整开发工具时，点击右上角「切回完整 DSH」。',
        cards: [
          ['文', '文献工作台', '多源检索 · DOI / arXiv 全文 · 批量解析 · BibTeX'],
          ['写', '写作与投稿', '大纲 · 润色改写 · 参考文献核验 · 会议期刊选择'],
          ['实', '实验与分析', '实验设计 · 代码复现 · 统计检验 · 科研绘图与结果分析'],
          ['项', '项目与积累', '科研项目 · 日志 · 主张与证据 · 实验台账'],
          ['报', '汇报与申报', 'PPT 提纲 · 项目方案 · 开题与申报书工作流'],
          ['规', '科研规范', '引用溯源 · 相似度辅助（非正式查重）· 证据限制提示'],
        ],
        quick: '快捷入口',
        quickHint: '回到对话后，直接用自然语言描述你的研究任务。例如：',
        examples: ['检索近三年 ML-KEM 侧信道论文，去重并保存 BibTeX', '精读这篇 arXiv 论文的方法，整理证据与局限', '基于实验日志写论文讨论部分，未证实的机制标为假设'],
      },
      en: {
        launcher: 'Research mode',
        launcherHint: 'Open the focused research view; switch back to full DSH at any time',
        badge: 'Focused research',
        brand: 'Research mode',
        returnFull: 'Back to full DSH',
        returnHint: 'Close research mode and return to the original DSH interface',
        kicker: 'RESEARCH SUITE · integrated research workbench',
        headline: 'Keep your attention on the research question.',
        lead: 'The development and debugging surfaces are tucked away. Literature search, deep reading, citations, writing, experiments and analysis live in one research workflow.',
        continue: 'Return to current conversation',
        hint: 'Your sessions, files and settings are unchanged. This is a view layer only. Click “Back to full DSH” at the top right whenever you need the developer tools.',
        cards: [
          ['L', 'Literature desk', 'Multi-source search · DOI / arXiv full text · batch parsing · BibTeX'],
          ['W', 'Writing & submission', 'Outline · polishing · reference audit · venue selection'],
          ['E', 'Experiments & analysis', 'Design · reproducibility · statistics · figures · result analysis'],
          ['P', 'Projects & memory', 'Projects · logs · claims & evidence · experiment ledger'],
          ['T', 'Talks & proposals', 'Slide outline · project plans · proposals and grant workflows'],
          ['I', 'Research integrity', 'Citation provenance · similarity triage (not formal plagiarism detection)'],
        ],
        quick: 'Quick start',
        quickHint: 'Return to the conversation and describe your research task in natural language. Example:',
        examples: ['Find recent ML-KEM side-channel papers, deduplicate and save BibTeX', 'Read the method section of this arXiv paper and map claims to evidence', 'Draft the discussion from our experiment log; mark unverified mechanisms as hypotheses'],
      },
    };

    function readInitialMode() {
      try { return window.localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
    }

    function createModeStore() {
      let enabled = readInitialMode();
      const listeners = new Set();
      return {
        get: () => enabled,
        subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
        set: (next) => {
          if (enabled === next) return;
          enabled = next;
          try { window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0'); } catch { /* storage is optional */ }
          for (const listener of [...listeners]) listener();
        },
      };
    }

    const STYLE = `
      .rs-launcher { display:inline-flex; align-items:center; gap:6px; min-height:30px; padding:0 10px; border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.28)); border-radius:8px; background:transparent; color:var(--dsw-alias-label-primary, inherit); font:inherit; font-size:12px; cursor:pointer; white-space:nowrap; }
      .rs-launcher:hover { background:var(--dsw-alias-bg-layer-2, rgba(127,127,127,.12)); border-color:var(--dsw-alias-brand-primary, #4d8caa); }
      .rs-launcher:focus-visible, .rs-btn:focus-visible { outline:2px solid var(--dsw-alias-brand-primary, #4d8caa); outline-offset:2px; }
      .rs-launcher-dot { display:inline-grid; place-items:center; width:18px; height:18px; border-radius:50%; color:#fff; background:var(--dsw-alias-brand-primary, #3f6bc9); font-size:10px; font-weight:700; }
      .rs-overlay { position:fixed; inset:0; z-index:2147483000; overflow:auto; color:var(--dsw-alias-label-primary, #e9edf2); background:var(--dsw-alias-bg-base, #10141a); }
      .rs-shell { max-width:1180px; margin:0 auto; padding:28px clamp(20px,4vw,52px) 48px; }
      .rs-topbar { display:flex; align-items:center; justify-content:space-between; gap:20px; padding-bottom:22px; border-bottom:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.24)); }
      .rs-brand { display:flex; align-items:center; gap:12px; }
      .rs-mark { width:38px; height:38px; display:grid; place-items:center; border-radius:11px; color:#fff; background:linear-gradient(135deg,var(--dsw-alias-brand-primary, #3f6bc9),#5b9caf); font-size:18px; font-weight:700; }
      .rs-name { font-size:17px; font-weight:650; letter-spacing:.01em; }
      .rs-badge { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--dsw-alias-label-secondary, #aab4c0); margin-top:2px; }
      .rs-btn { border-radius:10px; padding:9px 15px; min-height:38px; font:inherit; font-size:13px; cursor:pointer; border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background:transparent; color:var(--dsw-alias-label-primary, inherit); }
      .rs-btn:hover { background:var(--dsw-alias-bg-layer-2, rgba(127,127,127,.12)); }
      .rs-btn-primary { background:var(--dsw-alias-brand-primary, #3f6bc9); border-color:var(--dsw-alias-brand-primary, #3f6bc9); color:#fff; }
      .rs-btn-primary:hover { filter:brightness(1.08); }
      .rs-hero { padding:clamp(38px,6vw,76px) 0 26px; max-width:900px; }
      .rs-kicker { margin:0 0 12px; font-size:11px; letter-spacing:.14em; color:var(--dsw-alias-brand-primary, #7fb8d6); font-weight:600; }
      .rs-title { margin:0; font-size:clamp(30px,4.1vw,52px); line-height:1.12; font-weight:650; letter-spacing:-.015em; }
      .rs-lead { margin:16px 0 0; max-width:720px; font-size:15px; line-height:1.8; color:var(--dsw-alias-label-secondary, #aab4c0); }
      .rs-actions { display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-top:24px; }
      .rs-note { margin-top:20px; padding:12px 14px; border-radius:10px; background:var(--dsw-alias-bg-layer-1, rgba(127,127,127,.08)); border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.18)); font-size:12px; line-height:1.7; color:var(--dsw-alias-label-secondary, #aab4c0); }
      .rs-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px; margin-top:22px; }
      .rs-card { border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.22)); border-radius:14px; padding:16px; background:var(--dsw-alias-bg-layer-1, rgba(127,127,127,.06)); }
      .rs-card-head { display:flex; align-items:center; gap:9px; font-weight:600; font-size:14px; }
      .rs-card-icon { display:inline-grid; place-items:center; width:28px; height:28px; border-radius:8px; background:var(--dsw-alias-bg-layer-2, rgba(127,127,127,.16)); color:var(--dsw-alias-brand-primary, #7fb8d6); font-size:12px; font-weight:700; }
      .rs-card p { margin:9px 0 0 37px; color:var(--dsw-alias-label-secondary, #aab4c0); font-size:12px; line-height:1.65; }
      .rs-examples { margin-top:24px; }
      .rs-examples h2 { margin:0 0 6px; font-size:13px; font-weight:600; }
      .rs-examples p { margin:0 0 10px; font-size:12px; color:var(--dsw-alias-label-secondary, #aab4c0); }
      .rs-example { display:block; width:100%; text-align:left; margin:6px 0; padding:10px 12px; border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.2)); border-radius:9px; background:transparent; color:var(--dsw-alias-label-primary, inherit); font:inherit; font-size:12px; cursor:default; }
      .rs-footer { margin-top:24px; padding-top:14px; border-top:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.2)); color:var(--dsw-alias-label-secondary, #aab4c0); font-size:11px; line-height:1.7; }
      @media (max-width:640px) { .rs-topbar { align-items:flex-start; } .rs-return-label { display:none; } .rs-title { font-size:30px; } }
    `;

    function makeUi(ctx) {
      let t;
      let lang = 'zh';
      try {
        const dicts = {};
        for (const id of ['zh', 'en']) dicts[id] = Object.fromEntries(Object.entries(COPY[id]).filter(([, value]) => typeof value === 'string'));
        ctx.locale.register(NS, dicts);
        t = ctx.locale.bind(NS);
        const active = ctx.locale.getLocale().active;
        if (typeof active === 'string' && active.toLowerCase().startsWith('en')) lang = 'en';
      } catch (error) {
        t = key => (COPY.zh[key] !== undefined ? COPY.zh[key] : key);
      }
      return { t, lang };
    }

    function ResearchModeButton({ ctx, store, t }) {
      const mode = React.useSyncExternalStore(store.subscribe, store.get, store.get);
      return h('button', {
        type: 'button', className: 'rs-launcher', title: t('launcherHint'), 'aria-label': t('launcherHint'), 'aria-pressed': mode,
        onClick: () => store.set(true),
      }, h('span', { className: 'rs-launcher-dot', 'aria-hidden': true }, '研'), h('span', null, t('launcher')));
    }

    function ResearchModeOverlay({ ctx, store, t, lang }) {
      const mode = React.useSyncExternalStore(store.subscribe, store.get, store.get);
      const rootRef = React.useRef(null);
      React.useEffect(() => {
        if (!mode) return;
        const onKeyDown = (event) => { if (event.key === 'Escape') store.set(false); };
        window.addEventListener('keydown', onKeyDown);
        if (rootRef.current && rootRef.current.focus) rootRef.current.focus({ preventScroll: true });
        return () => window.removeEventListener('keydown', onKeyDown);
      }, [mode, store]);
      if (!mode) return null;
      const close = () => store.set(false);
      const copy = COPY[lang] || COPY.zh;
      const cards = copy.cards;
      const examples = copy.examples;
      return h('div', { className: 'rs-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('brand'), tabIndex: -1, ref: rootRef },
        h('style', null, STYLE),
        h('div', { className: 'rs-shell' },
          h('header', { className: 'rs-topbar' },
            h('div', { className: 'rs-brand' }, h('div', { className: 'rs-mark', 'aria-hidden': true }, '研'), h('div', null, h('div', { className: 'rs-name' }, t('brand')), h('div', { className: 'rs-badge' }, t('badge')))),
            h('button', { type: 'button', className: 'rs-btn', onClick: close, title: t('returnHint'), 'aria-label': t('returnHint') }, h('span', { 'aria-hidden': true }, '↩ '), h('span', { className: 'rs-return-label' }, t('returnFull')))),
          h('main', null,
            h('section', { className: 'rs-hero' },
              h('p', { className: 'rs-kicker' }, t('kicker')),
              h('h1', { className: 'rs-title' }, t('headline')),
              h('p', { className: 'rs-lead' }, t('lead')),
              h('div', { className: 'rs-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', onClick: close }, t('continue'))),
              h('div', { className: 'rs-note' }, t('hint'))),
            h('section', { className: 'rs-grid', 'aria-label': t('quick') }, ...(Array.isArray(cards) ? cards : []).map((card, index) => h('article', { className: 'rs-card', key: index }, h('div', { className: 'rs-card-head' }, h('span', { className: 'rs-card-icon', 'aria-hidden': true }, card[0]), h('span', null, card[1])), h('p', null, card[2])))),
            h('section', { className: 'rs-examples' }, h('h2', null, t('quick')), h('p', null, t('quickHint')), ...(Array.isArray(examples) ? examples : []).map((example, index) => h('div', { className: 'rs-example', key: index }, example))),
            h('footer', { className: 'rs-footer' }, 'dsh-research-suite · v0.1.0'))));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const store = createModeStore();
        const ui = makeUi(ctx);
        const { t, lang } = ui;
        ctx.effect(() => {
          const disposeOverlay = ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'research-suite-mode', order: 900 }, () => h(ResearchModeOverlay, { ctx, store, t, lang })));
          const disposeLauncher = ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({ name: 'sidebar.footer.action', id: 'research-suite-mode', order: 20, label: t('launcher') }, () => h(ResearchModeButton, { ctx, store, t })));
          return () => { disposeOverlay(); disposeLauncher(); };
        }, 'research-suite: research mode UI');
      },
    };
  },
});

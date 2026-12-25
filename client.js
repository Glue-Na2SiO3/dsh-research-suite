/* Research Suite — focused research mode for the DSH Web client. */
window.__ModuleLoader__.load({
  id: 'dsh-research-suite',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const STORAGE_KEY = 'dsh-research-suite:research-mode';
    const THEME_KEY = 'dsh-research-suite:research-theme';
    const ACCENT_KEY = 'dsh-research-suite:research-accent';
    const NOTES_KEY = 'dsh-research-suite:annotations';
    const FONT_KEY = 'dsh-research-suite:research-font-size';
    const ADVANCED_KEY = 'dsh-research-suite:research-advanced';
    const COMPACT_KEY = 'dsh-research-suite:research-compact';
    const ACTIVITY_KEY = 'dsh-research-suite:research-activity';
    const QUICKNAV_RECENT_KEY = 'dsh-research-suite:quicknav-recent';
    const DISCOVER_HISTORY_KEY = 'dsh-research-suite:discover-history';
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
        palette: '调色',
        paletteHint: '调整科研界面的主题配色与强调色',
        paletteTitle: '界面调色台',
        paletteSubtitle: '选一套科研氛围，立即生效并保存到本机。',
        followSystem: '跟随 DSH',
        customAccent: '自选强调色',
        resetTheme: '恢复默认',
        notesTitle: '批注与高亮',
        notesSubtitle: '圈出灵感，留住证据',
        notesEmpty: '还没有批注。在上方或任意卡片中选中文字，然后为它点一盏色标。',
        notesPlaceholder: '写下批注想法…',
        notesAdd: '保存标注',
        notesSelection: '已捕获选文',
        notesNoSelection: '先选中文字，或直接写下一条标注',
        notesDelete: '删除',
        notesColorHint: '标记颜色',
        notesCount: '条标注',
        hint: '你的会话、文件和设置都保持原样；这只是视图层，不会删除或改动工作区。文献库、笔记与批注都由套件本地管理，不依赖任何外部文献软件；需要完整开发工具时，点击右上角「切回完整 DSH」。',
        cards: [
          ['文', '文献工作台', '多源检索 · DOI / arXiv 全文 · 批量解析 · BibTeX', 'literature'],
          ['写', '写作与投稿', '大纲 · 润色改写 · 参考文献核验 · 会议期刊选择', 'writing'],
          ['实', '实验与分析', '实验设计 · 代码复现 · 统计检验 · 科研绘图与结果分析', 'analysis'],
          ['项', '项目与积累', '科研项目 · 日志 · 主张与证据 · 实验台账', 'projects'],
          ['报', '汇报与申报', 'PPT 提纲 · 项目方案 · 开题与申报书工作流', 'communication'],
          ['规', '科研规范', '引用溯源 · 相似度辅助（非正式查重）· 证据限制提示', 'integrity'],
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
        palette: 'Palette',
        paletteHint: 'Adjust the research-mode theme and accent color',
        paletteTitle: 'Research color studio',
        paletteSubtitle: 'Choose a mood; it applies immediately and is saved on this computer.',
        followSystem: 'Match DSH',
        customAccent: 'Custom accent',
        resetTheme: 'Reset',
        notesTitle: 'Annotations & highlights',
        notesSubtitle: 'Keep the sparks; keep the evidence',
        notesEmpty: 'No annotations yet. Select text above or on any card, then give it a color.',
        notesPlaceholder: 'Write a note…',
        notesAdd: 'Save annotation',
        notesSelection: 'Captured passage',
        notesNoSelection: 'Select a passage, or write a standalone note',
        notesDelete: 'Delete',
        notesColorHint: 'Marker color',
        notesCount: 'notes',
        hint: 'Your sessions, files and settings are unchanged. This is a view layer only. The paper library, notes and annotations are managed locally by this suite with no external reference manager. Click “Back to full DSH” whenever you need the developer tools.',
        cards: [
          ['L', 'Literature desk', 'Multi-source search · DOI / arXiv full text · batch parsing · BibTeX', 'literature'],
          ['W', 'Writing & submission', 'Outline · polishing · reference audit · venue selection', 'writing'],
          ['E', 'Experiments & analysis', 'Design · reproducibility · statistics · figures · result analysis', 'analysis'],
          ['P', 'Projects & memory', 'Projects · logs · claims & evidence · experiment ledger', 'projects'],
          ['T', 'Talks & proposals', 'Slide outline · project plans · proposals and grant workflows', 'communication'],
          ['I', 'Research integrity', 'Citation provenance · similarity triage (not formal plagiarism detection)', 'integrity'],
        ],
        quick: 'Quick start',
        quickHint: 'Return to the conversation and describe your research task in natural language. Example:',
        examples: ['Find recent ML-KEM side-channel papers, deduplicate and save BibTeX', 'Read the method section of this arXiv paper and map claims to evidence', 'Draft the discussion from our experiment log; mark unverified mechanisms as hypotheses'],
      },
    };

    const AUTO_VARS = {
      bg: 'var(--dsw-alias-bg-base, #10141a)',
      surface: 'var(--dsw-alias-bg-layer-1, rgba(23,32,43,.84))',
      surface2: 'var(--dsw-alias-bg-layer-2, rgba(31,44,59,.8))',
      surfaceHover: 'var(--dsw-alias-bg-layer-2, rgba(40,56,74,.95))',
      text: 'var(--dsw-alias-label-primary, #edf2f7)',
      muted: 'var(--dsw-alias-label-secondary, #a7b5c4)',
accent: 'var(--dsw-alias-brand-primary, #7d9fc4)',
accent2: '#89b8b0',
      border: 'var(--dsw-alias-border-l1, rgba(138,163,190,.24))',
      borderStrong: 'var(--dsw-alias-border-l2, rgba(138,163,190,.4))',
      shadow: 'rgba(0,0,0,.32)',
glow1: 'rgba(96,132,170,.14)',
glow2: 'rgba(105,167,153,.09)',
chip: 'rgba(125,159,196,.09)',
    };

    const THEMES = [
      { id: 'auto', zh: '跟随 DSH', en: 'Match DSH', swatches: ['#5d8df0', '#6bd5bd'], vars: null },
      { id: 'graphite', zh: '石墨蓝', en: 'Graphite blue', swatches: ['#6db8ff', '#7be6ce'], vars: {
        bg: '#0a1420', surface: 'rgba(17,30,45,.82)', surface2: 'rgba(24,42,61,.78)', surfaceHover: 'rgba(30,52,76,.9)', text: '#ecf4fc', muted: '#9ab1c9', accent: '#6db8ff', accent2: '#7be6ce', border: 'rgba(128,177,224,.22)', borderStrong: 'rgba(128,177,224,.4)', shadow: 'rgba(0,0,0,.35)', glow1: 'rgba(57,136,255,.28)', glow2: 'rgba(58,220,180,.2)', chip: 'rgba(109,184,255,.12)' } },
      { id: 'paper', zh: '纸感暖光', en: 'Warm paper', swatches: ['#a7562b', '#27736b'], vars: {
        bg: '#f7f1e6', surface: 'rgba(255,251,241,.86)', surface2: 'rgba(244,234,217,.8)', surfaceHover: 'rgba(255,255,255,.95)', text: '#2c241b', muted: '#736555', accent: '#a7562b', accent2: '#27736b', border: 'rgba(92,67,39,.17)', borderStrong: 'rgba(92,67,39,.32)', shadow: 'rgba(83,59,35,.13)', glow1: 'rgba(214,139,82,.24)', glow2: 'rgba(82,162,146,.18)', chip: 'rgba(167,86,43,.1)' } },
      { id: 'forest', zh: '森野青岚', en: 'Forest mist', swatches: ['#78e0ad', '#f4d58d'], vars: {
        bg: '#091711', surface: 'rgba(15,37,29,.82)', surface2: 'rgba(23,52,41,.8)', surfaceHover: 'rgba(29,65,51,.92)', text: '#eaf8ef', muted: '#95bba8', accent: '#78e0ad', accent2: '#f4d58d', border: 'rgba(129,200,167,.22)', borderStrong: 'rgba(129,200,167,.4)', shadow: 'rgba(0,0,0,.3)', glow1: 'rgba(63,189,131,.22)', glow2: 'rgba(239,204,124,.15)', chip: 'rgba(120,224,173,.1)' } },
      { id: 'nebula', zh: '星云暮紫', en: 'Nebula dusk', swatches: ['#c6a2ff', '#ff9fc4'], vars: {
        bg: '#100d1e', surface: 'rgba(28,23,50,.84)', surface2: 'rgba(39,32,69,.8)', surfaceHover: 'rgba(49,40,86,.9)', text: '#f4eeff', muted: '#b5a8d8', accent: '#c6a2ff', accent2: '#ff9fc4', border: 'rgba(182,158,240,.23)', borderStrong: 'rgba(182,158,240,.42)', shadow: 'rgba(0,0,0,.35)', glow1: 'rgba(149,96,255,.25)', glow2: 'rgba(255,122,182,.18)', chip: 'rgba(198,162,255,.11)' } },
      { id: 'sakura', zh: '樱霞晨光', en: 'Sakura dawn', swatches: ['#d24877', '#7a66c9'], vars: {
        bg: '#fff5f7', surface: 'rgba(255,248,250,.9)', surface2: 'rgba(255,233,241,.8)', surfaceHover: '#fffafb', text: '#3c2530', muted: '#866777', accent: '#d24877', accent2: '#7a66c9', border: 'rgba(150,83,110,.18)', borderStrong: 'rgba(150,83,110,.34)', shadow: 'rgba(105,52,76,.12)', glow1: 'rgba(241,142,173,.3)', glow2: 'rgba(140,113,225,.2)', chip: 'rgba(210,72,119,.1)' } },
    ];

    const NOTE_COLORS = [
      { id: 'sun', zh: '暖阳黄', en: 'Sun', hex: '#f4d35e' },
      { id: 'mint', zh: '薄荷绿', en: 'Mint', hex: '#65d8ae' },
      { id: 'sky', zh: '晴空蓝', en: 'Sky', hex: '#73c4ff' },
      { id: 'rose', zh: '蔷薇粉', en: 'Rose', hex: '#ff8eaa' },
      { id: 'violet', zh: '紫藤紫', en: 'Violet', hex: '#c0a2ff' },
    ];

    function readInitialMode() {
      try { return window.localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
    }

    function readStored(key, fallback) {
      try { const value = window.localStorage.getItem(key); return value === null ? fallback : value; } catch { return fallback; }
    }

function prefersReducedMotion() { return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function writeStored(key, value) {
try { window.localStorage.setItem(key, value); } catch { /* storage is optional */ }
}

function readActivity() {
try {
const parsed = JSON.parse(window.localStorage.getItem(ACTIVITY_KEY) || '[]');
return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.detail === 'string').slice(0, 80) : [];
} catch { return []; }
}

    function readNotes() {
      try {
        const parsed = JSON.parse(window.localStorage.getItem(NOTES_KEY) || '[]');
        return Array.isArray(parsed) ? parsed.filter(note => note && typeof note.quote === 'string').slice(0, 80) : [];
      } catch { return []; }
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
          writeStored(STORAGE_KEY, next ? '1' : '0');
          for (const listener of [...listeners]) listener();
        },
      };
    }

    function rgba(hex, alpha) {
      const clean = /^#[0-9a-f]{6}$/i.test(String(hex)) ? hex.slice(1) : 'f4d35e';
      const r = parseInt(clean.slice(0, 2), 16), g = parseInt(clean.slice(2, 4), 16), b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function formatNoteTime(timestamp) {
      try { return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
    }

    const LAUNCHER_STYLE = `
      @keyframes rs-launcher-shine { 0% { transform:translateX(-190%) skewX(-18deg); opacity:0; } 22% { opacity:.72; } 48% { opacity:.38; } 100% { transform:translateX(320%) skewX(-18deg); opacity:0; } }
      @keyframes rs-launcher-breathe { 0%,100% { box-shadow:0 6px 18px rgba(65,96,128,.20), inset 0 1px 0 rgba(255,255,255,.28); } 50% { box-shadow:0 10px 28px rgba(84,126,167,.34), inset 0 1px 0 rgba(255,255,255,.46); } }
      @keyframes rs-launcher-orbit { to { transform:rotate(360deg); } }
      .rs-launcher-v2 { position:relative; isolation:isolate; overflow:hidden; display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:36px; padding:0 18px; border:1px solid transparent; border-radius:999px; color:var(--dsw-alias-label-primary, inherit); background:linear-gradient(135deg, rgba(125,159,196,.17), rgba(137,184,176,.13)) padding-box, linear-gradient(115deg, rgba(125,159,196,.76), rgba(137,184,176,.70), rgba(125,159,196,.80)) border-box; font:inherit; font-size:12.5px; font-weight:650; letter-spacing:.11em; line-height:1; white-space:nowrap; cursor:pointer; animation:rs-launcher-breathe 4.6s ease-in-out infinite; transition:transform .22s ease, filter .22s ease; }
      .rs-launcher-v2::after { content:""; position:absolute; z-index:0; top:-24%; bottom:-24%; left:0; width:38%; min-width:42px; pointer-events:none; background:linear-gradient(100deg, transparent 0%, rgba(255,255,255,.34) 48%, transparent 100%); transform:translateX(-190%) skewX(-18deg); animation:rs-launcher-shine 5.4s cubic-bezier(.45,.05,.55,.95) infinite; }
      .rs-launcher-v2:hover { transform:translateY(-1.5px); filter:saturate(1.08) brightness(1.04); }
      .rs-launcher-v2:active { transform:translateY(0) scale(.975); }
      .rs-launcher-v2:focus-visible { outline:2px solid var(--dsw-alias-brand-primary, #7d9fc4); outline-offset:3px; }
      .rs-launcher-orbit { position:relative; z-index:1; display:inline-block; flex:0 0 20px; width:20px; height:20px; border-radius:50%; border:1px solid rgba(125,159,196,.45); animation:rs-launcher-orbit 7s linear infinite; }
      .rs-launcher-orbit::before { content:""; position:absolute; top:-2px; left:50%; width:5px; height:5px; margin-left:-2.5px; border-radius:50%; background:linear-gradient(135deg, #a8c8e8, #9ad0bf); box-shadow:0 0 8px rgba(137,184,176,.9); }
      .rs-launcher-orbit::after { content:""; position:absolute; inset:4px; border-radius:50%; background:radial-gradient(circle at 38% 35%, rgba(223,239,247,.95), rgba(125,159,196,.55) 55%, rgba(84,139,255,.1)); }
      .rs-launcher-label { position:relative; z-index:1; text-shadow:0 0 12px rgba(125,159,196,.22); }
      @media (prefers-reduced-motion: reduce) { .rs-launcher-v2 { animation:none; transition:none; } .rs-launcher-v2::after { animation:none; opacity:0; } .rs-launcher-orbit { animation:none; } }
    `;

    const STYLE = `
      .rs-launcher { display:inline-flex; align-items:center; gap:6px; min-height:30px; padding:0 10px; border:1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.28)); border-radius:8px; background:transparent; color:var(--dsw-alias-label-primary, inherit); font:inherit; font-size:12px; cursor:pointer; white-space:nowrap; }
      .rs-launcher:hover { background:var(--dsw-alias-bg-layer-2, rgba(127,127,127,.12)); border-color:var(--dsw-alias-brand-primary, #4d8caa); }
      .rs-launcher:focus-visible, .rs-btn:focus-visible, .rs-icon-btn:focus-visible, .rs-theme-option:focus-visible, .rs-swatch:focus-visible, .rs-note-item:focus-visible { outline:2px solid var(--rs-accent, var(--dsw-alias-brand-primary, #4d8caa)); outline-offset:2px; }
      .rs-launcher-dot { display:inline-grid; place-items:center; width:18px; height:18px; border-radius:50%; color:#fff; background:linear-gradient(135deg,var(--dsw-alias-brand-primary, #3f6bc9),#5b9caf); font-size:10px; font-weight:700; }
      .rs-overlay { position:fixed; inset:0; z-index:2147483000; overflow:auto; overscroll-behavior:contain; isolation:isolate; scroll-padding-top:88px; -webkit-font-smoothing:antialiased; text-rendering:optimizeLegibility; -webkit-tap-highlight-color:transparent; color:var(--rs-text, var(--dsw-alias-label-primary, #e9edf2)); background: radial-gradient(72rem 48rem at 8% -8%, var(--rs-glow1, rgba(84,139,255,.2)), transparent 62%), radial-gradient(60rem 44rem at 106% 30%, var(--rs-glow2, rgba(58,220,180,.13)), transparent 60%), var(--rs-bg, var(--dsw-alias-bg-base, #10141a)); transition: background .3s ease, color .3s ease; }
      .rs-overlay::before { content:""; position:absolute; inset:0; z-index:0; pointer-events:none; opacity:.3; background-image: radial-gradient(var(--rs-border, rgba(138,163,190,.24)) .6px, transparent .6px); background-size:18px 18px; -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,.45), transparent 55%); mask-image: linear-gradient(to bottom, rgba(0,0,0,.45), transparent 55%); animation:rs-ambient-grid 26s linear infinite; }
      .rs-overlay::after { content:""; position:fixed; inset:-6%; z-index:0; pointer-events:none; opacity:.72; background:radial-gradient(34rem 26rem at 12% 10%, var(--rs-glow1, rgba(84,139,255,.16)), transparent 64%), radial-gradient(32rem 26rem at 90% 20%, var(--rs-glow2, rgba(58,220,180,.12)), transparent 64%), radial-gradient(circle 20rem at var(--rs-pointer-x, 50vw) var(--rs-pointer-y, 14vh), var(--rs-chip, rgba(109,184,255,.12)), transparent 72%); animation:rs-ambient-drift 26s ease-in-out infinite alternate; }
      .rs-shell { position:relative; z-index:1; max-width:1240px; margin:0 auto; padding:22px clamp(20px,4vw,52px) 54px; }
      @keyframes rs-ambient-drift { 0% { transform:translate3d(-1.2%, -1%, 0) scale(1); } 100% { transform:translate3d(1.2%, 1%, 0) scale(1.035); } }
      @keyframes rs-ambient-grid { 0% { background-position:0 0; } 100% { background-position:18px 18px; } }
      .rs-topbar { position:relative; display:flex; align-items:center; justify-content:space-between; gap:20px; padding-bottom:20px; border-bottom:1px solid var(--rs-border, var(--dsw-alias-border-l1, rgba(127,127,127,.24))); }
      .rs-topbar::after { content:""; position:absolute; left:0; bottom:-1px; width:32%; height:1px; pointer-events:none; background:linear-gradient(90deg, transparent, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), transparent); opacity:.55; animation:rs-topline-drift 11s ease-in-out infinite; }
      .rs-brand { display:flex; align-items:center; gap:12px; }
      .rs-mark { width:40px; height:40px; display:grid; place-items:center; border-radius:13px; color:#fff; background:linear-gradient(135deg,var(--rs-accent, #3f6bc9),var(--rs-accent2, #5b9caf)); box-shadow: 0 8px 24px var(--rs-glow1, rgba(84,139,255,.2)); font-size:18px; font-weight:700; animation:rs-mark-float 7s ease-in-out infinite alternate; }
      .rs-name { font-size:17px; font-weight:680; letter-spacing:.01em; }
      .rs-badge { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--rs-muted, #aab4c0); margin-top:2px; }
      .rs-top-actions { display:flex; align-items:center; gap:9px; position:relative; flex-wrap:wrap; justify-content:flex-end; }
      .rs-btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; border-radius:10px; padding:9px 14px; min-height:38px; font:inherit; font-size:13px; cursor:pointer; border:1px solid var(--rs-border, rgba(127,127,127,.3)); background:var(--rs-surface, transparent); color:var(--rs-text, inherit); transition: background .18s ease, border-color .18s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-btn:hover:not(:disabled) { background:var(--rs-surfaceHover, rgba(127,127,127,.12)); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); }
      .rs-btn:active { transform:translateY(1px); }
      .rs-btn-primary { background:linear-gradient(120deg,var(--rs-accent, #3f6bc9),var(--rs-accent2, #5b9caf),var(--rs-accent, #3f6bc9)); background-size:220% auto; border-color:transparent; color:#fff; box-shadow:inset 0 1px 0 rgba(255,255,255,.2), 0 10px 24px var(--rs-glow1, rgba(84,139,255,.2)); font-weight:600; animation:rs-title-flow 8s ease-in-out infinite alternate; }
      .rs-btn-primary:hover:not(:disabled) { filter:brightness(1.06); box-shadow:inset 0 1px 0 rgba(255,255,255,.25), 0 14px 30px var(--rs-glow1, rgba(84,139,255,.28)); }
      .rs-palette-btn { position:relative; }
      .rs-palette-dot { width:14px; height:14px; border-radius:50%; background:linear-gradient(135deg,var(--rs-accent, #6db8ff),var(--rs-accent2, #7be6ce)); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.1)); transition:transform .2s ease, box-shadow .2s ease; }
      .rs-palette-btn:hover .rs-palette-dot { transform:scale(1.06); box-shadow:0 0 0 4px var(--rs-chip, rgba(109,184,255,.12)), 0 0 16px var(--rs-glow1, rgba(84,139,255,.24)); }
      .rs-palette-panel { position:absolute; top:48px; right:0; z-index:30; width:min(360px, calc(100vw - 32px)); padding:17px; border-radius:16px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); background:var(--rs-surface, rgba(20,28,38,.97)); box-shadow:0 24px 64px var(--rs-shadow, rgba(0,0,0,.35)); backdrop-filter: blur(18px); overflow:hidden; transform-origin:top right; transition:border-color .2s ease, box-shadow .2s ease; animation:rs-palette-in .22s ease backwards; }
      .rs-palette-panel:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 24px 64px var(--rs-shadow, rgba(0,0,0,.35)), 0 0 26px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-palette-panel::before { content:""; position:absolute; top:0; left:14%; right:14%; height:1px; pointer-events:none; background:linear-gradient(90deg, transparent, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), transparent); opacity:.8; }
      @keyframes rs-palette-in { from { opacity:0; transform:translateY(-8px) scale(.98); } to { opacity:1; transform:translateY(0) scale(1); } }
      .rs-palette-title { display:flex; align-items:center; justify-content:space-between; width:fit-content; max-width:100%; margin:0 0 3px; font-size:14px; font-weight:650; background:linear-gradient(115deg, var(--rs-text, #edf2f7), var(--rs-accent, #6db8ff) 62%, var(--rs-accent2, #7be6ce)); background-size:200% auto; -webkit-background-clip:text; background-clip:text; color:transparent; animation:rs-title-flow 9s ease-in-out infinite alternate; }
      .rs-palette-sub { margin:0 0 13px; font-size:11px; line-height:1.6; color:var(--rs-muted, #aab4c0); }
      .rs-quicknav-panel { width:min(470px, calc(100vw - 32px)); max-height:min(76vh, 640px); overflow:auto; }
      .rs-quicknav-shortcuts { display:flex; flex-wrap:wrap; gap:6px 12px; margin-top:10px; padding-top:8px; border-top:1px dashed var(--rs-border, rgba(127,127,127,.22)); color:var(--rs-muted, #aab4c0); font-size:9px; }
      .rs-quicknav-shortcuts span { display:inline-flex; align-items:center; gap:4px; }
      .rs-quicknav-shortcuts kbd { padding:1px 4px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:4px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font:inherit; line-height:1.35; }
      .rs-footer-shortcuts { display:inline-flex; align-items:center; gap:5px; cursor:help; transition:color .18s ease; }
      .rs-footer-shortcuts kbd { padding:1px 5px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:4px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font:inherit; line-height:1.35; transition:transform .18s ease, box-shadow .18s ease; }
      .rs-footer-shortcuts:hover { color:var(--rs-accent, #6db8ff); }
      .rs-footer-shortcuts:hover kbd { transform:translateY(-1px); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.12)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.24)); }
      @media (prefers-reduced-motion:reduce) { .rs-footer-shortcuts, .rs-footer-shortcuts kbd { transition:none; } .rs-footer-shortcuts:hover kbd { transform:none; } }
      .rs-shortcut-key { margin-left:5px; padding:1px 4px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:4px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-muted, #aab4c0); font:inherit; font-size:8px; line-height:1.25; letter-spacing:.02em; white-space:nowrap; }
      @media (max-width:420px) { .rs-shortcut-key { display:none; } }
      .rs-quicknav-search { width:100%; box-sizing:border-box; margin-bottom:10px; padding:8px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:9px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:11px; outline:none; transition:border-color .18s ease, box-shadow .18s ease, background .18s ease; }
      .rs-quicknav-search:focus { border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface, var(--rs-bg, transparent)); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.12)), 0 0 18px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-quicknav-recent { margin-bottom:10px; padding-bottom:9px; border-bottom:1px solid var(--rs-border, rgba(127,127,127,.2)); }
      .rs-quicknav-group-title { margin-bottom:5px; color:var(--rs-accent, #6db8ff); font-size:9px; letter-spacing:.08em; text-transform:uppercase; opacity:.85; }
      .rs-quicknav-search-hint { margin-top:8px; line-height:1.55; }
      .rs-quicknav-recent-list { display:flex; flex-wrap:wrap; gap:5px; }
      .rs-quicknav-chip { padding:4px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.08)); color:var(--rs-text, inherit); font:inherit; font-size:10px; line-height:1.5; cursor:pointer; transition:border-color .16s ease, background .16s ease, transform .16s ease, box-shadow .16s ease; }
      .rs-quicknav-chip:hover, .rs-quicknav-chip:focus-visible { border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface2, rgba(127,127,127,.1)); outline:none; transform:translateY(-1px); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-quicknav-list { display:flex; flex-direction:column; gap:5px; }
      .rs-quicknav-record-results { display:flex; flex-direction:column; gap:5px; margin-top:10px; padding-top:9px; border-top:1px solid var(--rs-border, rgba(127,127,127,.2)); }
      .rs-quicknav-item { display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; padding:8px 10px; border:1px solid transparent; border-radius:9px; background:transparent; color:var(--rs-text, inherit); font:inherit; text-align:left; cursor:pointer; transition:background .16s ease, border-color .16s ease, transform .16s ease; }
      .rs-quicknav-item:hover, .rs-quicknav-item:focus-visible, .rs-quicknav-item.is-active { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); outline:none; transform:translateX(2px); }
      .rs-quicknav-item.is-active .rs-quicknav-go { color:var(--rs-accent, #6db8ff); }
      .rs-quicknav-copy { display:flex; flex-direction:column; gap:1px; min-width:0; }
      .rs-quicknav-copy strong { font-size:11px; line-height:1.4; }
      .rs-quicknav-copy span { color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.5; }
      .rs-quicknav-item.is-active { box-shadow:0 4px 18px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-quicknav-go { flex:0 0 auto; color:var(--rs-muted, #aab4c0); transition:transform .18s ease, color .18s ease; }
      .rs-quicknav-item:hover .rs-quicknav-go, .rs-quicknav-item:focus-visible .rs-quicknav-go { transform:translateX(2px); color:var(--rs-accent, #6db8ff); }
      @media (prefers-reduced-motion:reduce) { .rs-quicknav-chip, .rs-quicknav-item, .rs-quicknav-go, .rs-palette-dot, .rs-palette-panel { transition:none; animation:none; } .rs-quicknav-chip:hover, .rs-quicknav-item:hover, .rs-quicknav-item:focus-visible, .rs-palette-btn:hover .rs-palette-dot, .rs-quicknav-item:hover .rs-quicknav-go, .rs-quicknav-item:focus-visible .rs-quicknav-go { transform:none; } }
      .rs-theme-list { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:8px; }
      .rs-theme-option { display:flex; align-items:center; gap:8px; padding:9px 10px; border-radius:10px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); background:transparent; color:var(--rs-text, inherit); font:inherit; font-size:12px; cursor:pointer; text-align:left; transition:background .18s ease, border-color .18s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-theme-option:hover { background:var(--rs-surface2, rgba(127,127,127,.1)); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); transform:translateY(-1px); box-shadow:0 5px 14px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-theme-option[aria-pressed="true"] { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-accent, #6db8ff), 0 6px 18px var(--rs-glow1, rgba(84,139,255,.14)); background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.1)), transparent); }
      .rs-theme-swatches { display:flex; flex:none; transition:transform .18s ease; }
      .rs-theme-option:hover .rs-theme-swatches { transform:translateX(2px); }
      .rs-theme-swatch { width:14px; height:14px; border-radius:50%; border:1px solid rgba(255,255,255,.28); }
      .rs-theme-swatch + .rs-theme-swatch { margin-left:-4px; }
      .rs-color-row { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:13px; padding-top:12px; border-top:1px solid var(--rs-border, rgba(127,127,127,.2)); font-size:12px; color:var(--rs-muted, #aab4c0); }
      .rs-color-picker { display:inline-flex; align-items:center; gap:8px; color:var(--rs-text, inherit); }
      .rs-color-picker input { width:34px; height:28px; padding:0; border:1px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:7px; background:transparent; cursor:pointer; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-color-picker input:hover { transform:scale(1.05); border-color:var(--rs-accent, #6db8ff); box-shadow:0 4px 14px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-color-picker input:focus-visible { outline:2px solid var(--rs-accent, #6db8ff); outline-offset:2px; box-shadow:0 0 0 4px var(--rs-chip, rgba(109,184,255,.12)); }
      @media (prefers-reduced-motion:reduce) { .rs-theme-option:hover, .rs-theme-option:hover .rs-theme-swatches, .rs-color-picker input:hover { transform:none; } }
      .rs-hero { position:relative; isolation:isolate; padding:clamp(34px,5vw,64px) 0 24px; max-width:900px; }
      .rs-hero::before { content:""; position:absolute; z-index:-1; top:50%; right:clamp(-36px, -2vw, 0px); width:clamp(170px, 24vw, 280px); aspect-ratio:1; border-radius:50%; pointer-events:none; transform:translateY(-50%); opacity:.5; background:conic-gradient(from 0deg, transparent 0deg, var(--rs-glow1, rgba(84,139,255,.2)) 62deg, transparent 132deg, var(--rs-glow2, rgba(58,220,180,.16)) 228deg, transparent 312deg); -webkit-mask-image:radial-gradient(circle, transparent 41%, #000 45%, #000 50%, transparent 54%, transparent 68%, #000 72%, #000 75%, transparent 79%); mask-image:radial-gradient(circle, transparent 41%, #000 45%, #000 50%, transparent 54%, transparent 68%, #000 72%, #000 75%, transparent 79%); animation:rs-hero-orbit 26s linear infinite; }
      @keyframes rs-hero-orbit { to { transform:translateY(-50%) rotate(360deg); } }
      .rs-kicker { display:inline-flex; align-items:center; gap:8px; margin:0 0 14px; padding:5px 10px; border-radius:999px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); background:var(--rs-chip, rgba(109,184,255,.1)); font-size:10px; letter-spacing:.13em; color:var(--rs-accent, #7fb8d6); font-weight:650; }
      .rs-title { margin:0; font-size:clamp(30px,4.3vw,56px); line-height:1.1; font-weight:700; letter-spacing:-.022em; background:linear-gradient(115deg,var(--rs-text, #edf2f7) 8%,var(--rs-accent, #7fb8d6) 45%,var(--rs-accent2, #7be6ce) 68%,var(--rs-accent, #7fb8d6)); background-size:230% auto; -webkit-background-clip:text; background-clip:text; color:transparent; width:fit-content; max-width:100%; animation:rs-title-flow 10s ease-in-out infinite alternate; }
      .rs-lead { margin:16px 0 0; max-width:720px; font-size:15px; line-height:1.8; color:var(--rs-muted, #aab4c0); }
      .rs-actions { display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-top:24px; }
      .rs-note { margin-top:20px; padding:12px 14px; border-radius:11px; background:var(--rs-surface, rgba(127,127,127,.08)); border:1px solid var(--rs-border, rgba(127,127,127,.18)); font-size:12px; line-height:1.7; color:var(--rs-muted, #aab4c0); }
      .rs-layout { display:grid; grid-template-columns:minmax(0,1fr) 326px; gap:20px; align-items:start; }
      .rs-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(216px,1fr)); gap:12px; margin-top:18px; }
      .rs-card { position:relative; overflow:hidden; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:14px; padding:16px; background:var(--rs-surface, rgba(127,127,127,.06)); animation:rs-rise .45s ease backwards; transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease; }
      .rs-card::before { content:""; position:absolute; left:0; right:0; top:0; height:2px; background:linear-gradient(90deg,var(--rs-accent, #6db8ff),var(--rs-accent2, #7be6ce)); opacity:.78; }
      .rs-card::after { content:""; position:absolute; inset:0; pointer-events:none; border-radius:inherit; background:linear-gradient(115deg, transparent 18%, rgba(255,255,255,.06) 42%, transparent 60%); background-size:220% 100%; background-position:120% 0; opacity:0; transition:opacity .28s ease, background-position .6s ease; }
      .rs-card:hover { transform:translateY(-4px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 16px 40px var(--rs-glow1, rgba(84,139,255,.18)), 0 12px 30px var(--rs-shadow, rgba(0,0,0,.2)); }
      .rs-card:hover::after { opacity:1; background-position:-50% 0; }
      .rs-card-head { display:flex; align-items:center; gap:9px; font-weight:620; font-size:14px; }
      .rs-card-icon { display:inline-grid; place-items:center; width:28px; height:28px; border-radius:8px; background:var(--rs-chip, rgba(127,127,127,.16)); color:var(--rs-accent, #7fb8d6); font-size:12px; font-weight:700; transition:transform .22s ease, background .22s ease; }
      .rs-card:hover .rs-card-icon { transform:scale(1.08) rotate(-3deg); background:var(--rs-chip, rgba(109,184,255,.16)); }
      .rs-task-board-shell, .rs-idea-board-shell, .rs-gallery-showcase, .rs-figure-panel, .rs-chart-panel { position:relative; overflow:hidden; }
      .rs-task-board-shell::before, .rs-idea-board-shell::before, .rs-gallery-showcase::before, .rs-figure-panel::before, .rs-chart-panel::before { content:""; position:absolute; left:0; right:0; top:0; height:2px; z-index:1; pointer-events:none; background:linear-gradient(90deg, transparent, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), transparent); background-size:200% auto; opacity:.8; animation:rs-title-flow 8s linear infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-task-board-shell::before, .rs-idea-board-shell::before, .rs-gallery-showcase::before, .rs-figure-panel::before, .rs-chart-panel::before { animation:none !important; } }
      .rs-card p { margin:9px 0 0 37px; color:var(--rs-muted, #aab4c0); font-size:12px; line-height:1.65; }
      .rs-card-action { display:block; width:100%; text-align:left; font:inherit; color:inherit; cursor:pointer; }
      .rs-card-action:focus-visible { outline:2px solid var(--rs-accent, #6db8ff); outline-offset:2px; }
      .rs-card-action.is-active { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-accent, #6db8ff), 0 12px 30px var(--rs-shadow, rgba(0,0,0,.2)); }
      .rs-area-panel { margin-top:14px; padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:14px; background:var(--rs-surface, rgba(127,127,127,.06)); transition:border-color .22s ease, box-shadow .22s ease; }
      .rs-area-panel:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-area-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
      .rs-area-head h2 { margin:0; font-size:15px; }
      .rs-area-summary { margin:6px 0 0; color:var(--rs-muted, #aab4c0); font-size:12px; line-height:1.6; }
      .rs-area-status { margin-top:8px; color:var(--rs-muted, #aab4c0); font-size:11px; }
      .rs-loading-status { display:flex; align-items:center; gap:7px; padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; background:linear-gradient(90deg, transparent, var(--rs-chip, rgba(109,184,255,.1)), transparent); background-size:200% 100%; animation:rs-loading-sweep 2.2s linear infinite; }
      .rs-loading-status::before { content:""; flex:0 0 auto; width:7px; height:7px; border-radius:50%; background:var(--rs-accent, #6db8ff); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.12)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.24)); animation:rs-toast-pulse 1.4s ease-in-out infinite; }
      @keyframes rs-loading-sweep { from { background-position:200% 0; } to { background-position:-200% 0; } }
      @media (prefers-reduced-motion:reduce) { .rs-loading-status::before { animation:none !important; } }
      .rs-area-metrics { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
      .rs-area-metric { display:inline-flex; align-items:baseline; gap:5px; padding:4px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-area-metric b { color:var(--rs-text, inherit); font-size:12px; }
      .rs-area-body { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:10px; }
      @media (max-width:720px) { .rs-area-body { grid-template-columns:1fr; } }
      .rs-area-body h3 { margin:0 0 4px; font-size:11px; }
      .rs-area-body ul { margin:0; padding-left:18px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.65; }
      .rs-area-tools { display:flex; flex-wrap:wrap; gap:4px; }
      .rs-area-tools code { padding:3px 5px; border-radius:5px; background:var(--rs-chip, rgba(127,127,127,.14)); color:var(--rs-accent, #6db8ff); font-size:9px; }
      .rs-area-example { margin-top:10px; padding:9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; background:var(--rs-chip, rgba(127,127,127,.1)); color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.6; }
      .rs-area-example code { display:block; margin-top:4px; color:var(--rs-text, inherit); font-family:inherit; }
      .rs-area-actions { display:flex; flex-wrap:wrap; gap:7px; margin-top:10px; }
      .rs-viewtabs { flex-wrap:wrap; }
      .rs-area-page { display:flex; flex-direction:column; gap:14px; animation:rs-rise .35s ease both; }
      .rs-area-page-head { position:relative; isolation:isolate; overflow:hidden; display:flex; flex-wrap:wrap; justify-content:space-between; gap:16px; padding:22px 24px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:18px; background:linear-gradient(125deg, var(--rs-surface, rgba(127,127,127,.06)), var(--rs-chip, rgba(109,184,255,.07)) 58%, var(--rs-surface, rgba(127,127,127,.04))); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); }
      .rs-area-page-head::before { content:""; position:absolute; z-index:-1; right:-60px; top:-84px; width:250px; height:250px; border-radius:50%; pointer-events:none; opacity:.55; background:radial-gradient(circle, var(--rs-glow1, rgba(84,139,255,.2)), transparent 68%); animation:rs-head-aura 9s ease-in-out infinite alternate; }
      @keyframes rs-head-aura { from { transform:translate3d(0,0,0) scale(1); opacity:.38; } to { transform:translate3d(-14px,10px,0) scale(1.08); opacity:.65; } }
      @media (prefers-reduced-motion:reduce) { .rs-area-page-head::before { animation:none !important; } }
      .rs-area-page-head h1 { position:relative; margin:0 0 6px; padding-bottom:8px; font-size:28px; line-height:1.2; background:linear-gradient(115deg, var(--rs-text, #edf2f7) 8%, var(--rs-accent, #6db8ff) 58%, var(--rs-accent2, #7be6ce) 82%, var(--rs-accent, #6db8ff)); background-size:230% auto; -webkit-background-clip:text; background-clip:text; color:transparent; width:fit-content; max-width:100%; animation:rs-title-flow 12s ease-in-out infinite alternate; }
      .rs-area-page-head h1::after { content:""; position:absolute; left:0; bottom:0; width:38px; height:2px; border-radius:999px; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); box-shadow:0 0 14px var(--rs-glow1, rgba(84,139,255,.22)); animation:rs-headline-underline 5s ease-in-out infinite alternate; }
      @keyframes rs-headline-underline { from { width:34px; opacity:.65; } to { width:72px; opacity:1; } }
      @media (prefers-reduced-motion:reduce) { .rs-area-page-head h1::after { animation:none !important; } }
      .rs-area-page-lead { margin:0; max-width:760px; color:var(--rs-muted, #aab4c0); font-size:12px; line-height:1.75; }
      .rs-area-stats { display:flex; flex-wrap:wrap; gap:6px; margin-top:12px; }
      .rs-area-stat { display:inline-flex; align-items:baseline; gap:5px; padding:5px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; color:var(--rs-muted, #aab4c0); font-size:10px; transition:border-color .18s ease, background .18s ease, box-shadow .18s ease; }
      .rs-area-stat:hover { border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:0 4px 14px var(--rs-glow1, rgba(84,139,255,.09)); }
      .rs-area-stat b { color:var(--rs-text, inherit); font-size:13px; }
      .rs-area-page-note { padding:10px 12px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:10px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.6; }
      .rs-module-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:12px; align-items:start; }
      .rs-module-card { padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:14px; background:var(--rs-surface, rgba(127,127,127,.06)); min-width:0; animation:rs-rise .4s ease backwards; }
      .rs-module-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; }
      .rs-module-head h3 { margin:0; font-size:14px; }
      .rs-module-count { padding:2px 8px; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); color:var(--rs-accent, #6db8ff); font-size:10px; }
      .rs-module-hint { margin-top:8px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.65; }
      .rs-entity-list { display:flex; flex-direction:column; gap:7px; max-height:330px; overflow:auto; }
      .rs-entity { padding:8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; background:var(--rs-bg, rgba(127,127,127,.05)); transition:transform .18s ease, border-color .18s ease, background .18s ease, box-shadow .18s ease; }
      .rs-entity:hover { transform:translateY(-1px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); background:var(--rs-surfaceHover, rgba(127,127,127,.1)); box-shadow:0 6px 16px var(--rs-glow1, rgba(84,139,255,.07)); }
      .rs-entity.rs-evidence { border-left-width:3px; --rs-evidence-accent:var(--rs-muted, #aab4c0); border-left-color:var(--rs-evidence-accent); }
      .rs-evidence.is-supporting { --rs-evidence-accent:#6fc69d; }
      .rs-evidence.is-contradicting { --rs-evidence-accent:#e37272; }
      .rs-evidence.is-neutral { --rs-evidence-accent:#8fb8d8; }
      .rs-evidence.is-unclear { --rs-evidence-accent:#f0b35e; }
      .rs-evidence.rs-entity:hover { border-left-color:var(--rs-evidence-accent); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-evidence.is-ai-distilled .rs-entity-meta { font-style:italic; }
      .rs-evidence.is-verified { background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.1)), transparent 78%); }
      .rs-evidence.is-verified .rs-entity-meta { color:var(--rs-accent2, #7be6ce); }
      .rs-claim { border-left-width:3px; }
      .rs-claim.is-hypothesis { border-left-style:dashed; border-left-color:var(--rs-muted, #aab4c0); }
      .rs-claim.is-supported { border-left-color:#6fc69d; }
      .rs-claim.is-contested { border-left-color:#f0b35e; }
      .rs-claim.is-refuted { border-left-color:#e37272; }
      .rs-claim.is-hypothesis:hover { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-claim.is-supported:hover { border-left-color:#6fc69d; }
      .rs-claim.is-contested:hover { border-left-color:#f0b35e; }
      .rs-claim.is-refuted:hover { border-left-color:#e37272; }
      .rs-claim.has-conflict { background:linear-gradient(120deg, rgba(240,179,94,.08), transparent 78%); }
      .rs-claim.is-supported .rs-entity-meta { color:#6fc69d; }
      .rs-claim.is-contested .rs-entity-meta { color:#f0b35e; }
      .rs-claim.is-refuted .rs-entity-meta { color:#e37272; }
      .rs-claim.has-no-evidence { border-left-style:dashed; }
      .rs-protocol, .rs-repro, .rs-design, .rs-experiment { border-left-width:3px; }
      .rs-protocol-draft, .rs-design-draft, .rs-repro-planning, .rs-experiment-planned { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-protocol-active, .rs-design-active, .rs-repro-in_progress, .rs-experiment-running { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-protocol-completed, .rs-design-completed, .rs-repro-completed, .rs-experiment-completed { border-left-color:#6fc69d; }
      .rs-repro-failed, .rs-experiment-failed { border-left-color:#e37272; }
      .rs-protocol-archived, .rs-design-archived, .rs-repro-abandoned, .rs-experiment-abandoned { border-left-color:var(--rs-borderStrong, rgba(127,127,127,.4)); border-left-style:dashed; }
      .rs-protocol-active .rs-entity-meta, .rs-design-active .rs-entity-meta, .rs-repro-in_progress .rs-entity-meta, .rs-experiment-running .rs-entity-meta { color:var(--rs-accent, #6db8ff); }
      .rs-protocol-completed .rs-entity-meta, .rs-design-completed .rs-entity-meta, .rs-repro-completed .rs-entity-meta, .rs-experiment-completed .rs-entity-meta { color:#6fc69d; }
      .rs-repro-failed .rs-entity-meta, .rs-experiment-failed .rs-entity-meta { color:#e37272; }
      .rs-design { position:relative; overflow:hidden; padding-bottom:12px; }
      .rs-design::after { content:""; position:absolute; left:0; bottom:0; width:var(--rs-design-progress, 0%); height:3px; max-width:100%; pointer-events:none; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 0 12px var(--rs-glow1, rgba(84,139,255,.18)); transition:width .35s ease; animation:rs-title-flow 6s linear infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-design::after { animation:none !important; transition:none !important; } }
      .rs-project { border-left-width:3px; }
      .rs-project-planning { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-project-active { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-project-paused { border-left-color:#f0b35e; }
      .rs-project-completed { border-left-color:#6fc69d; }
      .rs-project-archived { border-left-color:var(--rs-borderStrong, rgba(127,127,127,.4)); border-left-style:dashed; }
      .rs-project-active .rs-entity-meta { color:var(--rs-accent, #6db8ff); }
      .rs-project-paused .rs-entity-meta { color:#f0b35e; }
      .rs-project-completed .rs-entity-meta { color:#6fc69d; }
      .rs-proposal { border-left-width:3px; }
      .rs-proposal-idea, .rs-proposal-draft { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-proposal-internal_review { border-left-color:#f0b35e; }
      .rs-proposal-submitted { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-proposal-funded { border-left-color:#6fc69d; }
      .rs-proposal-rejected { border-left-color:#e37272; }
      .rs-proposal-archived { border-left-color:var(--rs-borderStrong, rgba(127,127,127,.4)); border-left-style:dashed; }
      .rs-proposal-internal_review .rs-entity-meta { color:#f0b35e; }
      .rs-proposal-submitted .rs-entity-meta { color:var(--rs-accent, #6db8ff); }
      .rs-proposal-funded .rs-entity-meta { color:#6fc69d; }
      .rs-proposal-rejected .rs-entity-meta { color:#e37272; }
      .rs-entity.rs-proposal-idea:hover, .rs-entity.rs-proposal-draft:hover { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-entity.rs-proposal-internal_review:hover { border-left-color:#f0b35e; }
      .rs-entity.rs-proposal-submitted:hover { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-entity.rs-proposal-funded:hover { border-left-color:#6fc69d; }
      .rs-entity.rs-proposal-rejected:hover { border-left-color:#e37272; }
      .rs-entity.rs-proposal-archived:hover { border-left-color:var(--rs-borderStrong, rgba(127,127,127,.4)); }
      .rs-manuscript { border-left-width:3px; }
      .rs-manuscript-draft { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-manuscript-revising { border-left-color:#f0b35e; }
      .rs-manuscript-in_review { border-left-color:#57c7d4; }
      .rs-manuscript-submitted { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-manuscript-accepted { border-left-color:#6fc69d; }
      .rs-manuscript-published { border-left-color:var(--rs-accent2, #7be6ce); }
      .rs-manuscript-archived { border-left-color:var(--rs-borderStrong, rgba(127,127,127,.4)); border-left-style:dashed; }
      .rs-manuscript-revising .rs-entity-meta { color:#f0b35e; }
      .rs-manuscript-in_review .rs-entity-meta { color:#57c7d4; }
      .rs-manuscript-submitted .rs-entity-meta { color:var(--rs-accent, #6db8ff); }
      .rs-manuscript-accepted .rs-entity-meta, .rs-manuscript-published .rs-entity-meta { color:#6fc69d; }
      .rs-manuscript.rs-entity.rs-manuscript-draft:hover { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-manuscript.rs-entity.rs-manuscript-revising:hover { border-left-color:#f0b35e; }
      .rs-manuscript.rs-entity.rs-manuscript-in_review:hover { border-left-color:#57c7d4; }
      .rs-manuscript.rs-entity.rs-manuscript-submitted:hover { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-manuscript.rs-entity.rs-manuscript-accepted:hover { border-left-color:#6fc69d; }
      .rs-manuscript.rs-entity.rs-manuscript-published:hover { border-left-color:var(--rs-accent2, #7be6ce); }
      .rs-manuscript.rs-entity.rs-manuscript-archived:hover { border-left-color:var(--rs-borderStrong, rgba(127,127,127,.4)); }
      .rs-entity.rs-deadline-overdue { border-left:3px solid #e37272; background:linear-gradient(120deg, rgba(227,114,114,.09), transparent 78%); }
      .rs-entity.rs-deadline-today { border-left:3px solid #f0b35e; background:linear-gradient(120deg, rgba(240,179,94,.1), transparent 78%); }
      .rs-entity.rs-deadline-soon { border-left:3px solid #f0b35e; }
      .rs-entity.rs-deadline-overdue .rs-entity-meta { color:#ff9e9e; }
      .rs-entity.rs-deadline-today .rs-entity-meta, .rs-entity.rs-deadline-soon .rs-entity-meta { color:#ffd28f; }
      .rs-submission-chip { border-left-width:3px; }
      .rs-submission-preparing, .rs-submission-ready { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-submission-submitted { border-left-color:var(--rs-accent, #6db8ff); color:var(--rs-accent, #6db8ff); }
      .rs-submission-accepted { border-left-color:#6fc69d; color:#6fc69d; }
      .rs-submission-rejected, .rs-submission-withdrawn { border-left-color:#e37272; color:#ff9e9e; }
      .rs-submission-revise { border-left-color:#f0b35e; color:#f0b35e; }
      .rs-entity.rs-submission { border-left-width:3px; }
      .rs-entity.rs-submission-preparing:hover, .rs-entity.rs-submission-ready:hover { border-left-color:var(--rs-muted, #aab4c0); }
      .rs-entity.rs-submission-submitted:hover { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-entity.rs-submission-accepted:hover { border-left-color:#6fc69d; }
      .rs-entity.rs-submission-rejected:hover, .rs-entity.rs-submission-withdrawn:hover { border-left-color:#e37272; }
      .rs-entity.rs-submission-revise:hover { border-left-color:#f0b35e; }
      .rs-chip-btn.rs-deadline-overdue { border-color:#e37272; background:rgba(227,114,114,.08); color:#ff9e9e; }
      .rs-chip-btn.rs-deadline-today { border-color:#f0b35e; background:rgba(240,179,94,.1); color:#ffd28f; }
      .rs-chip-btn.rs-deadline-soon { border-color:#f0b35e; color:#ffd28f; }
      .rs-report-actions .rs-btn:not(.rs-btn-primary) { border-left-width:3px; }
      .rs-report-actions .rs-btn:nth-of-type(1) { border-left-color:#6db8ff; }
      .rs-report-actions .rs-btn:nth-of-type(2) { border-left-color:#b69cff; }
      .rs-report-actions .rs-btn:nth-of-type(3) { border-left-color:#f0b35e; }
      .rs-report-actions .rs-btn:nth-of-type(4) { border-left-color:#57c7d4; }
      .rs-report-actions .rs-btn:nth-of-type(5) { border-left-color:#f28ab2; }
      .rs-report-detail { --rs-report-accent:var(--rs-accent, #6db8ff); border-left:3px solid var(--rs-report-accent); }
      .rs-report-weekly { --rs-report-accent:#6db8ff; }
      .rs-report-group_meeting { --rs-report-accent:#b69cff; }
      .rs-report-poster { --rs-report-accent:#f0b35e; }
      .rs-report-slides { --rs-report-accent:#57c7d4; }
      .rs-report-defense { --rs-report-accent:#f28ab2; }
      .rs-entity.rs-report-card { border-left-width:3px; border-left-color:var(--rs-report-accent, var(--rs-accent, #6db8ff)); }
      .rs-report-card:hover { border-left-color:var(--rs-report-accent, var(--rs-accent, #6db8ff)); }
      .rs-entity-title { color:var(--rs-text, inherit); font-size:12px; font-weight:600; line-height:1.45; overflow-wrap:anywhere; }
      .rs-entity-meta, .rs-entity-notes { margin-top:3px; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.6; overflow-wrap:anywhere; white-space:pre-line; }
      .rs-entity-empty { padding:10px; border:1px dashed var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.7; }
      .rs-entity-actions { display:flex; flex-wrap:wrap; gap:6px; margin-top:7px; }
      .rs-chip-btn { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:7px; background:transparent; color:var(--rs-accent, #6db8ff); font:inherit; font-size:9px; padding:4px 7px; cursor:pointer; transition:color .18s ease, background .18s ease, border-color .18s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-chip-btn:hover { background:var(--rs-chip, rgba(127,127,127,.14)); border-color:var(--rs-accent, #6db8ff); transform:translateY(-1px); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-reader-links { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
      .rs-reader-font { display:inline-flex; align-items:center; gap:4px; padding:2px 5px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-reader-font button { border:none; background:transparent; color:var(--rs-accent, #6db8ff); font:inherit; font-size:11px; font-weight:600; cursor:pointer; padding:3px 5px; border-radius:5px; }
      .rs-reader-font button:hover:not(:disabled) { background:var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-reader-font button:disabled { opacity:.4; cursor:default; }
      .rs-reader-font b { min-width:18px; text-align:center; color:var(--rs-text, inherit); font-size:11px; }
      .rs-chip-link { display:inline-flex; align-items:center; gap:3px; padding:4px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:7px; background:transparent; color:var(--rs-accent, #6db8ff); font:inherit; font-size:9px; line-height:1.4; text-decoration:none; transition:color .2s ease, background .2s ease, border-color .2s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-chip-link:hover { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); transform:translateY(-1px); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-overlay :is(button, a, summary, [role="button"]):focus-visible { outline:2px solid var(--rs-accent, #6db8ff) !important; outline-offset:2px !important; box-shadow:0 0 0 4px var(--rs-chip, rgba(109,184,255,.12)), 0 0 22px var(--rs-glow1, rgba(84,139,255,.16)); }
      .rs-overlay :is(input, textarea, select):focus-visible { outline:2px solid var(--rs-accent, #6db8ff) !important; outline-offset:2px !important; }
      .rs-skip-link { position:fixed; top:-70px; left:12px; z-index:2147483647; padding:8px 12px; border:1px solid var(--rs-accent, #6db8ff); border-radius:8px; background:var(--rs-surface, #18202b); color:var(--rs-text, #edf2f7); box-shadow:0 8px 24px var(--rs-shadow, rgba(0,0,0,.3)); font-size:12px; text-decoration:none; transition:top .18s ease; }
      .rs-skip-link:focus { top:12px; outline:2px solid var(--rs-accent, #6db8ff); outline-offset:2px; }
      .rs-overlay main:focus-visible { outline:2px solid var(--rs-accent, #6db8ff); outline-offset:-2px; }
      .rs-idea-board-shell { padding:18px 20px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:18px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); }
      .rs-task-board-shell:focus-within, .rs-idea-board-shell:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 18px 44px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-idea-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); align-items:start; gap:12px; margin-top:14px; }
      .rs-idea-card { min-width:0; padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:14px; background:var(--rs-bg, rgba(127,127,127,.05)); transition:transform .18s ease, box-shadow .18s ease; }
      .rs-idea-card:hover { transform:translateY(-2px); box-shadow:0 10px 28px var(--rs-shadow, rgba(0,0,0,.16)); }
      .rs-idea-card:focus-within { box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 10px 28px var(--rs-glow1, rgba(84,139,255,.16)); }
      @media (prefers-reduced-motion:reduce) { .rs-idea-card:hover { transform:none; } }
      .rs-idea-card-seed { border-left:3px solid var(--rs-accent, #6db8ff); }
      .rs-idea-card-exploring { border-left:3px solid #57c7d4; }
      .rs-idea-card-validated { border-left:3px solid #6fc69d; }
      .rs-idea-card-parked { border-left:3px solid #f0b35e; }
      .rs-idea-card-rejected { border-left:3px solid #e37272; }
      .rs-idea-top { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; }
      .rs-idea-top-actions { display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:6px; }
      .rs-idea-score-link { padding:2px 7px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; background:transparent; color:var(--rs-accent, #7d9fc4); font:inherit; font-size:9px; cursor:pointer; transition:opacity .16s ease, border-color .16s ease, background .16s ease, transform .16s ease, box-shadow .16s ease; }
      .rs-idea-score-link:hover:not(:disabled) { border-color:var(--rs-accent, #7d9fc4); background:var(--rs-chip, rgba(109,184,255,.1)); transform:translateY(-1px); box-shadow:0 4px 10px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-idea-score-link:disabled { opacity:.5; cursor:wait; }
      @media (prefers-reduced-motion:reduce) { .rs-idea-score-link:hover:not(:disabled) { transform:none; } }
      .rs-idea-status { padding:2px 7px; border:1px solid transparent; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font:inherit; font-size:9px; line-height:1.5; letter-spacing:.04em; text-transform:uppercase; cursor:pointer; transition:border-color .16s ease, box-shadow .16s ease, background .16s ease; }
      .rs-idea-status:hover, .rs-idea-status:focus-visible { border-color:currentColor; box-shadow:0 0 10px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-idea-status.is-active { border-color:currentColor; box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.08)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.16)); }
      .rs-idea-status-exploring { background:rgba(87,199,212,.13); color:#57c7d4; }
      .rs-idea-status-validated { background:rgba(111,198,157,.14); color:#6fc69d; }
      .rs-idea-status-parked { background:rgba(240,179,94,.13); color:#f0b35e; }
      .rs-idea-status-rejected { background:rgba(227,114,114,.14); color:#ff9e9e; }
      @media (prefers-reduced-motion:reduce) { .rs-idea-status { transition:none; } }
      .rs-idea-score { color:var(--rs-text, inherit); font-size:11px; font-weight:600; }
      .rs-idea-score-high { color:#6fc69d; }
      .rs-idea-score-mid { color:var(--rs-accent, #6db8ff); }
      .rs-idea-score-low { color:#f0b35e; }
      .rs-idea-card h3 { margin:9px 0 4px; font-size:14px; line-height:1.4; overflow-wrap:anywhere; transition:color .2s ease; }
      .rs-idea-card:hover h3 { color:var(--rs-accent, #6db8ff); }
      .rs-idea-question { margin:0; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.6; overflow-wrap:anywhere; }
      .rs-idea-project { display:inline-flex; align-items:center; max-width:100%; margin:5px 0 6px; padding:2px 7px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.1)); color:var(--rs-accent2, #7be6ce); font:inherit; font-size:9px; line-height:1.5; overflow-wrap:anywhere; cursor:pointer; transition:border-color .16s ease, box-shadow .16s ease; }
      .rs-idea-project:hover { border-color:var(--rs-accent2, #7be6ce); box-shadow:0 0 10px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-idea-project.is-active { border-color:var(--rs-accent2, #7be6ce); background:var(--rs-chip, rgba(123,230,206,.12)); box-shadow:0 0 0 2px var(--rs-chip, rgba(123,230,206,.08)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.16)); }
      .rs-idea-score-track { height:6px; margin-top:10px; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); overflow:hidden; }
      .rs-idea-score-fill { position:relative; height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7fd3c2), var(--rs-accent, #6db8ff)); background-size:200% auto; transition:width .32s ease; animation:rs-title-flow 5s linear infinite; }
      .rs-idea-score-fill::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(100deg, transparent 20%, rgba(255,255,255,.3) 46%, transparent 68%); transform:translateX(-120%); animation:rs-bar-shimmer 5s ease-in-out infinite; }
      .rs-idea-metrics { display:flex; flex-direction:column; gap:5px; margin-top:10px; }
      .rs-idea-metric { display:grid; grid-template-columns:64px 1fr 18px; align-items:center; gap:6px; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-idea-metric-track { height:5px; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); overflow:hidden; }
      .rs-idea-metric-fill { height:100%; border-radius:inherit; background:linear-gradient(90deg, #b69cff, var(--rs-accent2, #7be6ce)); box-shadow:0 0 10px rgba(182,156,255,.18); transition:width .32s ease; }
      .rs-idea-metric b { text-align:right; color:var(--rs-text, inherit); font-variant-numeric:tabular-nums; }
      .rs-idea-recommend { display:inline-block; margin-top:10px; padding-left:6px; border-left:2px solid currentColor; color:var(--rs-accent, #6db8ff); font-size:10px; line-height:1.5; }
      .rs-idea-recommend-prioritize { color:#6fc69d; }
      .rs-idea-recommend-explore { color:#57c7d4; }
      .rs-idea-recommend-park { color:#f0b35e; }
      .rs-idea-recommend-park-or-de-risk { color:#ff9e9e; }
      .rs-idea-tags { display:flex; flex-wrap:wrap; gap:5px; margin-top:9px; }
      .rs-idea-tags .rs-idea-tag { padding:2px 6px; border:1px solid transparent; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); color:var(--rs-muted, #aab4c0); font:inherit; font-size:9px; line-height:1.45; cursor:pointer; transition:background .16s ease, color .16s ease, box-shadow .16s ease, border-color .16s ease; }
      .rs-idea-tags .rs-idea-tag:hover, .rs-idea-tags .rs-idea-tag:focus-visible { color:var(--rs-accent, #6db8ff); background:var(--rs-surfaceHover, rgba(127,127,127,.14)); border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 10px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-idea-tags .rs-idea-tag.is-active { color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.12)); border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 12px var(--rs-glow1, rgba(84,139,255,.16)); }
      .rs-idea-composer { margin-top:12px; padding:12px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:12px; background:var(--rs-bg, rgba(127,127,127,.05)); transition:border-color .2s ease, box-shadow .2s ease; }
      .rs-idea-score-panel { border-left:3px solid var(--rs-accent, #6db8ff); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), var(--rs-bg, rgba(127,127,127,.05)) 78%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.07)); animation:rs-rise .28s ease backwards; }
      .rs-idea-score-panel .rs-idea-composer-title { color:var(--rs-accent, #6db8ff); }
      .rs-idea-composer-title { margin-bottom:8px; color:var(--rs-text, inherit); font-size:11px; font-weight:600; }
      .rs-idea-composer-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; align-items:end; }
      .rs-idea-composer-grid .rs-task-field-title { grid-column:1 / -1; }
      .rs-idea-composer-grid .rs-task-add-btn { grid-column:1 / -1; justify-self:start; }
      .rs-idea-composer-actions { grid-column:1 / -1; display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
      .rs-idea-advanced { border:1px dashed var(--rs-border, rgba(127,127,127,.24)); border-radius:10px; padding:8px 10px; background:var(--rs-surface, rgba(127,127,127,.035)); }
      .rs-idea-advanced > summary { cursor:pointer; color:var(--rs-muted, #aab4c0); font-size:10px; font-weight:700; transition:color .16s ease; }
      .rs-idea-advanced > summary:hover, .rs-idea-advanced[open] > summary { color:var(--rs-accent, #6db8ff); }
      .rs-idea-score-grid { display:grid; grid-template-columns:minmax(170px,1.5fr) repeat(5, minmax(78px, .55fr)); gap:8px; align-items:end; }
      .rs-idea-score-grid .rs-idea-rationale-field { grid-column:1 / -2; }
      .rs-idea-score-grid .rs-task-add-btn { align-self:end; white-space:nowrap; }
      @media (max-width:620px) { .rs-idea-composer-grid { grid-template-columns:1fr; } }
      @media (max-width:980px) { .rs-idea-score-grid { grid-template-columns:repeat(3, minmax(0,1fr)); } .rs-idea-score-grid .rs-idea-rationale-field { grid-column:1 / -1; } }
      @keyframes rs-skeleton-pulse { 0%, 100% { opacity:.42; } 50% { opacity:.82; } }
      .rs-skeleton-card { display:flex; flex-direction:column; gap:10px; padding:16px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:14px; background:var(--rs-surface, rgba(127,127,127,.06)); min-height:126px; }
      .rs-dashboard[aria-busy="true"] .rs-dashboard-card { animation:rs-skeleton-pulse 1.6s ease-in-out infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard[aria-busy="true"] .rs-dashboard-card { animation:none; } }
      .rs-skeleton { display:block; height:10px; border-radius:999px; background:linear-gradient(90deg, var(--rs-chip, rgba(127,127,127,.14)), var(--rs-surface2, rgba(127,127,127,.24)), var(--rs-chip, rgba(127,127,127,.14))); background-size:200% 100%; animation:rs-skeleton-pulse 1.35s ease-in-out infinite; }
      .rs-skeleton-title { width:38%; height:14px; }
      .rs-skeleton-line { width:100%; }
      .rs-skeleton-short { width:62%; }
      .rs-btn, .rs-card, .rs-module-card, .rs-entity, .rs-task-card, .rs-idea-card, .rs-dashboard-card, .rs-gallery-showcase, .rs-task-board-shell, .rs-idea-board-shell, .rs-chart-panel { transition:transform .2s ease, box-shadow .2s ease, border-color .2s ease, background-color .2s ease, opacity .2s ease; }
      .rs-btn:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 8px 20px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-btn:active:not(:disabled) { transform:translateY(0) scale(.985); }
      .rs-btn:disabled { opacity:.48; cursor:not-allowed; filter:saturate(.65); }
      .rs-overlay button:disabled { cursor:not-allowed; }
      .rs-overlay button:disabled:hover { transform:none !important; }
      .rs-overlay button { -webkit-user-select:none; user-select:none; touch-action:manipulation; }
      .rs-card:hover, .rs-module-card:hover, .rs-idea-card:hover, .rs-dashboard-card:hover, .rs-gallery-showcase:hover { transform:translateY(-2px); border-color:var(--rs-borderStrong, rgba(138,163,190,.4)); box-shadow:0 16px 34px var(--rs-shadow, rgba(0,0,0,.24)); }
      .rs-btn:focus-visible, .rs-viewtab:focus-visible, .rs-card:focus-visible, .rs-chip-link:focus-visible, .rs-chip-btn:focus-visible, .rs-task-input:focus-visible, .rs-chart-field select:focus-visible, .rs-chart-field input:focus-visible, .rs-note-input:focus-visible, .rs-note-delete:focus-visible { outline:2px solid var(--rs-accent, #7d9fc4); outline-offset:2px; }
      .rs-settings-panel { width:min(430px, calc(100vw - 36px)); max-height:min(74vh, 720px); overflow:auto; right:0; }
      .rs-settings-toggle { display:flex; align-items:flex-start; gap:8px; margin-top:10px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.55; cursor:pointer; }
      .rs-settings-toggle input { accent-color:var(--rs-accent, #7d9fc4); margin-top:2px; }
      .rs-settings-range { display:grid; grid-template-columns:78px 1fr 28px; align-items:center; gap:8px; margin-top:10px; color:var(--rs-muted, #aab4c0); font-size:11px; }
      .rs-settings-range input { accent-color:var(--rs-accent, #7d9fc4); }
      .rs-settings-range b { text-align:right; color:var(--rs-text, inherit); }
      .rs-settings-actions { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
      .rs-settings-actions .rs-btn { min-height:30px; padding:6px 9px; font-size:10px; }
      .rs-settings-import { position:relative; overflow:hidden; cursor:pointer; }
      .rs-settings-section { margin-top:14px; padding-top:10px; border-top:1px solid var(--rs-border, rgba(127,127,127,.22)); }
      .rs-settings-section-title { display:flex; align-items:center; justify-content:flex-start; gap:7px; color:var(--rs-text, inherit); font-size:11px; font-weight:600; letter-spacing:.02em; margin-bottom:6px; }
      .rs-settings-section-title::before { content:""; flex:0 0 auto; width:3px; height:1.05em; border-radius:999px; background:linear-gradient(180deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); box-shadow:0 0 10px var(--rs-glow1, rgba(84,139,255,.18)); }
      .rs-settings-section-title > :last-child { margin-left:auto; }
      .rs-settings-history { display:flex; flex-direction:column; gap:4px; max-height:190px; overflow:auto; }
      .rs-settings-history-row { display:grid; grid-template-columns:76px 1fr; gap:8px; align-items:baseline; padding:5px 6px; border-bottom:1px dashed var(--rs-border, rgba(127,127,127,.18)); border-radius:6px; font-size:10px; line-height:1.45; transition:background .18s ease, border-color .18s ease; }
      .rs-settings-history-row:hover { background:var(--rs-chip, rgba(109,184,255,.08)); }
      .rs-settings-history-time { color:var(--rs-muted, #aab4c0); font-variant-numeric:tabular-nums; }
      .rs-settings-history-detail { color:var(--rs-text, inherit); overflow-wrap:anywhere; }
      .rs-settings-pre { margin:6px 0 0; padding:9px; max-height:150px; overflow:auto; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; background:linear-gradient(180deg, var(--rs-bg, rgba(127,127,127,.05)), var(--rs-surface, rgba(127,127,127,.08))); color:var(--rs-muted, #aab4c0); font-family:ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace; font-size:10px; font-variant-numeric:tabular-nums; line-height:1.5; white-space:pre-wrap; tab-size:2; }
      @keyframes rs-progress-slide { 0% { transform:translateX(-100%); } 100% { transform:translateX(320%); } }
      .rs-progress { position:relative; height:4px; margin:8px 0 4px; overflow:hidden; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); }
      .rs-progress-bar { position:absolute; inset:0 auto 0 0; width:32%; border-radius:inherit; background:linear-gradient(90deg, var(--rs-accent, #7d9fc4), var(--rs-accent2, #89b8b0)); animation:rs-progress-slide 1.05s ease-in-out infinite; }
      .rs-overlay { scrollbar-width:thin; scrollbar-color:var(--rs-borderStrong, rgba(138,163,190,.4)) transparent; }
      .rs-overlay::-webkit-scrollbar { width:10px; height:10px; }
      .rs-overlay::-webkit-scrollbar-track { background:transparent; }
      .rs-overlay::-webkit-scrollbar-thumb { border:2px solid transparent; border-radius:999px; background:var(--rs-borderStrong, rgba(138,163,190,.4)); background-clip:padding-box; }
      .rs-overlay::-webkit-scrollbar-thumb:hover { background:var(--rs-muted, #aab4c0); background-clip:padding-box; }
      .rs-overlay * { scrollbar-width:thin; scrollbar-color:var(--rs-borderStrong, rgba(138,163,190,.4)) transparent; }
      .rs-overlay *::-webkit-scrollbar { width:8px; height:8px; }
      .rs-overlay *::-webkit-scrollbar-track { background:transparent; }
      .rs-overlay *::-webkit-scrollbar-thumb { border:2px solid transparent; border-radius:999px; background:var(--rs-borderStrong, rgba(138,163,190,.38)); background-clip:padding-box; }
      .rs-overlay *::-webkit-scrollbar-thumb:hover { background:var(--rs-accent, #6db8ff); background-clip:padding-box; }
      .rs-overlay input, .rs-overlay textarea { caret-color:var(--rs-accent, #6db8ff); }
      .rs-overlay input::placeholder, .rs-overlay textarea::placeholder { color:var(--rs-muted, #aab4c0); opacity:.72; }
      .rs-overlay input[type="checkbox"], .rs-overlay input[type="radio"] { accent-color:var(--rs-accent, #6db8ff); }
      .rs-overlay :where(p, li, strong, em, code, pre, h1, h2, h3, blockquote)::selection { background:var(--rs-chip, rgba(109,184,255,.2)); color:var(--rs-text, inherit); }
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { .rs-overlay .rs-card, .rs-overlay .rs-palette-panel, .rs-overlay .rs-chart-panel, .rs-overlay .rs-dashboard-card { background:var(--rs-surface, #18202b); } }
      @media (prefers-reduced-transparency: reduce) { .rs-overlay .rs-card, .rs-overlay .rs-palette-panel, .rs-overlay .rs-chart-panel, .rs-overlay .rs-dashboard-card, .rs-overlay .rs-annotations, .rs-overlay .rs-figure-panel, .rs-overlay .rs-viewtabs, .rs-overlay .rs-backtop { backdrop-filter:none !important; -webkit-backdrop-filter:none !important; background:var(--rs-surface, #18202b) !important; } }
      @keyframes rs-toast-in { from { opacity:0; transform:translateY(10px) scale(.98); } to { opacity:1; transform:translateY(0) scale(1); } }
      .rs-toast { position:fixed; right:26px; bottom:26px; z-index:60; display:flex; align-items:flex-start; gap:9px; max-width:min(360px, calc(100vw - 40px)); padding:11px 15px 13px; overflow:hidden; border:1px solid var(--rs-accent, #7d9fc4); border-radius:12px; background:var(--rs-surface, #18202b); color:var(--rs-text, #edf2f7); box-shadow:0 16px 40px var(--rs-shadow, rgba(0,0,0,.28)), 0 0 28px var(--rs-glow1, rgba(84,139,255,.1)); backdrop-filter:blur(16px); font-size:12px; line-height:1.55; cursor:pointer; transition:filter .18s ease, border-color .18s ease; animation:rs-toast-in .24s ease both; }
      .rs-toast:hover { filter:brightness(1.05); }
      .rs-toast::before { content:""; flex:0 0 auto; width:8px; height:8px; margin-top:5px; border-radius:50%; background:linear-gradient(135deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); box-shadow:0 0 0 4px var(--rs-chip, rgba(109,184,255,.12)), 0 0 16px var(--rs-glow1, rgba(84,139,255,.28)); animation:rs-toast-pulse 2.4s ease-in-out infinite; }
      .rs-toast::after { content:""; position:absolute; left:0; bottom:0; width:100%; height:2px; transform-origin:0 50%; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); opacity:.85; animation:rs-toast-life 3.2s linear both; }
      .rs-toast[data-tone="error"] { border-color:#e37272; color:#ffd6d6; box-shadow:0 16px 40px var(--rs-shadow, rgba(0,0,0,.28)), 0 0 28px rgba(227,114,114,.16); }
      .rs-toast[data-tone="error"]::before { background:#ff8eaa; box-shadow:0 0 0 4px rgba(227,114,114,.14), 0 0 16px rgba(227,114,114,.3); }
      .rs-toast[data-tone="error"]::after { background:linear-gradient(90deg, #ff8eaa, #e37272); }
      @keyframes rs-toast-pulse { 0%,100% { transform:scale(1); opacity:.85; } 50% { transform:scale(1.18); opacity:1; } }
      @keyframes rs-toast-life { from { transform:scaleX(1); } to { transform:scaleX(0); } }
      @media (prefers-reduced-motion:reduce) { .rs-toast::before, .rs-toast::after { animation:none !important; } .rs-toast::after { opacity:.25; } }
      @media (max-width:640px) { .rs-toast { right:14px; bottom:14px; left:14px; max-width:none; } }
      .rs-examples { margin-top:26px; }
      .rs-examples h2 { margin:0 0 6px; font-size:13px; font-weight:620; }
      .rs-examples p { margin:0 0 10px; font-size:12px; color:var(--rs-muted, #aab4c0); }
      .rs-example { display:block; width:100%; text-align:left; margin:6px 0; padding:10px 12px; border:1px solid var(--rs-border, rgba(127,127,127,.2)); border-radius:9px; background:transparent; color:var(--rs-text, inherit); font:inherit; font-size:12px; line-height:1.55; cursor:default; }
      .rs-annotations { position:sticky; top:16px; margin-top:18px; padding:16px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:16px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 16px 44px var(--rs-shadow, rgba(0,0,0,.16)); backdrop-filter:blur(12px); animation:rs-rise .5s .1s ease both; }
      .rs-annotations:focus-within, .rs-figure-panel:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 16px 40px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-ann-head { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
      .rs-ann-title { margin:0; font-size:14px; font-weight:650; }
      .rs-ann-sub { margin:4px 0 0; color:var(--rs-muted, #aab4c0); font-size:11px; }
      .rs-ann-count { flex:none; display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #7fb8d6); font-size:10px; font-weight:650; }
      .rs-selected { margin-top:12px; padding:10px 11px; border-left:3px solid var(--rs-note-color, var(--rs-accent, #6db8ff)); border-radius:0 9px 9px 0; background:var(--rs-chip, rgba(109,184,255,.08)); font-size:11px; line-height:1.6; color:var(--rs-text, inherit); max-height:90px; overflow:auto; white-space:pre-wrap; word-break:break-word; }
      .rs-selected-label { display:block; margin-bottom:3px; font-size:9px; letter-spacing:.09em; text-transform:uppercase; color:var(--rs-muted, #aab4c0); }
      .rs-note-input { width:100%; box-sizing:border-box; resize:vertical; min-height:58px; margin-top:10px; padding:9px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:9px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:12px; line-height:1.55; transition:border-color .18s ease, box-shadow .18s ease, background .18s ease; }
      .rs-note-input:focus { border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface, var(--rs-bg, transparent)); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.12)), 0 0 18px var(--rs-glow1, rgba(84,139,255,.08)); outline:none; }
      .rs-note-input::placeholder { color:var(--rs-muted, #aab4c0); opacity:.76; }
      .rs-swatches { display:flex; align-items:center; flex-wrap:wrap; gap:7px; margin-top:10px; }
      .rs-swatch { width:22px; height:22px; padding:0; border-radius:50%; border:2px solid transparent; cursor:pointer; box-shadow:inset 0 0 0 1px rgba(0,0,0,.12); }
      .rs-swatch[aria-pressed="true"] { border-color:var(--rs-text, #fff); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.16)); }
      .rs-ann-actions { display:flex; justify-content:flex-end; margin-top:11px; }
      .rs-ann-add { min-height:32px; padding:6px 12px; font-size:12px; }
      .rs-notes-list { margin-top:13px; display:flex; flex-direction:column; gap:8px; max-height:360px; overflow:auto; padding-right:2px; }
      .rs-empty { padding:11px 12px; border:1px dashed var(--rs-border, rgba(127,127,127,.26)); border-radius:10px; font-size:11px; line-height:1.65; color:var(--rs-muted, #aab4c0); }
      .rs-note-item { position:relative; padding:9px 30px 9px 11px; border-radius:9px; background:var(--rs-surface2, rgba(127,127,127,.08)); border-left:3px solid var(--rs-note-color, #f4d35e); box-shadow:inset 0 0 0 1px var(--rs-note-soft, transparent); transition:transform .2s ease, box-shadow .2s ease; }
      .rs-note-item:hover { transform:translateY(-1px); box-shadow:inset 0 0 0 1px var(--rs-note-soft, var(--rs-border, rgba(127,127,127,.22))), 0 8px 18px var(--rs-shadow, rgba(0,0,0,.14)); }
      @media (prefers-reduced-motion:reduce) { .rs-note-item:hover { transform:none; } }
      .rs-note-quote { font-size:11px; line-height:1.6; white-space:pre-wrap; word-break:break-word; }
      .rs-note-comment { margin-top:4px; padding-top:4px; border-top:1px dashed var(--rs-border, rgba(127,127,127,.2)); color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.55; white-space:pre-wrap; }
      .rs-note-time { display:block; margin-top:4px; color:var(--rs-muted, #aab4c0); font-size:9px; opacity:.76; }
      .rs-note-delete { position:absolute; top:6px; right:6px; width:22px; height:22px; padding:0; border:0; border-radius:5px; background:transparent; color:var(--rs-muted, #aab4c0); cursor:pointer; font-size:14px; line-height:1; }
      .rs-note-delete:hover { background:var(--rs-chip, rgba(127,127,127,.12)); color:var(--rs-accent, inherit); }
      .rs-note-copy-btn { margin-top:5px; }
      .rs-footer { margin-top:24px; padding-top:14px; border-top:1px solid var(--rs-border, rgba(127,127,127,.2)); color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.7; display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; }
      @keyframes rs-rise { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
      @keyframes rs-title-flow { 0% { background-position:0% 50%; } 100% { background-position:100% 50%; } }
      @keyframes rs-lib-current-glow { 0%, 100% { box-shadow:inset 3px 0 0 var(--rs-accent, #6db8ff), 0 6px 20px var(--rs-glow1, rgba(84,139,255,.1)); } 50% { box-shadow:inset 3px 0 0 var(--rs-accent, #6db8ff), 0 8px 28px var(--rs-glow1, rgba(84,139,255,.18)); } }
      @keyframes rs-mark-float { 0% { transform:translateY(0) rotate(-1deg); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.2)); } 100% { transform:translateY(-3px) rotate(1.5deg); box-shadow:0 12px 32px var(--rs-glow1, rgba(84,139,255,.28)), 0 0 0 5px var(--rs-chip, rgba(109,184,255,.1)); } }
      @keyframes rs-topline-drift { 0%,100% { transform:translateX(-15%); opacity:.2; } 50% { transform:translateX(240%); opacity:.8; } }
      .rs-area-stat, .rs-area-stat b, .rs-dashboard-total, .rs-task-col-count, .rs-showcase-count, .rs-lib-stat b, .rs-asset-value, .rs-task-donut-hole b { font-variant-numeric:tabular-nums; }
      .rs-title, .rs-area-page-head h1, .rs-dashboard-head h2, .rs-writing-workbench h2, .rs-showcase-head h2 { text-wrap:balance; }
      .rs-overlay p, .rs-overlay li { text-wrap:pretty; }
      @keyframes rs-bar-grow { 0% { transform:scaleX(.15); opacity:.3; } 100% { transform:scaleX(1); opacity:1; } }
      @keyframes rs-bar-shimmer { 0%, 52% { transform:translateX(-120%); } 86%, 100% { transform:translateX(220%); } }
      @keyframes rs-donut-breathe { 0% { box-shadow:0 0 18px rgba(109,184,255,.1); } 100% { box-shadow:0 0 42px rgba(109,184,255,.28); } }
      @media (max-width:980px) { .rs-layout { grid-template-columns:1fr; } .rs-annotations { position:relative; top:auto; order:-1; margin-top:16px; } .rs-notes-list { max-height:240px; } .rs-hero::before { display:none; } }
      @media (max-width:640px) { .rs-topbar { align-items:flex-start; } .rs-return-label { display:none; } .rs-title { font-size:30px; } .rs-shell { padding-top:16px; } }
      @media (max-width:640px) { .rs-shell { padding-left:16px; padding-right:16px; padding-bottom:42px; } .rs-topbar { gap:12px; flex-wrap:wrap; } .rs-top-actions { width:100%; justify-content:flex-start; } .rs-actions { gap:8px; } .rs-actions .rs-btn { flex:1 1 auto; justify-content:center; } .rs-dashboard { gap:10px; } .rs-dashboard-card { padding:14px; border-radius:16px; } .rs-dashboard-head { flex-wrap:wrap; } .rs-writing-workbench { padding:12px; border-radius:12px; } .rs-cockpit-pane { padding:12px; border-radius:14px; } .rs-chart-grid { grid-template-columns:1fr; } .rs-lib-stats { gap:5px; } .rs-toast { right:14px; bottom:14px; } .rs-backtop { right:14px; bottom:74px; } }
      @media (max-width:420px) { .rs-title { font-size:28px; } .rs-kicker { font-size:9px; } .rs-viewtab { padding:7px 12px; font-size:11px; } .rs-dashboard-suggestion { padding:10px; } .rs-toast { left:14px; right:14px; max-width:none; } }
      @media (max-width:640px) { .rs-viewtabs { display:flex; flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; -webkit-overflow-scrolling:touch; scroll-snap-type:x proximity; } .rs-viewtabs::-webkit-scrollbar { display:none; } .rs-viewtab { flex:0 0 auto; white-space:nowrap; scroll-snap-align:center; } }
      @media (hover:none) { .rs-overlay button:hover, .rs-overlay a:hover, .rs-overlay summary:hover, .rs-overlay .rs-card:hover, .rs-overlay .rs-module-card:hover, .rs-overlay .rs-dashboard-card:hover, .rs-overlay .rs-gallery-showcase:hover, .rs-overlay .rs-entity:hover, .rs-overlay .rs-note-item:hover, .rs-overlay .rs-task-card:hover, .rs-overlay .rs-idea-card:hover, .rs-overlay .rs-record-card:hover, .rs-overlay .rs-figure-card:hover, .rs-overlay .rs-showcase-card:hover, .rs-overlay .rs-lib-item:hover, .rs-overlay .rs-submission-item:hover, .rs-overlay .rs-writing-check:hover, .rs-overlay .rs-similarity-match:hover, .rs-overlay .rs-similarity-passage:hover, .rs-overlay .rs-reviewer-comment:hover { transform:none !important; } .rs-quicknav-item:hover .rs-quicknav-go, .rs-dashboard-suggestion:hover .rs-dashboard-suggestion-go, .rs-theme-option:hover .rs-theme-swatches { transform:none !important; } }
      @media (hover:none) { .rs-overlay button:active:not(:disabled), .rs-overlay a:active { transform:translateY(1px) !important; } }
      @media (prefers-reduced-motion:reduce) { .rs-overlay button:hover, .rs-overlay a:hover, .rs-overlay summary:hover, .rs-overlay .rs-card:hover, .rs-overlay .rs-module-card:hover, .rs-overlay .rs-dashboard-card:hover, .rs-overlay .rs-gallery-showcase:hover, .rs-overlay .rs-entity:hover, .rs-overlay .rs-note-item:hover, .rs-overlay .rs-task-card:hover, .rs-overlay .rs-idea-card:hover, .rs-overlay .rs-record-card:hover, .rs-overlay .rs-figure-card:hover, .rs-overlay .rs-showcase-card:hover, .rs-overlay .rs-lib-item:hover, .rs-overlay .rs-submission-item:hover, .rs-overlay .rs-writing-check:hover, .rs-overlay .rs-similarity-match:hover, .rs-overlay .rs-similarity-passage:hover, .rs-overlay .rs-reviewer-comment:hover, .rs-overlay .rs-theme-option:hover { transform:none !important; } .rs-quicknav-item:hover .rs-quicknav-go, .rs-dashboard-suggestion:hover .rs-dashboard-suggestion-go, .rs-theme-option:hover .rs-theme-swatches { transform:none !important; } }
      @media (prefers-contrast: more) { .rs-card, .rs-module-card, .rs-writing-workbench, .rs-dashboard-card, .rs-task-card, .rs-idea-card, .rs-record-card, .rs-entity, .rs-figure-card, .rs-showcase-card, .rs-task-col, .rs-doc, .rs-lib-item { border-width:2px; } .rs-chip-btn, .rs-chip-link, .rs-task-due, .rs-task-priority { border-width:1.5px; border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); } }
      @media (forced-colors: active) { .rs-overlay button, .rs-overlay input, .rs-overlay select, .rs-overlay textarea, .rs-overlay summary { border-color:ButtonText; } .rs-overlay .rs-viewtab[aria-selected="true"] { outline:2px solid Highlight; outline-offset:1px; background:Highlight; color:HighlightText; forced-color-adjust:none; } .rs-overlay .rs-task-col::before { background:Highlight; } .rs-overlay .rs-skip-link:focus { border-color:Highlight; } }
      @media (prefers-reduced-motion: reduce) { .rs-overlay *, .rs-overlay::before, .rs-overlay::after { animation:none !important; transition:none !important; } .rs-overlay::after { opacity:.35; } .rs-card:hover, .rs-entity:hover, .rs-task-card:hover, .rs-chip-btn:hover, .rs-chip-link:hover, .rs-viewtab:hover, .rs-figure-card:hover, .rs-showcase-card:hover, .rs-record-card:hover, .rs-lib-item:hover { transform:none; } .rs-figure-card:hover .rs-figure-img, .rs-showcase-card:hover .rs-showcase-img { transform:none; filter:none; } .rs-topbar::after { opacity:.2; } .rs-asset-fill::after { animation:none !important; opacity:0; } .rs-card::after { transition:none !important; } .rs-hero::before { animation:none !important; opacity:.28; } }
    `;

    const COCKPIT_STYLE = `
      .rs-viewtabs { position:sticky; top:8px; z-index:15; display:inline-flex; max-width:100%; box-sizing:border-box; gap:4px; margin-top:16px; padding:4px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; background:var(--rs-surface, rgba(127,127,127,.08)); backdrop-filter:blur(14px); box-shadow:0 8px 26px var(--rs-shadow, rgba(0,0,0,.14)); transition:background .2s ease, border-color .2s ease, box-shadow .2s ease; }
      .rs-overlay.is-scrolled .rs-viewtabs { background:var(--rs-surface, rgba(20,28,38,.92)); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 12px 34px var(--rs-shadow, rgba(0,0,0,.26)); }
      .rs-viewtab { display:inline-flex; align-items:center; gap:7px; border:0; border-radius:999px; padding:8px 17px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:12px; cursor:pointer; transition:background .18s ease,color .18s ease,box-shadow .18s ease,transform .18s ease; }
      .rs-viewtab:hover { color:var(--rs-text, inherit); background:var(--rs-chip, rgba(109,184,255,.08)); transform:translateY(-1px); }
      .rs-viewtab[aria-selected="true"] { color:#fff; background:linear-gradient(120deg,var(--rs-accent, #6db8ff),var(--rs-accent2, #7be6ce),var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 6px 20px var(--rs-glow1, rgba(109,184,255,.2)); animation:rs-title-flow 9s ease-in-out infinite alternate, rs-donut-breathe 4.2s ease-in-out infinite alternate; }
      .rs-cockpit-top { display:flex; align-items:flex-start; justify-content:space-between; gap:18px; margin-top:22px; padding:20px 22px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:18px; background:linear-gradient(120deg,var(--rs-surface, rgba(127,127,127,.08)),var(--rs-chip, rgba(109,184,255,.08))); backdrop-filter:blur(16px); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.18)); animation:rs-rise .4s ease both; }
      .rs-cockpit-top h1 { margin:0; font-size:clamp(23px,3vw,33px); font-weight:680; letter-spacing:-.02em; background:linear-gradient(115deg,var(--rs-text, #edf2f7),var(--rs-accent, #6db8ff) 48%,var(--rs-accent2, #7be6ce) 70%,var(--rs-accent, #6db8ff)); background-size:220% auto; -webkit-background-clip:text; background-clip:text; color:transparent; animation:rs-title-flow 10s ease-in-out infinite alternate; }
      .rs-cockpit-top p { margin:7px 0 0; color:var(--rs-muted, #aab4c0); font-size:12px; line-height:1.65; }
      .rs-lib-stats { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
      .rs-lib-stat { display:inline-flex; align-items:baseline; gap:6px; padding:6px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:10px; background:var(--rs-bg, rgba(127,127,127,.08)); color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-lib-stat b { color:var(--rs-text, inherit); font-size:15px; font-weight:650; }
      .rs-cockpit { display:grid; grid-template-columns:270px minmax(0,1fr) 300px; gap:14px; align-items:start; margin-top:14px; }
      .rs-cockpit-pane { min-width:0; padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:16px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); backdrop-filter:blur(16px); animation:rs-rise .45s .05s ease both; transition:border-color .22s ease; }
      .rs-lib-pane:focus-within, .rs-reader-pane:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 18px 44px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-cockpit-pane:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); }
      .rs-pane-title { display:flex; align-items:center; justify-content:space-between; gap:8px; margin:0 0 10px; font-size:12px; font-weight:650; color:var(--rs-text, inherit); }
      .rs-pane-kicker { font-size:9px; letter-spacing:.1em; text-transform:uppercase; color:var(--rs-muted, #aab4c0); }
      .rs-lib-search { width:100%; box-sizing:border-box; padding:9px 11px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:10px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:12px; outline:none; transition:border-color .18s ease, box-shadow .18s ease, background .18s ease; }
      .rs-lib-search:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); }
      .rs-lib-search:focus { border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface, var(--rs-bg, transparent)); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.1)), 0 0 18px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-lib-search-row { display:flex; align-items:center; gap:5px; }
      .rs-lib-search-row .rs-lib-search { flex:1 1 auto; width:auto; min-width:0; }
      .rs-lib-bridge { flex:0 0 auto; min-height:34px; padding:6px 8px; font-size:9px; white-space:nowrap; }
      .rs-lib-actions { display:flex; justify-content:flex-end; margin-top:5px; }
      .rs-lib-classify-all { min-height:26px; padding:4px 7px; font-size:9px; }
      .rs-lib-export { margin-top:6px; }
      .rs-lib-export summary { cursor:pointer; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-lib-export .rs-writing-actions { margin-top:5px; }
      .rs-lib-export .rs-btn { min-height:25px; padding:4px 7px; font-size:9px; }
      .rs-lib-export textarea { width:100%; box-sizing:border-box; margin-top:5px; }
      .rs-filter-grid { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:8px; }
      .rs-filter-field { display:flex; flex-direction:column; gap:4px; min-width:0; }
      .rs-filter-wide { grid-column:1 / -1; }
      .rs-filter-label { padding-left:2px; color:var(--rs-muted, #aab4c0); font-size:9px; letter-spacing:.04em; }
      .rs-filter-select { width:100%; min-width:0; box-sizing:border-box; padding:6px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:10px; outline:none; transition:border-color .18s ease, box-shadow .18s ease, background .18s ease; }
      .rs-filter-select:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); }
      .rs-filter-select:focus { border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface, var(--rs-bg, transparent)); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)), 0 0 16px var(--rs-glow1, rgba(84,139,255,.07)); }
      .rs-filter-grid .rs-filter-select.is-active { border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.08)); }
      .rs-filter-favorite { align-self:end; display:inline-flex; align-items:center; justify-content:center; gap:4px; min-height:29px; padding:5px 7px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:10px; cursor:pointer; transition:color .18s ease, border-color .18s ease, background .18s ease, transform .18s ease; }
      .rs-filter-favorite:hover { color:var(--rs-text, inherit); border-color:var(--rs-accent, #6db8ff); transform:translateY(-1px); }
      .rs-filter-favorite.is-active { color:var(--rs-text, inherit); border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-filter-clear { grid-column:1 / -1; padding:5px 7px; border:0; border-radius:7px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font:inherit; font-size:10px; cursor:pointer; transition:filter .18s ease, box-shadow .18s ease; }
      .rs-filter-clear:hover { filter:brightness(1.15); }
      @media (prefers-reduced-motion:reduce) { .rs-filter-favorite:hover { transform:none; } }
      .rs-web-row, .rs-import-row { display:flex; flex-wrap:wrap; gap:5px; margin-top:6px; }
      .rs-web-link { display:inline-flex; align-items:center; justify-content:center; gap:4px; flex:1 1 auto; min-height:28px; padding:5px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:transparent; color:var(--rs-accent, #6db8ff); font:inherit; font-size:10px; line-height:1.2; text-decoration:none; cursor:pointer; transition:background .18s ease, border-color .18s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-web-link:hover { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); transform:translateY(-1px); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-web-link:active { transform:translateY(0) scale(.98); }
      .rs-web-link:disabled { opacity:.56; cursor:default; }
      .rs-web-link[aria-expanded="true"] { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); }
      @media (prefers-reduced-motion:reduce) { .rs-web-link:hover, .rs-web-link:active { transform:none; } }
      .rs-web-panel { margin-top:7px; padding:9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:11px; background:var(--rs-bg, rgba(127,127,127,.06)); }
      .rs-web-controls, .rs-web-search { display:flex; gap:5px; }
      .rs-web-controls .rs-filter-select { flex:1; }
      .rs-web-search { margin-top:5px; }
      .rs-web-search input { flex:1; min-width:0; padding:6px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:var(--rs-surface, transparent); color:var(--rs-text, inherit); font:inherit; font-size:10px; outline:none; }
      .rs-web-search .rs-btn { min-height:29px; padding:5px 9px; font-size:10px; }
      .rs-web-status { margin-top:7px; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.6; overflow-wrap:anywhere; }
      .rs-web-error { color:var(--rs-state-error, #ff8eaa); }
      .rs-web-results { display:flex; flex-direction:column; gap:6px; margin-top:7px; max-height:310px; overflow:auto; }
      .rs-web-result { padding:8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; background:var(--rs-surface, rgba(127,127,127,.05)); animation:rs-rise .25s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-web-result:hover { transform:translateY(-1px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 6px 18px var(--rs-shadow, rgba(0,0,0,.16)); }
      .rs-web-result-title { color:var(--rs-text, inherit); font-size:11px; font-weight:600; line-height:1.45; transition:color .18s ease; }
      .rs-web-result:hover .rs-web-result-title { color:var(--rs-accent, #6db8ff); }
      .rs-web-result-meta, .rs-web-result-snippet { margin-top:3px; color:var(--rs-muted, #aab4c0); font-size:9px; line-height:1.55; }
      .rs-web-result-snippet { font-size:10px; }
      .rs-web-result-actions { display:flex; flex-wrap:wrap; gap:5px; margin-top:6px; }
      .rs-web-result-actions .rs-web-link { flex:0 1 auto; min-height:25px; padding:4px 8px; font-size:9px; }
      .rs-discover { margin-top:9px; padding:10px; border:1px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:12px; background:linear-gradient(135deg, rgba(125,159,196,.13), rgba(137,184,176,.08)); }
      .rs-discover-title { margin-bottom:6px; color:var(--rs-text, inherit); font-size:11px; font-weight:650; }
      .rs-discover-search { display:flex; gap:5px; }
      .rs-discover-search input { flex:1; min-width:0; padding:8px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:9px; background:var(--rs-surface, transparent); color:var(--rs-text, inherit); font:inherit; font-size:11px; outline:none; }
      .rs-discover-search input:focus { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-discover-search .rs-btn { min-height:32px; padding:6px 10px; font-size:10px; }
      .rs-discover-option { display:flex; align-items:center; gap:5px; margin-top:6px; color:var(--rs-muted, #aab4c0); font-size:9px; cursor:pointer; }
      .rs-disc-controls { display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px; margin-top:6px; }
      .rs-disc-controls .rs-discover-option { margin-top:0; }
      .rs-disc-select { padding:4px 6px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:9px; outline:none; transition:border-color .18s ease, box-shadow .18s ease; }
      .rs-disc-select:focus { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-disc-year { width:64px; padding:4px 5px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:9px; outline:none; transition:border-color .18s ease, box-shadow .18s ease; }
      .rs-disc-year:focus { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-discover-more { width:100%; margin-top:7px; min-height:29px; font-size:10px; }
      .rs-disc-history { display:flex; flex-wrap:wrap; align-items:center; gap:4px; margin-top:6px; }
      .rs-disc-history-label { color:var(--rs-muted, #aab4c0); font-size:9px; }
      .rs-disc-history-item { flex:0 1 auto !important; min-height:24px !important; padding:3px 7px !important; font-size:9px !important; }
      .rs-disc-retry { margin-top:6px; min-height:29px; padding:5px 9px; font-size:10px; }
      .rs-writing-workbench { margin-top:16px; scroll-margin-top:88px; padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:14px; background:var(--rs-surface, rgba(127,127,127,.05)); box-shadow:inset 0 1px 0 rgba(255,255,255,.035); transition:border-color .22s ease, box-shadow .22s ease; animation:rs-rise .38s ease backwards; }
      .rs-review-screen-form, .rs-review-matrix-form, .rs-review-bias-form { scroll-margin-top:88px; }
      .rs-writing-workbench:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:inset 0 1px 0 rgba(255,255,255,.05), 0 10px 26px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-writing-workbench:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:inset 0 1px 0 rgba(255,255,255,.05), 0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 12px 32px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-writing-workbench h2 { display:flex; align-items:center; gap:8px; margin:0 0 4px; font-size:15px; letter-spacing:.005em; }
      .rs-writing-workbench > h2::before { content:""; flex:0 0 auto; width:4px; height:1.05em; border-radius:999px; background:linear-gradient(180deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); box-shadow:0 0 12px var(--rs-glow1, rgba(84,139,255,.24)); transition:height .2s ease, box-shadow .2s ease; }
      .rs-writing-workbench:focus-within > h2::before { height:1.25em; box-shadow:0 0 18px var(--rs-glow1, rgba(84,139,255,.3)); }
      @media (prefers-reduced-motion:reduce) { .rs-writing-workbench > h2::before { transition:none !important; } }
      .rs-writing-workbench p { margin:0; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.65; }
      .rs-writing-workbench.rs-workbench-focus { animation:rs-workbench-focus 1.4s ease both; }
      @keyframes rs-workbench-focus { 0% { box-shadow:0 0 0 0 var(--rs-glow1, rgba(109,184,255,.2)); } 35% { box-shadow:0 0 0 4px var(--rs-chip, rgba(109,184,255,.16)); } 100% { box-shadow:0 0 0 0 transparent; } }
      @media (prefers-reduced-motion:reduce) { .rs-writing-workbench.rs-workbench-focus { animation:none; outline:2px solid var(--rs-accent, #6db8ff); outline-offset:2px; } }
      .rs-overlay.rs-compact .rs-hero { padding:24px 0 14px; }
      .rs-overlay.rs-compact .rs-dashboard { gap:10px; margin-top:10px; }
      .rs-overlay.rs-compact .rs-dashboard-card { padding:13px 15px; border-radius:14px; }
      .rs-overlay.rs-compact .rs-card { padding:11px; border-radius:11px; }
      .rs-overlay.rs-compact .rs-writing-workbench { margin-top:10px; padding:10px 12px; border-radius:11px; }
      .rs-overlay.rs-compact .rs-writing-workbench h2 { margin-bottom:3px; font-size:13px; }
      .rs-overlay.rs-compact .rs-writing-workbench p { font-size:9.5px; line-height:1.5; }
      .rs-overlay.rs-compact .rs-writing-form-grid { gap:6px; margin-top:7px; }
      .rs-overlay.rs-compact .rs-writing-field { gap:2px; }
      .rs-overlay.rs-compact .rs-writing-field input, .rs-overlay.rs-compact .rs-writing-field textarea, .rs-overlay.rs-compact .rs-writing-field select { padding:5px 7px; border-radius:6px; font-size:10px; }
      .rs-overlay.rs-compact .rs-writing-field textarea { min-height:68px; }
      .rs-writing-form-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:8px; margin-top:10px; align-items:end; }
      .rs-writing-field { display:flex; flex-direction:column; gap:4px; color:var(--rs-muted, #aab4c0); font-size:10px; min-width:0; }
      .rs-writing-field input, .rs-writing-field textarea, .rs-writing-field select { width:100%; box-sizing:border-box; padding:7px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:11px; outline:none; transition:border-color .18s ease, box-shadow .18s ease, background .18s ease; }
      .rs-writing-field input:focus, .rs-writing-field textarea:focus, .rs-writing-field select:focus { border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface, var(--rs-bg, transparent)); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)), 0 0 20px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-writing-field textarea { min-height:92px; resize:vertical; line-height:1.65; }
      .rs-writing-field textarea.rs-writing-content { min-height:300px; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:11px; }
      .rs-writing-field-wide { grid-column:1 / -1; }
      .rs-writing-actions { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:9px; }
      .rs-writing-actions strong { margin-right:4px; font-size:11px; }
      .rs-writing-section-list { display:flex; flex-wrap:wrap; gap:5px; margin-top:10px; }
      .rs-writing-editor-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px; margin-top:12px; align-items:start; }
      .rs-writing-outline { display:flex; flex-direction:column; gap:5px; min-width:0; }
      .rs-writing-outline strong { font-size:11px; }
      .rs-writing-outline .rs-chip-btn { text-align:left; white-space:normal; overflow-wrap:anywhere; }
      .rs-writing-checks { display:flex; flex-direction:column; gap:4px; margin-top:8px; padding:8px; border-radius:9px; background:var(--rs-chip, rgba(109,184,255,.08)); transition:border-color .2s ease, box-shadow .2s ease; }
      .rs-writing-checks:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 6px 18px var(--rs-glow1, rgba(84,139,255,.07)); }
      .rs-writing-check { color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.55; overflow-wrap:anywhere; }
      .rs-overlay details.rs-writing-checks { border:1px solid var(--rs-border, rgba(127,127,127,.22)); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent); padding:10px 12px; }
      .rs-overlay details.rs-writing-checks > summary { list-style:none; display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer; color:var(--rs-text, inherit); font-weight:600; font-size:11px; line-height:1.5; user-select:none; transition:color .18s ease; }
      .rs-overlay details.rs-writing-checks > summary:hover { color:var(--rs-accent, #6db8ff); }
      .rs-overlay details.rs-writing-checks > summary::-webkit-details-marker { display:none; }
      .rs-overlay details.rs-writing-checks > summary::after { content:'▾'; color:var(--rs-muted, #aab4c0); transition:transform .2s ease, color .2s ease; }
      .rs-overlay details.rs-writing-checks[open] > summary::after { transform:rotate(180deg); color:var(--rs-accent, #6db8ff); }
      .rs-overlay details.rs-writing-checks[open] > *:not(summary) { animation:rs-details-in .22s ease both; }
      @keyframes rs-details-in { from { opacity:0; transform:translateY(-3px); } to { opacity:1; transform:translateY(0); } }
      @media (prefers-reduced-motion:reduce) { .rs-overlay details.rs-writing-checks > summary::after, .rs-overlay details.rs-writing-checks[open] > *:not(summary) { transition:none; animation:none; } }
      .rs-writing-check.is-error { color:var(--rs-state-error, #ff8eaa); }
      .rs-preflight-result { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent2, #7be6ce); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 82%); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.07)); animation:rs-rise .25s ease backwards; }
      .rs-preflight-result.is-blocked { border-left-color:var(--rs-state-error, #ff8eaa); background:linear-gradient(145deg, rgba(255,142,170,.09), transparent 82%); box-shadow:0 8px 24px rgba(227,114,114,.08); }
      .rs-preflight-result .rs-writing-check.is-error { padding:5px 7px; border-left:2px solid var(--rs-state-error, #ff8eaa); border-radius:6px; background:rgba(255,142,170,.06); }
      .rs-submission-progress-track { position:relative; height:7px; margin:5px 0 9px; border-radius:999px; overflow:hidden; background:var(--rs-chip, rgba(127,127,127,.14)); box-shadow:inset 0 0 0 1px var(--rs-border, rgba(127,127,127,.18)); }
      .rs-submission-progress-fill { position:relative; height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 0 14px var(--rs-glow1, rgba(84,139,255,.2)); transition:width .35s cubic-bezier(.22,.8,.3,1); animation:rs-title-flow 4s linear infinite; }
      .rs-submission-progress-fill::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(100deg, transparent 20%, rgba(255,255,255,.38) 46%, transparent 68%); transform:translateX(-120%); animation:rs-bar-shimmer 4.6s ease-in-out infinite; }
      .rs-submission-checklist { display:flex; flex-direction:column; gap:5px; margin-top:5px; }
      .rs-submission-checklist .rs-submission-item { margin-top:0; padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); color:var(--rs-muted, #aab4c0); font-size:10px; animation:rs-rise .25s ease backwards; transition:transform .18s ease, border-color .18s ease, background .18s ease; }
      .rs-submission-checklist .rs-submission-item.is-done { border-left-color:var(--rs-accent2, #7be6ce); background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.1)), transparent); color:var(--rs-text, inherit); }
      .rs-submission-checklist .rs-submission-item:hover { transform:translateX(2px); border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-submission-checklist input { accent-color:var(--rs-accent2, #7be6ce); }
      .rs-reviewer-comments { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.07)); }
      .rs-reviewer-comment { padding:8px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid #e2b45f; border-radius:9px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .27s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-reviewer-comment.is-responded { border-left-color:var(--rs-accent2, #7be6ce); background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.1)), transparent); }
      .rs-reviewer-comment:hover { transform:translateX(3px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 6px 18px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-reviewer-comment > div:first-child { color:var(--rs-text, inherit); font-weight:600; }
      .rs-reviewer-response { margin-top:5px; padding:6px 8px; border-left:2px solid var(--rs-accent2, #7be6ce); border-radius:5px; background:var(--rs-chip, rgba(109,184,255,.08)); color:var(--rs-text, inherit); line-height:1.55; }
      @media (prefers-reduced-motion:reduce) { .rs-submission-progress-fill, .rs-submission-progress-fill::after { animation:none !important; transition:none !important; } .rs-submission-progress-fill::after { opacity:0; } .rs-submission-checklist .rs-submission-item:hover, .rs-reviewer-comment:hover { transform:none; } }
      .rs-review-screening-list, .rs-review-matrix-list, .rs-review-bias-list, .rs-review-export-list { display:flex; flex-direction:column; gap:5px; margin-top:6px; }
      .rs-review-screening-list .rs-writing-check, .rs-review-matrix-list .rs-writing-check, .rs-review-bias-list .rs-writing-check, .rs-review-export-list .rs-writing-check { padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.2)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .28s ease backwards; transition:transform .18s ease, border-color .18s ease, background .18s ease; }
      .rs-review-export-list .rs-writing-check { border-left-color:var(--rs-accent2, #7be6ce); }
      .rs-review-screening-list .rs-writing-check:hover, .rs-review-matrix-list .rs-writing-check:hover, .rs-review-bias-list .rs-writing-check:hover, .rs-review-export-list .rs-writing-check:hover { transform:translateX(3px); border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); }
      @media (prefers-reduced-motion:reduce) { .rs-review-screening-list .rs-writing-check, .rs-review-matrix-list .rs-writing-check, .rs-review-bias-list .rs-writing-check, .rs-review-export-list .rs-writing-check { animation:none; transition:none; } .rs-review-screening-list .rs-writing-check:hover, .rs-review-matrix-list .rs-writing-check:hover, .rs-review-bias-list .rs-writing-check:hover, .rs-review-export-list .rs-writing-check:hover { transform:none; } }
      .rs-chip-btn.rs-review-chip-active { border-left:3px solid var(--rs-accent, #6db8ff); }
      .rs-chip-btn.rs-review-chip-done { border-left:3px solid var(--rs-accent2, #7be6ce); }
      .rs-chip-btn.rs-review-chip-active:hover { border-left-color:var(--rs-accent, #6db8ff); }
      .rs-chip-btn.rs-review-chip-done:hover { border-left-color:var(--rs-accent2, #7be6ce); }
      .rs-overlay .rs-linked-record-btn { display:block; width:100%; padding:4px 6px; border:1px solid transparent; border-radius:6px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:10px; line-height:1.55; text-align:left; cursor:pointer; transition:background .16s ease, border-color .16s ease, color .16s ease; }
      .rs-overlay .rs-linked-record-btn:hover, .rs-overlay .rs-linked-record-btn:focus-visible { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-border, rgba(127,127,127,.24)); color:var(--rs-accent, #6db8ff); outline:none; }
      @media (prefers-reduced-motion:reduce) { .rs-overlay .rs-linked-record-btn { transition:none; } }
      .rs-writing-report-content { margin-top:10px; padding:10px; max-height:420px; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:10px; background:linear-gradient(180deg, var(--rs-bg, transparent), var(--rs-surface, rgba(127,127,127,.04))); color:var(--rs-text, inherit); font-family:ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace; font-size:10px; font-variant-numeric:tabular-nums; line-height:1.65; tab-size:2; transition:border-color .2s ease, box-shadow .2s ease; }
      .rs-writing-report-content:hover { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.07)); }
      .rs-writing-report-content::selection { background:var(--rs-chip, rgba(109,184,255,.2)); color:var(--rs-text, inherit); }
      .rs-record-filter { flex:1 1 180px; min-width:160px; }
      .rs-record-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:10px; margin-top:10px; align-items:start; }
      .rs-record-card { padding:10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:11px; background:var(--rs-bg, transparent); min-width:0; transition:transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
      .rs-module-card:focus-within, .rs-record-card:focus-within { border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 10px 30px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-entity:focus-within, .rs-task-card:focus-within { box-shadow:0 0 0 1px var(--rs-accent, #6db8ff), 0 8px 24px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-record-card:hover { transform:translateY(-2px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.07)); }
      .rs-knowledge-card { --rs-knowledge-accent:var(--rs-accent, #6db8ff); border-left:3px solid var(--rs-knowledge-accent); animation:rs-rise .28s ease backwards; transition:border-color .2s ease, box-shadow .2s ease; }
      .rs-knowledge-card:hover { border-color:var(--rs-knowledge-accent); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.08)), 0 0 0 1px var(--rs-knowledge-accent); }
      .rs-knowledge-card:focus-within { border-color:var(--rs-knowledge-accent); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 8px 24px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-knowledge-concept { --rs-knowledge-accent:#6db8ff; }
      .rs-knowledge-method { --rs-knowledge-accent:#b69cff; }
      .rs-knowledge-question { --rs-knowledge-accent:#f0b35e; }
      .rs-knowledge-finding { --rs-knowledge-accent:#6fc69d; }
      .rs-knowledge-metric { --rs-knowledge-accent:#57c7d4; }
      .rs-knowledge-dataset { --rs-knowledge-accent:#7be6ce; }
      .rs-knowledge-term { --rs-knowledge-accent:#f28ab2; }
      .rs-knowledge-note { --rs-knowledge-accent:var(--rs-muted, #aab4c0); }
      .rs-knowledge-card h3 { transition:color .18s ease; }
      .rs-knowledge-card:hover h3 { color:var(--rs-knowledge-accent); }
      .rs-knowledge-graph { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent2, #7be6ce); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 82%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-knowledge-graph .rs-writing-check { transition:transform .18s ease, color .18s ease; }
      .rs-knowledge-graph .rs-writing-check:hover { transform:translateX(2px); color:var(--rs-accent, #6db8ff); }
      @media (prefers-reduced-motion:reduce) { .rs-knowledge-graph .rs-writing-check:hover { transform:none; } }
      .rs-citation-results { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-citation-results > strong:first-child { color:var(--rs-accent, #6db8ff); }
      .rs-contribution-list, .rs-lab-decisions-list, .rs-lab-failures-list { display:flex; flex-direction:column; gap:5px; margin-top:6px; }
      .rs-contribution-list .rs-writing-check, .rs-lab-decisions-list .rs-writing-check, .rs-lab-failures-list .rs-writing-check { padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-contribution-list .rs-writing-check { border-left-color:#b69cff; }
      .rs-lab-decisions-list .rs-writing-check { border-left-color:#57c7d4; }
      .rs-lab-failures-list .rs-writing-check { border-left-color:#f0b35e; }
      .rs-contribution-list .rs-writing-check:hover, .rs-lab-decisions-list .rs-writing-check:hover, .rs-lab-failures-list .rs-writing-check:hover { transform:translateX(2px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 6px 16px var(--rs-shadow, rgba(0,0,0,.14)); }
      @media (prefers-reduced-motion:reduce) { .rs-contribution-list .rs-writing-check:hover, .rs-lab-decisions-list .rs-writing-check:hover, .rs-lab-failures-list .rs-writing-check:hover { transform:none; } }
      .rs-bibliography-panel { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid #6db8ff; background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-bibliography-panel > strong:first-child { color:var(--rs-accent, #6db8ff); }
      .rs-bibliography-list { display:flex; flex-direction:column; gap:5px; margin-top:6px; }
      .rs-bibliography-item { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-bibliography-item:hover { transform:translateX(2px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 6px 16px var(--rs-glow1, rgba(84,139,255,.08)); }
      @media (prefers-reduced-motion:reduce) { .rs-bibliography-item:hover { transform:none; } }
      .rs-query-preview, .rs-saved-queries-panel, .rs-query-results { border:1px solid var(--rs-border, rgba(127,127,127,.22)); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-query-preview { border-left:3px solid var(--rs-accent2, #7be6ce); }
      .rs-saved-queries-panel { border-left:3px solid var(--rs-accent, #6db8ff); }
      .rs-query-results { border-left:3px solid var(--rs-accent2, #7be6ce); }
      .rs-saved-queries-panel > strong:first-child, .rs-query-results > strong:first-child { color:var(--rs-accent, #6db8ff); }
      .rs-saved-query-list { display:flex; flex-direction:column; gap:5px; margin-top:6px; }
      .rs-saved-query-item { display:flex; flex-wrap:wrap; align-items:center; gap:6px; padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-saved-query-item > span { flex:1 1 180px; min-width:0; }
      .rs-saved-query-item:hover { transform:translateX(2px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 6px 16px var(--rs-glow1, rgba(84,139,255,.08)); }
      @media (prefers-reduced-motion:reduce) { .rs-saved-query-item:hover { transform:none; } }
      .rs-reference-results { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-similarity-results { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent2, #7be6ce); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-ref-status { padding:3px 7px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; font-size:9px; line-height:1.4; }
      .rs-ref-status.rs-ref-verified { border-color:#6fc69d; color:#6fc69d; background:rgba(111,198,157,.08); }
      .rs-ref-status.rs-ref-needs_review { border-color:#f0b35e; color:#f0b35e; background:rgba(240,179,94,.08); }
      .rs-ref-status.rs-ref-not_found, .rs-ref-status.rs-ref-unavailable { color:var(--rs-muted, #aab4c0); }
      .rs-ref-status.rs-ref-retracted { border-color:#e37272; color:#ff9e9e; background:rgba(227,114,114,.09); }
      .rs-ref-item { padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-ref-item.rs-ref-verified { border-left-color:#6fc69d; }
      .rs-ref-item.rs-ref-needs_review { border-left-color:#f0b35e; }
      .rs-ref-item.rs-ref-retracted { border-left-color:#e37272; background:rgba(227,114,114,.06); }
      .rs-ref-item:hover { transform:translateX(2px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 6px 16px var(--rs-shadow, rgba(0,0,0,.14)); }
      .rs-similarity-matches, .rs-similarity-passages { display:flex; flex-direction:column; gap:5px; margin-top:6px; }
      .rs-similarity-match, .rs-similarity-passage { padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-similarity-match.is-high, .rs-similarity-passage.is-high { border-left-color:#e37272; background:linear-gradient(120deg, rgba(227,114,114,.08), transparent 80%); }
      .rs-similarity-match.is-medium, .rs-similarity-passage.is-medium { border-left-color:#f0b35e; background:rgba(240,179,94,.06); }
      .rs-similarity-match.is-low, .rs-similarity-passage.is-low { border-left-color:#6fc69d; }
      .rs-similarity-match:hover, .rs-similarity-passage:hover { transform:translateX(2px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 6px 16px var(--rs-shadow, rgba(0,0,0,.14)); }
      @media (prefers-reduced-motion:reduce) { .rs-ref-item:hover, .rs-similarity-match:hover, .rs-similarity-passage:hover { transform:none; } }
      .rs-venue-results-panel { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid #57c7d4; background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 84%); box-shadow:0 8px 22px var(--rs-glow1, rgba(84,139,255,.06)); animation:rs-rise .28s ease backwards; }
      .rs-venue-results { display:flex; flex-direction:column; gap:5px; margin-top:6px; }
      .rs-venue-item { display:flex; flex-direction:column; align-items:flex-start; gap:5px; padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-border, rgba(127,127,127,.24)); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-venue-journal { border-left-color:#6db8ff; }
      .rs-venue-conference { border-left-color:#b69cff; }
      .rs-venue-repository { border-left-color:#7be6ce; }
      .rs-venue-item:hover { transform:translateX(2px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 6px 16px var(--rs-shadow, rgba(0,0,0,.14)); }
      @media (prefers-reduced-motion:reduce) { .rs-venue-item:hover { transform:none; } }
      .rs-module-grid > .rs-module-card:nth-child(2) { animation-delay:.04s; }
      .rs-module-grid > .rs-module-card:nth-child(3) { animation-delay:.08s; }
      .rs-module-grid > .rs-module-card:nth-child(4) { animation-delay:.12s; }
      .rs-module-grid > .rs-module-card:nth-child(5) { animation-delay:.16s; }
      .rs-module-grid > .rs-module-card:nth-child(6) { animation-delay:.2s; }
      .rs-module-grid > .rs-module-card:nth-child(7) { animation-delay:.24s; }
      .rs-module-grid > .rs-module-card:nth-child(8) { animation-delay:.28s; }
      .rs-task-board > .rs-task-col:nth-child(2) { animation-delay:.05s; }
      .rs-task-board > .rs-task-col:nth-child(3) { animation-delay:.1s; }
      .rs-task-board > .rs-task-col:nth-child(4) { animation-delay:.15s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(2) { animation-delay:.04s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(3) { animation-delay:.08s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(4) { animation-delay:.12s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(5) { animation-delay:.16s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(6) { animation-delay:.2s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(7) { animation-delay:.24s; }
      .rs-record-grid > .rs-knowledge-card:nth-child(8) { animation-delay:.28s; }
      .rs-record-card h3 { margin:0 0 4px; font-size:12px; }
      .rs-record-card p { font-size:10px; }
      .rs-record-card .rs-writing-form-grid { grid-template-columns:1fr; }
      .rs-record-card textarea { min-height:76px; }
      .rs-stats-result, .rs-profile-result, .rs-clean-result { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.1)), transparent 82%); box-shadow:0 8px 24px var(--rs-glow1, rgba(84,139,255,.08)); animation:rs-rise .28s ease backwards; }
      .rs-profile-result { border-left-color:var(--rs-accent2, #7be6ce); }
      .rs-clean-result { border-left-color:var(--rs-accent2, #7be6ce); }
      .rs-stats-result > strong, .rs-profile-result > strong, .rs-clean-result > strong { display:block; margin-bottom:5px; color:var(--rs-accent, #6db8ff); font-size:12px; }
      .rs-profile-result > strong, .rs-clean-result > strong { color:var(--rs-accent2, #7be6ce); }
      .rs-snapshot-preview { border-left:3px solid var(--rs-accent2, #7be6ce); background:linear-gradient(150deg, var(--rs-surface, rgba(127,127,127,.05)), var(--rs-chip, rgba(109,184,255,.06)) 130%); }
      .rs-snapshot-preview > h2 { color:var(--rs-accent2, #7be6ce); }
      .rs-snapshot-counts { border:1px solid var(--rs-border, rgba(127,127,127,.22)); }
      .rs-snapshot-delta { padding:7px 9px; border-left:3px solid var(--rs-borderStrong, rgba(127,127,127,.4)); border-radius:8px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .24s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-snapshot-delta.is-positive { border-left-color:var(--rs-accent2, #7be6ce); background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.1)), transparent); }
      .rs-snapshot-delta.is-negative { border-left-color:#f0b35e; background:rgba(240,179,94,.07); }
      .rs-snapshot-delta.is-equal { border-left-color:var(--rs-border, rgba(127,127,127,.24)); }
      .rs-snapshot-delta:hover { transform:translateX(2px); box-shadow:0 6px 16px var(--rs-glow1, rgba(84,139,255,.07)); }
      @media (prefers-reduced-motion:reduce) { .rs-snapshot-delta:hover { transform:none; } }
      .rs-version-item { padding:8px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:9px; background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 70%); animation:rs-rise .26s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-version-item .rs-writing-actions { margin-top:6px; }
      .rs-version-item:hover { transform:translateX(2px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 6px 16px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-export-record { padding:8px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent2, #7be6ce); border-radius:9px; background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.07)), transparent 74%); animation:rs-rise .26s ease backwards; }
      @media (prefers-reduced-motion:reduce) { .rs-version-item:hover { transform:none; } }
      .rs-data-profile-columns { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:6px; margin-top:8px; }
      .rs-data-profile-columns .rs-writing-check { padding:8px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent2, #7be6ce); border-radius:9px; background:var(--rs-bg, rgba(127,127,127,.04)); animation:rs-rise .28s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-data-profile-columns .rs-writing-check:nth-child(2) { animation-delay:.04s; }
      .rs-data-profile-columns .rs-writing-check:nth-child(3) { animation-delay:.08s; }
      .rs-data-profile-columns .rs-writing-check:nth-child(4) { animation-delay:.12s; }
      .rs-data-profile-columns .rs-writing-check:hover { transform:translateY(-1px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 6px 16px var(--rs-glow1, rgba(84,139,255,.1)); }
      @media (prefers-reduced-motion:reduce) { .rs-data-profile-columns .rs-writing-check:hover { transform:none; } }
      .rs-discover-hint { margin-top:5px; color:var(--rs-muted, #aab4c0); font-size:9px; line-height:1.6; }
      .rs-discover-list { display:flex; flex-direction:column; gap:6px; margin-top:7px; max-height:340px; overflow:auto; padding-right:2px; }
      .rs-disc-card { padding:8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; background:var(--rs-surface, rgba(127,127,127,.05)); animation:rs-rise .25s ease backwards; transition:transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-disc-card.is-downloadable { border-left:3px solid var(--rs-accent2, #7be6ce); background:linear-gradient(120deg, var(--rs-chip, rgba(109,184,255,.08)), var(--rs-surface, rgba(127,127,127,.05)) 52%); }
      .rs-disc-card.is-metadata-only { border-left:3px solid var(--rs-border, rgba(127,127,127,.24)); }
      .rs-disc-card:hover { transform:translateY(-1px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 6px 18px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-disc-card-top { display:flex; align-items:flex-start; justify-content:space-between; gap:6px; flex-wrap:wrap; }
      .rs-disc-title { color:var(--rs-text, inherit); font-size:11px; font-weight:650; line-height:1.45; transition:color .18s ease; }
      .rs-disc-card:hover .rs-disc-title { color:var(--rs-accent, #6db8ff); }
      .rs-disc-badge { flex:0 0 auto; padding:2px 6px; border:1px solid rgba(137,184,176,.45); border-radius:999px; color:var(--rs-accent2, #89b8b0); font-size:8px; white-space:nowrap; }
      .rs-disc-badge.is-muted { border-color:var(--rs-border, rgba(127,127,127,.22)); color:var(--rs-muted, #aab4c0); }
      .rs-disc-badge:not(.is-muted) { background:var(--rs-chip, rgba(109,184,255,.08)); box-shadow:0 0 12px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-disc-meta { margin-top:3px; color:var(--rs-muted, #aab4c0); font-size:9px; line-height:1.55; }
      .rs-disc-abstract { margin-top:4px; color:var(--rs-muted, #aab4c0); font-size:9px; line-height:1.55; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
      .rs-disc-chips { display:flex; flex-wrap:wrap; gap:4px; margin-top:5px; }
      .rs-disc-chip { padding:1px 5px; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.12)); color:var(--rs-muted, #aab4c0); font-size:8px; }
      .rs-disc-chip.is-cat { color:var(--rs-accent, #7d9fc4); }
      .rs-disc-actions { display:flex; flex-wrap:wrap; align-items:center; gap:5px; margin-top:6px; }
      .rs-disc-actions .rs-web-link { flex:0 1 auto; min-height:26px; padding:4px 8px; font-size:9px; }
      .rs-disc-actions .rs-disc-acquire { min-height:26px; padding:4px 9px; font-size:9px; }
      @media (prefers-reduced-motion:reduce) { .rs-web-result:hover, .rs-disc-card:hover { transform:none; } }
      .rs-file-btn { position:relative; }
      .rs-file-input { position:absolute; width:1px; height:1px; opacity:0; overflow:hidden; pointer-events:none; }
      .rs-rating-row { display:flex; align-items:center; gap:3px; margin-top:8px; }
      .rs-star { border:0; padding:1px 2px; background:transparent; color:var(--rs-muted, #aab4c0); font-size:18px; line-height:1; cursor:pointer; transition:transform .15s ease,color .15s ease,text-shadow .15s ease; }
      .rs-star:hover { transform:scale(1.13); color:#f4c95d; }
      .rs-star:disabled { opacity:.55; cursor:default; transform:none; }
      .rs-star.is-on { color:#f4c95d; text-shadow:0 0 12px rgba(244,201,93,.38); }
      .rs-rating-value { margin-left:4px; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-figure-panel { margin-top:14px; padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:16px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); backdrop-filter:blur(16px); animation:rs-rise .4s ease backwards; }
      .rs-figure-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:10px; margin-top:10px; }
      .rs-figure-card { padding:9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:11px; background:var(--rs-bg, rgba(127,127,127,.05)); min-width:0; overflow:hidden; animation:rs-rise .34s ease backwards; transition:transform .22s ease, box-shadow .22s ease, border-color .22s ease; }
      .rs-figure-card:hover { transform:translateY(-3px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 12px 28px var(--rs-glow1, rgba(84,139,255,.14)), 0 8px 20px var(--rs-shadow, rgba(0,0,0,.14)); }
      .rs-figure-card:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 12px 28px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-figure-img { display:block; width:100%; height:130px; object-fit:contain; border-radius:8px; background:#fff; transition:transform .35s ease, filter .25s ease; }
      .rs-figure-card:hover .rs-figure-img { transform:scale(1.03); filter:saturate(1.06); }
      .rs-figure-nofig { display:grid; place-items:center; height:130px; border-radius:8px; background:var(--rs-chip, rgba(109,184,255,.08)); color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-figure-title { margin-top:7px; color:var(--rs-text, inherit); font-size:11px; font-weight:600; line-height:1.45; overflow-wrap:anywhere; transition:color .2s ease; }
      .rs-figure-card:hover .rs-figure-title { color:var(--rs-accent, #6db8ff); }
      .rs-figure-meta { margin-top:4px; color:var(--rs-muted, #aab4c0); font-size:9px; line-height:1.55; overflow-wrap:anywhere; }
      .rs-chart-panel { margin-top:14px; padding:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:16px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); backdrop-filter:blur(16px); animation:rs-rise .4s ease backwards; }
      .rs-chart-panel:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 18px 44px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-chart-panel.is-busy { border-color:var(--rs-accent, #6db8ff); }
      .rs-chart-panel.is-busy::before { animation-duration:1.2s; opacity:1; }
      .rs-chart-panel.is-busy .rs-progress-bar { background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 0 14px var(--rs-glow1, rgba(84,139,255,.2)); animation:rs-progress-slide 1.05s ease-in-out infinite, rs-title-flow 1.8s linear infinite; }
      .rs-chart-panel.is-busy .rs-btn:disabled { cursor:progress; }
      .rs-chart-hint { margin:8px 0; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.65; }
      .rs-chart-source { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
      .rs-chart-source .rs-filter-select { flex:1 1 220px; min-width:160px; }
      .rs-chart-path { flex:2 1 280px; min-width:170px; padding:6px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:8px; background:var(--rs-bg, transparent); color:var(--rs-text, inherit); font:inherit; font-size:10px; transition:border-color .18s ease, box-shadow .18s ease; }
      .rs-chart-path:focus { outline:none; border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-chart-status { margin-top:8px; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.6; overflow-wrap:anywhere; }
      .rs-chart-success { color:var(--rs-accent, #6db8ff); }
      .rs-chart-source-context { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:7px; }
      .rs-chart-source-badge { padding:2px 7px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:9px; line-height:1.5; }
      .rs-chart-source-badge.is-custom { color:var(--rs-muted, #aab4c0); }
      .rs-chart-source-hint { color:var(--rs-muted, #aab4c0); font-size:9.5px; line-height:1.5; }
      .rs-chart-builder { margin-top:10px; }
      .rs-chart-meta { color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.5; overflow-wrap:anywhere; }
      .rs-chart-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(165px, 1fr)); gap:8px; margin-top:8px; }
      .rs-chart-field { display:flex; flex-direction:column; gap:3px; min-width:0; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-chart-field select, .rs-chart-field input[type="text"], .rs-chart-field input[type="number"] { width:100%; box-sizing:border-box; padding:5px 7px; border:1px solid var(--rs-border, rgba(127,127,127,.25)); border-radius:7px; background:var(--rs-surface, transparent); color:var(--rs-text, inherit); font:inherit; font-size:10px; transition:border-color .18s ease, box-shadow .18s ease, background .18s ease; }
      .rs-chart-field select:focus, .rs-chart-field input[type="text"]:focus, .rs-chart-field input[type="number"]:focus { outline:none; border-color:var(--rs-accent, #6db8ff); background:var(--rs-surface, transparent); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)), 0 0 16px var(--rs-glow1, rgba(84,139,255,.06)); }
      .rs-chart-field select[multiple] { min-height:64px; }
      .rs-chart-field.rs-chart-wide { grid-column:1 / -1; }
      .rs-chart-check { display:flex; align-items:center; gap:6px; align-self:end; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.5; }
      .rs-chart-check input { accent-color:var(--rs-accent, #6db8ff); }
      .rs-chart-actions { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:10px; }
      .rs-chart-actions .rs-btn:not(.rs-btn-primary) { border-left-width:3px; }
      .rs-chart-actions .rs-btn:nth-of-type(1) { border-left-color:#6db8ff; }
      .rs-chart-actions .rs-btn:nth-of-type(2) { border-left-color:#b69cff; }
      .rs-chart-actions .rs-btn:nth-of-type(3) { border-left-color:#f0b35e; }
      .rs-chart-actions .rs-btn:nth-of-type(4) { border-left-color:#6fc69d; }
      .rs-chart-actions .rs-btn:nth-of-type(5) { border-left-color:#57c7d4; }
      .rs-dashboard { display:grid; grid-template-columns:minmax(0,1.25fr) minmax(280px,.75fr); gap:14px; margin-top:16px; }
      .rs-dashboard-card { position:relative; overflow:hidden; isolation:isolate; padding:18px 20px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:18px; background:linear-gradient(150deg, var(--rs-surface, rgba(127,127,127,.06)), var(--rs-bg, rgba(127,127,127,.04))); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); animation:rs-rise .5s ease backwards; }
      .rs-dashboard-card:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 18px 44px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-dashboard-card::before { content:""; position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(30rem 16rem at 0% 0%, var(--rs-chip, rgba(109,184,255,.1)), transparent 70%); opacity:.55; animation:rs-head-aura 8s ease-in-out infinite alternate; }
      .rs-dashboard > .rs-dashboard-card:nth-child(2)::before { animation-delay:-2s; }
      .rs-dashboard > .rs-dashboard-card:nth-child(3)::before { animation-delay:-4s; }
      .rs-dashboard > .rs-dashboard-card:nth-child(4)::before { animation-delay:-6s; }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard-card::before { animation:none !important; } }
      .rs-dashboard > .rs-dashboard-card:nth-child(2) { animation-delay:.06s; }
      .rs-dashboard > .rs-dashboard-card:nth-child(3) { animation-delay:.1s; }
      .rs-dashboard > .rs-dashboard-card:nth-child(4) { animation-delay:.14s; }
      .rs-dashboard-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:12px; }
      .rs-dashboard-head h2 { margin:0 0 4px; font-size:18px; line-height:1.3; }
      .rs-dashboard-head p { margin:0; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.55; }
      .rs-dashboard-total { flex-shrink:0; padding:5px 10px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:11px; font-weight:600; }
      .rs-asset-bars { display:flex; flex-direction:column; gap:8px; }
      .rs-asset-row { display:grid; grid-template-columns:76px minmax(80px,1fr) 32px; align-items:center; gap:8px; font-size:11px; }
      .rs-asset-label { color:var(--rs-muted, #aab4c0); }
      .rs-asset-track { height:9px; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); overflow:hidden; }
      .rs-asset-fill { position:relative; overflow:hidden; height:100%; border-radius:inherit; transition:width .4s ease; transform-origin:0 50%; box-shadow:0 0 12px rgba(109,184,255,.18); animation:rs-bar-grow .75s cubic-bezier(.22,.8,.3,1) backwards; }
      .rs-asset-fill::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(100deg, transparent 20%, rgba(255,255,255,.35) 46%, transparent 68%); transform:translateX(-120%); animation:rs-bar-shimmer 5.2s ease-in-out infinite; }
      .rs-asset-value { text-align:right; color:var(--rs-text, inherit); }
      .rs-dashboard-links { display:flex; flex-wrap:wrap; gap:7px; margin-top:14px; }
      .rs-dashboard-links button { border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; background:transparent; color:var(--rs-accent, #6db8ff); font:inherit; font-size:11px; padding:6px 9px; cursor:pointer; transition:background .2s ease, border-color .2s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-dashboard-links button:hover { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); transform:translateY(-1px); box-shadow:0 5px 14px var(--rs-glow1, rgba(84,139,255,.1)); }
      @media (hover:none) { .rs-dashboard-links button:hover { transform:none; } }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard-links button:hover { transform:none; } }
      .rs-dashboard-next { grid-column:1 / -1; }
      .rs-dashboard-suggestions { display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:9px; }
      .rs-dashboard-suggestion { display:flex; align-items:center; gap:10px; min-width:0; padding:11px 12px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:11px; background:var(--rs-surface, transparent); color:var(--rs-text, inherit); font:inherit; text-align:left; cursor:pointer; animation:rs-rise .34s ease backwards; transition:transform .18s ease, background .18s ease, border-color .18s ease, box-shadow .18s ease; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(2) { animation-delay:.04s; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(3) { animation-delay:.08s; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(4) { animation-delay:.12s; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(5) { animation-delay:.16s; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(6) { animation-delay:.2s; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(7) { animation-delay:.24s; }
      .rs-dashboard-suggestions .rs-dashboard-suggestion:nth-child(8) { animation-delay:.28s; }
      .rs-dashboard-suggestion:hover { transform:translateY(-1px); background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); box-shadow:0 8px 22px rgba(0,0,0,.12); }
      .rs-dashboard-suggestion-count { flex:0 0 auto; display:grid; place-items:center; min-width:30px; height:30px; padding:0 5px; border-radius:9px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:14px; font-weight:700; }
      .rs-dashboard-suggestion-copy { display:flex; flex-direction:column; gap:2px; min-width:0; flex:1; }
      .rs-dashboard-suggestion-copy strong { font-size:11px; line-height:1.4; }
      .rs-dashboard-suggestion-copy span { color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.5; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .rs-dashboard-suggestion-go { flex:0 0 auto; color:var(--rs-muted, #aab4c0); transition:transform .18s ease, color .18s ease; }
      .rs-dashboard-suggestion:hover .rs-dashboard-suggestion-go { transform:translateX(2px); color:var(--rs-accent, #6db8ff); }
      @media (max-width:720px) { .rs-dashboard-suggestions { grid-template-columns:1fr; } }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard-suggestion, .rs-dashboard-suggestion-go { transition:none; } .rs-dashboard-suggestion:hover { transform:none; } }
      .rs-dashboard-recent-list { position:relative; display:flex; flex-direction:column; gap:4px; max-height:278px; overflow:auto; padding-right:2px; padding-left:12px; }
      .rs-dashboard-recent-list::before { content:""; position:absolute; left:2px; top:5px; bottom:5px; width:1px; border-radius:999px; background:linear-gradient(180deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); opacity:.35; }
      .rs-dashboard-recent-item { position:relative; display:flex; align-items:center; gap:7px; width:100%; padding:5px 7px; border:1px solid transparent; border-radius:8px; background:transparent; color:var(--rs-text, inherit); font:inherit; text-align:left; }
      .rs-dashboard-recent-item::before { content:""; position:absolute; left:-9px; top:50%; width:5px; height:5px; border-radius:50%; transform:translateY(-50%); background:var(--rs-muted, #aab4c0); opacity:.55; }
      button.rs-dashboard-recent-item::before { background:var(--rs-accent, #6db8ff); opacity:.9; box-shadow:0 0 8px var(--rs-glow1, rgba(84,139,255,.2)); }
      button.rs-dashboard-recent-item { cursor:pointer; transition:background .16s ease, border-color .16s ease, transform .16s ease; }
      button.rs-dashboard-recent-item:hover { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-border, rgba(127,127,127,.22)); transform:translateX(2px); }
      button.rs-dashboard-recent-item:hover::before { box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.12)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.22)); }
      button.rs-dashboard-recent-item::after { content:""; flex:0 0 auto; width:6px; height:6px; margin-left:4px; border-top:1.5px solid var(--rs-accent, #6db8ff); border-right:1.5px solid var(--rs-accent, #6db8ff); transform:rotate(45deg); opacity:.35; transition:transform .16s ease, opacity .16s ease; }
      button.rs-dashboard-recent-item:hover::after, button.rs-dashboard-recent-item:focus-visible::after { opacity:1; transform:translateX(2px) rotate(45deg); }
      @media (hover:none) { button.rs-dashboard-recent-item:hover::after { transform:rotate(45deg) !important; } }
      @media (prefers-reduced-motion:reduce) { button.rs-dashboard-recent-item::after { transition:none; } button.rs-dashboard-recent-item:hover::after, button.rs-dashboard-recent-item:focus-visible::after { transform:rotate(45deg); } }
      .rs-dashboard-recent-time { flex:0 0 auto; color:var(--rs-muted, #aab4c0); font-size:9px; font-variant-numeric:tabular-nums; }
      .rs-dashboard-recent-kind { flex:0 0 auto; padding:2px 6px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:9px; line-height:1.4; }
      .rs-dashboard-recent-detail { min-width:0; flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:10px; line-height:1.5; }
      @media (prefers-reduced-motion:reduce) { button.rs-dashboard-recent-item { transition:none; } button.rs-dashboard-recent-item:hover { transform:none; } }
      .rs-backtop { position:fixed; right:26px; bottom:82px; z-index:55; display:grid; place-items:center; width:42px; height:42px; border-radius:50%; border:1px solid var(--rs-borderStrong, rgba(138,163,190,.4)); background:var(--rs-surface, #18202b); color:var(--rs-text, #edf2f7); font-size:18px; line-height:1; cursor:pointer; box-shadow:0 12px 30px var(--rs-shadow, rgba(0,0,0,.28)); backdrop-filter:blur(10px); transition:transform .18s ease, border-color .18s ease, color .18s ease, box-shadow .18s ease; animation:rs-toast-in .2s ease both; }
      .rs-backtop::before { content:""; position:absolute; inset:-4px; border-radius:50%; pointer-events:none; background:conic-gradient(var(--rs-accent, #6db8ff) calc(var(--rs-scroll-progress, 0) * 1turn), transparent 0); -webkit-mask:radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px)); mask:radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px)); opacity:.9; }
      .rs-backtop:hover { transform:translateY(-2px); border-color:var(--rs-accent, #6db8ff); color:var(--rs-accent, #6db8ff); box-shadow:0 12px 28px var(--rs-glow1, rgba(84,139,255,.2)), 0 8px 22px var(--rs-shadow, rgba(0,0,0,.24)); }
      .rs-backtop:active { transform:translateY(0) scale(.94); }
      @media (prefers-reduced-motion:reduce) { .rs-backtop:hover, .rs-backtop:active { transform:none; } }
      .rs-backtop:focus-visible { outline:2px solid var(--rs-accent, #6db8ff); outline-offset:2px; }
      @media (prefers-reduced-motion:reduce) { .rs-backtop, .rs-backtop:hover { transition:none; transform:none; animation:none; } }
      .rs-scroll-progress { position:fixed; top:0; left:0; right:0; z-index:71; height:2px; pointer-events:none; transform-origin:0 50%; transform:scaleX(var(--rs-scroll-progress, 0)); background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 0 16px var(--rs-glow1, rgba(84,139,255,.24)); opacity:.92; animation:rs-title-flow 3.2s linear infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-scroll-progress { animation:none !important; transition:none !important; } }
      .rs-batch-progress { position:fixed; top:10px; left:50%; transform:translateX(-50%); z-index:70; width:min(360px, calc(100vw - 32px)); padding:8px 12px 9px; border:1px solid var(--rs-borderStrong, rgba(138,163,190,.4)); border-radius:11px; background:var(--rs-surface, #18202b); color:var(--rs-text, #edf2f7); box-shadow:0 12px 30px var(--rs-shadow, rgba(0,0,0,.28)); backdrop-filter:blur(12px); animation:rs-toast-in .2s ease both; }
      .rs-batch-progress-label { margin-bottom:5px; font-size:10px; line-height:1.5; }
      .rs-batch-progress-track { height:5px; border-radius:999px; overflow:hidden; background:var(--rs-chip, rgba(127,127,127,.14)); }
      .rs-batch-progress-fill { height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; animation:rs-title-flow 2.8s linear infinite; transition:width .2s ease; }
      @media (prefers-reduced-motion:reduce) { .rs-batch-progress, .rs-batch-progress-fill { animation:none; transition:none; } }
      .rs-task-donut-wrap { display:flex; flex-wrap:wrap; align-items:center; gap:16px; }
      .rs-task-donut { width:118px; height:118px; flex-shrink:0; border-radius:50%; display:grid; place-items:center; box-shadow:0 0 26px rgba(109,184,255,.12); animation:rs-donut-breathe 5.5s ease-in-out infinite alternate; }
      .rs-task-donut-hole { width:84px; height:84px; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; background:var(--rs-bg, #141a24); border:1px solid var(--rs-border, rgba(127,127,127,.22)); }
      .rs-task-donut-hole b { font-size:24px; line-height:1; }
      .rs-task-donut-hole span { margin-top:3px; color:var(--rs-muted, #aab4c0); font-size:9px; }
      .rs-task-legend { display:flex; flex:1; min-width:110px; flex-direction:column; gap:6px; }
      .rs-task-legend-row { display:grid; grid-template-columns:8px 1fr auto; align-items:center; gap:6px; color:var(--rs-muted, #aab4c0); font-size:11px; }
      .rs-task-dot { width:8px; height:8px; border-radius:50%; }
      .rs-dashboard-open-tasks { display:flex; flex-direction:column; gap:5px; margin-top:14px; padding-top:10px; border-top:1px solid var(--rs-border, rgba(127,127,127,.22)); }
      .rs-dashboard-task-row { display:flex; align-items:center; gap:7px; padding:6px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; background:transparent; color:var(--rs-text, inherit); font:inherit; font-size:10px; text-align:left; cursor:pointer; transition:background .18s ease, border-color .18s ease, transform .18s ease, box-shadow .18s ease; }
      .rs-dashboard-task-row:hover { background:var(--rs-chip, rgba(109,184,255,.1)); border-color:var(--rs-accent, #6db8ff); transform:translateX(2px); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.1)); }
      @media (hover:none) { .rs-dashboard-task-row:hover { transform:none; } }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard-task-row:hover { transform:none; } }
      .rs-dashboard-task-dot { width:7px; height:7px; flex-shrink:0; border-radius:50%; }
      .rs-dashboard-task-title { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .rs-dashboard-task-meta { flex-shrink:0; color:var(--rs-muted, #aab4c0); font-size:9px; }
      .rs-dashboard-empty { margin-top:12px; padding:11px; border:1px dashed var(--rs-border, rgba(127,127,127,.22)); border-radius:10px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.6; }
      .rs-dashboard-empty button { margin-left:5px; border:none; background:transparent; color:var(--rs-accent, #6db8ff); font:inherit; cursor:pointer; padding:0; transition:color .18s ease, transform .18s ease; }
      .rs-dashboard-empty button:hover { color:var(--rs-accent2, #7be6ce); transform:translateX(2px); }
      .rs-gallery-showcase { grid-column:1 / -1; padding:16px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:16px; background:linear-gradient(140deg, var(--rs-surface, rgba(127,127,127,.06)), var(--rs-bg, rgba(127,127,127,.04))); }
      .rs-showcase-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:10px; }
      .rs-showcase-head h2 { margin:0 0 3px; font-size:17px; }
      .rs-showcase-head p { margin:0; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.55; }
      .rs-showcase-count { flex-shrink:0; padding:4px 9px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:10px; }
      .rs-showcase-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; }
      .rs-showcase-card { margin:0; padding:8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:12px; background:var(--rs-bg, rgba(127,127,127,.05)); overflow:hidden; animation:rs-rise .36s ease backwards; transition:transform .22s ease, box-shadow .22s ease, border-color .22s ease; }
      .rs-showcase-grid .rs-showcase-card:nth-child(2) { animation-delay:.05s; }
      .rs-showcase-grid .rs-showcase-card:nth-child(3) { animation-delay:.1s; }
      .rs-showcase-grid .rs-showcase-card:nth-child(4) { animation-delay:.15s; }
      .rs-showcase-card:hover { transform:translateY(-3px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 14px 30px var(--rs-glow1, rgba(84,139,255,.14)), 0 8px 20px var(--rs-shadow, rgba(0,0,0,.14)); }
      .rs-showcase-img { display:block; width:100%; height:140px; object-fit:contain; border-radius:8px; background:rgba(255,255,255,.92); transition:transform .35s ease, filter .25s ease; }
      .rs-showcase-card:hover .rs-showcase-img { transform:scale(1.025); filter:saturate(1.07); }
      .rs-showcase-empty { display:grid; place-items:center; height:140px; border-radius:8px; background:var(--rs-chip, rgba(127,127,127,.12)); color:var(--rs-muted, #aab4c0); font-size:11px; }
      .rs-showcase-card figcaption { display:flex; flex-direction:column; gap:2px; margin-top:6px; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.45; }
      .rs-showcase-card figcaption strong { color:var(--rs-text, inherit); font-size:11px; font-weight:600; overflow-wrap:anywhere; transition:color .2s ease; }
      .rs-showcase-card:hover figcaption strong { color:var(--rs-accent, #6db8ff); }
      .rs-task-board-shell { padding:18px 20px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:18px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 18px 50px var(--rs-shadow, rgba(0,0,0,.16)); }
      .rs-task-board-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
      .rs-task-board-head h2 { margin:0 0 4px; font-size:18px; }
      .rs-task-board-head p { margin:0; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.6; }
      .rs-task-board-summary { flex-shrink:0; padding:5px 10px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:11px; font-weight:600; }
      .rs-task-board-progress-track { position:relative; height:6px; margin:10px 0 7px; overflow:hidden; border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.14)); box-shadow:inset 0 0 0 1px var(--rs-border, rgba(127,127,127,.18)); }
      .rs-task-board-progress-fill { position:relative; height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 0 14px var(--rs-glow1, rgba(84,139,255,.2)); transition:width .35s cubic-bezier(.22,.8,.3,1); animation:rs-title-flow 4s linear infinite; }
      .rs-task-board-progress-fill::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(100deg, transparent 20%, rgba(255,255,255,.3) 46%, transparent 68%); transform:translateX(-120%); animation:rs-bar-shimmer 4.6s ease-in-out infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-idea-score-fill::after, .rs-task-board-progress-fill::after { animation:none !important; opacity:0; } }
      .rs-task-board-tools { display:flex; flex-wrap:wrap; justify-content:flex-end; align-items:center; gap:6px; }
      .rs-task-board-tools .rs-btn { min-height:30px; padding:6px 9px; font-size:10px; }
      .rs-task-board-tools .rs-filter-select { width:auto; max-width:170px; min-height:30px; padding:6px 8px; font-size:10px; }
      .rs-task-board-tools .rs-filter-select.is-active { border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.08)); color:var(--rs-text, inherit); }
      @keyframes rs-active-filter-breathe { 0%, 100% { box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.08)), 0 0 4px var(--rs-glow1, rgba(84,139,255,.1)); } 50% { box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.12)), 0 0 15px var(--rs-glow1, rgba(84,139,255,.22)); } }
      .rs-task-board-tools .rs-filter-select.is-active, .rs-filter-grid .rs-filter-select.is-active, .rs-task-input.is-active, .rs-task-priority.is-active, .rs-idea-status.is-active, .rs-idea-tag.is-active, .rs-idea-project.is-active, .rs-task-project.is-active { animation:rs-active-filter-breathe 4.2s ease-in-out infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-task-board-tools .rs-filter-select.is-active, .rs-filter-grid .rs-filter-select.is-active, .rs-task-input.is-active, .rs-task-priority.is-active, .rs-idea-status.is-active, .rs-idea-tag.is-active, .rs-idea-project.is-active, .rs-task-project.is-active { animation:none !important; } }
      .rs-task-search { width:150px; padding:6px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; background:var(--rs-surface, rgba(127,127,127,.06)); color:var(--rs-text, inherit); font:inherit; font-size:10px; }
      .rs-task-search::placeholder { color:var(--rs-muted, #aab4c0); }
      .rs-task-search-clear { display:inline-grid; place-items:center; width:28px; height:28px; padding:0; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:15px; line-height:1; cursor:pointer; }
      .rs-task-search-clear:hover { color:var(--rs-text, inherit); border-color:var(--rs-accent, #7d9fc4); background:var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-task-composer { margin-top:12px; padding:12px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:12px; background:var(--rs-bg, rgba(127,127,127,.05)); transition:border-color .2s ease, box-shadow .2s ease; }
      .rs-task-composer:focus-within, .rs-idea-composer:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.12)), 0 10px 28px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-task-composer-grid { display:grid; grid-template-columns:minmax(180px,1.8fr) repeat(2,minmax(110px,.9fr)) repeat(2,minmax(100px,.7fr)) auto; gap:8px; align-items:end; }
      .rs-task-field { display:flex; min-width:0; flex-direction:column; gap:4px; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-task-field-notes { grid-column:1 / -1; }
      .rs-task-input { width:100%; box-sizing:border-box; padding:7px 8px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:8px; background:var(--rs-surface, rgba(127,127,127,.06)); color:var(--rs-text, inherit); font:inherit; font-size:11px; transition:border-color .18s ease, box-shadow .18s ease; }
      .rs-task-input.is-active { border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.08)); }
      .rs-task-input:focus { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-task-input:focus-visible, .rs-task-move:focus-visible, .rs-dashboard-links button:focus-visible, .rs-dashboard-task-row:focus-visible { outline:2px solid var(--rs-accent, #6db8ff); outline-offset:1px; }
      .rs-task-add-btn { align-self:end; white-space:nowrap; }
      .rs-task-message { display:flex; align-items:flex-start; gap:8px; margin-top:10px; padding:8px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:9px; background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.1)), transparent 85%); box-shadow:0 4px 14px var(--rs-glow1, rgba(84,139,255,.07)); font-size:11px; line-height:1.5; animation:rs-rise .22s ease backwards; }
      .rs-task-message::before { content:""; flex:0 0 auto; width:7px; height:7px; margin-top:4px; border-radius:50%; background:linear-gradient(135deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce)); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.12)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.22)); animation:rs-toast-pulse 2.8s ease-in-out infinite; }
      .rs-task-message.rs-task-success::before { background:var(--rs-accent2, #7be6ce); }
      .rs-task-message.rs-web-error::before { background:var(--rs-state-error, #ff8eaa); box-shadow:0 0 0 3px rgba(227,114,114,.12), 0 0 12px rgba(227,114,114,.24); }
      @media (prefers-reduced-motion:reduce) { .rs-task-message::before { animation:none !important; } }
      .rs-task-success { border-left-color:var(--rs-accent2, #7be6ce); color:var(--rs-accent2, #7be6ce); }
      .rs-task-message.rs-web-error { border-left-color:var(--rs-state-error, #ff8eaa); background:linear-gradient(145deg, rgba(255,142,170,.09), transparent 85%); box-shadow:0 4px 14px rgba(255,142,170,.08); }
      .rs-web-status.rs-web-error, .rs-chart-status.rs-web-error { margin-top:9px; padding:7px 9px; border-left:3px solid var(--rs-state-error, #ff8eaa); border-radius:7px; background:rgba(255,142,170,.07); animation:rs-rise .22s ease backwards; }
      .rs-chart-status.rs-chart-success { margin-top:9px; padding:7px 9px; border-left:3px solid var(--rs-accent2, #7be6ce); border-radius:7px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent2, #7be6ce); animation:rs-rise .22s ease backwards; }
      .rs-task-board { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); align-items:start; gap:10px; margin-top:14px; }
      .rs-task-col { --rs-col-accent:var(--rs-accent, #6db8ff); position:relative; overflow:hidden; min-width:0; min-height:140px; padding:10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:13px; background:var(--rs-bg, rgba(127,127,127,.05)); animation:rs-rise .3s ease backwards; transition:border-color .2s ease, box-shadow .2s ease, background .2s ease; }
      .rs-task-col::before { content:""; position:absolute; left:0; right:0; top:0; height:2px; pointer-events:none; background:linear-gradient(90deg, transparent, var(--rs-col-accent), transparent); background-size:200% 100%; opacity:.8; animation:rs-title-flow 6.5s ease-in-out infinite alternate; }
      @media (prefers-reduced-motion:reduce) { .rs-task-col::before { animation:none !important; } }
      .rs-task-col:hover { border-color:var(--rs-col-accent); box-shadow:0 8px 24px var(--rs-shadow, rgba(0,0,0,.2)); }
      .rs-task-col-head { display:flex; align-items:center; justify-content:space-between; gap:8px; padding-bottom:8px; margin-bottom:4px; border-bottom:1px solid var(--rs-border, rgba(127,127,127,.22)); font-size:12px; font-weight:600; }
      .rs-task-col-todo { --rs-col-accent:#6fb6ff; }
      .rs-task-col-doing { --rs-col-accent:#f0b35e; }
      .rs-task-col-blocked { --rs-col-accent:#e37272; }
      .rs-task-col-done { --rs-col-accent:#6fc69d; }
      .rs-task-col-todo .rs-task-col-head { color:#6fb6ff; }
      .rs-task-col-doing .rs-task-col-head { color:#f0b35e; }
      .rs-task-col-blocked .rs-task-col-head { color:#e37272; }
      .rs-task-col-done .rs-task-col-head { color:#6fc69d; }
      .rs-task-col-count { min-width:22px; text-align:center; padding:1px 6px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.12)); color:var(--rs-col-accent); font-size:10px; transition:background .18s ease, box-shadow .18s ease; }
      .rs-task-col:hover .rs-task-col-count { background:var(--rs-chip, rgba(109,184,255,.16)); box-shadow:0 0 14px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-task-col-tools { display:flex; align-items:center; gap:4px; }
      .rs-task-bulk { padding:2px 5px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:6px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:8px; cursor:pointer; white-space:nowrap; }
      .rs-task-bulk:hover:not(:disabled) { color:var(--rs-accent, #7d9fc4); border-color:var(--rs-accent, #7d9fc4); }
      .rs-task-bulk:disabled { opacity:.45; cursor:wait; }
      .rs-task-card { margin-top:8px; padding:10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:11px; background:var(--rs-surface, rgba(127,127,127,.06)); box-shadow:0 6px 18px rgba(0,0,0,.08); animation:rs-rise .32s ease backwards; transition:transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
      .rs-task-card:hover { transform:translateY(-2px); border-color:var(--rs-accent, #6db8ff); box-shadow:0 12px 26px var(--rs-glow1, rgba(84,139,255,.14)), 0 8px 20px var(--rs-shadow, rgba(0,0,0,.16)); }
      .rs-task-card-title { font-size:12px; font-weight:600; line-height:1.45; overflow-wrap:anywhere; }
      .rs-task-card-meta, .rs-task-card-notes { margin-top:4px; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.55; overflow-wrap:anywhere; }
      .rs-task-card-meta { display:flex; flex-wrap:wrap; align-items:center; gap:5px; }
      .rs-task-due, .rs-task-priority { display:inline-flex; align-items:center; padding:1px 6px; border:1px solid transparent; border-radius:999px; font-size:9px; line-height:1.5; transition:transform .16s ease, border-color .16s ease, box-shadow .16s ease; }
      .rs-task-due:hover, .rs-task-priority:hover { transform:translateY(-1px); border-color:var(--rs-borderStrong, rgba(127,127,127,.4)); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.08)); }
      @media (prefers-reduced-motion:reduce) { .rs-task-due:hover, .rs-task-priority:hover { transform:none; } }
      .rs-task-due { background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-muted, #aab4c0); }
      .rs-task-due-ok { background:rgba(111,198,157,.12); color:#6fc69d; }
      .rs-task-due-overdue { background:rgba(227,114,114,.16); color:#ff9a9a; font-weight:600; }
      .rs-task-due-today { background:rgba(240,179,94,.17); color:#f0b35e; font-weight:600; }
      .rs-task-due-soon { background:rgba(109,184,255,.13); color:var(--rs-accent, #6db8ff); }
      .rs-task-priority { padding:2px 6px; border:1px solid transparent; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-muted, #aab4c0); font:inherit; font-size:9px; line-height:1.45; cursor:pointer; transition:border-color .16s ease, box-shadow .16s ease, background .16s ease; }
      .rs-task-priority:hover, .rs-task-priority:focus-visible { border-color:currentColor; box-shadow:0 0 10px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-task-priority.is-active { border-color:currentColor; box-shadow:0 0 0 2px var(--rs-chip, rgba(109,184,255,.08)), 0 0 10px var(--rs-glow1, rgba(84,139,255,.14)); }
      .rs-task-priority-high, .rs-task-priority-urgent, .rs-task-priority-critical { background:rgba(227,114,114,.15); color:#ff9a9a; font-weight:600; }
      .rs-task-priority-low { background:transparent; opacity:.78; }
      @media (prefers-reduced-motion:reduce) { .rs-task-priority { transition:none; } }
      .rs-task-project { max-width:100%; padding:2px 6px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:999px; background:var(--rs-chip, rgba(127,127,127,.1)); color:var(--rs-accent2, #7be6ce); font:inherit; font-size:9px; line-height:1.5; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; cursor:pointer; transition:border-color .16s ease, box-shadow .16s ease, background .16s ease; }
      .rs-task-project:hover, .rs-task-project:focus-visible { border-color:var(--rs-accent2, #7be6ce); box-shadow:0 0 10px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-task-project.is-active { border-color:var(--rs-accent2, #7be6ce); background:var(--rs-chip, rgba(123,230,206,.13)); box-shadow:0 0 0 2px var(--rs-chip, rgba(123,230,206,.08)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.16)); }
      @media (prefers-reduced-motion:reduce) { .rs-task-project { transition:none; } }
      .rs-task-card-actions { display:flex; flex-wrap:wrap; gap:5px; margin-top:8px; }
      .rs-task-move { padding:4px 7px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:7px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:9px; cursor:pointer; transition:color .16s ease, border-color .16s ease, background-color .16s ease, box-shadow .16s ease; }
      .rs-task-move:hover:not(:disabled) { color:var(--rs-text, inherit); border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:0 3px 10px var(--rs-glow1, rgba(84,139,255,.1)); }
      .rs-task-move:disabled { opacity:.5; cursor:wait; }
      .rs-task-move-todo { color:var(--rs-accent, #6db8ff); border-color:rgba(109,184,255,.35); }
      .rs-task-move-doing { color:#f0b35e; border-color:rgba(240,179,94,.42); }
      .rs-task-move-blocked { color:#ff9e9e; border-color:rgba(227,114,114,.42); }
      .rs-task-move-done { color:#6fc69d; border-color:rgba(111,198,157,.42); }
      .rs-task-move-doing:hover:not(:disabled), .rs-task-move-blocked:hover:not(:disabled), .rs-task-move-done:hover:not(:disabled), .rs-task-move-todo:hover:not(:disabled) { color:var(--rs-text, inherit); border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); }
      .rs-task-cancel { border-color:rgba(227,114,114,.3); color:#ff9e9e; }
      .rs-task-cancel:hover:not(:disabled) { border-color:#e37272; background:rgba(227,114,114,.09); color:#ffd0d0; }
      .rs-btn:active:not(:disabled), .rs-chip-btn:active:not(:disabled), .rs-chip-link:active, .rs-task-move:active:not(:disabled) { transform:translateY(1px); }
      @media (prefers-reduced-motion:reduce) { .rs-btn:active:not(:disabled), .rs-chip-btn:active:not(:disabled), .rs-chip-link:active, .rs-task-move:active:not(:disabled) { transform:none; } }
      .rs-dashboard-suggestion:active, .rs-dashboard-recent-item:active, .rs-idea-score-link:active:not(:disabled), .rs-task-bulk:active:not(:disabled), .rs-task-search-clear:active:not(:disabled) { transform:translateY(1px); }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard-suggestion:active, .rs-dashboard-recent-item:active, .rs-idea-score-link:active:not(:disabled), .rs-task-bulk:active:not(:disabled), .rs-task-search-clear:active:not(:disabled) { transform:none; } }
      .rs-task-empty { margin-top:8px; padding:10px; border:1px dashed var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; text-align:center; color:var(--rs-muted, #aab4c0); font-size:10px; }
      @media (max-width:980px) { .rs-dashboard { grid-template-columns:1fr; } .rs-task-board { grid-template-columns:repeat(2,minmax(0,1fr)); } .rs-task-composer-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .rs-task-field-title { grid-column:1 / -1; } }
      @media (max-width:620px) { .rs-task-board { grid-template-columns:1fr; } .rs-task-composer-grid { grid-template-columns:1fr; } .rs-asset-row { grid-template-columns:66px minmax(60px,1fr) 28px; } .rs-showcase-img, .rs-showcase-empty { height:120px; } }
      .rs-lib-list { display:flex; flex-direction:column; gap:6px; margin-top:10px; max-height:600px; overflow:auto; padding-right:2px; }
      .rs-lib-item { width:100%; text-align:left; border:1px solid transparent; border-radius:11px; padding:10px; background:transparent; color:var(--rs-text, inherit); font:inherit; cursor:pointer; transition:background .16s ease,border-color .16s ease,transform .16s ease; }
      .rs-lib-item:hover { background:var(--rs-surface2, rgba(127,127,127,.1)); border-color:var(--rs-border, rgba(127,127,127,.22)); transform:translateX(2px); box-shadow:0 6px 18px var(--rs-glow1, rgba(84,139,255,.08)); }
      .rs-lib-item[aria-current="true"] { border-color:var(--rs-accent, #6db8ff); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:inset 3px 0 0 var(--rs-accent, #6db8ff), 0 6px 20px var(--rs-glow1, rgba(84,139,255,.1)); animation:rs-lib-current-glow 4.8s ease-in-out infinite; }
      .rs-lib-item-title { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; font-size:12px; font-weight:600; line-height:1.45; }
      .rs-lib-item-meta { margin-top:5px; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.5; }
      .rs-badge-row { display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; }
      .rs-mini-badge { display:inline-flex; align-items:center; padding:2px 7px; border-radius:999px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:9px; transition:transform .16s ease, background .16s ease, box-shadow .16s ease; }
      .rs-mini-badge:hover { transform:translateY(-1px); background:var(--rs-surfaceHover, rgba(127,127,127,.14)); box-shadow:0 4px 12px var(--rs-glow1, rgba(84,139,255,.08)); }
      @media (prefers-reduced-motion:reduce) { .rs-mini-badge:hover { transform:none; } }
      .rs-mini-badge-muted { background:var(--rs-surface2, rgba(127,127,127,.12)); color:var(--rs-muted, #aab4c0); }
      .rs-reader-head h2 { margin:0; font-size:clamp(18px,2vw,24px); line-height:1.33; font-weight:680; letter-spacing:-.01em; }
      .rs-reader-meta { margin-top:7px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.7; }
      .rs-reader-actions { display:flex; flex-wrap:wrap; gap:7px; margin-top:12px; }
      .rs-reader-actions .rs-btn { min-height:31px; padding:6px 11px; font-size:11px; }
      .rs-reader-find { display:flex; flex-wrap:wrap; align-items:center; gap:7px; margin-top:10px; padding:7px 9px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:10px; background:var(--rs-surface, rgba(127,127,127,.05)); }
      .rs-reader-find .rs-task-search { flex:1 1 180px; width:auto; min-width:0; }
      .rs-reader-find-count { color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-reader-find .rs-btn { min-height:28px; padding:5px 8px; font-size:10px; }
      .rs-reader-match { padding:0 .12em; border-radius:2px; background:rgba(244,211,94,.42); color:inherit; box-shadow:0 0 0 1px rgba(244,211,94,.32); }
      .rs-reader-match.is-current { background:rgba(244,211,94,.8); box-shadow:0 0 0 2px rgba(244,211,94,.55), 0 0 12px rgba(244,211,94,.3); }
      .rs-paper-compare { margin-top:12px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:12px; padding:10px 12px; background:var(--rs-surface, rgba(127,127,127,.045)); animation:rs-rise .26s ease both; transition:border-color .2s ease, box-shadow .2s ease; }
      .rs-paper-compare:focus-within { border-color:var(--rs-accent, #6db8ff); box-shadow:0 0 0 1px var(--rs-chip, rgba(109,184,255,.1)), 0 10px 26px var(--rs-glow1, rgba(84,139,255,.12)); }
      .rs-paper-compare-head { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:9px; }
      .rs-paper-compare-head strong { color:var(--rs-accent, #6db8ff); font-size:11px; }
      .rs-paper-compare-head .rs-filter-select { flex:1 1 240px; width:auto; min-width:0; }
      .rs-paper-compare table { width:100%; border-collapse:collapse; font-size:10px; }
      .rs-paper-compare th, .rs-paper-compare td { padding:6px 8px; border-bottom:1px solid var(--rs-border, rgba(127,127,127,.18)); text-align:left; vertical-align:top; overflow-wrap:anywhere; }
      .rs-paper-compare tbody th { color:var(--rs-muted, #aab4c0); font-weight:600; white-space:nowrap; }
      .rs-paper-compare thead th { color:var(--rs-accent, #6db8ff); font-weight:650; }
      .rs-paper-compare a { color:var(--rs-accent, #6db8ff); text-decoration:underline; text-underline-offset:2px; overflow-wrap:anywhere; }
      .rs-paper-compare tbody tr { transition:background .15s ease; }
      .rs-paper-compare tbody tr:hover { background:var(--rs-chip, rgba(109,184,255,.08)); }
      @media (prefers-reduced-motion:reduce) { .rs-paper-compare { animation:none !important; transition:none !important; } }
      .rs-paper-compare-abstracts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-top:10px; }
      .rs-paper-compare-abstracts section { border:1px dashed var(--rs-border, rgba(127,127,127,.22)); border-radius:9px; padding:8px 10px; }
      .rs-paper-compare-abstracts h4 { margin:0 0 5px; font-size:11px; color:var(--rs-text, inherit); }
      .rs-paper-compare-abstracts p { margin:0; max-height:180px; overflow:auto; color:var(--rs-muted, #aab4c0); font-size:10px; line-height:1.7; white-space:pre-wrap; }
      @media (max-width:700px) { .rs-paper-compare-abstracts { grid-template-columns:1fr; } }
      .rs-doc { margin-top:14px; padding:20px 22px; min-height:380px; max-height:610px; overflow:auto; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:13px; background:var(--rs-bg, rgba(127,127,127,.05)); color:var(--rs-text, inherit); font-family:ui-serif, Georgia, "Noto Serif SC", "Songti SC", serif; font-size:14px; line-height:1.95; white-space:pre-wrap; word-break:break-word; user-select:text; }
      .rs-doc::selection { background:var(--rs-chip, rgba(109,184,255,.2)); color:var(--rs-text, inherit); }
      .rs-doc-empty { display:grid; place-items:center; min-height:380px; padding:28px; text-align:center; color:var(--rs-muted, #aab4c0); font-size:12px; line-height:1.8; border:1px dashed var(--rs-border, rgba(127,127,127,.25)); border-radius:13px; margin-top:14px; }
      .rs-doc-loading { position:relative; overflow:hidden; }
      .rs-doc-loading::before { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(110deg, transparent 24%, var(--rs-chip, rgba(109,184,255,.1)) 50%, transparent 76%); background-size:200% 100%; opacity:.65; animation:rs-loading-sweep 2.4s linear infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-doc-loading::before { animation:none !important; opacity:0; } }
      .rs-pdf-frame { display:block; width:100%; height:610px; margin-top:14px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:13px; background:#fff; box-shadow:inset 0 0 0 1px rgba(0,0,0,.04); }
      .rs-pdf-interactive { margin-top:14px; max-height:680px; overflow:auto; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:13px; background:#fff; padding:8px; }
      .rs-pdf-toolbar { position:sticky; top:0; z-index:3; display:flex; flex-wrap:wrap; align-items:center; gap:6px; padding:6px 6px 10px; background:rgba(255,255,255,.92); color:#334155; border-bottom:1px solid #e2e8f0; border-radius:8px 8px 0 0; box-shadow:0 6px 18px rgba(15,23,42,.06); backdrop-filter:blur(12px); }
      .rs-pdf-toolbar .rs-btn { min-height:28px; padding:4px 8px; font-size:10px; background:#fff; color:#334155; border-color:#cbd5e1; }
      .rs-pdf-toolbar .rs-btn:hover:not(:disabled) { background:#f1f5f9; color:#0f172a; border-color:#94a3b8; box-shadow:0 2px 8px rgba(15,23,42,.08); }
      .rs-pdf-page-picker { display:inline-flex; align-items:center; gap:4px; font-size:10px; }
      .rs-pdf-page-picker input { width:48px; padding:3px 4px; border:1px solid #cbd5e1; border-radius:5px; font:inherit; text-align:center; background:#fff; color:#0f172a; transition:border-color .18s ease, box-shadow .18s ease; }
      .rs-pdf-page-picker input:focus { outline:none; border-color:#3b82f6; box-shadow:0 0 0 2px rgba(59,130,246,.16); }
      .rs-pdf-hint { flex:1 1 250px; color:#64748b; font-size:9px; line-height:1.45; }
      .rs-pdf-count { color:#64748b; font-size:9px; font-variant-numeric:tabular-nums; }
      .rs-pdf-page-wrap { position:relative; width:min(100%, 860px); margin:10px auto 0; background:#fff; box-shadow:0 4px 18px rgba(15,23,42,.12); overflow:hidden; animation:rs-rise .26s ease backwards; }
      .rs-pdf-page-img { display:block; width:100%; height:100%; object-fit:contain; user-select:none; pointer-events:none; }
      .rs-pdf-text-layer { position:absolute; inset:0; z-index:2; user-select:text; }
      .rs-pdf-word { position:absolute; display:block; overflow:hidden; white-space:pre; line-height:1; color:transparent; background:transparent; cursor:text; user-select:text; }
      .rs-pdf-word::selection { color:transparent; background:rgba(109,184,255,.4); }
      .rs-pdf-highlight { position:absolute; z-index:1; border-radius:2px; pointer-events:none; mix-blend-mode:multiply; animation:rs-pdf-highlight-in .35s ease backwards; }
      @keyframes rs-pdf-highlight-in { from { opacity:0; } to { opacity:1; } }
      .rs-reader-foot { display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; margin-top:10px; color:var(--rs-muted, #aab4c0); font-size:10px; }
      .rs-reader-progress-track { position:relative; height:5px; margin:10px 0 2px; border-radius:999px; overflow:hidden; background:var(--rs-chip, rgba(127,127,127,.14)); box-shadow:inset 0 0 0 1px var(--rs-border, rgba(127,127,127,.18)); }
      .rs-reader-progress-fill { position:relative; height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--rs-accent, #6db8ff), var(--rs-accent2, #7be6ce), var(--rs-accent, #6db8ff)); background-size:200% auto; box-shadow:0 0 14px var(--rs-glow1, rgba(84,139,255,.2)); transition:width .45s cubic-bezier(.22,.8,.3,1); animation:rs-title-flow 4s linear infinite; }
      .rs-reader-progress-fill::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(100deg, transparent 20%, rgba(255,255,255,.4) 46%, transparent 68%); transform:translateX(-120%); animation:rs-bar-shimmer 4.6s ease-in-out infinite; }
      @media (prefers-reduced-motion:reduce) { .rs-reader-progress-fill, .rs-reader-progress-fill::after { animation:none !important; transition:none !important; } .rs-reader-progress-fill::after { opacity:0; } }
      .rs-export-notice { display:flex; align-items:flex-start; gap:8px; margin-top:10px; padding:7px 10px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-left:3px solid var(--rs-accent, #6db8ff); border-radius:9px; background:var(--rs-chip, rgba(109,184,255,.1)); color:var(--rs-accent, #6db8ff); font-size:10px; line-height:1.55; overflow-wrap:anywhere; box-shadow:0 6px 18px var(--rs-glow1, rgba(84,139,255,.07)); animation:rs-rise .25s ease backwards; }
      .rs-export-notice::before { content:""; flex:0 0 auto; width:7px; height:7px; margin-top:4px; border-radius:50%; background:var(--rs-accent2, #7be6ce); box-shadow:0 0 0 3px var(--rs-chip, rgba(109,184,255,.12)), 0 0 12px var(--rs-glow1, rgba(84,139,255,.18)); }
      .rs-side-tabs { display:flex; gap:5px; margin-bottom:10px; padding:3px; border:1px solid var(--rs-border, rgba(127,127,127,.22)); border-radius:10px; background:var(--rs-bg, transparent); }
      .rs-side-tab { flex:1; padding:7px 8px; border:0; border-radius:8px; background:transparent; color:var(--rs-muted, #aab4c0); font:inherit; font-size:11px; cursor:pointer; transition:color .18s ease, background .18s ease, box-shadow .18s ease; }
      .rs-side-tab:hover { color:var(--rs-text, inherit); background:var(--rs-chip, rgba(109,184,255,.07)); }
      .rs-side-tab[aria-selected="true"] { color:var(--rs-text, inherit); background:var(--rs-chip, rgba(109,184,255,.1)); box-shadow:inset 0 0 0 1px var(--rs-borderStrong, rgba(127,127,127,.35)); }
      .rs-cockpit .rs-note-input { margin-top:8px; min-height:52px; }
      .rs-cockpit .rs-notes-list { max-height:250px; margin-top:11px; }
      .rs-cockpit .rs-ann-actions { margin-top:8px; }
      .rs-cockpit-empty { padding:16px 12px; border:1px dashed var(--rs-border, rgba(127,127,127,.25)); border-radius:11px; color:var(--rs-muted, #aab4c0); font-size:11px; line-height:1.8; text-align:center; }
      .rs-entity-empty, .rs-dashboard-empty, .rs-cockpit-empty, .rs-empty { background:linear-gradient(145deg, var(--rs-chip, rgba(109,184,255,.08)), transparent 78%); box-shadow:inset 0 1px 0 rgba(255,255,255,.025); }
      @media (prefers-reduced-motion:reduce) { .rs-dashboard-empty button:hover { transform:none; } }
      @media (max-width:1180px) { .rs-cockpit { grid-template-columns:220px minmax(0,1fr); } .rs-cockpit-side { grid-column:1 / -1; } }
      @media (max-width:800px) { .rs-cockpit { grid-template-columns:1fr; } .rs-lib-pane { order:1; } .rs-reader-pane { order:2; } .rs-cockpit-side { order:3; grid-column:auto; } .rs-lib-list { max-height:230px; } .rs-doc { max-height:430px; } .rs-cockpit-top { flex-direction:column; } }
    `;

    function currentSessionId(sessions) {
      try {
        const snapshot = sessions?.list?.getSnapshot?.();
        if (!snapshot) return undefined;
        const rows = snapshot.byId ? Object.values(snapshot.byId) : [];
        const focused = rows.find(session => session && Number(session.retainedBy?.mainView || 0) > 0);
        return focused?.id || snapshot.ids?.[0];
      } catch { return undefined; }
    }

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
      return h(React.Fragment, null,
        h('style', null, LAUNCHER_STYLE),
        h('button', {
          type: 'button', className: 'rs-launcher rs-launcher-v2', title: t('launcherHint'), 'aria-label': t('launcherHint'), 'aria-pressed': mode,
          onClick: () => store.set(true),
        }, h('span', { className: 'rs-launcher-orbit', 'aria-hidden': true }), h('span', { className: 'rs-launcher-label' }, t('launcher'))));
    }

    function ResearchModeOverlay({ ctx, store, t, lang }) {
      const mode = React.useSyncExternalStore(store.subscribe, store.get, store.get);
      const rootRef = React.useRef(null);
      const [themeId, setThemeId] = React.useState(() => {
        const stored = readStored(THEME_KEY, 'auto');
        return THEMES.some(theme => theme.id === stored) ? stored : 'auto';
      });
      const [customAccent, setCustomAccent] = React.useState(() => readStored(ACCENT_KEY, '') || '');
      const [paletteOpen, setPaletteOpen] = React.useState(false);
      const [quickNavOpen, setQuickNavOpen] = React.useState(false);
      const [quickNavQuery, setQuickNavQuery] = React.useState('');
      const [quickNavActiveIndex, setQuickNavActiveIndex] = React.useState(0);
      const [quickNavRecent, setQuickNavRecent] = React.useState(() => { try { const raw = readStored(QUICKNAV_RECENT_KEY, ''); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string').slice(0, 6) : []; } catch { return []; } });
      const [showScrollTop, setShowScrollTop] = React.useState(false);
      const [batchProgress, setBatchProgress] = React.useState(null);
      const [toast, setToast] = React.useState(null);
      const [settingsOpen, setSettingsOpen] = React.useState(false);
      const [settingsNotice, setSettingsNotice] = React.useState('');
      const [settingsError, setSettingsError] = React.useState('');
      const [activityLog, setActivityLog] = React.useState(readActivity);
      const [advancedMode, setAdvancedMode] = React.useState(() => readStored(ADVANCED_KEY, '0') === '1');
      const [compactMode, setCompactMode] = React.useState(() => readStored(COMPACT_KEY, '0') === '1');
      const [notes, setNotes] = React.useState(readNotes);
      const [selectedQuote, setSelectedQuote] = React.useState('');
      const [draft, setDraft] = React.useState('');
      const [noteColor, setNoteColor] = React.useState(NOTE_COLORS[0].hex);
      const [view, setView] = React.useState('home');
      const previousViewRef = React.useRef(view);
      React.useEffect(() => {
        if (previousViewRef.current === view) return;
        previousViewRef.current = view;
        if (prefersReducedMotion()) return;
        const main = rootRef.current && typeof rootRef.current.querySelector === 'function' ? rootRef.current.querySelector('main') : null;
        if (main && typeof main.animate === 'function') main.animate([{ opacity:.55, transform:'translateY(6px)' }, { opacity:1, transform:'translateY(0)' }], { duration:260, easing:'cubic-bezier(.22,.8,.3,1)' });
      }, [view]);
      const [libQuery, setLibQuery] = React.useState('');
      const [libStatusFilter, setLibStatusFilter] = React.useState('');
      const [libCollectionFilter, setLibCollectionFilter] = React.useState('');
      const [libTagFilter, setLibTagFilter] = React.useState('');
      const [libFavoriteFilter, setLibFavoriteFilter] = React.useState(false);
      const [libSortMode, setLibSortMode] = React.useState('default');
      const [libExportNotice, setLibExportNotice] = React.useState('');
      const [reviewList, setReviewList] = React.useState([]);
      const [reviewStatus, setReviewStatus] = React.useState('idle');
      const [reviewError, setReviewError] = React.useState('');
      const [reviewNotice, setReviewNotice] = React.useState('');
      const [reviewBusy, setReviewBusy] = React.useState(false);
      const [reviewDetailId, setReviewDetailId] = React.useState('');
      const [reviewDetail, setReviewDetail] = React.useState(null);
      const [reviewForm, setReviewForm] = React.useState({ title: '', question: '', protocol: '', includeCriteria: '', excludeCriteria: '', sourcesText: '', status: 'active' });
      const [reviewSortMode, setReviewSortMode] = React.useState('default');
      const [reviewStatusFilter, setReviewStatusFilter] = React.useState('');
      const [reviewScreenForm, setReviewScreenForm] = React.useState({ recordId: '', title: '', paperId: '', authorsText: '', year: '', venue: '', doi: '', source: '', stage: 'title_abstract', decision: 'pending', reason: '', tagsText: '', notes: '', duplicate: false });
      const [reviewMatrixForm, setReviewMatrixForm] = React.useState({ rowId: '', paperId: '', title: '', columnsText: '', notes: '' });
      const [reviewBiasForm, setReviewBiasForm] = React.useState({ biasId: '', paperId: '', title: '', tool: '', domainsText: '', overall: '', notes: '' });
      const [reviewExportFiles, setReviewExportFiles] = React.useState([]);
      const [bibEntries, setBibEntries] = React.useState([]);
      const [bibStatus, setBibStatus] = React.useState('idle');
      const [bibError, setBibError] = React.useState('');
      const [bibNotice, setBibNotice] = React.useState('');
      const [bibBusy, setBibBusy] = React.useState(false);
      const [bibImportText, setBibImportText] = React.useState('');
      const [bibImportFormat, setBibImportFormat] = React.useState('auto');
      const [bibOverwrite, setBibOverwrite] = React.useState(false);
      const [citationTraceForm, setCitationTraceForm] = React.useState({ doi: '', title: '', limit: '10' });
      const [citationTrace, setCitationTrace] = React.useState(null);
      const [citationTraceBusy, setCitationTraceBusy] = React.useState(false);
      const [citationTraceError, setCitationTraceError] = React.useState('');
      const [citationLandscapeForm, setCitationLandscapeForm] = React.useState({ query: '', limit: '10', yearFrom: '', yearTo: '' });
      const [citationLandscape, setCitationLandscape] = React.useState(null);
      const [citationLandscapeBusy, setCitationLandscapeBusy] = React.useState(false);
      const [citationLandscapeError, setCitationLandscapeError] = React.useState('');
      const [searchQueryForm, setSearchQueryForm] = React.useState({ name: '', rawQuery: '', all: '', any: '', none: '', title: '', author: '', yearFrom: '', yearTo: '', language: '', openAccessOnly: false, sources: [], limit: '10' });
      const [savedQueryList, setSavedQueryList] = React.useState([]);
      const [savedQueryStatus, setSavedQueryStatus] = React.useState('idle');
      const [queryBusy, setQueryBusy] = React.useState(false);
      const [savedQueryError, setSavedQueryError] = React.useState('');
      const [savedQueryNotice, setSavedQueryNotice] = React.useState('');
      const [queryPreview, setQueryPreview] = React.useState(null);
      const [queryResult, setQueryResult] = React.useState(null);
      const [snapshotPreview, setSnapshotPreview] = React.useState(null);
      const [snapshotError, setSnapshotError] = React.useState('');
      const [readerCiteStyle, setReaderCiteStyle] = React.useState('apa');
      const [recordText, setRecordText] = React.useState('');
      const [webPanelOpen, setWebPanelOpen] = React.useState(false);
      const [webProvider, setWebProvider] = React.useState('google_scholar_web');
      const [webQuery, setWebQuery] = React.useState('');
      const [webResults, setWebResults] = React.useState([]);
      const [webStatus, setWebStatus] = React.useState('idle');
      const [webError, setWebError] = React.useState('');
      const [webBusy, setWebBusy] = React.useState(false);
      const [webImportId, setWebImportId] = React.useState('');
      const [discoverQuery, setDiscoverQuery] = React.useState('');
      const [discoverOpenAccess, setDiscoverOpenAccess] = React.useState(true);
      const [discoverBusy, setDiscoverBusy] = React.useState(false);
      const [discoverStatus, setDiscoverStatus] = React.useState('idle');
      const [discoverResults, setDiscoverResults] = React.useState([]);
      const [discoverSources, setDiscoverSources] = React.useState([]);
      const [discoverError, setDiscoverError] = React.useState('');
      const [discoverNotice, setDiscoverNotice] = React.useState('');
      const [discoverAcquiringId, setDiscoverAcquiringId] = React.useState('');
      const [discoverSort, setDiscoverSort] = React.useState('relevance');
      const [discoverSourceFilter, setDiscoverSourceFilter] = React.useState('');
      const [discoverLimit, setDiscoverLimit] = React.useState(10);
      const [discoverYearFrom, setDiscoverYearFrom] = React.useState('');
      const [discoverYearTo, setDiscoverYearTo] = React.useState('');
      const [discoverHistory, setDiscoverHistory] = React.useState(() => {
        try {
          const parsed = JSON.parse(readStored(DISCOVER_HISTORY_KEY, '[]'));
          return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string' && item.trim()).slice(0, 6) : [];
        } catch { return []; }
      });
      const [discoverRetryPaperId, setDiscoverRetryPaperId] = React.useState('');
      const [figurePanelOpen, setFigurePanelOpen] = React.useState(false);
      const [figures, setFigures] = React.useState([]);
      const [figuresStatus, setFiguresStatus] = React.useState('idle');
      const [figuresError, setFiguresError] = React.useState('');
      const [areaPanel, setAreaPanel] = React.useState('');
      const [workspaceOverview, setWorkspaceOverview] = React.useState(null);
      const [overviewStatus, setOverviewStatus] = React.useState('idle');
      const [overviewError, setOverviewError] = React.useState('');
      const [appVersion, setAppVersion] = React.useState('');
      const [records, setRecords] = React.useState(null);
      const [recordsStatus, setRecordsStatus] = React.useState('idle');
      const [recordsError, setRecordsError] = React.useState('');
      const [newManuscriptTitle, setNewManuscriptTitle] = React.useState('');
      const [newManuscriptVenue, setNewManuscriptVenue] = React.useState('');
      const [manuscriptId, setManuscriptId] = React.useState('');
      const [manuscriptDraft, setManuscriptDraft] = React.useState(null);
      const [manuscriptMetaTitle, setManuscriptMetaTitle] = React.useState('');
      const [manuscriptMetaVenue, setManuscriptMetaVenue] = React.useState('');
      const [manuscriptMetaStatus, setManuscriptMetaStatus] = React.useState('draft');
      const [manuscriptMetaAbstract, setManuscriptMetaAbstract] = React.useState('');
      const [manuscriptMetaAuthors, setManuscriptMetaAuthors] = React.useState('');
      const [manuscriptMetaKeywords, setManuscriptMetaKeywords] = React.useState('');
      const [manuscriptMetaCitationStyle, setManuscriptMetaCitationStyle] = React.useState('apa');
      const [manuscriptSectionId, setManuscriptSectionId] = React.useState('');
      const [manuscriptSectionTitle, setManuscriptSectionTitle] = React.useState('');
      const [manuscriptSectionContent, setManuscriptSectionContent] = React.useState('');
      const [manuscriptBusy, setManuscriptBusy] = React.useState(false);
      const [manuscriptError, setManuscriptError] = React.useState('');
      const [manuscriptNotice, setManuscriptNotice] = React.useState('');
      const [manuscriptPreflight, setManuscriptPreflight] = React.useState(null);
      const [manuscriptSnapshotLabel, setManuscriptSnapshotLabel] = React.useState('');
      const [manuscriptSnapshotNote, setManuscriptSnapshotNote] = React.useState('');
      const [logForm, setLogForm] = React.useState({ title: '', kind: 'note', content: '', projectId: '' });
      const [claimForm, setClaimForm] = React.useState({ text: '', status: 'hypothesis', confidence: 3, projectId: '' });
      const [editingClaimId, setEditingClaimId] = React.useState('');
      const [evidenceForm, setEvidenceForm] = React.useState({ paperId: '', source: '', quote: '', relation: 'supports', strength: 'moderate', limitations: '', verify: true, claimId: '', projectId: '', locator: '', page: '', aiDistilled: false, tags: '', notes: '' });
      const [editingEvidenceId, setEditingEvidenceId] = React.useState('');
      const [recordBusy, setRecordBusy] = React.useState(false);
      const [recordError, setRecordError] = React.useState('');
      const [recordNotice, setRecordNotice] = React.useState('');
      const [projectForm, setProjectForm] = React.useState({ title: '', question: '', description: '', field: '', targetVenue: '', deadline: '', status: 'planning' });
      const [projectEditId, setProjectEditId] = React.useState('');
      const [projectEdit, setProjectEdit] = React.useState({ title: '', question: '', description: '', field: '', targetVenue: '', deadline: '', status: 'planning' });
      const [projectBundleInfo, setProjectBundleInfo] = React.useState(null);
      const [labDecisions, setLabDecisions] = React.useState([]);
      const [labFailures, setLabFailures] = React.useState([]);
      const [labCollabStatus, setLabCollabStatus] = React.useState('idle');
      const [labCollabBusy, setLabCollabBusy] = React.useState(false);
      const [labCollabError, setLabCollabError] = React.useState('');
      const [labCollabNotice, setLabCollabNotice] = React.useState('');
      const [decisionForm, setDecisionForm] = React.useState({ projectId: '', title: '', rationale: '', alternativesText: '', impact: '', decidedBy: '', date: '' });
      const [failureForm, setFailureForm] = React.useState({ projectId: '', title: '', whatTried: '', symptom: '', cause: '', resolution: '', lesson: '', tagsText: '' });
      const [handoffTitle, setHandoffTitle] = React.useState('');
      const [handoffResult, setHandoffResult] = React.useState(null);
      const [contributionList, setContributionList] = React.useState([]);
      const [contributionStatus, setContributionStatus] = React.useState('idle');
      const [contributionForm, setContributionForm] = React.useState({ projectId: '', manuscriptId: '', title: '', contributorsText: '' });
      const [contributionExportResult, setContributionExportResult] = React.useState(null);
      const [referenceCheckText, setReferenceCheckText] = React.useState('');
      const [referenceCheckResult, setReferenceCheckResult] = React.useState(null);
      const [referenceCheckBusy, setReferenceCheckBusy] = React.useState(false);
      const [referenceCheckError, setReferenceCheckError] = React.useState('');
      const [referenceCheckNotice, setReferenceCheckNotice] = React.useState('');
      const [similarityTargetText, setSimilarityTargetText] = React.useState('');
      const [similaritySourcesText, setSimilaritySourcesText] = React.useState('');
      const [similarityShingleSize, setSimilarityShingleSize] = React.useState('6');
      const [similarityTop, setSimilarityTop] = React.useState('10');
      const [similarityResult, setSimilarityResult] = React.useState(null);
      const [similarityBusy, setSimilarityBusy] = React.useState(false);
      const [similarityError, setSimilarityError] = React.useState('');
      const [similarityNotice, setSimilarityNotice] = React.useState('');
      const [venueSearchQuery, setVenueSearchQuery] = React.useState('');
      const [venueSearchType, setVenueSearchType] = React.useState('all');
      const [venueSearchLimit, setVenueSearchLimit] = React.useState('10');
      const [venueSearchResult, setVenueSearchResult] = React.useState(null);
      const [venueSearchBusy, setVenueSearchBusy] = React.useState(false);
      const [venueSearchError, setVenueSearchError] = React.useState('');
      const [venueSearchNotice, setVenueSearchNotice] = React.useState('');
      const [sourceReaderTarget, setSourceReaderTarget] = React.useState('');
      const [sourceReaderMode, setSourceReaderMode] = React.useState('auto');
      const [sourceReaderStart, setSourceReaderStart] = React.useState('0');
      const [sourceReaderMaxChars, setSourceReaderMaxChars] = React.useState('12000');
      const [sourceReaderResult, setSourceReaderResult] = React.useState(null);
      const [sourceReaderBusy, setSourceReaderBusy] = React.useState(false);
      const [sourceReaderError, setSourceReaderError] = React.useState('');
      const [sourceReaderNotice, setSourceReaderNotice] = React.useState('');
      const [datasetForm, setDatasetForm] = React.useState({ title: '', path: '', description: '', profile: true });
      const [datasetEditId, setDatasetEditId] = React.useState('');
      const [datasetEdit, setDatasetEdit] = React.useState({ title: '', description: '', source: '', sourceUrl: '', license: '', accession: '', version: '', owner: '', notes: '' });
      const [datasetDictionary, setDatasetDictionary] = React.useState([]);
      const [datasetExportFiles, setDatasetExportFiles] = React.useState([]);
      const [datasetColumnForm, setDatasetColumnForm] = React.useState({ name: '', type: '', description: '', unit: '' });
      const [datasetProvenanceForm, setDatasetProvenanceForm] = React.useState({ stage: 'cleaned', description: '', by: '', command: '', artifacts: '', notes: '' });
      const [datasetProvenanceEvents, setDatasetProvenanceEvents] = React.useState([]);
      const [protocolForm, setProtocolForm] = React.useState({ title: '', projectId: '', designId: '', status: 'draft', objective: '', hypothesis: '', steps: '', materials: '', parameters: '', notes: '' });
      const [designForm, setDesignForm] = React.useState({ title: '', projectId: '', question: '', designType: '', hypothesis: '', primaryOutcome: '', analysisPlan: '' });
      const [designDetailId, setDesignDetailId] = React.useState('');
      const [designHasRegistration, setDesignHasRegistration] = React.useState(false);
      const [designEdit, setDesignEdit] = React.useState({ title: '', projectId: '', question: '', designType: '', hypothesis: '', primaryOutcome: '', secondaryOutcomes: '', analysisPlan: '', sampleSizePlan: '', randomization: '', blinding: '', stoppingRules: '', inclusionCriteria: '', exclusionCriteria: '', status: 'draft', approvalId: '', approvalStatus: '', consentProcedure: '', dataProtection: '', risks: '', mitigations: '' });
      const [designRegistration, setDesignRegistration] = React.useState({ platform: '', identifier: '', url: '' });
      const [experimentForm, setExperimentForm] = React.useState({ title: '', projectId: '', hypothesis: '', design: '', status: 'planned', variables: '', metrics: '' });
      const [reproductionForm, setReproductionForm] = React.useState({ title: '', paperId: '', projectId: '', status: 'planning', codeUrl: '', dataUrl: '', notes: '', reportedMetrics: '', environment: '', seeds: '' });
      const [reproductionEditId, setReproductionEditId] = React.useState('');
      const [reproductionEdit, setReproductionEdit] = React.useState({ title: '', status: 'planning', codeUrl: '', dataUrl: '', notes: '', reportedMetrics: '', environment: '', seeds: '' });
      const [reproductionRunForm, setReproductionRunForm] = React.useState({ command: '', args: '', timeoutMs: '300000', label: '', note: '', metrics: '' });
      const [reproductionCompareForm, setReproductionCompareForm] = React.useState({ tolerancePct: '1', runId: '' });
      const [reproductionRuns, setReproductionRuns] = React.useState([]);
      const [reproductionComparisons, setReproductionComparisons] = React.useState([]);
      const [reproductionPackage, setReproductionPackage] = React.useState(null);
      const [dataFormBusy, setDataFormBusy] = React.useState(false);
      const [dataFormError, setDataFormError] = React.useState('');
      const [dataFormNotice, setDataFormNotice] = React.useState('');
      const [statsForm, setStatsForm] = React.useState({ path: '', valueColumn: '', groupColumn: '', test: 'auto', xColumn: '', yColumn: '', method: 'auto', powerDesign: 'two_sample_t', effectSize: '0.5', p1: '0.3', p2: '0.4', nPerGroup: '', kGroups: '3', alpha: '0.05', desiredPower: '0.8', projectId: '' });
      const [profilePath, setProfilePath] = React.useState('');
      const [profilePreviewRows, setProfilePreviewRows] = React.useState('5');
      const [profileResult, setProfileResult] = React.useState(null);
      const [profileBusy, setProfileBusy] = React.useState(false);
      const [profileError, setProfileError] = React.useState('');
      const [profileNotice, setProfileNotice] = React.useState('');
      const [cleanForm, setCleanForm] = React.useState({ path: '', selectColumnsText: '', requireColumnsText: '', fillNumeric: '', dropDuplicates: true, dropAllEmptyRows: false, dropEmptyColumns: false, trimText: false });
      const [cleanBusy, setCleanBusy] = React.useState(false);
      const [cleanResult, setCleanResult] = React.useState(null);
      const [cleanError, setCleanError] = React.useState('');
      const [cleanNotice, setCleanNotice] = React.useState('');
      const [statsResult, setStatsResult] = React.useState(null);
      const [statsBusy, setStatsBusy] = React.useState(false);
      const [statsError, setStatsError] = React.useState('');
      const [statsNotice, setStatsNotice] = React.useState('');
      const [protocolEditId, setProtocolEditId] = React.useState('');
      const [protocolEdit, setProtocolEdit] = React.useState({ title: '', status: 'draft', objective: '', hypothesis: '', materials: '', steps: '', designId: '', parameters: '', notes: '' });
      const [protocolDeviations, setProtocolDeviations] = React.useState([]);
      const [protocolRevisions, setProtocolRevisions] = React.useState([]);
      const [protocolExportFiles, setProtocolExportFiles] = React.useState([]);
      const [deviationForm, setDeviationForm] = React.useState({ description: '', reason: '', impact: '', action: '', recordedBy: '' });
      const [experimentEditId, setExperimentEditId] = React.useState('');
      const [experimentEdit, setExperimentEdit] = React.useState({ title: '', status: 'planned', hypothesis: '', design: '', results: '', conclusion: '', variables: '', metrics: '' });
      const [experimentEditProjectId, setExperimentEditProjectId] = React.useState('');
      const [submissionForm, setSubmissionForm] = React.useState({ title: '', venue: '', manuscriptId: '', guideline: 'GENERIC', status: 'preparing', deadline: '', notes: '' });
      const [submissionSortMode, setSubmissionSortMode] = React.useState('default');
      const [manuscriptSortMode, setManuscriptSortMode] = React.useState('default');
      const [proposalSortMode, setProposalSortMode] = React.useState('default');
      const [reportSortMode, setReportSortMode] = React.useState('default');
      const [projectSortMode, setProjectSortMode] = React.useState('default');
      const [experimentSortMode, setExperimentSortMode] = React.useState('default');
      const [reproSortMode, setReproSortMode] = React.useState('default');
      const [protocolSortMode, setProtocolSortMode] = React.useState('default');
      const [designSortMode, setDesignSortMode] = React.useState('default');
      const [datasetSortMode, setDatasetSortMode] = React.useState('default');
      const [figureSortMode, setFigureSortMode] = React.useState('default');
      const [proposalForm, setProposalForm] = React.useState({ title: '', type: 'grant', status: 'draft', funder: '', deadline: '', summary: '', projectId: '' });
      const [reportForm, setReportForm] = React.useState({ kind: 'weekly', title: '', projectId: '', days: '7', highlights: '', nextSteps: '', notes: '' });
      const [reportDetail, setReportDetail] = React.useState(null);
      const [writingAuxBusy, setWritingAuxBusy] = React.useState(false);
      const [writingAuxError, setWritingAuxError] = React.useState('');
      const [writingAuxNotice, setWritingAuxNotice] = React.useState('');
      const [submissionDetail, setSubmissionDetail] = React.useState(null);
      const [reviewerForm, setReviewerForm] = React.useState({ reviewer: '', comment: '', response: '' });
      const [reviewerEditingId, setReviewerEditingId] = React.useState('');
      const [reviewerReply, setReviewerReply] = React.useState('');
      const [submissionChecklistForm, setSubmissionChecklistForm] = React.useState({ label: '', owner: '', notes: '' });
      const [proposalDetail, setProposalDetail] = React.useState(null);
      const [proposalExportFiles, setProposalExportFiles] = React.useState([]);
      const [proposalMeta, setProposalMeta] = React.useState({ title: '', funder: '', deadline: '', status: 'draft', summary: '', projectId: '' });
      const [proposalSectionId, setProposalSectionId] = React.useState('');
      const [proposalSectionTitle, setProposalSectionTitle] = React.useState('');
      const [proposalSectionContent, setProposalSectionContent] = React.useState('');
      const [proposalPreflight, setProposalPreflight] = React.useState(null);
      const [knowledgeCards, setKnowledgeCards] = React.useState(null);
      const [knowledgeGraph, setKnowledgeGraph] = React.useState(null);
      const [knowledgeQuery, setKnowledgeQuery] = React.useState('');
      const [knowledgeListLoading, setKnowledgeListLoading] = React.useState(false);
      const [knowledgeSortMode, setKnowledgeSortMode] = React.useState('default');
      const [knowledgeTypeFilter, setKnowledgeTypeFilter] = React.useState('');
      const [knowledgeBusy, setKnowledgeBusy] = React.useState(false);
      const [knowledgeError, setKnowledgeError] = React.useState('');
      const [knowledgeNotice, setKnowledgeNotice] = React.useState('');
      const [knowledgeForm, setKnowledgeForm] = React.useState({ title: '', type: 'concept', summary: '', body: '', question: '', answer: '', sourceQuote: '', paperId: '', tags: '' });
      const [knowledgeReviewQueue, setKnowledgeReviewQueue] = React.useState([]);
      const [knowledgeEditingId, setKnowledgeEditingId] = React.useState('');
      const [recordFilterQuery, setRecordFilterQuery] = React.useState('');
      const [bulkStatusTarget, setBulkStatusTarget] = React.useState('');
      const [bulkStatusValue, setBulkStatusValue] = React.useState('');
      const [bulkStatusBusy, setBulkStatusBusy] = React.useState(false);
      const [bulkStatusMessage, setBulkStatusMessage] = React.useState('');
      const [bulkStatusError, setBulkStatusError] = React.useState('');
      const [chartPanelOpen, setChartPanelOpen] = React.useState(false);
      const [chartSources, setChartSources] = React.useState([]);
      const [chartSourceStatus, setChartSourceStatus] = React.useState('idle');
      const [chartPath, setChartPath] = React.useState('');
      const [chartMeta, setChartMeta] = React.useState(null);
      const [chartMetaStatus, setChartMetaStatus] = React.useState('idle');
      const [chartType, setChartType] = React.useState('bar');
      const [chartX, setChartX] = React.useState('');
      const [chartY, setChartY] = React.useState('');
      const [chartGroup, setChartGroup] = React.useState('');
      const [chartValue, setChartValue] = React.useState('');
      const [chartValueColumns, setChartValueColumns] = React.useState([]);
      const [chartLabel, setChartLabel] = React.useState('');
      const [chartScore, setChartScore] = React.useState('');
      const [chartTruth, setChartTruth] = React.useState('');
      const [chartPred, setChartPred] = React.useState('');
      const [chartRow, setChartRow] = React.useState('');
      const [chartColumn, setChartColumn] = React.useState('');
      const [chartAggregate, setChartAggregate] = React.useState('mean');
      const [chartShowStd, setChartShowStd] = React.useState(false);
      const [chartBins, setChartBins] = React.useState('');
      const [chartTitle, setChartTitle] = React.useState('');
      const [chartWidth, setChartWidth] = React.useState('9');
      const [chartHeight, setChartHeight] = React.useState('5.5');
      const [chartDpi, setChartDpi] = React.useState('180');
      const [chartTrendline, setChartTrendline] = React.useState(false);
      const [chartXLabel, setChartXLabel] = React.useState('');
      const [chartYLabel, setChartYLabel] = React.useState('');
      const [chartFormats, setChartFormats] = React.useState(['png']);
      const [chartTheme, setChartTheme] = React.useState('colorblind');
      const [taskTitle, setTaskTitle] = React.useState('');
      const [taskQuery, setTaskQuery] = React.useState('');
      const [taskProjectFilter, setTaskProjectFilter] = React.useState('');
      const [taskPriorityFilter, setTaskPriorityFilter] = React.useState('');
      const [taskSortMode, setTaskSortMode] = React.useState('default');
      const [taskOwner, setTaskOwner] = React.useState('');
      const [taskDue, setTaskDue] = React.useState('');
      const [taskPriority, setTaskPriority] = React.useState('normal');
      const [taskStatus, setTaskStatus] = React.useState('todo');
      const [taskNotes, setTaskNotes] = React.useState('');
      const [taskProjectId, setTaskProjectId] = React.useState('');
      const [taskBusy, setTaskBusy] = React.useState(false);
      const [paperTaskBusy, setPaperTaskBusy] = React.useState(false);
      const [paperIdeaBusy, setPaperIdeaBusy] = React.useState(false);
      const [taskError, setTaskError] = React.useState('');
      const [taskNotice, setTaskNotice] = React.useState('');
      const [editingTaskId, setEditingTaskId] = React.useState('');
      const [ideaTaskBusyId, setIdeaTaskBusyId] = React.useState('');
      const [ideaExperimentBusyId, setIdeaExperimentBusyId] = React.useState('');
      const [editingIdeaId, setEditingIdeaId] = React.useState('');
      const [ideaEditStatus, setIdeaEditStatus] = React.useState('seed');
      const [ideaEditTags, setIdeaEditTags] = React.useState('');
      const [ideaProjectId, setIdeaProjectId] = React.useState('');
      const [ideaAdvanced, setIdeaAdvanced] = React.useState({ motivation: '', alternativeApproach: '', requiredData: '', requiredResources: '', risks: '', competingHypotheses: '' });
      const [ideaTitle, setIdeaTitle] = React.useState('');
      const [ideaQuery, setIdeaQuery] = React.useState('');
      const [ideaStatusFilter, setIdeaStatusFilter] = React.useState('');
      const [ideaTagFilter, setIdeaTagFilter] = React.useState('');
      const [ideaProjectFilter, setIdeaProjectFilter] = React.useState('');
      const [ideaSortMode, setIdeaSortMode] = React.useState('original');
      const [ideaQuestion, setIdeaQuestion] = React.useState('');
      const [ideaHypothesis, setIdeaHypothesis] = React.useState('');
      const [ideaMethod, setIdeaMethod] = React.useState('');
      const [ideaBusy, setIdeaBusy] = React.useState(false);
      const [ideaError, setIdeaError] = React.useState('');
      const [ideaNotice, setIdeaNotice] = React.useState('');
      const [ideaScoreId, setIdeaScoreId] = React.useState('');
      const [ideaNovelty, setIdeaNovelty] = React.useState(3);
      const [ideaImpact, setIdeaImpact] = React.useState(3);
      const [ideaFeasibility, setIdeaFeasibility] = React.useState(3);
      const [ideaDataReadiness, setIdeaDataReadiness] = React.useState(3);
      const [ideaRisk, setIdeaRisk] = React.useState(3);
      const [ideaRationale, setIdeaRationale] = React.useState('');
      const [ideaScoreBusy, setIdeaScoreBusy] = React.useState(false);
      const [ideaScoreError, setIdeaScoreError] = React.useState('');
      const [ideaScoreNotice, setIdeaScoreNotice] = React.useState('');
      const [chartBusy, setChartBusy] = React.useState(false);
      const [chartError, setChartError] = React.useState('');
      const [chartNotice, setChartNotice] = React.useState('');
      const [libRefresh, setLibRefresh] = React.useState(0);
      const [papers, setPapers] = React.useState([]);
      const [libStats, setLibStats] = React.useState(null);
      const [libStatus, setLibStatus] = React.useState('idle');
      const [libError, setLibError] = React.useState('');
      const [selectedId, setSelectedId] = React.useState('');
      const [selectedPaper, setSelectedPaper] = React.useState(null);
      const [paperCompareOpen, setPaperCompareOpen] = React.useState(false);
      const [paperCompareId, setPaperCompareId] = React.useState('');
      const [paperCompareDetail, setPaperCompareDetail] = React.useState(null);
      const [paperCompareLoading, setPaperCompareLoading] = React.useState(false);
      const [paperCompareOptions, setPaperCompareOptions] = React.useState([]);
      const [reader, setReader] = React.useState(null);
      const [readerStart, setReaderStart] = React.useState(0);
      const [readerLoading, setReaderLoading] = React.useState(false);
      const [readerError, setReaderError] = React.useState('');
      const [readerFormat, setReaderFormat] = React.useState('text');
      const [readerSearch, setReaderSearch] = React.useState('');
      const [readerMatchCursor, setReaderMatchCursor] = React.useState(0);
      const [readerFontSize, setReaderFontSize] = React.useState(() => { const value = Number(readStored(FONT_KEY, '15')); return Number.isFinite(value) ? Math.min(22, Math.max(12, Math.round(value))) : 15; });
      const [pdfUrl, setPdfUrl] = React.useState('');
      const [pdfStatus, setPdfStatus] = React.useState('idle');
      const [pdfError, setPdfError] = React.useState('');
      const [pdfPageNumber, setPdfPageNumber] = React.useState(1);
      const [pdfPageData, setPdfPageData] = React.useState(null);
      const [pdfPageStatus, setPdfPageStatus] = React.useState('idle');
      const [pdfPageError, setPdfPageError] = React.useState('');
      const pdfUrlRef = React.useRef('');
      const [sideTab, setSideTab] = React.useState('notes');
      const [noteDraft, setNoteDraft] = React.useState('');
      const [annotationDraft, setAnnotationDraft] = React.useState('');
      const [annotationColor, setAnnotationColor] = React.useState(NOTE_COLORS[0].hex);
      const [libQuote, setLibQuote] = React.useState('');
      const [libQuotePage, setLibQuotePage] = React.useState(undefined);
      const [bridgeBusy, setBridgeBusy] = React.useState(false);
      const connection = (ctx.get && ctx.get('connection')) || ctx.connection;
      const sessions = (ctx.get && ctx.get('sessions')) || ctx.sessions;
      const callBridge = async (endpoint, payload = {}, options = {}) => {
        if (!connection || !connection.rpc || typeof connection.rpc.call !== 'function') throw new Error('科研界面暂时无法连接本地 Host（connection 服务不可用）。');
        const sessionId = currentSessionId(sessions);
        const timeoutMs = Number.isFinite(options.timeoutMs) ? Math.max(1000, options.timeoutMs) : 120000;
        let timer;
        const timeout = new Promise((_, reject) => { timer = setTimeout(() => { const error = new Error('本地科研服务响应超时，请稍后重试或缩小任务规模。'); error.code = 'CLIENT_TIMEOUT'; reject(error); }, timeoutMs); });
        let result;
        try { result = await Promise.race([connection.rpc.call('/research-suite', endpoint, { sessionId, ...payload }), timeout]); }
        finally { clearTimeout(timer); }
        if (!result || !result.ok) {
          const error = new Error((result && result.error && result.error.message) || '本地科研服务调用失败。');
          error.code = result && result.error && result.error.code;
          throw error;
        }
        return result.value;
      };
      React.useEffect(() => {
        if (!mode) return;
        const onKeyDown = (event) => {
        if ((event.ctrlKey || event.metaKey) && String(event.key || '').toLowerCase() === 'k') { event.preventDefault(); setQuickNavOpen(true); setQuickNavActiveIndex(0); setPaletteOpen(false); setSettingsOpen(false); return; }
        if (event.key === 'Escape') {
          if (quickNavOpen) setQuickNavOpen(false);
          else if (paletteOpen) setPaletteOpen(false);
          else if (settingsOpen) setSettingsOpen(false);
          else if (toast) setToast(null);
          else store.set(false);
        }
        };
        window.addEventListener('keydown', onKeyDown);
        if (rootRef.current && rootRef.current.focus) rootRef.current.focus({ preventScroll: true });
        return () => window.removeEventListener('keydown', onKeyDown);
      }, [mode, paletteOpen, quickNavOpen, settingsOpen, store, toast]);
      React.useEffect(() => {
        if (!mode || !rootRef.current || typeof rootRef.current.scrollTo !== 'function') return;
        rootRef.current.scrollTo({ top: 0, behavior: 'auto' });
        setShowScrollTop(false);
      }, [mode, view]);
      React.useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(current => current && current.id === toast.id ? null : current), 3200);
        return () => clearTimeout(timer);
      }, [toast]);
      React.useEffect(() => { if (mode) writeStored(NOTES_KEY, JSON.stringify(notes.slice(0, 80))); }, [notes, mode]);
      React.useEffect(() => { if (mode) writeStored(THEME_KEY, themeId); }, [themeId, mode]);
      React.useEffect(() => { if (mode) writeStored(ACCENT_KEY, customAccent); }, [customAccent, mode]);
      React.useEffect(() => { writeStored(FONT_KEY, String(readerFontSize)); }, [readerFontSize]);
      React.useEffect(() => { writeStored(ADVANCED_KEY, advancedMode ? '1' : '0'); }, [advancedMode]);
      React.useEffect(() => { writeStored(COMPACT_KEY, compactMode ? '1' : '0'); }, [compactMode]);
      React.useEffect(() => { writeStored(ACTIVITY_KEY, JSON.stringify(activityLog.slice(0, 80))); }, [activityLog]);
      React.useEffect(() => { writeStored(QUICKNAV_RECENT_KEY, JSON.stringify(quickNavRecent.slice(0, 6))); }, [quickNavRecent]);
      React.useEffect(() => {
        if (!quickNavOpen) return;
        const active = rootRef.current && rootRef.current.querySelector('.rs-quicknav-item.is-active');
        const panel = active && active.closest ? active.closest('.rs-quicknav-panel') : null;
        if (!active || !panel) return;
        const panelRect = panel.getBoundingClientRect(); const itemRect = active.getBoundingClientRect();
        if (itemRect.top < panelRect.top) panel.scrollTop -= panelRect.top - itemRect.top + 4;
        else if (itemRect.bottom > panelRect.bottom) panel.scrollTop += itemRect.bottom - panelRect.bottom + 4;
      }, [quickNavOpen, quickNavQuery, quickNavActiveIndex]);
      React.useEffect(() => {
        if (!mode) return;
        setActivityLog(previous => {
          if (previous[0]?.kind === 'view' && previous[0]?.detail === view) return previous;
          return [{ at: new Date().toISOString(), kind: 'view', detail: view }, ...previous].slice(0, 80);
        });
      }, [mode, view]);
      React.useEffect(() => {
        if (!mode) return;
        let alive = true;
        callBridge('app.status').then(result => { if (alive) setAppVersion(result.version || ''); }).catch(() => { if (alive) setAppVersion(''); });
        return () => { alive = false; };
      }, [mode]);
      React.useEffect(() => {
        if (!mode || (view !== 'home' && !areaPanel)) return;
        let alive = true;
        setOverviewStatus('loading'); setOverviewError('');
        callBridge('workspace.overview').then(result => { if (!alive) return; setWorkspaceOverview(result || {}); setOverviewStatus('ready'); }).catch(error => { if (!alive) return; setOverviewStatus('error'); setOverviewError(error.message || String(error)); });
        return () => { alive = false; };
      }, [mode, areaPanel, view]);
      React.useEffect(() => {
        if (!mode || view === 'library') return;
        let alive = true;
        setRecordsStatus('loading'); setRecordsError('');
        callBridge('workspace.records').then(result => { if (!alive) return; setRecords(result || {}); setRecordsStatus('ready'); }).catch(error => { if (!alive) return; setRecordsStatus('error'); setRecordsError(error.message || String(error)); });
        return () => { alive = false; };
      }, [mode, view, libRefresh]);
      React.useEffect(() => () => {
        if (pdfUrlRef.current && window.URL && typeof window.URL.revokeObjectURL === 'function') window.URL.revokeObjectURL(pdfUrlRef.current);
        pdfUrlRef.current = '';
      }, []);
      React.useEffect(() => {
        if (!mode || view !== 'library') return;
        let alive = true;
        setLibStatus('loading');
        setLibError('');
        const timer = window.setTimeout(() => {
          (async () => {
            try {
              const response = await callBridge('library', {
                query: libQuery, limit: 60,
                status: libStatusFilter || undefined, collection: libCollectionFilter || undefined,
                tag: libTagFilter || undefined, favorite: libFavoriteFilter ? true : undefined,
              });
              if (!alive) return;
              const next = Array.isArray(response.papers) ? response.papers : [];
              setPapers(next);
              setLibStats(response.stats || null);
              setLibStatus('ready');
              setSelectedId(previous => next.some(item => item.id === previous) ? previous : ((next[0] && next[0].id) || ''));
              if (!next.length) { setSelectedPaper(null); setReader(null); setReaderError(''); setReaderLoading(false); }
            } catch (error) {
              if (!alive) return;
              setLibStatus('error');
              setLibError(error.message || String(error));
            }
          })();
        }, libQuery.trim() ? 200 : 0);
        return () => { alive = false; window.clearTimeout(timer); };
      }, [mode, view, libQuery, libStatusFilter, libCollectionFilter, libTagFilter, libFavoriteFilter, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library' || !selectedId) return;
        let alive = true;
        setReaderLoading(true);
        setReaderError('');
        (async () => {
          try {
            const response = await callBridge('paper', { paperId: selectedId, start: readerStart, maxChars: 14000 });
            if (!alive) return;
            setSelectedPaper(response.paper || null);
            setReader(response.reader || null);
          } catch (error) {
            if (!alive) return;
            setReaderError(error.message || String(error));
            setReader(null);
          } finally {
            if (alive) setReaderLoading(false);
          }
        })();
        return () => { alive = false; };
      }, [mode, view, selectedId, readerStart, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library' || !paperCompareOpen || !paperCompareId || paperCompareId === selectedId) { setPaperCompareDetail(null); setPaperCompareLoading(false); return; }
        let alive = true;
        setPaperCompareLoading(true);
        (async () => {
          try {
            const response = await callBridge('paper', { paperId: paperCompareId, start: 0, maxChars: 200 });
            if (!alive) return;
            setPaperCompareDetail(response.paper || null);
          } catch {
            if (alive) setPaperCompareDetail(null);
          } finally {
            if (alive) setPaperCompareLoading(false);
          }
        })();
        return () => { alive = false; };
      }, [mode, view, paperCompareOpen, paperCompareId, selectedId, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library' || !paperCompareOpen) return;
        let alive = true;
        (async () => {
          try {
            const response = await callBridge('library', { limit: 100 });
            if (!alive) return;
            const next = Array.isArray(response.papers) ? response.papers : [];
            setPaperCompareOptions(next);
            setPaperCompareId(previous => {
              if (previous && previous !== selectedId && next.some(item => item.id === previous)) return previous;
              const fallback = next.find(item => item.id !== selectedId);
              return fallback ? fallback.id : previous;
            });
          } catch {
            if (alive) setPaperCompareOptions([]);
          }
        })();
        return () => { alive = false; };
      }, [mode, view, paperCompareOpen, selectedId, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library') return;
        let alive = true;
        setReviewStatus('loading'); setReviewError('');
        (async () => {
          try {
            const response = await callBridge('review.list', { limit: 100 });
            if (!alive) return;
            setReviewList(Array.isArray(response.reviews) ? response.reviews : []);
            setReviewStatus('ready');
          } catch (error) {
            if (!alive) return;
            setReviewStatus('error'); setReviewError(error.message || String(error));
          }
        })();
        return () => { alive = false; };
      }, [mode, view, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library') return;
        let alive = true;
        setBibStatus('loading'); setBibError('');
        (async () => {
          try {
            const entries = await callBridge('bibliography.list');
            if (!alive) return;
            setBibEntries(Array.isArray(entries) ? entries : []); setBibStatus('ready');
          } catch (error) {
            if (!alive) return;
            setBibStatus('error'); setBibError(error.message || String(error));
          }
        })();
        return () => { alive = false; };
      }, [mode, view, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library') return;
        let alive = true;
        setSavedQueryStatus('loading');
        (async () => {
          try {
            const response = await callBridge('query.list', { limit: 100 });
            if (!alive) return;
            setSavedQueryList(Array.isArray(response.queries) ? response.queries : []); setSavedQueryStatus('ready');
          } catch (error) {
            if (!alive) return;
            setSavedQueryStatus('error'); setSavedQueryError(error.message || String(error));
          }
        })();
        return () => { alive = false; };
      }, [mode, view, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'projects') return;
        let alive = true;
        setLabCollabStatus('loading');
        (async () => {
          try {
            const scope = projectEditId ? { projectId: projectEditId } : {};
            const [decisionsResponse, failuresResponse] = await Promise.all([callBridge('lab.decisions', scope), callBridge('lab.failures', scope)]);
            if (!alive) return;
            setLabDecisions(Array.isArray(decisionsResponse.decisions) ? decisionsResponse.decisions : []);
            setLabFailures(Array.isArray(failuresResponse.failures) ? failuresResponse.failures : []);
            setLabCollabStatus('ready');
          } catch (error) {
            if (!alive) return;
            setLabCollabStatus('error'); setLabCollabError(error.message || String(error));
          }
        })();
        return () => { alive = false; };
      }, [mode, view, projectEditId, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'projects') return;
        let alive = true;
        setContributionStatus('loading');
        (async () => {
          try {
            const response = await callBridge('lab.contributions', projectEditId ? { projectId: projectEditId } : {});
            if (!alive) return;
            setContributionList(Array.isArray(response.contributions) ? response.contributions : []); setContributionStatus('ready');
          } catch (error) {
            if (!alive) return;
            setContributionStatus('error'); setLabCollabError(error.message || String(error));
          }
        })();
        return () => { alive = false; };
      }, [mode, view, projectEditId, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'library' || !selectedId || readerFormat !== 'pdf-interactive') return;
        let alive = true;
        setPdfPageStatus('loading'); setPdfPageError('');
        setPdfPageData(null);
        callBridge('pdf.page', { paperId: selectedId, page: pdfPageNumber }).then(result => {
          if (!alive) return;
          setPdfPageData(result || null); setPdfPageStatus('ready');
        }).catch(error => {
          if (!alive) return;
          setPdfPageData(null); setPdfPageStatus('error'); setPdfPageError(error.message || String(error));
        });
        return () => { alive = false; };
      }, [mode, view, selectedId, readerFormat, pdfPageNumber, libRefresh]);
      React.useEffect(() => {
        if (!mode || view !== 'data' || figuresStatus !== 'idle') return;
        loadFigureGallery();
      }, [mode, view, figuresStatus]);
      if (!mode) return null;
      const close = () => store.set(false);
      const copy = COPY[lang] || COPY.zh;
      const cards = copy.cards;
      const examples = copy.examples;
      const L = (zh, en) => lang === 'en' ? en : zh;
      const showToast = (message, tone = 'success') => setToast({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, message, tone });
      const theme = THEMES.find(item => item.id === themeId) || THEMES[0];
      const vars = { ...(theme.vars || AUTO_VARS) };
      const hasCustomAccent = /^#[0-9a-f]{6}$/i.test(customAccent);
      if (hasCustomAccent) vars.accent = customAccent;
      const rootStyle = {};
      for (const [key, value] of Object.entries(vars)) rootStyle[`--rs-${key}`] = value;
      if (themeId === 'paper' || themeId === 'sakura') rootStyle.colorScheme = 'light';
      else if (themeId !== 'auto') rootStyle.colorScheme = 'dark';
      const chooseTheme = (id) => { setThemeId(id); setCustomAccent(''); };
      const captureSelection = () => {
        try {
          const selection = window.getSelection && window.getSelection();
          if (!selection || !rootRef.current) return;
          const anchor = selection.anchorNode;
          if (anchor && !rootRef.current.contains(anchor)) return;
          const anchorElement = anchor && anchor.nodeType === 1 ? anchor : anchor && anchor.parentElement;
          const pageElement = anchorElement && typeof anchorElement.closest === 'function' ? anchorElement.closest('[data-rs-pdf-page]') : null;
          let text = String(selection.toString() || '').replace(/\s+/g, ' ').trim();
          if (pageElement && typeof pageElement.querySelectorAll === 'function') {
            const rebuilt = Array.from(pageElement.querySelectorAll('.rs-pdf-word')).filter(span => selection.containsNode(span, true)).map(span => String(span.textContent || '').trim()).filter(Boolean).join(' ');
            if (rebuilt.length >= 2) text = rebuilt;
          }
          if (text.length >= 2) {
            setSelectedQuote(text.slice(0, 500));
            setLibQuote(text.slice(0, 2000));
            if (pageElement) { setLibQuotePage(Number(pageElement.getAttribute('data-rs-pdf-page')) || pdfPageNumber); setSideTab('annotations'); }
            else setLibQuotePage(undefined);
          }
        } catch { /* selection is optional */ }
      };
      const addAnnotation = () => {
        const typed = draft.trim();
        const quote = selectedQuote.trim() || typed;
        if (!quote) return;
        const comment = selectedQuote.trim() ? typed : '';
        const note = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, quote: quote.slice(0, 500), comment: comment.slice(0, 800), color: noteColor, createdAt: Date.now() };
        setNotes(previous => [note, ...previous].slice(0, 80));
        setDraft('');
        setSelectedQuote('');
      };
      const refreshLibrary = () => setLibRefresh(value => value + 1);
      const selectPaper = (id) => {
        if (pdfUrlRef.current && window.URL && typeof window.URL.revokeObjectURL === 'function') window.URL.revokeObjectURL(pdfUrlRef.current);
        pdfUrlRef.current = '';
        setPdfUrl('');
        setPdfStatus('idle');
        setPdfError('');
        setPdfPageData(null);
        setPdfPageStatus('idle');
        setPdfPageError('');
        setPdfPageNumber(1);
        setReaderFormat('text');
        setLibExportNotice('');
        setSelectedId(id);
        setReaderStart(0);
        setReader(null);
        setSelectedPaper(null);
        setReaderError('');
        setLibQuote('');
        setLibQuotePage(undefined);
        setAnnotationDraft('');
        setNoteDraft('');
        setSideTab('notes');
      };
      const withBridge = async (operation) => {
        if (bridgeBusy) return;
        setBridgeBusy(true);
        setLibError('');
        try { await operation(); }
        catch (error) { setLibError(error.message || String(error)); }
        finally { setBridgeBusy(false); }
      };
      const saveLibraryNote = () => withBridge(async () => {
        const text = noteDraft.trim();
        if (!text || !selectedId) return;
        await callBridge('note.add', { paperId: selectedId, text, kind: 'note' });
        setNoteDraft('');
        refreshLibrary();
      });
      const removeLibraryNote = (noteId) => withBridge(async () => {
        await callBridge('note.delete', { paperId: selectedId, noteId });
        refreshLibrary();
      });
      const saveLibraryAnnotation = () => withBridge(async () => {
        const captured = libQuote.trim();
        const typed = annotationDraft.trim();
        const quote = captured || typed;
        if (!quote || !selectedId) return;
        await callBridge('annotation.add', { paperId: selectedId, quote, comment: captured ? typed : '', color: annotationColor, page: libQuotePage || undefined });
        setAnnotationDraft('');
        setLibQuote('');
        setLibQuotePage(undefined);
        setSelectedQuote('');
        refreshLibrary();
      });
      const removeLibraryAnnotation = (annotationId) => withBridge(async () => {
        await callBridge('annotation.delete', { paperId: selectedId, annotationId });
        refreshLibrary();
      });
      const toggleLibraryStatus = () => withBridge(async () => {
        if (!selectedId || !selectedPaper) return;
        const cycle = { unread: 'reading', reading: 'read', read: 'unread', archived: 'reading' };
        await callBridge('update', { paperId: selectedId, patch: { status: cycle[selectedPaper.status] || 'reading' } });
        refreshLibrary();
      });
      const toggleFavorite = () => withBridge(async () => {
        if (!selectedId || !selectedPaper) return;
        await callBridge('update', { paperId: selectedId, patch: { favorite: !selectedPaper.favorite } });
        refreshLibrary();
      });
      const exportLibraryNotes = (format) => withBridge(async () => {
        if (!selectedId) return;
        setLibExportNotice('');
        const result = await callBridge('notes.export', { paperId: selectedId, format });
        setLibExportNotice(`${L('已导出', 'Exported')} ${format === 'json' ? 'JSON' : 'Markdown'}：${result.path}`);
      });
      const runWebSearch = async () => {
        const query = webQuery.trim();
        if (!query || webBusy) return;
        setWebBusy(true); setWebStatus('loading'); setWebError(''); setWebResults([]);
        try {
          const result = await callBridge('scholar.search', { query, provider: webProvider, limit: 10 });
          setWebResults(Array.isArray(result.results) ? result.results : []);
          setWebStatus('ready');
        } catch (error) {
          setWebStatus('error'); setWebError(error.message || String(error));
        } finally { setWebBusy(false); }
      };
      const runDiscovery = async (requestedLimit, queryOverride) => {
        const query = String(typeof queryOverride === 'string' ? queryOverride : discoverQuery).trim();
        if (query.length < 2 || discoverBusy) return;
        const limit = typeof requestedLimit === 'number' ? Math.min(20, Math.max(2, requestedLimit)) : discoverLimit;
        const yearFrom = discoverYearFrom.trim() === '' ? undefined : Number(discoverYearFrom);
        const yearTo = discoverYearTo.trim() === '' ? undefined : Number(discoverYearTo);
        if ((yearFrom !== undefined && !Number.isInteger(yearFrom)) || (yearTo !== undefined && !Number.isInteger(yearTo))) {
          setDiscoverError(L('年份必须是整数（1800–2200）。', 'Year must be an integer (1800–2200).')); return;
        }
        if (yearFrom !== undefined && yearTo !== undefined && yearFrom > yearTo) {
          setDiscoverError(L('起始年份不能晚于结束年份。', 'Start year must not be later than end year.')); return;
        }
        setDiscoverBusy(true); setDiscoverStatus('loading'); setDiscoverError(''); setDiscoverNotice(''); setDiscoverResults([]); setDiscoverSources([]);
        try {
          const result = await callBridge('library.discover', { query, limit, openAccessOnly: discoverOpenAccess, ...(yearFrom !== undefined ? { yearFrom } : {}), ...(yearTo !== undefined ? { yearTo } : {}) });
          setDiscoverResults(Array.isArray(result.results) ? result.results : []);
          setDiscoverSources(Array.isArray(result.sources) ? result.sources : []);
          setDiscoverStatus('ready');
          const nextHistory = [query, ...discoverHistory.filter(item => item !== query)].slice(0, 6);
          setDiscoverHistory(nextHistory); writeStored(DISCOVER_HISTORY_KEY, JSON.stringify(nextHistory));
        } catch (error) {
          setDiscoverStatus('error'); setDiscoverError(error.message || String(error)); showToast(error.message || String(error), 'error');
        } finally { setDiscoverBusy(false); }
      };
      const acquireDiscoveryResult = async (item) => {
        const key = item.id || item.title;
        if (!key || discoverBusy) return;
        setDiscoverBusy(true); setDiscoverAcquiringId(key); setDiscoverError(''); setDiscoverNotice(''); setDiscoverRetryPaperId('');
        try {
          const result = await callBridge('library.acquire', { item, acquire: true, indexText: true });
          const dl = result.download; const cls = result.classification;
          let message = dl
            ? L(`已下载 PDF 并加入文献库：${item.title}`, `PDF downloaded and added to library: ${item.title}`)
            : L(`已加入文献库题录（PDF 未下载）：${item.title}`, `Library record added (PDF not downloaded): ${item.title}`);
          if (dl && dl.pdfPath) message += L(`；默认目录 ${dl.pdfPath}；${dl.bytes} 字节`, `; saved to ${dl.pdfPath}; ${dl.bytes} bytes`);
          if (cls && cls.category && cls.category.name) message += L(`；自动分类：${cls.category.name}`, `; auto category: ${cls.category.name}`);
          if (result.downloadError && result.downloadError.message) message += L(`；下载失败：${result.downloadError.message}`, `; download failed: ${result.downloadError.message}`);
          refreshLibrary();
          if (result.paperId) { selectPaper(result.paperId); setLibExportNotice(message); }
          if (result.downloadError && result.paperId) setDiscoverRetryPaperId(result.paperId);
          setDiscoverNotice(message); showToast(message, result.downloadError ? 'error' : 'success');
        } catch (error) {
          setDiscoverError(error.message || String(error)); showToast(error.message || String(error), 'error');
        } finally { setDiscoverBusy(false); setDiscoverAcquiringId(''); }
      };
      const retryDiscoveryPdf = async () => {
        if (!discoverRetryPaperId || discoverBusy) return;
        const paperId = discoverRetryPaperId;
        setDiscoverBusy(true); setDiscoverError('');
        try {
          const result = await callBridge('library.download', { paperId, indexText: true });
          const dl = result.download; const category = result.classification && result.classification.category;
          let message = dl.alreadyDownloaded ? L('PDF 已在本地，可继续阅读。', 'PDF is already local; continue reading.') : L(`PDF 重试成功并已保存到默认目录：${dl.pdfPath}`, `PDF retry succeeded and was saved to ${dl.pdfPath}`);
          if (dl.textIndexed) message += L('；全文索引已生成', '; full-text index ready');
          if (category && category.name) message += L(`；自动分类：${category.name}`, `; auto category: ${category.name}`);
          setDiscoverRetryPaperId(''); setDiscoverNotice(message); showToast(message);
          refreshLibrary(); selectPaper(paperId); setLibExportNotice(message);
        } catch (error) {
          setDiscoverError(error.message || String(error)); showToast(error.message || String(error), 'error');
        } finally { setDiscoverBusy(false); }
      };
      const classifySelectedPaper = () => withBridge(async () => {
        if (!selectedId) return;
        const result = await callBridge('library.classify', { paperId: selectedId });
        const message = L(`已自动分类：${result.category.name}`, `Auto-classified: ${result.category.name}`);
        setLibExportNotice(message); showToast(message);
        refreshLibrary();
      });
      const retrySelectedPdf = () => withBridge(async () => {
        if (!selectedId) return;
        const result = await callBridge('library.download', { paperId: selectedId, indexText: true });
        const dl = result.download; const category = result.classification && result.classification.category;
        let message = dl.alreadyDownloaded ? L('PDF 已在本地，可继续阅读。', 'PDF is already local; continue reading.') : L(`PDF 已保存到默认目录：${dl.pdfPath}`, `PDF saved to ${dl.pdfPath}`);
        if (dl.textIndexed) message += L('；全文索引已生成', '; full-text index ready');
        if (category && category.name) message += L(`；自动分类：${category.name}`, `; auto category: ${category.name}`);
        setLibExportNotice(message); showToast(message);
        refreshLibrary();
      });
      const classifyAllLibraryPapers = () => withBridge(async () => {
        const result = await callBridge('library.classifyAll', { onlyUnclassified: true });
        const message = result.classified > 0
          ? L(`已为 ${result.classified} 篇未分类文献自动分类。`, `Auto-classified ${result.classified} unclassified papers.`)
          : L('没有需要分类的未分类文献。', 'No unclassified papers need classification.');
        setLibExportNotice(message); showToast(message); refreshLibrary();
      });
      const libraryFilterPayload = () => ({ query: libQuery.trim() || undefined, tag: libTagFilter || undefined, collection: libCollectionFilter || undefined, status: libStatusFilter || undefined, favorite: libFavoriteFilter ? true : undefined, sort: libSortMode !== 'default' ? libSortMode : undefined });
      const reviewFormFromDetail = (review) => ({
        title: review.title || '', question: review.question || '', protocol: review.protocol || '',
        includeCriteria: (review.criteria?.include || []).join('\n'), excludeCriteria: (review.criteria?.exclude || []).join('\n'),
        sourcesText: (review.sources || []).map(source => `${source.name || ''} | ${source.records ?? 0}${source.note ? ` | ${source.note}` : ''}`).join('\n'),
        status: review.status || 'active',
      });
      const blankReviewScreenForm = () => ({ recordId: '', title: '', paperId: '', authorsText: '', year: '', venue: '', doi: '', source: '', stage: 'title_abstract', decision: 'pending', reason: '', tagsText: '', notes: '', duplicate: false });
      const reviewScreenFormFromRecord = (record) => ({ recordId: record.id || '', title: record.title || '', paperId: record.paperId || '', authorsText: (record.authors || []).join(', '), year: record.year ?? '', venue: record.venue || '', doi: record.doi || '', source: record.source || '', stage: record.stage || 'title_abstract', decision: record.decision || 'pending', reason: record.reason || '', tagsText: (record.tags || []).join(', '), notes: record.notes || '', duplicate: Boolean(record.duplicate) });
      const setReviewScreenField = (key, value) => setReviewScreenForm(previous => ({ ...previous, [key]: value }));
      const blankReviewMatrixForm = () => ({ rowId: '', paperId: '', title: '', columnsText: '', notes: '' });
      const blankReviewBiasForm = () => ({ biasId: '', paperId: '', title: '', tool: '', domainsText: '', overall: '', notes: '' });
      const reviewMatrixFormFromRow = (row) => ({ rowId: row.id || '', paperId: row.paperId || '', title: row.title || '', columnsText: Object.entries(row.columns || {}).map(([key, value]) => `${key} | ${Array.isArray(value) ? value.join('; ') : value ?? ''}`).join('\n'), notes: row.notes || '' });
      const reviewBiasFormFromRow = (row) => ({ biasId: row.id || '', paperId: row.paperId || '', title: row.title || '', tool: row.tool || '', domainsText: Object.entries(row.domains || {}).map(([name, domain]) => `${name} | ${domain?.judgement || 'unclear'} | ${domain?.rationale || ''}`).join('\n'), overall: row.overall || '', notes: row.notes || '' });
      const setReviewMatrixField = (key, value) => setReviewMatrixForm(previous => ({ ...previous, [key]: value }));
      const setReviewBiasField = (key, value) => setReviewBiasForm(previous => ({ ...previous, [key]: value }));
      const newReviewForm = () => {
        setReviewDetailId(''); setReviewDetail(null);
        setReviewForm({ title: '', question: '', protocol: '', includeCriteria: '', excludeCriteria: '', sourcesText: '', status: 'active' });
        setReviewScreenForm(blankReviewScreenForm());
        setReviewMatrixForm(blankReviewMatrixForm()); setReviewBiasForm(blankReviewBiasForm());
        setReviewExportFiles([]);
        setReviewError(''); setReviewNotice('');
      };
      const openReviewEditor = async (reviewId) => {
        if (!reviewId || reviewBusy) return;
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const detail = await callBridge('review.get', { reviewId });
          setReviewDetail(detail); setReviewDetailId(detail.id || reviewId); setReviewForm(reviewFormFromDetail(detail));
          setReviewScreenForm(blankReviewScreenForm());
          setReviewMatrixForm(blankReviewMatrixForm()); setReviewBiasForm(blankReviewBiasForm());
          try { const filesResponse = await callBridge('review.exportFiles', { reviewId: detail.id || reviewId }); setReviewExportFiles(Array.isArray(filesResponse.files) ? filesResponse.files : []); }
          catch { setReviewExportFiles([]); }
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const refreshReviewList = async () => {
        try {
          const response = await callBridge('review.list', { limit: 100 });
          setReviewList(Array.isArray(response.reviews) ? response.reviews : []); setReviewStatus('ready');
        } catch (error) { setReviewStatus('error'); setReviewError(error.message || String(error)); }
      };
      const copyReviewList = async () => {
        if (!visibleReviewList.length) return;
        const sortText = reviewSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : reviewSortMode === 'status' ? L('按综述状态', 'By review status') : L('最近更新', 'Recently updated');
        const filterText = reviewStatusFilter ? reviewStatusLabel(reviewStatusFilter) : L('全部状态', 'All statuses');
        const lines = [`# ${L('系统综述当前视图', 'Systematic reviews — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleReviewList.length}`, `${L('状态筛选', 'Status filter')}: ${filterText}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleReviewList) {
          lines.push(`## ${item.title || L('未命名综述', 'Untitled review')}`, `${L('状态', 'Status')}: ${reviewStatusLabel(item.status || 'active')}`, `${L('纳入', 'Included')}: ${item.included ?? 0}`, `${L('待定', 'Pending')}: ${item.pending ?? 0}`, `${L('筛选记录', 'Screening records')}: ${item.screeningCount ?? 0}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'reviews-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的系统综述摘要。', 'Systematic review summary copied.') : L('已下载当前视图的系统综述摘要。', 'Systematic review summary downloaded.');
          setReviewNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setReviewError(message); showToast(message, 'error'); }
      };
      const saveReviewNow = async () => {
        if (reviewBusy) return;
        const title = reviewForm.title.trim();
        if (!title) { setReviewError(L('系统综述标题不能为空。', 'Systematic review title is required.')); return; }
        const editing = Boolean(reviewDetailId);
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const splitLines = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
          const criteria = { include: splitLines(reviewForm.includeCriteria), exclude: splitLines(reviewForm.excludeCriteria) };
          const sources = splitLines(reviewForm.sourcesText).map(line => {
            const parts = line.split('|').map(part => part.trim());
            const records = Number(parts[1]);
            return { name: parts[0] || L('未命名来源', 'Unnamed source'), records: Number.isFinite(records) && records >= 0 ? Math.floor(records) : 0, ...(parts.slice(2).filter(Boolean).length ? { note: parts.slice(2).join(' | ') } : {}) };
          });
          const payload = { title, question: reviewForm.question.trim(), protocol: reviewForm.protocol, criteria, sources, status: reviewForm.status };
          const result = editing ? await callBridge('review.update', { reviewId: reviewDetailId, patch: payload }) : await callBridge('review.create', payload);
          const saved = result.review;
          setReviewDetail(saved); setReviewDetailId(saved.id); setReviewForm(reviewFormFromDetail(saved));
          await refreshReviewList();
          const message = editing ? L('系统综述已更新。', 'Systematic review updated.') : L('系统综述已创建。', 'Systematic review created.');
          setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const saveReviewScreeningNow = async () => {
        if (!reviewDetailId || reviewBusy) return;
        const title = reviewScreenForm.title.trim();
        if (!title) { setReviewError(L('筛选记录需要标题（或关联论文的标题）。', 'A screening record needs a title (or a linked paper title).')); return; }
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const splitList = text => String(text || '').split(/[,，]/).map(value => value.trim()).filter(Boolean);
          const yearValue = String(reviewScreenForm.year || '').trim();
          const record = {
            ...(reviewScreenForm.recordId ? { recordId: reviewScreenForm.recordId } : {}), title,
            ...(reviewScreenForm.paperId.trim() ? { paperId: reviewScreenForm.paperId.trim() } : {}),
            ...(reviewScreenForm.authorsText.trim() ? { authors: splitList(reviewScreenForm.authorsText) } : {}),
            ...(yearValue !== '' && Number.isFinite(Number(yearValue)) ? { year: Math.round(Number(yearValue)) } : {}),
            venue: reviewScreenForm.venue.trim(), doi: reviewScreenForm.doi.trim(), source: reviewScreenForm.source.trim(),
            stage: reviewScreenForm.stage, decision: reviewScreenForm.decision, reason: reviewScreenForm.reason.trim(), notes: reviewScreenForm.notes.trim(), duplicate: Boolean(reviewScreenForm.duplicate),
            ...(reviewScreenForm.tagsText.trim() ? { tags: splitList(reviewScreenForm.tagsText) } : {}),
          };
          const result = await callBridge('review.screen', { reviewId: reviewDetailId, record });
          setReviewDetail(result.review); await refreshReviewList();
          const message = reviewScreenForm.recordId ? L('筛选记录已更新。', 'Screening record updated.') : L('筛选记录已保存。', 'Screening record saved.');
          setReviewScreenForm(blankReviewScreenForm()); setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const editReviewScreening = (record) => {
        setReviewScreenForm(reviewScreenFormFromRecord(record));
        setReviewError(''); setReviewNotice(L('正在编辑筛选记录；修改阶段、决策或原因后保存。', 'Editing a screening record; change stage, decision or reason and save.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelector !== 'function') return;
          const form = root.querySelector('.rs-review-screen-form'); if (form && typeof form.scrollIntoView === 'function') form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      };
      const removeReviewScreening = async (recordId) => {
        if (!reviewDetailId || reviewBusy || !recordId) return;
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const result = await callBridge('review.screenRemove', { reviewId: reviewDetailId, recordId });
          setReviewDetail(result.review); await refreshReviewList();
          if (reviewScreenForm.recordId === recordId) setReviewScreenForm(blankReviewScreenForm());
          const message = L('筛选记录已移除。', 'Screening record removed.');
          setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const saveReviewMatrixNow = async () => {
        if (!reviewDetailId || reviewBusy) return;
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const columns = {};
          for (const line of String(reviewMatrixForm.columnsText || '').split(/\r?\n/).map(value => value.trim()).filter(Boolean)) {
            const index = line.indexOf('|'); if (index < 1) throw new Error(L('矩阵列格式应为：列名 | 值。', 'Matrix column format must be: column | value.'));
            columns[line.slice(0, index).trim()] = line.slice(index + 1).trim();
          }
          const row = { ...(reviewMatrixForm.rowId ? { rowId: reviewMatrixForm.rowId } : {}), paperId: reviewMatrixForm.paperId.trim(), title: reviewMatrixForm.title.trim(), columns, notes: reviewMatrixForm.notes.trim() };
          const result = await callBridge('review.matrixUpsert', { reviewId: reviewDetailId, row });
          setReviewDetail(result.review); await refreshReviewList(); setReviewMatrixForm(blankReviewMatrixForm());
          const message = reviewMatrixForm.rowId ? L('证据矩阵行已更新。', 'Evidence matrix row updated.') : L('证据矩阵行已保存。', 'Evidence matrix row saved.');
          setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const editReviewMatrixRow = (row) => {
        setReviewMatrixForm(reviewMatrixFormFromRow(row)); setReviewError(''); setReviewNotice(L('正在编辑证据矩阵行，修改列后保存。', 'Editing an evidence matrix row; change columns and save.'));
        window.setTimeout(() => { const root = rootRef.current; const target = root && typeof root.querySelector === 'function' ? root.querySelector('.rs-review-matrix-form') : null; if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
      };
      const saveReviewBiasNow = async () => {
        if (!reviewDetailId || reviewBusy) return;
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const domains = {};
          for (const line of String(reviewBiasForm.domainsText || '').split(/\r?\n/).map(value => value.trim()).filter(Boolean)) {
            const parts = line.split('|').map(value => value.trim());
            if (parts.length < 2 || !parts[0]) throw new Error(L('偏倚域格式应为：域名称 | low/some_concerns/high/unclear | 理由。', 'Risk-of-bias domain format must be: domain | low/some_concerns/high/unclear | rationale.'));
            domains[parts[0]] = { judgement: parts[1], rationale: parts.slice(2).join(' | ') };
          }
          const assessment = { ...(reviewBiasForm.biasId ? { biasId: reviewBiasForm.biasId } : {}), paperId: reviewBiasForm.paperId.trim(), title: reviewBiasForm.title.trim(), tool: reviewBiasForm.tool.trim(), domains, overall: reviewBiasForm.overall.trim(), notes: reviewBiasForm.notes.trim() };
          const result = await callBridge('review.biasUpsert', { reviewId: reviewDetailId, assessment });
          setReviewDetail(result.review); await refreshReviewList(); setReviewBiasForm(blankReviewBiasForm());
          const message = reviewBiasForm.biasId ? L('偏倚风险评估已更新。', 'Risk-of-bias assessment updated.') : L('偏倚风险评估已保存。', 'Risk-of-bias assessment saved.');
          setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const editReviewBiasRow = (row) => {
        setReviewBiasForm(reviewBiasFormFromRow(row)); setReviewError(''); setReviewNotice(L('正在编辑偏倚风险评估，修改后保存。', 'Editing a risk-of-bias assessment; save changes below.'));
        window.setTimeout(() => { const root = rootRef.current; const target = root && typeof root.querySelector === 'function' ? root.querySelector('.rs-review-bias-form') : null; if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
      };
      const refreshReviewExports = async (reviewId = reviewDetailId) => {
        if (!reviewId) return;
        try { const response = await callBridge('review.exportFiles', { reviewId }); setReviewExportFiles(Array.isArray(response.files) ? response.files : []); }
        catch (error) { setReviewError(error.message || String(error)); }
      };
      const exportReviewNow = async (format) => {
        if (!reviewDetailId || reviewBusy) return;
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const result = await callBridge('review.export', { reviewId: reviewDetailId, formats: [format] });
          const filesResponse = await callBridge('review.exportFiles', { reviewId: reviewDetailId }); setReviewExportFiles(Array.isArray(filesResponse.files) ? filesResponse.files : []);
          const message = L(`系统综述已导出（${String(format).toUpperCase()}）：${(result.files || []).length} 个文件。`, `Systematic review exported (${String(format).toUpperCase()}): ${(result.files || []).length} file(s).`);
          setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const downloadReviewExportFile = async (file) => {
        if (!reviewDetailId || reviewBusy || !file || !file.path) return;
        setReviewBusy(true); setReviewError(''); setReviewNotice('');
        try {
          const result = await callBridge('review.exportFile', { reviewId: reviewDetailId, path: file.path });
          const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const filename = String(file.name || result.path || 'review-export').split('/').pop();
          triggerDownload(filename, bytes, result.mime || 'application/octet-stream');
          const message = L(`已下载综述导出文件：${filename}`, `Review export downloaded: ${filename}`);
          setReviewNotice(message); showToast(message);
        } catch (error) { setReviewError(error.message || String(error)); }
        finally { setReviewBusy(false); }
      };
      const refreshBibliography = async () => {
        setBibError('');
        try { const entries = await callBridge('bibliography.list'); setBibEntries(Array.isArray(entries) ? entries : []); setBibStatus('ready'); }
        catch (error) { setBibStatus('error'); setBibError(error.message || String(error)); }
      };
      const addSelectedPaperToBibliography = async () => {
        if (!selectedPaper || bibBusy) return;
        setBibBusy(true); setBibError(''); setBibNotice('');
        try {
          const result = await callBridge('bibliography.addPaper', { paper: selectedPaper });
          const message = L(`已加入书目库：${result.key}`, `Added to bibliography: ${result.key}`);
          setBibNotice(message); showToast(message); await refreshBibliography();
        } catch (error) { setBibError(error.message || String(error)); }
        finally { setBibBusy(false); }
      };
      const importBibliographyNow = async () => {
        if (bibBusy || !bibImportText.trim()) return;
        setBibBusy(true); setBibError(''); setBibNotice('');
        try {
          const result = await callBridge('bibliography.import', { content: bibImportText, format: bibImportFormat === 'auto' ? undefined : bibImportFormat, overwrite: bibOverwrite });
          setBibImportText('');
          const message = L(`书目导入完成：新增 ${result.added}，更新 ${result.updated}，跳过 ${result.skipped}，共 ${result.total} 条。`, `Bibliography imported: ${result.added} added, ${result.updated} updated, ${result.skipped} skipped, ${result.total} total.`);
          setBibNotice(message); showToast(message); await refreshBibliography();
        } catch (error) { setBibError(error.message || String(error)); }
        finally { setBibBusy(false); }
      };
      const removeBibliographyEntry = async (key) => {
        if (!key || bibBusy) return;
        setBibBusy(true); setBibError(''); setBibNotice('');
        try {
          const result = await callBridge('bibliography.remove', { key });
          const message = result.removed ? L(`已移除书目条目：${key}`, `Bibliography entry removed: ${key}`) : L('未找到该书目条目。', 'Bibliography entry was not found.');
          setBibNotice(message); showToast(message); await refreshBibliography();
        } catch (error) { setBibError(error.message || String(error)); }
        finally { setBibBusy(false); }
      };
      const dedupeBibliographyNow = async () => {
        if (bibBusy) return;
        setBibBusy(true); setBibError(''); setBibNotice('');
        try {
          const result = await callBridge('bibliography.dedupe');
          const message = L(`书目去重完成：移除 ${result.removed} 条重复，保留 ${result.total} 条。`, `Bibliography deduplicated: ${result.removed} duplicates removed, ${result.total} entries kept.`);
          setBibNotice(message); showToast(message); await refreshBibliography();
        } catch (error) { setBibError(error.message || String(error)); }
        finally { setBibBusy(false); }
      };
      const exportBibliographyNow = async (format) => {
        if (bibBusy) return;
        setBibBusy(true); setBibError(''); setBibNotice('');
        try {
          const result = await callBridge('bibliography.export', { format });
          const stamp = new Date().toISOString().slice(0, 10);
          const extension = format === 'bibtex' ? 'bib' : format === 'csljson' ? 'csl.json' : 'json';
          const filename = `research-bibliography-${stamp}.${extension}`;
          triggerDownload(filename, result.content || '', format === 'bibtex' ? 'text/plain;charset=utf-8' : 'application/json');
          const message = L(`书目已导出（${format}，${result.count} 条）：${filename}`, `Bibliography exported (${format}, ${result.count} entries): ${filename}`);
          setBibNotice(message); showToast(message);
        } catch (error) { setBibError(error.message || String(error)); }
        finally { setBibBusy(false); }
      };
      const copyBibliographyNow = async () => {
        if (bibBusy) return;
        setBibBusy(true); setBibError(''); setBibNotice('');
        try {
          const result = await callBridge('bibliography.export', { format: 'bibtex' });
          const text = result.content || '';
          if (!text.trim()) throw new Error(L('书目为空，无法复制 BibTeX。', 'Bibliography is empty; cannot copy BibTeX.'));
          const filename = `research-bibliography-${new Date().toISOString().slice(0, 10)}.bib`;
          const copied = await copyTextOrDownload(text, filename, 'text/plain;charset=utf-8');
          const message = copied ? L(`已复制 BibTeX（${result.count} 条）。`, `BibTeX copied (${result.count} entries).`) : L(`已下载 ${filename}。`, `Downloaded ${filename}.`);
          setBibNotice(message); showToast(message);
        } catch (error) { setBibError(error.message || String(error)); }
        finally { setBibBusy(false); }
      };
      const setCitationTraceField = (key, value) => setCitationTraceForm(previous => ({ ...previous, [key]: value }));
      const setCitationLandscapeField = (key, value) => setCitationLandscapeForm(previous => ({ ...previous, [key]: value }));
      const runCitationTrace = async (useSelectedPaper = false) => {
        if (citationTraceBusy) return;
        const limit = Math.min(25, Math.max(1, Math.round(Number(citationTraceForm.limit) || 10)));
        const doi = citationTraceForm.doi.trim(); const title = citationTraceForm.title.trim();
        if (!useSelectedPaper && !doi && !title) { setCitationTraceError(L('请输入 DOI 或标题，或在阅读区选择一篇本地论文后按当前论文追踪。', 'Enter a DOI or title, or select a local paper and trace from the current paper.')); return; }
        if (useSelectedPaper && !selectedId) { setCitationTraceError(L('请先在阅读区选择一篇论文。', 'Select a paper in the reading desk first.')); return; }
        setCitationTraceBusy(true); setCitationTraceError('');
        try {
          const payload = useSelectedPaper ? { paperId: selectedId, limit } : { ...(doi ? { doi } : {}), ...(title ? { title } : {}), limit };
          const result = await callBridge('citation.trace', payload);
          setCitationTrace(result); showToast(L('引文追踪完成。', 'Citation trace completed.'));
        } catch (error) { setCitationTraceError(error.message || String(error)); }
        finally { setCitationTraceBusy(false); }
      };
      const runCitationLandscape = async () => {
        if (citationLandscapeBusy) return;
        const query = citationLandscapeForm.query.trim();
        if (query.length < 2) { setCitationLandscapeError(L('请输入至少 2 个字符的领域检索词。', 'Enter a research landscape query of at least 2 characters.')); return; }
        setCitationLandscapeBusy(true); setCitationLandscapeError('');
        try {
          const yearFrom = String(citationLandscapeForm.yearFrom || '').trim(); const yearTo = String(citationLandscapeForm.yearTo || '').trim();
          const payload = { query, limit: Math.min(20, Math.max(1, Math.round(Number(citationLandscapeForm.limit) || 10))), ...(yearFrom && Number.isFinite(Number(yearFrom)) ? { yearFrom: Math.round(Number(yearFrom)) } : {}), ...(yearTo && Number.isFinite(Number(yearTo)) ? { yearTo: Math.round(Number(yearTo)) } : {}) };
          const result = await callBridge('citation.landscape', payload);
          setCitationLandscape(result); showToast(L('领域脉络分析完成。', 'Research landscape completed.'));
        } catch (error) { setCitationLandscapeError(error.message || String(error)); }
        finally { setCitationLandscapeBusy(false); }
      };
      const setSearchQueryField = (key, value) => setSearchQueryForm(previous => ({ ...previous, [key]: value }));
      const searchQueryPayloadFromForm = (includeName = false) => {
        const splitLines = text => String(text || '').split(/\r?\n/).map(value => value.trim()).filter(Boolean);
        return {
          all: splitLines(searchQueryForm.all), any: splitLines(searchQueryForm.any), none: splitLines(searchQueryForm.none), title: splitLines(searchQueryForm.title), author: splitLines(searchQueryForm.author),
          ...(String(searchQueryForm.yearFrom || '').trim() ? { yearFrom: Number(searchQueryForm.yearFrom) } : {}),
          ...(String(searchQueryForm.yearTo || '').trim() ? { yearTo: Number(searchQueryForm.yearTo) } : {}),
          openAccessOnly: Boolean(searchQueryForm.openAccessOnly), ...(searchQueryForm.language ? { language: searchQueryForm.language } : {}),
          ...(searchQueryForm.sources.length ? { sources: searchQueryForm.sources } : {}),
          ...(searchQueryForm.rawQuery.trim() ? { query: searchQueryForm.rawQuery.trim() } : {}),
          ...(includeName ? { name: searchQueryForm.name.trim() } : {}),
        };
      };
      const refreshSavedQueries = async () => {
        try { const response = await callBridge('query.list', { limit: 100 }); setSavedQueryList(Array.isArray(response.queries) ? response.queries : []); setSavedQueryStatus('ready'); }
        catch (error) { setSavedQueryStatus('error'); setSavedQueryError(error.message || String(error)); }
      };
      const previewSearchQueryNow = async () => {
        if (queryBusy) return;
        setQueryBusy(true); setSavedQueryError(''); setSavedQueryNotice('');
        try { const result = await callBridge('query.build', searchQueryPayloadFromForm()); setQueryPreview(result); }
        catch (error) { setSavedQueryError(error.message || String(error)); }
        finally { setQueryBusy(false); }
      };
      const saveSearchQueryNow = async () => {
        if (queryBusy) return;
        if (!searchQueryForm.name.trim()) { setSavedQueryError(L('请填写检索式名称。', 'Enter a saved query name.')); return; }
        setQueryBusy(true); setSavedQueryError(''); setSavedQueryNotice('');
        try {
          const result = await callBridge('query.save', searchQueryPayloadFromForm(true));
          setQueryPreview({ query: result.query.query, plan: result.query.plan });
          const message = result.created ? L(`检索式已保存：${result.query.name}`, `Search query saved: ${result.query.name}`) : L(`已更新同名检索式：${result.query.name}`, `Saved query updated: ${result.query.name}`);
          setSavedQueryNotice(message); showToast(message); await refreshSavedQueries();
        } catch (error) { setSavedQueryError(error.message || String(error)); }
        finally { setQueryBusy(false); }
      };
      const loadSavedQueryIntoForm = (record) => {
        const plan = record.plan || {};
        setSearchQueryForm({ name: record.name || '', rawQuery: plan.rawQuery || '', all: (plan.all || []).join('\n'), any: (plan.any || []).join('\n'), none: (plan.none || []).join('\n'), title: (plan.title || []).join('\n'), author: (plan.author || []).join('\n'), yearFrom: plan.yearFrom ?? '', yearTo: plan.yearTo ?? '', language: plan.language || '', openAccessOnly: Boolean(plan.openAccessOnly), sources: Array.isArray(plan.sources) ? plan.sources : [], limit: searchQueryForm.limit });
        setQueryPreview({ query: record.query || '', plan }); setSavedQueryError(''); setSavedQueryNotice(L('已加载已保存检索式，可修改后预览、保存或运行。', 'Saved query loaded; edit, preview, save or run it.'));
      };
      const runSearchQueryNow = async (queryId = '') => {
        if (queryBusy) return;
        const limit = Math.min(100, Math.max(1, Math.round(Number(searchQueryForm.limit) || 10)));
        if (!queryId && !searchQueryForm.rawQuery.trim() && !searchQueryForm.all.trim() && !searchQueryForm.any.trim() && !searchQueryForm.none.trim()) { setSavedQueryError(L('请填写至少一个检索词，或加载已保存检索式。', 'Enter at least one search term or load a saved query.')); return; }
        setQueryBusy(true); setSavedQueryError(''); setSavedQueryNotice('');
        try {
          const payload = queryId ? { queryId, limit } : { ...searchQueryPayloadFromForm(), limit };
          const result = await callBridge('query.run', payload); setQueryResult(result);
          const message = L(`检索式运行完成：返回 ${result.count} 条候选（过滤前 ${result.returnedBeforePostFilters ?? result.count} 条）。`, `Search query finished: ${result.count} candidate(s) (${result.returnedBeforePostFilters ?? result.count} before post-filters).`);
          setSavedQueryNotice(message); showToast(message); await refreshSavedQueries();
        } catch (error) { setSavedQueryError(error.message || String(error)); }
        finally { setQueryBusy(false); }
      };
      const removeSavedQueryNow = async (queryId) => {
        if (!queryId || queryBusy) return;
        setQueryBusy(true); setSavedQueryError(''); setSavedQueryNotice('');
        try { await callBridge('query.remove', { queryId }); setSavedQueryNotice(L('已移除保存的检索式。', 'Saved query removed.')); await refreshSavedQueries(); }
        catch (error) { setSavedQueryError(error.message || String(error)); }
        finally { setQueryBusy(false); }
      };
      const exportLibraryNow = (format) => withBridge(async () => {
        const result = await callBridge('library.export', { format, ...libraryFilterPayload() });
        const message = L(`文献库已导出（${result.count} 篇，${format}）：${result.path}`, `Library exported (${result.count} papers, ${format}): ${result.path}`);
        setLibExportNotice(message); showToast(message);
      });
      const exportReadingMatrixNow = (format) => withBridge(async () => {
        const result = await callBridge('library.readingMatrix', { format, ...libraryFilterPayload() });
        const message = L(`阅读矩阵已导出（${format}）：${result.path || result.file || ''}`, `Reading matrix exported (${format}): ${result.path || result.file || ''}`);
        setLibExportNotice(message); showToast(message);
      });
      const exportEvidenceLedger = (format) => withBridge(async () => {
        const result = await callBridge('evidence.export', { format, query: recordFilterQuery.trim() || undefined });
        const message = L(`证据审计已导出（${result.count} 条）：${result.path}`, `Evidence audit exported (${result.count} records): ${result.path}`);
        setLibExportNotice(message); showToast(message);
      });
      const copySelectedCitation = () => withBridge(async () => {
        if (!selectedId) return;
        const result = await callBridge('library.citation', { paperId: selectedId, style: readerCiteStyle });
        const citation = result.citation || '';
        const styleName = result.style || readerCiteStyle;
        const safeStyle = String(styleName).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'citation';
        const ext = safeStyle === 'bibtex' ? 'bib' : safeStyle === 'ris' ? 'ris' : safeStyle === 'csljson' ? 'json' : 'txt';
        const filename = `citation-${safeStyle}.${ext}`;
        const copied = await copyTextOrDownload(citation, filename, safeStyle === 'csljson' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8');
        const message = copied ? L(`已复制 ${styleName} 引用。`, `Copied ${styleName} citation.`) : L(`已下载 ${filename}（${styleName} 引用）。`, `Downloaded ${filename} (${styleName} citation).`);
        setLibExportNotice(message); showToast(message);
      });
      const copySelectedIdentifier = (kind) => withBridge(async () => {
        const field = kind === 'doi' ? selectedPaper?.doi : kind === 'arxiv' ? selectedPaper?.arxivId : kind === 'oa' ? selectedPaper?.openAccessUrl : '';
        const label = kind === 'doi' ? 'DOI' : kind === 'arxiv' ? 'arXiv ID' : 'OA PDF URL';
        const text = String(field || '').trim();
        if (!text) { const message = L(`当前论文没有 ${label}。`, `Current paper has no ${label}.`); showToast(message, 'error'); return; }
        const copied = await copyTextOrDownload(text, `${kind}.txt`, 'text/plain;charset=utf-8');
        const message = copied ? L(`已复制 ${label}。`, `Copied ${label}.`) : L(`已下载 ${kind}.txt。`, `Downloaded ${kind}.txt.`);
        setLibExportNotice(message); showToast(message);
      });
      const copySelectedPaperCard = async () => {
        if (!selectedPaper) return;
        const authors = Array.isArray(selectedPaper.authors) ? selectedPaper.authors.filter(Boolean).join(', ') : String(selectedPaper.authors || '').trim();
        const abstract = String(selectedPaper.abstract || selectedPaper.summary || '').trim().slice(0, 4000);
        const lines = [
          `# ${selectedPaper.title || L('未命名论文', 'Untitled paper')}`,
          authors ? `${L('作者', 'Authors')}: ${authors}` : '',
          selectedPaper.year ? `${L('年份', 'Year')}: ${selectedPaper.year}` : '',
          selectedPaper.venue ? `${L('期刊 / 会议', 'Venue')}: ${selectedPaper.venue}` : '',
          selectedPaper.doi ? `DOI: ${selectedPaper.doi}` : '',
          selectedPaper.arxivId ? `arXiv: ${selectedPaper.arxivId}` : '',
          selectedPaper.url ? `URL: ${selectedPaper.url}` : '',
          selectedPaper.status ? `${L('阅读状态', 'Reading status')}: ${statusLabel[selectedPaper.status] || selectedPaper.status}` : '',
          selectedPaper.rating ? `${L('评分', 'Rating')}: ${selectedPaper.rating}/5` : '',
          selectedPaper.favorite ? L('已收藏', 'Favorited') : '',
          (selectedPaper.tags || []).length ? `${L('标签', 'Tags')}: ${(selectedPaper.tags || []).map(tag => `#${tag}`).join(' ')}` : '',
          abstract ? `${L('摘要', 'Abstract')}: ${abstract}` : ''
        ].filter(Boolean);
        try {
          const copied = await copyTextOrDownload(lines.join('\n'), 'paper-card.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制论文卡片 Markdown。', 'Paper card Markdown copied.') : L('已下载 paper-card.md。', 'Downloaded paper-card.md.');
          setLibExportNotice(message); showToast(message);
        } catch (error) { showToast(error?.message || String(error), 'error'); }
      };
      const importRecordText = () => withBridge(async () => {
        const content = recordText.trim();
        if (!content) { setLibError(L('请粘贴 BibTeX、RIS 或 RefWorks 题录。', 'Paste BibTeX, RIS or RefWorks records first.')); return; }
        const result = await callBridge('scholar.import_records', { content, format: 'auto', acquire: false });
        setRecordText(''); refreshLibrary();
        const count = Array.isArray(result.imported) ? result.imported.length : (result.importedCount || 0);
        const message = L(`已导入 ${count} 条题录并自动分类。`, `Imported ${count} records with auto-classification.`);
        setLibExportNotice(message); showToast(message);
      });
      const importWebResult = async (item) => {
        if (!item || webBusy) return;
        setWebBusy(true); setWebImportId(item.id || item.title); setWebError('');
        try {
          const result = await callBridge('scholar.import', { items: [item], acquire: true, indexText: true });
          const outcome = result.downloads && result.downloads[0];
          let message = L(`已加入文库：${item.title}`, `Added to library: ${item.title}`);
          if (outcome && outcome.download) message += L(`；PDF 已下载（${(outcome.download.sha256 || '').slice(0, 10)}…）`, `; PDF downloaded (${(outcome.download.sha256 || '').slice(0, 10)}…)`);
          else if (outcome && outcome.error) message += L(`；PDF 未下载：${outcome.error}`, `; PDF not downloaded: ${outcome.error}`);
          setLibExportNotice(message);
          refreshLibrary();
        } catch (error) { setWebError(error.message || String(error)); setWebStatus('error'); }
        finally { setWebBusy(false); setWebImportId(''); }
      };
      const importLibraryFile = async (event, kind) => {
        const input = event.target;
        const file = input.files && input.files[0];
        if (!file || bridgeBusy) return;
        setBridgeBusy(true); setLibError(''); setLibExportNotice('');
        try {
          if (kind === 'pdf') {
            if (file.size > 200 * 1024 * 1024) throw new Error(L('PDF 超过 200 MB 的本地导入上限。', 'PDF exceeds the 200 MB local import limit.'));
            const bytes = new Uint8Array(await file.arrayBuffer());
            let binary = '';
            const chunk = 0x8000;
            for (let index = 0; index < bytes.length; index += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(index, index + chunk));
          const result = await callBridge('pdf.import', { base64: window.btoa(binary), filename: file.name, title: file.name.replace(/\.pdf$/i, ''), indexText: true });
            setLibExportNotice(`${L('已导入本地 PDF', 'Imported local PDF')}：${result.pdfPath}`);
          } else {
            const content = await file.text();
            const result = await callBridge('scholar.import_records', { content, format: 'auto', acquire: false });
            setLibExportNotice(L(`已导入 ${result.importedCount} 条题录`, `Imported ${result.importedCount} records`));
          }
          refreshLibrary();
        } catch (error) { setLibError(error.message || String(error)); }
        finally { setBridgeBusy(false); input.value = ''; }
      };
      const setPaperRating = (value) => withBridge(async () => {
        if (!selectedId || !selectedPaper) return;
        await callBridge('update', { paperId: selectedId, patch: { rating: value } });
        refreshLibrary();
      });
      const loadFigureGallery = async () => {
        setFiguresStatus('loading'); setFiguresError('');
        try {
          const response = await callBridge('figures.list', { limit: 12 });
          const loaded = await Promise.all((response.figures || []).map(async figure => {
            if (!figure.previewPath) return { ...figure, preview: '' };
            try { const image = await callBridge('figures.image', { path: figure.previewPath }); return { ...figure, preview: `data:${image.mime};base64,${image.base64}` }; }
            catch { return { ...figure, preview: '' }; }
          }));
          setFigures(loaded); setFiguresStatus('ready');
        } catch (error) { setFiguresStatus('error'); setFiguresError(error.message || String(error)); }
      };
      const downloadFigureFile = async (figure) => {
        const files = (figure.files || []).filter(file => /\.(png|svg)$/i.test(String(file.path || '')));
        const file = files.find(item => /\.png$/i.test(item.path)) || files[0];
        if (!file) { setFiguresError(L('这张图没有可下载的 PNG/SVG 文件。', 'No downloadable PNG/SVG file for this figure.')); return; }
        setFiguresError('');
        try {
          const image = await callBridge('figures.image', { path: file.path });
          const binary = window.atob(image.base64); const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const filename = String(file.path).split('/').pop() || 'figure.png';
          triggerDownload(filename, bytes, image.mime);
          showToast(L(`已下载图表：${filename}`, `Figure downloaded: ${filename}`));
        } catch (error) { setFiguresError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
      };
      const downloadFigureSpec = async (figure) => {
        if (!figure.specFile) { setFiguresError(L('这张图没有保存 spec 文件。', 'No spec file was saved for this figure.')); return; }
        try {
          const spec = await callBridge('figures.spec', { path: figure.specFile });
          const filename = String(figure.specFile).split('/').pop() || 'figure-spec.json';
          triggerDownload(filename, spec.text || JSON.stringify(spec.json, null, 2) + '\n', 'application/json');
          showToast(L(`已下载图表 spec：${filename}`, `Figure spec downloaded: ${filename}`));
        } catch (error) { setFiguresError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
      };
      const downloadFigureManifest = async () => {
        try {
          const spec = await callBridge('figures.spec', { path: '.research-suite/figures/manifest.json' });
          triggerDownload('figures-manifest.json', spec.text || JSON.stringify(spec.json, null, 2) + '\n', 'application/json');
          showToast(L('已下载图库 manifest。', 'Figure manifest downloaded.'));
        } catch (error) { setFiguresError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
      };
      const copyFigureList = async () => {
        if (!sortedFigures.length) return;
        const sortText = figureSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : figureSortMode === 'type' ? L('按图类型', 'By figure type') : L('最近生成', 'Recently generated');
        const lines = [`# ${L('图表库当前视图', 'Figures — current view')}`, '', `${L('记录数量', 'Records')}: ${sortedFigures.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of sortedFigures) {
          lines.push(`## ${item.title || (item.type ? figureTypeLabel(item.type) : '') || L('未命名图表', 'Untitled figure')}`, `${L('图类型', 'Type')}: ${item.type ? figureTypeLabel(item.type) : '—'}`);
          if (item.createdAt) lines.push(`${L('创建时间', 'Created')}: ${item.createdAt}`);
          const filePaths = (Array.isArray(item.files) ? item.files : []).map(file => file?.path).filter(Boolean);
          if (filePaths.length) lines.push(`${L('文件', 'Files')}: ${filePaths.join(', ')}`);
          if (item.specFile) lines.push(`${L('Spec 路径', 'Spec path')}: ${item.specFile}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'figures-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的图表摘要。', 'Figure summary copied.') : L('已下载当前视图的图表摘要。', 'Figure summary downloaded.');
          setFiguresError(''); showToast(message);
        } catch (error) { const message = error?.message || String(error); setFiguresError(message); showToast(message, 'error'); }
      };
      const addWorkspaceTask = async () => {
        if (!taskTitle.trim() || taskBusy) return;
        setTaskBusy(true); setTaskError(''); setTaskNotice('');
        try {
          const editing = Boolean(editingTaskId);
        if (editing) await callBridge('workspace.taskUpdate', { taskId: editingTaskId, patch: { title: taskTitle.trim(), projectId: taskProjectId, owner: taskOwner.trim(), due: taskDue.trim(), priority: taskPriority, status: taskStatus, notes: taskNotes.trim() } });
        else await callBridge('workspace.taskAdd', { title: taskTitle.trim(), projectId: taskProjectId || undefined, owner: taskOwner.trim(), due: taskDue.trim(), priority: taskPriority, status: taskStatus, notes: taskNotes.trim() });
        setTaskTitle(''); setTaskOwner(''); setTaskDue(''); setTaskNotes(''); setTaskPriority('normal'); setTaskStatus('todo'); setTaskProjectId(taskProjectFilter || '');
          setEditingTaskId('');
          setTaskNotice(editing ? L('任务已更新。', 'Task updated.') : L('任务已添加到看板。', 'Task added to the board.'));
          showToast(editing ? L('任务已更新。', 'Task updated.') : L('任务已添加到看板。', 'Task added to the board.'));
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: editing ? 'task-edit' : 'task', detail: taskTitle.trim() }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { setTaskError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
        finally { setTaskBusy(false); }
      };
      const addSelectedPaperToTaskBoard = async (paper) => {
        if (!paper || !paper.title || paperTaskBusy) return;
        const title = `${L('精读', 'Read closely')}: ${String(paper.title).trim()}`.slice(0, 500);
        const duplicate = taskList.find(task => String(task.title || '').trim().toLowerCase() === title.toLowerCase() && (task.status || 'todo') !== 'done');
        if (duplicate) { showToast(L('任务看板中已存在同名未完成任务，未重复创建。', 'An open task with this title already exists; no duplicate was created.')); return; }
        const authors = Array.isArray(paper.authors) ? paper.authors.filter(Boolean).join(', ') : String(paper.authors || '').trim();
        const abstract = String(paper.abstract || paper.summary || '').trim().slice(0, 4000);
        setPaperTaskBusy(true);
        try {
          const noteLines = [
            `${L('来源', 'Source')}: ${L('文献阅读', 'Literature reading')}`,
            authors ? `${L('作者', 'Authors')}: ${authors}` : '',
            paper.year ? `${L('年份', 'Year')}: ${paper.year}` : '',
            paper.venue ? `${L('期刊 / 会议', 'Venue')}: ${paper.venue}` : '',
            paper.doi ? `DOI: ${paper.doi}` : '',
            paper.arxivId ? `arXiv: ${paper.arxivId}` : '',
            paper.url ? `URL: ${paper.url}` : '',
            paper.openAccessUrl ? `OA PDF: ${paper.openAccessUrl}` : '',
            Array.isArray(paper.tags) && paper.tags.length ? `${L('标签', 'Tags')}: ${paper.tags.map(tag => String(tag || '').trim()).filter(Boolean).join(', ').slice(0, 1000)}` : '',
            abstract ? `${L('摘要', 'Abstract')}: ${abstract}` : ''
          ].filter(Boolean);
          await callBridge('workspace.taskAdd', { title, status: 'todo', priority: taskPriority, notes: noteLines.join('\n').slice(0, 9800), ...(idea.projectId ? { projectId: idea.projectId } : {}) });
          const message = L('已将这篇论文加入任务看板。', 'Added this paper to the task board.');
          showToast(message);
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'paper-task', detail: title }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { showToast(error?.message || String(error), 'error'); }
        finally { setPaperTaskBusy(false); }
      };
      const addSelectedPaperToIdeaBoard = async (paper) => {
        if (!paper || !paper.title || paperIdeaBusy) return;
        const title = `${L('阅读延伸', 'Reading lead')}: ${String(paper.title).trim()}`.slice(0, 500);
        const duplicate = ideaList.find(idea => String(idea.title || '').trim().toLowerCase() === title.toLowerCase());
        if (duplicate) { setIdeaScoreId(duplicate.id || ''); const message = L('Idea 候选看板中已存在同名条目，未重复创建。', 'An idea candidate with this title already exists; no duplicate was created.'); setIdeaNotice(message); showToast(message); return; }
        const paperTitle = String(paper.title).trim();
        const question = L(`从《${paperTitle}》出发，有哪些可验证的延伸、改进或反驳？`, `Starting from “${paperTitle}”, what testable extension, improvement or challenge follows?`).slice(0, 1800);
        const paperAuthorText = Array.isArray(paper.authors) ? paper.authors.join(', ') : String(paper.authors || '');
        const motivation = [
          `${L('来源论文', 'Source paper')}: ${paperTitle}`,
          paperAuthorText ? `${L('作者', 'Authors')}: ${paperAuthorText}` : '',
          paper.year ? `${L('年份', 'Year')}: ${paper.year}` : '',
          paper.venue ? `${L('期刊/会议', 'Venue')}: ${paper.venue}` : '',
          paper.doi ? `DOI: ${paper.doi}` : '',
          paper.abstract ? `${L('摘要', 'Abstract')}: ${String(paper.abstract).slice(0, 4000)}` : ''
        ].filter(Boolean).join('\n').slice(0, 10000);
        const paperTags = [...new Set([L('阅读延伸', 'Reading lead'), ...(Array.isArray(paper.tags) ? paper.tags : []).map(tag => String(tag || '').trim().slice(0, 80)).filter(Boolean)])].slice(0, 30);
        setPaperIdeaBusy(true);
        try {
          const created = await callBridge('workspace.ideaAdd', { title, question, hypothesis: '', method: '', motivation, tags: paperTags });
          if (created && created.idea && created.idea.id) setIdeaScoreId(created.idea.id);
          const message = L('已将这篇论文转为 Idea 候选，可到 Idea 看板评分与跟进。', 'Converted this paper into an idea candidate; score and track it in the Idea board.');
          setIdeaNotice(message); showToast(message);
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'paper-idea', detail: title }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { showToast(error?.message || String(error), 'error'); }
        finally { setPaperIdeaBusy(false); }
      };
      const startEditingTask = (task) => {
        setEditingTaskId(task.id);
        setTaskTitle(task.title || ''); setTaskOwner(task.owner || ''); setTaskProjectId(task.projectId || ''); setTaskDue(task.due || ''); setTaskPriority(task.priority || 'normal'); setTaskStatus(task.status || 'todo'); setTaskNotes(task.notes || '');
        setTaskError(''); setTaskNotice(L('正在编辑任务，修改后点击“保存修改”。', 'Editing task — change fields then click Save changes.'));
        setTimeout(() => {
          const composer = rootRef.current && rootRef.current.querySelector('.rs-task-composer');
          if (!composer) return;
          if (composer.scrollIntoView) composer.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          const titleInput = composer.querySelector('.rs-task-field-title input');
          if (titleInput) titleInput.focus({ preventScroll: true });
        }, 0);
      };
      const cancelEditingTask = () => {
        setEditingTaskId(''); setTaskTitle(''); setTaskOwner(''); setTaskProjectId(taskProjectFilter || ''); setTaskDue(''); setTaskNotes(''); setTaskPriority('normal'); setTaskStatus('todo'); setTaskError(''); setTaskNotice('');
      };
      const setWorkspaceTaskStatus = async (taskId, status) => {
        if (!taskId || taskBusy) return;
        setTaskBusy(true); setTaskError(''); setTaskNotice('');
        try {
          await callBridge('workspace.taskUpdate', { taskId, patch: { status } });
          setTaskNotice(L('任务状态已更新。', 'Task status updated.'));
          showToast(L('任务状态已更新。', 'Task status updated.'));
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'task-status', detail: `${taskId} → ${status}` }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { setTaskError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
        finally { setTaskBusy(false); }
      };
      const bulkWorkspaceTaskStatus = async (taskIds, status) => {
        if (!taskIds.length || taskBusy) return;
        setTaskBusy(true); setTaskError(''); setTaskNotice('');
        try {
          const result = await callBridge('workspace.taskBulkStatus', { taskIds, status });
          const count = result?.updated ?? taskIds.length;
          setTaskNotice(L(`已批量更新 ${count} 个任务。`, `Updated ${count} tasks.`));
          showToast(L(`已批量更新 ${count} 个任务。`, `Updated ${count} tasks.`));
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'task-bulk', detail: `${taskIds.length} → ${status}` }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { setTaskError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
      finally { setTaskBusy(false); }
      };
      const addWorkspaceIdea = async () => {
        if (!ideaTitle.trim() || ideaBusy) return;
        const editing = Boolean(editingIdeaId);
        const ideaPayload = { title: ideaTitle.trim(), question: ideaQuestion.trim(), hypothesis: ideaHypothesis.trim(), method: ideaMethod.trim(), status: ideaEditStatus, tags: ideaEditTags.split(/[,，\n]/).map(tag => tag.trim()).filter(Boolean), projectId: ideaProjectId };
        const advancedFields = { motivation: ideaAdvanced.motivation.trim(), alternativeApproach: ideaAdvanced.alternativeApproach.trim(), requiredData: ideaAdvanced.requiredData.trim(), requiredResources: ideaAdvanced.requiredResources.trim(), risks: ideaAdvanced.risks.split(/\n/).map(item => item.trim()).filter(Boolean), competingHypotheses: ideaAdvanced.competingHypotheses.split(/\n/).map(item => item.trim()).filter(Boolean) };
        setIdeaBusy(true); setIdeaError(''); setIdeaNotice('');
        try {
          const created = editing
            ? await callBridge('workspace.ideaUpdate', { ideaId: editingIdeaId, patch: { ...ideaPayload, ...advancedFields } })
            : await callBridge('workspace.ideaAdd', { ...ideaPayload, ...advancedFields });
          setIdeaScoreId(created && created.idea ? created.idea.id : '');
          setIdeaTitle(''); setIdeaQuestion(''); setIdeaHypothesis(''); setIdeaMethod('');
          setEditingIdeaId('');
          setIdeaEditStatus('seed');
          setIdeaEditTags('');
          setIdeaProjectId('');
          setIdeaAdvanced({ motivation: '', alternativeApproach: '', requiredData: '', requiredResources: '', risks: '', competingHypotheses: '' });
          if (!editing) { setIdeaStatusFilter(''); setIdeaTagFilter(''); setIdeaProjectFilter(''); }
          const message = editing ? L('Idea 已更新。', 'Idea updated.') : L('Idea 已添加到候选看板；可在下方评分面板评分。', 'Idea added to candidates; use the scoring panel below to rate it.');
          setIdeaNotice(message);
          showToast(editing ? L('Idea 已更新。', 'Idea updated.') : L('Idea 已添加。', 'Idea added.'));
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: editing ? 'idea-edit' : 'idea', detail: ideaTitle.trim() }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { setIdeaError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
      finally { setIdeaBusy(false); }
      };
      const startEditingIdea = (idea) => {
        if (!idea || !idea.id) return;
        setEditingIdeaId(idea.id);
        setIdeaTitle(idea.title || ''); setIdeaQuestion(idea.question || ''); setIdeaHypothesis(idea.hypothesis || ''); setIdeaMethod(idea.method || '');
        setIdeaEditStatus(idea.status || 'seed');
        setIdeaEditTags((idea.tags || []).join(', '));
        setIdeaProjectId(idea.projectId || '');
        setIdeaAdvanced({ motivation: idea.motivation || '', alternativeApproach: idea.alternativeApproach || '', requiredData: idea.requiredData || '', requiredResources: idea.requiredResources || '', risks: (idea.risks || []).join('\n'), competingHypotheses: (idea.competingHypotheses || []).join('\n') });
        setIdeaError(''); setIdeaNotice(L('正在编辑 Idea，修改后点击“保存修改”。', 'Editing idea — change fields then click Save changes.'));
        setTimeout(() => {
          const composer = rootRef.current && rootRef.current.querySelector('.rs-idea-composer:not(.rs-idea-score-panel)');
          if (!composer) return;
          if (composer.scrollIntoView) composer.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          const titleInput = composer.querySelector('.rs-task-field-title input');
          if (titleInput) titleInput.focus({ preventScroll: true });
        }, 0);
      };
      const cancelEditingIdea = () => {
        setEditingIdeaId(''); setIdeaTitle(''); setIdeaQuestion(''); setIdeaHypothesis(''); setIdeaMethod('');
        setIdeaEditStatus('seed');
        setIdeaEditTags('');
        setIdeaProjectId('');
        setIdeaAdvanced({ motivation: '', alternativeApproach: '', requiredData: '', requiredResources: '', risks: '', competingHypotheses: '' });
        setIdeaError(''); setIdeaNotice('');
      };
      const convertIdeaToTask = async (idea) => {
        if (!idea || !idea.id || ideaTaskBusyId || taskBusy) return;
        const title = String(idea.title || idea.question || idea.hypothesis || idea.method || '').trim().slice(0, 500);
        if (!title) { showToast(L('这个 Idea 还没有可用的标题或研究问题。', 'This idea has no title or research question to use.'), 'error'); return; }
        const duplicate = taskList.find(task => String(task.title || '').trim().toLowerCase() === title.toLowerCase() && (task.status || 'todo') !== 'done');
        if (duplicate) { const message = L('任务看板中已存在同名未完成任务，未重复创建。', 'An open task with this title already exists; no duplicate was created.'); setIdeaNotice(message); showToast(message); return; }
        const ideaListText = (values) => (Array.isArray(values) ? values : []).map(value => String(value || '').trim()).filter(Boolean).join('；');
        const taskPriority = idea.recommendation === 'prioritize' ? 'high' : ['park', 'park-or-de-risk'].includes(idea.recommendation) ? 'low' : 'normal';
        setIdeaTaskBusyId(idea.id); setIdeaError(''); setIdeaNotice('');
        try {
          const noteLines = [
            `${L('来源 Idea', 'Source idea')}: ${idea.title || idea.id}`,
            idea.question ? `${L('研究问题', 'Question')}: ${idea.question}` : '',
            idea.hypothesis ? `${L('假设', 'Hypothesis')}: ${idea.hypothesis}` : '',
            idea.method ? `${L('方法', 'Method')}: ${idea.method}` : '',
            idea.motivation ? `${L('研究动机', 'Motivation')}: ${String(idea.motivation).slice(0, 2500)}` : '',
            idea.alternativeApproach ? `${L('替代方法', 'Alternative approach')}: ${String(idea.alternativeApproach).slice(0, 2500)}` : '',
            idea.requiredData ? `${L('所需数据', 'Required data')}: ${String(idea.requiredData).slice(0, 2500)}` : '',
            idea.requiredResources ? `${L('所需资源', 'Required resources')}: ${String(idea.requiredResources).slice(0, 1500)}` : '',
            ideaListText(idea.risks) ? `${L('风险与限制', 'Risks and limitations')}: ${ideaListText(idea.risks).slice(0, 2000)}` : '',
            ideaListText(idea.competingHypotheses) ? `${L('竞争假设', 'Competing hypotheses')}: ${ideaListText(idea.competingHypotheses).slice(0, 2000)}` : '',
            typeof idea.score === 'number' ? `${L('Idea 评分', 'Idea score')}: ${Math.round(idea.score)}/100` : '',
            idea.recommendation && idea.recommendation !== 'unscored' ? `${L('Idea 建议', 'Idea recommendation')}: ${recommendationLabel[idea.recommendation] || idea.recommendation}` : '',
            idea.status ? `${L('Idea 状态', 'Idea status')}: ${ideaStatusLabel(idea.status)}` : ''
          ].filter(Boolean);
          await callBridge('workspace.taskAdd', { title, status: 'todo', priority: 'normal', notes: noteLines.join('\n').slice(0, 9800) });
          const message = L(`已从 Idea「${title}」创建任务，可在任务看板中跟进。`, `Created a task from idea “${title}”; track it on the task board.`);
          setIdeaNotice(message); showToast(message);
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'idea-task', detail: title }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { setIdeaError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
        finally { setIdeaTaskBusyId(''); }
      };
      const createExperimentFromIdea = async (idea) => {
        if (!idea || !idea.id || ideaExperimentBusyId || dataFormBusy) return;
        const title = `${String(idea.title || idea.question || L('未命名 Idea', 'Untitled idea')).trim()} · ${L('验证实验', 'Validation experiment')}`.trim().slice(0, 500);
        const duplicate = rawExperimentList.find(experiment => String(experiment.title || '').trim().toLowerCase() === title.toLowerCase());
        if (duplicate) { const message = L('实验台账中已存在同名实验，未重复创建。', 'An experiment with this title already exists; no duplicate was created.'); setIdeaNotice(message); showToast(message); return; }
        const hypothesis = String(idea.hypothesis || idea.question || '').trim();
        const ideaListText = (values) => (Array.isArray(values) ? values : []).map(value => String(value || '').trim()).filter(Boolean).join('；');
        const design = [
          idea.question ? `${L('研究问题', 'Question')}: ${idea.question}` : '',
          idea.method ? `${L('方法提案', 'Proposed method')}: ${idea.method}` : '',
          idea.motivation ? `${L('研究动机', 'Motivation')}: ${String(idea.motivation).slice(0, 3000)}` : '',
          idea.alternativeApproach ? `${L('替代方法', 'Alternative approach')}: ${String(idea.alternativeApproach).slice(0, 3000)}` : '',
          idea.requiredData ? `${L('所需数据', 'Required data')}: ${String(idea.requiredData).slice(0, 3000)}` : '',
          idea.requiredResources ? `${L('所需资源', 'Required resources')}: ${String(idea.requiredResources).slice(0, 2000)}` : '',
          ideaListText(idea.risks) ? `${L('风险与限制', 'Risks and limitations')}: ${ideaListText(idea.risks).slice(0, 2500)}` : '',
          ideaListText(idea.competingHypotheses) ? `${L('竞争假设', 'Competing hypotheses')}: ${ideaListText(idea.competingHypotheses).slice(0, 2500)}` : '',
          typeof idea.score === 'number' ? `${L('Idea 评分', 'Idea score')}: ${Math.round(idea.score)}/100` : '',
          idea.recommendation && idea.recommendation !== 'unscored' ? `${L('Idea 建议', 'Idea recommendation')}: ${recommendationLabel[idea.recommendation] || idea.recommendation}` : '',
          `${L('来源 Idea', 'Source idea')}: ${idea.title || idea.id}`
        ].filter(Boolean).join('\n\n').slice(0, 19800);
        setIdeaExperimentBusyId(idea.id); setIdeaError(''); setIdeaNotice('');
        try {
          await runDataFormTask(async () => {
            try {
              const result = await callBridge('data.experimentAdd', { title, hypothesis, design, status: 'planned', variables: [], metrics: [], ...(idea.projectId ? { projectId: idea.projectId } : {}) });
              openExperimentEditor(result);
              const message = L(`已基于 Idea 创建实验计划：${title}`, `Created a planned experiment from idea: ${title}`);
              setIdeaNotice(message); setDataFormNotice(message); showToast(message);
              setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'idea-experiment', detail: title }, ...previous].slice(0, 80));
              setLibRefresh(value => value + 1);
            } catch (error) { setIdeaError(error.message || String(error)); showToast(error.message || String(error), 'error'); throw error; }
          });
        } finally { setIdeaExperimentBusyId(''); }
      };
      const scoreWorkspaceIdea = async () => {
        if (!ideaScoreId || ideaScoreBusy) return;
        setIdeaScoreBusy(true); setIdeaScoreError(''); setIdeaScoreNotice('');
        try {
          const metrics = { novelty: Number(ideaNovelty), impact: Number(ideaImpact), feasibility: Number(ideaFeasibility), dataReadiness: Number(ideaDataReadiness), risk: Number(ideaRisk) };
          const result = await callBridge('workspace.ideaScore', { ideaId: ideaScoreId, metrics, rationale: ideaRationale.trim() });
          const score = result?.idea?.score; const recommendation = result?.idea?.recommendation || 'unscored';
          const message = L(`Idea 已评分${typeof score === 'number' ? `：${Math.round(score)}/100` : ''}（${recommendation}）。`, `Idea scored${typeof score === 'number' ? `: ${Math.round(score)}/100` : ''} (${recommendation}).`);
          setIdeaScoreNotice(message); showToast(message);
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'idea-score', detail: `${ideaScoreId} ${score ?? ''}` }, ...previous].slice(0, 80));
          setLibRefresh(value => value + 1);
        } catch (error) { setIdeaScoreError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
        finally { setIdeaScoreBusy(false); }
      };
      const toggleFigureGallery = async () => {
        if (figurePanelOpen) { setFigurePanelOpen(false); return; }
        setFigurePanelOpen(true);
        await loadFigureGallery();
      };
      const openChartWorkbench = async () => {
        if (chartPanelOpen) { setChartPanelOpen(false); return; }
        setChartPanelOpen(true); setChartError(''); setChartNotice('');
        if (chartSourceStatus !== 'ready') {
          setChartSourceStatus('loading');
          try {
            const result = await callBridge('chart.sources');
            const datasets = Array.isArray(result.datasets) ? result.datasets : [];
            setChartSources(datasets); setChartSourceStatus('ready');
            if (!chartPath && datasets.length) setChartPath(datasets[0].path || '');
          } catch (error) { setChartSourceStatus('error'); setChartError(error.message || String(error)); }
        }
      };
      const inspectChartDataset = async (pathOverride) => {
        const targetPath = String(typeof pathOverride === 'string' ? pathOverride : chartPath).trim();
        if (!targetPath || chartBusy) return;
        setChartBusy(true); setChartError(''); setChartNotice(''); setChartMetaStatus('loading');
        try {
          const result = await callBridge('chart.inspect', { path: targetPath });
          const columns = Array.isArray(result.columns) ? result.columns : [];
          const numeric = columns.filter(column => column.kind === 'numeric').map(column => column.name);
          const categorical = columns.filter(column => column.kind !== 'numeric').map(column => column.name);
          setChartMeta(result); setChartMetaStatus('ready');
          setChartX(categorical[0] || columns[0]?.name || '');
          setChartY(numeric[0] || '');
          setChartValue(numeric[0] || '');
          setChartValueColumns(numeric[0] ? [numeric[0]] : []);
          setChartLabel(numeric.find(name => columns.find(column => column.name === name)?.unique === 2) || numeric[1] || numeric[0] || '');
          setChartScore(numeric[0] || '');
          setChartTruth(categorical[0] || columns[0]?.name || '');
          setChartPred(categorical[1] || categorical[0] || columns[1]?.name || columns[0]?.name || '');
          setChartRow(categorical[0] || columns[0]?.name || '');
          setChartColumn(categorical[1] || categorical[0] || columns[1]?.name || columns[0]?.name || '');
          setChartGroup('');
          setChartNotice(L(`已读取列画像：${result.rows ?? '?'} 行 · ${columns.length} 列，并自动推荐图表列。`, `Column profile loaded: ${result.rows ?? '?'} rows · ${columns.length} columns; chart columns suggested.`));
        } catch (error) { setChartMeta(null); setChartMetaStatus('error'); setChartError(error.message || String(error)); }
        finally { setChartBusy(false); }
      };
      const openPathInChart = (dataPath) => {
        const targetPath = String(dataPath || '').trim();
        if (!targetPath) return;
        setView('data'); setChartPath(targetPath); setChartMeta(null); setChartMetaStatus(''); setChartError(''); setChartNotice(''); setChartPanelOpen(true);
        if (!chartPanelOpen) openChartWorkbench();
        window.setTimeout(() => inspectChartDataset(targetPath), 180);
      };
      const openDatasetInChart = (dataset) => openPathInChart(dataset && dataset.path ? dataset.path : '');
      const generateWorkbenchChart = async () => {
        if (!chartMeta || !chartPath.trim() || chartBusy) return;
        setChartBusy(true); setChartError(''); setChartNotice('');
        try {
          if (!chartFormats.length) throw new Error(L('至少选择一种图表输出格式（PNG 或 SVG）。', 'Choose at least one chart output format (PNG or SVG).'));
          const payload = { path: chartPath.trim(), type: chartType, title: chartTitle.trim(), theme: chartTheme, width: Number(chartWidth), height: Number(chartHeight), dpi: Number(chartDpi), xLabel: chartXLabel.trim(), yLabel: chartYLabel.trim(), formats: chartFormats };
          if (chartType === 'bar' || chartType === 'line') Object.assign(payload, { xColumn: chartX, valueColumns: chartValueColumns, aggregate: chartAggregate, showStd: chartShowStd });
          else if (chartType === 'scatter') Object.assign(payload, { xColumn: chartX, yColumn: chartY, ...(chartGroup ? { groupColumn: chartGroup } : {}), trendline: chartTrendline });
          else if (chartType === 'hist') Object.assign(payload, { valueColumn: chartValue, ...(chartBins ? { bins: Number(chartBins) } : {}) });
          else if (chartType === 'box') Object.assign(payload, { xColumn: chartX, valueColumn: chartValue });
          else if (chartType === 'heatmap') Object.assign(payload, { rowColumn: chartRow, columnColumn: chartColumn, valueColumn: chartValue });
          else if (chartType === 'roc' || chartType === 'pr') Object.assign(payload, { labelColumn: chartLabel, scoreColumn: chartScore });
          else if (chartType === 'confusion') Object.assign(payload, { truthColumn: chartTruth, predColumn: chartPred });
          const result = await callBridge('chart.generate', payload);
          const message = L(`已生成图表：${result.title || chartType}（${result.id}）。对应图与 spec 已进入图库。`, `Generated chart: ${result.title || chartType} (${result.id}). The figure and spec are in the gallery.`);
          setChartNotice(message); setLibExportNotice(message);
          showToast(message);
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'chart', detail: result.title || chartType }, ...previous].slice(0, 80));
          setFigurePanelOpen(true); await loadFigureGallery();
        } catch (error) { setChartError(error.message || String(error)); showToast(error.message || String(error), 'error'); }
        finally { setChartBusy(false); }
      };
      const showOriginalPdf = async () => {
        if (!selectedId || bridgeBusy) return;
        setBridgeBusy(true);
        setReaderFormat('pdf');
        setPdfStatus('loading');
        setPdfError('');
        try {
          const result = await callBridge('pdf', { paperId: selectedId });
          const binary = window.atob(result.base64 || '');
          const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const url = window.URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
          if (pdfUrlRef.current) window.URL.revokeObjectURL(pdfUrlRef.current);
          pdfUrlRef.current = url;
          setPdfUrl(url);
          setPdfStatus('ready');
        } catch (error) {
          setPdfStatus('error');
          setPdfError(error.message || String(error));
        } finally {
          setBridgeBusy(false);
        }
      };
      const showHighlightedPdf = async () => {
        if (!selectedId || bridgeBusy) return;
        setBridgeBusy(true); setReaderFormat('pdf'); setPdfStatus('loading'); setPdfError(''); setLibExportNotice('');
        try {
          const result = await callBridge('pdf.highlighted', { paperId: selectedId });
          const binary = window.atob(result.base64 || '');
          const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const url = window.URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
          if (pdfUrlRef.current) window.URL.revokeObjectURL(pdfUrlRef.current);
          pdfUrlRef.current = url; setPdfUrl(url); setPdfStatus('ready');
          setLibExportNotice(L(`已生成带高亮 PDF：${result.matchedAnnotations} 条批注${result.skippedAnnotations ? `，${result.skippedAnnotations} 条未匹配` : ''}。原 PDF 保持不变。`, `Created highlighted PDF: ${result.matchedAnnotations} matched annotation(s)${result.skippedAnnotations ? `, ${result.skippedAnnotations} unmatched` : ''}. The original is unchanged.`));
        } catch (error) { setPdfStatus('error'); setPdfError(error.message || String(error)); }
        finally { setBridgeBusy(false); }
      };
      const showInteractivePdf = () => {
        if (!selectedId) return;
        setReaderFormat('pdf-interactive'); setPdfPageNumber(1); setPdfPageData(null); setPdfPageStatus('loading'); setPdfPageError('');
        setLibQuote(''); setSelectedQuote(''); setLibQuotePage(undefined); setLibExportNotice('');
      };
      const goToPdfPage = (value) => {
        const total = pdfPageData?.pageCount || 1;
        const next = Math.max(1, Math.min(total, Number(value) || 1));
        setPdfPageNumber(next); setLibQuote(''); setSelectedQuote(''); setLibQuotePage(undefined); setSideTab('notes');
      };
      const themeLabel = lang === 'en' ? theme.en : theme.zh;
      const triggerDownload = (filename, content, mime) => {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url; anchor.download = filename; anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
      const copyTextOrDownload = async (text, filename, mime = 'text/plain;charset=utf-8') => {
        const value = String(text ?? '');
        let copied = false;
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(value);
            copied = true;
          }
        } catch (error) { copied = false; }
        if (!copied) triggerDownload(filename, value.endsWith('\n') ? value : `${value}\n`, mime);
        return copied;
      };
      const exportCockpitConfig = () => {
        triggerDownload(`research-suite-config-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), themeId, customAccent, readerFontSize, advancedMode, compactMode, quickNavRecent: quickNavRecent.slice(0, 6), notes: notes.slice(0, 80) }, null, 2), 'application/json');
        setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'config-export', detail: 'research-suite-config.json' }, ...previous].slice(0, 80));
        setSettingsNotice(L('配置已导出。', 'Configuration exported.'));
      };
      const importCockpitConfig = async (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        setSettingsError(''); setSettingsNotice('');
        try {
          if (file.size > 2 * 1024 * 1024) throw new Error(L('配置文件超过 2MB 上限。', 'Config file exceeds the 2MB limit.'));
          const parsed = JSON.parse(await file.text());
          if (!parsed || parsed.version !== 1) throw new Error(L('不是本插件的配置文件（version 1）。', 'Not a research-suite config file (version 1).'));
          if (parsed.themeId === 'auto' || THEMES.some(theme => theme.id === parsed.themeId)) setThemeId(parsed.themeId);
          if (typeof parsed.customAccent === 'string') { if (!parsed.customAccent || /^#[0-9a-f]{6}$/i.test(parsed.customAccent)) setCustomAccent(parsed.customAccent); }
          if (Number.isFinite(parsed.readerFontSize)) setReaderFontSize(Math.min(22, Math.max(12, Math.round(parsed.readerFontSize))));
        if (typeof parsed.advancedMode === 'boolean') setAdvancedMode(parsed.advancedMode);
        if (typeof parsed.compactMode === 'boolean') setCompactMode(parsed.compactMode);
        if (Array.isArray(parsed.quickNavRecent)) setQuickNavRecent(parsed.quickNavRecent.filter(id => typeof id === 'string' && quickNavItems.some(item => item.id === id)).slice(0, 6));
          if (Array.isArray(parsed.notes)) setNotes(parsed.notes.filter(note => note && typeof note.quote === 'string').slice(0, 80).map(note => ({ id: String(note.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`), quote: note.quote.slice(0, 2000), comment: typeof note.comment === 'string' ? note.comment.slice(0, 800) : '', color: /^#[0-9a-f]{6}$/i.test(note.color) ? note.color : NOTE_COLORS[0].hex, createdAt: Number(note.createdAt) || Date.now() })));
          setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'config-import', detail: 'config restored' }, ...previous].slice(0, 80));
          setSettingsNotice(L('配置已导入。', 'Configuration imported.'));
        } catch (error) { setSettingsError(error.message || String(error)); }
        event.target.value = '';
      };
      const exportActivityLog = (format) => {
        const lines = activityLog.map(item => `- ${item.at || ''} · ${activityKindText(item.kind)} · ${activityResolvedDetail(item)}`).join('\n');
        if (format === 'markdown') triggerDownload(`research-suite-activity-${new Date().toISOString().slice(0, 10)}.md`, `${L('# 科研套件界面活动历史', '# Research Suite UI activity log')}\n\n${lines}\n`, 'text/markdown');
        else triggerDownload(`research-suite-activity-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), entries: activityLog }, null, 2), 'application/json');
        setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'activity-export', detail: format }, ...previous].slice(0, 80));
        setSettingsNotice(format === 'markdown' ? L('界面历史已导出 Markdown。', 'UI history exported as Markdown.') : L('界面历史已导出 JSON。', 'UI history exported as JSON.'));
      };
      const clearActivityLog = () => {
        setActivityLog([]); setSettingsError(''); setSettingsNotice(L('界面历史已清空。', 'UI history cleared.'));
      };
      const activityViewLabel = { home: L('总览', 'Overview'), library: L('文献与阅读', 'Literature & reading'), data: L('数据与实验', 'Data & experiments'), writing: L('写作与投稿', 'Writing & submission'), projects: L('项目与证据', 'Projects & evidence'), communication: L('汇报与申报', 'Talks & proposals'), integrity: L('科研规范', 'Integrity') };
      const activityKindLabel = {
        view: L('视图', 'View'), task: L('任务', 'Task'), 'task-edit': L('编辑任务', 'Edit task'), 'task-status': L('任务状态', 'Task status'), 'task-bulk': L('批量任务', 'Bulk tasks'), 'task-export': L('导出任务', 'Export tasks'),
        idea: L('Idea', 'Idea'), 'idea-edit': L('编辑 Idea', 'Edit idea'), 'idea-score': L('Idea 评分', 'Idea score'), 'idea-task': L('Idea → 任务', 'Idea → task'), 'idea-experiment': L('Idea → 实验', 'Idea → experiment'), 'idea-knowledge': L('Idea → 知识卡', 'Idea → knowledge card'), 'paper-task': L('论文 → 任务', 'Paper → task'), 'paper-idea': L('论文 → Idea', 'Paper → idea'),
        chart: L('图表', 'Chart'), bulk_status: L('批量状态', 'Bulk status'), 'bulk-status': L('批量状态', 'Bulk status'), note: L('笔记', 'Note'), result: L('结果', 'Result'), evidence: L('证据', 'Evidence'), knowledge: L('知识卡', 'Knowledge card'), compare: L('对比', 'Compare'), correlate: L('相关性', 'Correlation'), power: L('功效分析', 'Power analysis'), weekly: L('周报', 'Weekly report'),
        'config-export': L('导出配置', 'Export config'), 'config-import': L('导入配置', 'Import config'), 'activity-export': L('导出动态', 'Export activity')
      };
      const activityKindText = (kind) => activityKindLabel[kind] || kind || L('事件', 'Event');
      const settingsPanel = settingsOpen ? h('div', { className: 'rs-palette-panel rs-settings-panel', role: 'dialog', 'aria-label': L('界面设置与备份', 'Interface settings & backup') },
        h('div', { className: 'rs-palette-title' }, h('span', null, L('界面设置与备份', 'Interface settings & backup')), h('span', { className: 'rs-ann-count' }, advancedMode ? L('高级科研模式', 'Advanced') : L('普通模式', 'Basic'))),
        h('p', { className: 'rs-palette-sub' }, L('本机界面偏好、批注与操作历史可备份与恢复；不会上传到网络。', 'Backup and restore local UI preferences, annotations and activity; nothing leaves this machine.')),
        h('label', { className: 'rs-settings-toggle' }, h('input', { type: 'checkbox', checked: advancedMode, onChange: event => setAdvancedMode(event.target.checked) }), L('高级科研模式（显示字号范围与配置预览）', 'Advanced research mode (font range and config preview)')),
        h('label', { className: 'rs-settings-toggle' }, h('input', { type: 'checkbox', checked: compactMode, onChange: event => setCompactMode(event.target.checked) }), L('紧凑工作台密度（减少留白，显示更多内容）', 'Compact workbench density (less whitespace, more content visible)')),
        advancedMode ? h('label', { className: 'rs-settings-range' }, h('span', null, L('正文字号', 'Text size')), h('input', { type: 'range', min: 12, max: 22, value: readerFontSize, onChange: event => setReaderFontSize(Number(event.target.value)) }), h('b', null, String(readerFontSize))) : null,
        h('div', { className: 'rs-settings-actions' },
          h('button', { type: 'button', className: 'rs-btn', onClick: exportCockpitConfig }, L('导出配置', 'Export config')),
          h('label', { className: 'rs-btn rs-settings-import' }, L('导入配置', 'Import config'), h('input', { type: 'file', accept: '.json,application/json', className: 'rs-file-input', onChange: importCockpitConfig })),
          h('button', { type: 'button', className: 'rs-btn', onClick: () => exportActivityLog('markdown') }, L('导出日志 MD', 'Export log MD')),
          h('button', { type: 'button', className: 'rs-btn', onClick: () => exportActivityLog('json') }, L('导出日志 JSON', 'Export log JSON')),
          h('button', { type: 'button', className: 'rs-btn', onClick: clearActivityLog, disabled: !activityLog.length }, L('清空界面历史', 'Clear UI history'))),
        settingsError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, settingsError) : null,
        settingsNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, settingsNotice) : null,
        h('div', { className: 'rs-settings-section' }, h('div', { className: 'rs-settings-section-title' }, h('span', null, L('最近界面历史', 'Recent UI history')), h('span', { className: 'rs-ann-count' }, String(activityLog.length))),
          activityLog.length ? h('div', { className: 'rs-settings-history' }, ...activityLog.slice(0, 12).map((item, index) => h('div', { className: 'rs-settings-history-row', key: index }, h('span', { className: 'rs-settings-history-time' }, String(item.at || '').replace('T', ' ').slice(5, 16)), h('span', { className: 'rs-settings-history-detail' }, `${activityKindText(item.kind)} · ${item.kind === 'view' ? (activityViewLabel[item.detail] || item.detail) : (item.detail || '')}`)))) : h('div', { className: 'rs-module-hint' }, L('还没有界面历史。切换工作区或更新任务后会记录在这里。', 'No UI history yet. Switch views or update a task to record it here.'))),
        advancedMode ? h('div', { className: 'rs-settings-section' }, h('div', { className: 'rs-settings-section-title' }, L('高级配置预览', 'Advanced config preview')), h('pre', { className: 'rs-settings-pre' }, JSON.stringify({ themeId, customAccent, readerFontSize, advancedMode, compactMode, quickNavRecent, notes: notes.length, history: activityLog.length }, null, 2))) : null) : null;
      const evidenceRelationLabels = { supports: L('支持', 'Supports'), contradicts: L('矛盾', 'Contradicts'), neutral: L('中性', 'Neutral'), unclear: L('不明确', 'Unclear') };
      const evidenceStrengthLabels = { low: L('低', 'Low'), moderate: L('中等', 'Moderate'), high: L('高', 'High') };
      const evidenceRelationLabel = value => evidenceRelationLabels[value] || value;
      const evidenceStrengthLabel = value => evidenceStrengthLabels[value] || value;
      const submissionStatusLabels = { preparing: L('准备中', 'Preparing'), ready: L('待提交', 'Ready'), submitted: L('已投稿', 'Submitted'), accepted: L('已接收', 'Accepted'), rejected: L('被拒', 'Rejected'), revise: L('返修', 'Revise'), withdrawn: L('已撤稿', 'Withdrawn') };
      const submissionStatusLabel = value => submissionStatusLabels[value] || value;
      const manuscriptStatusLabels = { draft: L('草稿', 'Draft'), revising: L('修改中', 'Revising'), in_review: L('审稿中', 'In review'), submitted: L('已投稿', 'Submitted'), accepted: L('已接收', 'Accepted'), published: L('已发表', 'Published'), archived: L('已归档', 'Archived') };
      const manuscriptStatusLabel = value => manuscriptStatusLabels[value] || value;
      const proposalTypeLabels = { grant: L('基金申请', 'Grant'), project: L('项目申报', 'Project'), thesis: L('学位论文', 'Thesis'), other: L('其他', 'Other') };
      const proposalTypeLabel = value => proposalTypeLabels[value] || value;
      const proposalStatusLabels = { idea: L('构想', 'Idea'), draft: L('草稿', 'Draft'), internal_review: L('内审', 'Internal review'), submitted: L('已提交', 'Submitted'), funded: L('已获资助', 'Funded'), rejected: L('未获资助', 'Rejected'), archived: L('已归档', 'Archived') };
      const proposalStatusLabel = value => proposalStatusLabels[value] || value;
      const reportKindLabels = { report: L('报告', 'Report'), weekly: L('周报', 'Weekly'), group_meeting: L('组会', 'Group meeting'), poster: L('海报', 'Poster'), slides: L('幻灯片', 'Slides'), defense: L('答辩', 'Defense') };
      const reportKindLabel = value => reportKindLabels[value] || value;
      const progressStatusLabels = { draft: L('草稿', 'Draft'), active: L('进行中', 'Active'), paused: L('已暂停', 'Paused'), completed: L('已完成', 'Completed'), archived: L('已归档', 'Archived'), planned: L('计划中', 'Planned'), running: L('进行中', 'Running'), failed: L('失败', 'Failed'), abandoned: L('已放弃', 'Abandoned'), planning: L('计划中', 'Planning'), in_progress: L('进行中', 'In progress') };
      const progressStatusLabel = value => progressStatusLabels[value] || value;
      const claimStatusLabels = { hypothesis: L('假设', 'Hypothesis'), supported: L('有支持', 'Supported'), contested: L('有争议', 'Contested'), refuted: L('被反驳', 'Refuted'), open: L('开放', 'Open') };
      const claimStatusLabel = value => claimStatusLabels[value] || value;
      const logKindLabels = { note: L('笔记', 'Note'), decision: L('决策', 'Decision'), experiment: L('实验', 'Experiment'), reading: L('阅读', 'Reading'), meeting: L('会议', 'Meeting'), idea: L('想法', 'Idea'), todo: L('待办', 'To do'), result: L('结果', 'Result'), error: L('错误', 'Error') };
      const logKindLabel = value => logKindLabels[value] || value;
      const checklistStatusLabels = { todo: L('待办', 'To do'), in_progress: L('进行中', 'In progress'), done: L('已完成', 'Done'), not_applicable: L('不适用', 'Not applicable') };
      const checklistStatusLabel = value => checklistStatusLabels[value] || value;
      const reviewerStatusLabels = { open: L('待回复', 'Open'), responded: L('已回复', 'Responded'), resolved: L('已解决', 'Resolved') };
      const reviewerStatusLabel = value => reviewerStatusLabels[value] || value;
      const reviewStatusLabels = { active: L('进行中', 'Active'), completed: L('已完成', 'Completed') };
      const reviewStatusLabel = value => reviewStatusLabels[value] || value;
      const reviewDecisionLabels = { pending: L('待定', 'Pending'), include: L('纳入', 'Include'), exclude: L('排除', 'Exclude'), maybe: L('可能纳入', 'Maybe') };
      const reviewDecisionLabel = value => reviewDecisionLabels[value] || value;
      const reviewBiasLabels = { low: L('低风险', 'Low'), some_concerns: L('有些担忧', 'Some concerns'), high: L('高风险', 'High'), unclear: L('不明确', 'Unclear') };
      const reviewBiasLabel = value => reviewBiasLabels[value] || value;
      const datasetColumnKindLabels = { numeric: L('数值型', 'Numeric'), categorical: L('分类型', 'Categorical'), text: L('文本型', 'Text') };
      const datasetColumnKindLabel = value => datasetColumnKindLabels[value] || value;
      const datasetDictionaryDescriptionLabel = value => value === 'Numeric column discovered by profile.' ? L('数值列（由数据画像自动识别）', 'Numeric column discovered by profile.') : value === 'Categorical/text column discovered by profile.' ? L('分类/文本列（由数据画像自动识别）', 'Categorical/text column discovered by profile.') : value || '—';
      const datasetDtypeLabel = value => {
        const raw = String(value || '');
        if (!raw) return '—';
        const lower = raw.toLowerCase();
        if (lower.startsWith('int') || lower.startsWith('uint')) return L(`整数 (${raw})`, `Integer (${raw})`);
        if (lower.startsWith('float') || lower === 'double') return L(`浮点数 (${raw})`, `Float (${raw})`);
        if (lower === 'bool' || lower === 'boolean') return L(`布尔 (${raw})`, `Boolean (${raw})`);
        if (lower.startsWith('datetime') || lower.startsWith('timestamp')) return L(`日期时间 (${raw})`, `Datetime (${raw})`);
        if (lower === 'object' || lower === 'string' || lower === 'str') return L(`文本 (${raw})`, `Text (${raw})`);
        if (lower === 'category') return L(`分类 (${raw})`, `Category (${raw})`);
        return raw;
      };
      const figureTypeLabels = { bar: L('柱状图', 'Bar'), line: L('折线图', 'Line'), scatter: L('散点图', 'Scatter'), box: L('箱线图', 'Box'), hist: L('直方图', 'Histogram'), heatmap: L('热图', 'Heatmap'), roc: L('ROC 曲线', 'ROC curve'), pr: L('PR 曲线', 'PR curve'), confusion: L('混淆矩阵', 'Confusion matrix') };
      const figureTypeLabel = value => figureTypeLabels[value] || value || '';
      const chartThemeLabels = { colorblind: L('色觉友好', 'Colorblind-safe'), ocean: L('海洋', 'Ocean'), warm: L('暖色', 'Warm'), forest: L('森林', 'Forest') };
      const chartThemeLabel = value => chartThemeLabels[value] || value;
      const citationStyleLabels = { apa: 'APA', ieee: 'IEEE', gbt7714: 'GB/T 7714', mla: 'MLA', chicago: 'Chicago' };
      const citationStyleLabel = value => citationStyleLabels[value] || value;
      const bibEntryTypeLabels = { article: L('期刊文章', 'Journal article'), inproceedings: L('会议论文', 'Conference paper'), book: L('图书', 'Book'), incollection: L('书籍章节', 'Book chapter'), phdthesis: L('博士论文', 'PhD thesis'), mastersthesis: L('硕士论文', 'Master thesis'), techreport: L('技术报告', 'Technical report'), preprint: L('预印本', 'Preprint'), misc: L('其他', 'Misc') };
      const bibEntryTypeLabel = value => bibEntryTypeLabels[String(value || 'misc').toLowerCase()] || value || 'misc';
      const orderedReviewList = [...reviewList].sort((a, b) => {
        if (reviewSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (reviewSortMode === 'status') return ((a.status === 'completed' ? 2 : 1) - (b.status === 'completed' ? 2 : 1)) || String(a.title || '').localeCompare(String(b.title || ''));
        return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
      });
      const visibleReviewList = reviewStatusFilter ? orderedReviewList.filter(review => (review.status || 'active') === reviewStatusFilter) : orderedReviewList;
      const knowledgeTypeLabels = { concept: L('概念', 'Concept'), method: L('方法', 'Method'), dataset: L('数据集', 'Dataset'), metric: L('指标', 'Metric'), question: L('问题', 'Question'), finding: L('发现', 'Finding'), term: L('术语', 'Term'), note: L('笔记', 'Note') };
      const knowledgeEdgeLabels = { tagged: L('标签', 'Tagged'), mentions: L('提及', 'Mentions'), related: L('相关', 'Related'), relates_to: L('关联概念', 'Relates to') };
      const knowledgeEdgeLabel = value => knowledgeEdgeLabels[value] || value;
      const knowledgeTypeLabel = type => knowledgeTypeLabels[type] || type;
      const taskStatusOptions = [
        { id: 'todo', label: L('待办', 'To do'), action: L('待办', 'To do') },
        { id: 'doing', label: L('进行中', 'Doing'), action: L('开始', 'Start') },
        { id: 'blocked', label: L('阻塞', 'Blocked'), action: L('阻塞', 'Block') },
        { id: 'done', label: L('完成', 'Done'), action: L('完成', 'Done') },
      ];
      const taskPriorityOptions = [['normal', L('普通', 'Normal')], ['high', L('高', 'High')], ['urgent', L('紧急', 'Urgent')], ['low', L('低', 'Low')]];
      const taskStatusLabel = value => (taskStatusOptions.find(option => option.id === (value || 'todo')) || taskStatusOptions[0]).label;
      const taskPriorityLabel = value => (taskPriorityOptions.find(option => option[0] === (value || 'normal')) || taskPriorityOptions[0])[1];
      const ideaStatusOptions = [['seed', L('种子', 'Seed')], ['exploring', L('探索中', 'Exploring')], ['validated', L('已验证', 'Validated')], ['parked', L('暂缓', 'Parked')], ['rejected', L('已拒绝', 'Rejected')]];
      const ideaStatusLabel = (value) => (ideaStatusOptions.find(item => item[0] === (value || 'seed')) || ideaStatusOptions[0])[1];
      const quickNavItems = [
        { id: 'home', label: L('总览仪表盘', 'Overview dashboard'), hint: L('科研资产、任务进度与下一步建议', 'Research assets, task progress and next actions'), view: 'home', keywords: 'overview home dashboard 总览 仪表盘' },
        { id: 'library', label: L('文献与阅读', 'Literature & reading'), hint: L('检索、文献库、阅读器、图表图库、系统综述、书目、引文网络与外部来源阅读', 'Search, library, reader, figure gallery, systematic reviews, bibliography, citation network and external source reader'), view: 'library', keywords: 'library paper reader review systematic prisma screening bibliography bibtex csl citation network openalex landscape source doi arxiv url document 文献 阅读 系统综述 筛选 书目 引文 脉络 来源 文档' },
        { id: 'data', label: L('数据与实验', 'Data & experiments'), hint: L('数据集、统计、协议、实验、复现与设计', 'Datasets, statistics, protocols, experiments, reproduction and design'), view: 'data', keywords: 'data experiment stats protocol reproduction design 数据 实验 统计 协议 复现 设计' },
        { id: 'writing', label: L('写作与投稿', 'Writing & submission'), hint: L('手稿、投稿、申报书与报告', 'Manuscripts, submissions, proposals and reports'), view: 'writing', keywords: 'writing manuscript submission proposal report 写作 手稿 投稿 申报 报告' },
        { id: 'projects', label: L('项目与证据', 'Projects & evidence'), hint: L('项目、日志、主张、知识卡与任务板', 'Projects, logs, claims, knowledge cards and task board'), view: 'projects', keywords: 'project claim log knowledge task 项目 主张 日志 知识 任务' },
        { id: 'communication', label: L('汇报与申报', 'Communication & proposals'), hint: L('申报书、报告与汇报模板', 'Proposals, reports and communication templates'), view: 'communication', keywords: 'communication proposal report 汇报 申报 报告' },
        { id: 'integrity', label: L('科研规范', 'Research integrity'), hint: L('证据台账、核验与规范工具', 'Evidence ledger, verification and integrity tools'), view: 'integrity', keywords: 'integrity evidence verify 规范 证据 核验' },
        { id: 'data-quick', label: L('数据与实验快速录入', 'Quick data & experiment entry'), hint: L('快速创建数据集/协议/实验/复现/设计', 'Quickly create datasets, protocols, experiments, reproductions and designs'), view: 'data', workbench: L('数据与实验快速录入', 'Quick data & experiment entry'), keywords: 'quick create 快速 新建' },
        { id: 'dataset-editor', label: L('数据集管理', 'Dataset management'), hint: L('编辑元数据、数据字典与 provenance', 'Edit metadata, data dictionary and provenance'), view: 'data', workbench: L('数据集管理', 'Dataset management'), keywords: 'dataset dictionary provenance 数据集 数据字典 provenance' },
        { id: 'stats', label: L('统计分析工作台', 'Statistical analysis workbench'), hint: L('组间比较、相关分析与功效计算', 'Group comparison, correlation and power analysis'), view: 'data', workbench: L('统计分析工作台', 'Statistical analysis workbench'), keywords: 'stats statistics power correlation anova 统计 相关 功效' },
        { id: 'protocol-editor', label: L('协议编辑器', 'Protocol editor'), hint: L('创建、编辑协议、偏离与导出', 'Create, edit, record deviations and export protocols'), view: 'data', workbench: L('协议编辑器', 'Protocol editor'), keywords: 'protocol 协议 偏离' },
        { id: 'experiment-editor', label: L('实验记录编辑器', 'Experiment editor'), hint: L('变量、指标、结果与结论', 'Variables, metrics, results and conclusions'), view: 'data', workbench: L('实验记录编辑器', 'Experiment editor'), keywords: 'experiment 实验 变量 指标' },
        { id: 'reproduction', label: L('复现实验项目', 'Reproduction projects'), hint: L('环境、运行、比较与 ZIP 打包', 'Environment, runs, comparison and ZIP packaging'), view: 'data', workbench: L('复现实验项目', 'Reproduction projects'), keywords: 'reproduction repro 复现 打包' },
        { id: 'design', label: L('研究设计与预注册', 'Study design & preregistration'), hint: L('结局、样本量、伦理与预注册快照', 'Outcomes, sample size, ethics and preregistration snapshots'), view: 'data', workbench: L('研究设计与预注册', 'Study design & preregistration'), keywords: 'design preregister ethics 设计 预注册 伦理' },
        { id: 'manuscript', label: L('手稿工作台', 'Manuscript workbench'), hint: L('元数据、章节、预检、导出与快照', 'Metadata, sections, preflight, exports and snapshots'), view: 'writing', workbench: L('手稿工作台', 'Manuscript workbench'), keywords: 'manuscript writing 手稿 写作 章节' },
        { id: 'submission', label: L('投稿清单与审稿回复', 'Submission checklist & reviewer replies'), hint: L('清单、审稿意见、回复与投稿包', 'Checklist, reviewer comments, responses and package'), view: 'writing', workbench: L('投稿清单与审稿回复', 'Submission checklist & reviewer replies'), keywords: 'submission reviewer checklist 投稿 审稿 清单' },
        { id: 'proposal', label: L('申报书编辑器', 'Proposal editor'), hint: L('章节、项目关联、预检与导出', 'Sections, project links, preflight and exports'), view: 'writing', workbench: L('申报书编辑器', 'Proposal editor'), keywords: 'proposal grant 申报书 项目' },
        { id: 'knowledge', label: L('知识卡片与概念图', 'Knowledge cards & concept graph'), hint: L('卡片编辑、复习队列与图谱导出', 'Card editing, review queue and graph exports'), view: 'projects', workbench: L('知识卡片与概念图', 'Knowledge cards & concept graph'), keywords: 'knowledge card concept graph 知识 卡片 概念图' },
        { id: 'project', label: L('科研项目管理', 'Research project management'), hint: L('项目元数据、关联记录与进度', 'Project metadata, linked records and progress'), view: 'projects', workbench: L('科研项目管理', 'Research project management'), keywords: 'project manager 项目 管理' },
        { id: 'task-board', label: L('任务看板', 'Task board'), hint: L('待办任务、负责人、截止日期与优先级', 'Open tasks, owners, due dates and priorities'), view: 'projects', workbench: L('任务看板', 'Task board'), keywords: 'task todo board 任务 待办 截止 优先' },
        { id: 'idea-board', label: L('Idea 候选看板', 'Idea candidates'), hint: L('研究问题、假设、评分与优先级', 'Research questions, hypotheses, scoring and priority'), view: 'projects', workbench: L('Idea 候选看板', 'Idea candidates'), keywords: 'idea hypothesis score 候选 假设 评分' },
        { id: 'submission-quick', label: L('投稿记录快速创建', 'Quick submission entry'), hint: L('新建投稿并关联手稿、期刊与指南', 'Create a submission with manuscript, venue and guideline'), view: 'writing', workbench: L('投稿记录快速创建', 'Quick submission entry'), keywords: 'submission journal submit 投稿 期刊' },
        { id: 'report-generate', label: L('报告快速生成', 'Quick report generation'), hint: L('周报、组会、海报、幻灯片与答辩提纲', 'Weekly, group meeting, poster, slides and defense outlines'), view: 'communication', workbench: L('报告快速生成', 'Quick report generation'), keywords: 'report weekly meeting poster slides defense 报告 周报 组会 海报 幻灯片 答辩' },
      ];
      const quickNavNeedle = quickNavQuery.trim().toLowerCase();
      const filteredQuickNavItems = quickNavItems.filter(item => !quickNavNeedle || `${item.label} ${item.hint} ${item.keywords}`.toLowerCase().includes(quickNavNeedle));
      const recentQuickNavItems = quickNavRecent.map(id => quickNavItems.find(item => item.id === id)).filter(Boolean);
      const jumpToQuickNavItem = (item) => {
        setQuickNavRecent(previous => [item.id, ...previous.filter(id => id !== item.id)].slice(0, 6));
        setQuickNavOpen(false); setQuickNavQuery(''); setQuickNavActiveIndex(0); setView(item.view);
        if (!item.workbench) return;
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const nodes = root.querySelectorAll('section[aria-label], .rs-writing-workbench'); let target = null;
          for (const node of nodes) { if (node.getAttribute('aria-label') === item.workbench) { target = node; break; } }
          if (target && typeof target.scrollIntoView === 'function') {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            target.classList.add('rs-workbench-focus');
            window.setTimeout(() => target.classList.remove('rs-workbench-focus'), 1400);
          }
        }, 160);
      };
      const focusQuickWorkbench = (label) => {
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          for (const node of root.querySelectorAll('section[aria-label], .rs-writing-workbench')) {
            if (node.getAttribute('aria-label') !== label) continue;
            if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' });
            node.classList.add('rs-workbench-focus'); window.setTimeout(() => node.classList.remove('rs-workbench-focus'), 1400);
            break;
          }
        }, 220);
      };
      const quickNavRecordCandidates = quickNavNeedle ? [
        ...((Array.isArray(records?.projects) ? records.projects : [])).map(item => ({ key: `project-${item.id}`, kind: L('项目', 'Project'), title: item.title || item.id, subtitle: [progressStatusLabel(item.status), item.question, item.description, item.field].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.question, item.description, item.field, item.targetVenue, item.status, progressStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('projects'); openProjectEditor(item); focusQuickWorkbench(L('科研项目管理', 'Research project management')); } })),
        ...((Array.isArray(records?.papers) ? records.papers : [])).map(item => ({ key: `paper-${item.id}`, kind: L('论文', 'Paper'), title: item.title || item.id, subtitle: [Array.isArray(item.authors) ? item.authors.slice(0, 3).join(', ') : String(item.authors || ''), item.year, item.venue || item.journal, item.doi].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, Array.isArray(item.authors) ? item.authors.join(' ') : item.authors, item.abstract, item.summary, item.year, item.venue, item.journal, item.doi, ...(Array.isArray(item.tags) ? item.tags : [])].join(' '), updatedAt: item.updatedAt || item.addedAt || '', open: () => { setView('library'); selectPaper(item.id); window.setTimeout(() => { const head = rootRef.current && rootRef.current.querySelector('.rs-reader-head'); if (head && typeof head.scrollIntoView === 'function') head.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260); } })),
        ...((Array.isArray(records?.tasks) ? records.tasks : [])).map(item => ({ key: `task-${item.id}`, kind: L('任务', 'Task'), title: item.title || item.id, subtitle: [item.owner, taskStatusLabel(item.status), taskPriorityLabel(item.priority), item.due].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.owner, item.notes, item.priority, taskPriorityLabel(item.priority), item.status, taskStatusLabel(item.status), item.due].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('projects'); startEditingTask(item); focusQuickWorkbench(L('任务看板', 'Task board')); } })),
        ...((Array.isArray(records?.logs) ? records.logs : [])).map(item => ({ key: `log-${item.id}`, kind: L('项目日志', 'Project log'), title: item.title || logKindLabel(item.kind) || item.id, subtitle: [logKindLabel(item.kind), String(item.createdAt || item.at || '').slice(0, 10), String(item.content || '').slice(0, 110)].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.content, item.kind, logKindLabel(item.kind), ...(Array.isArray(item.tags) ? item.tags : [])].join(' '), updatedAt: item.updatedAt || item.createdAt || item.at || '', open: () => { setView('projects'); setRecordFilterQuery(String(item.title || item.kind || item.id || '')); window.setTimeout(() => { const root = rootRef.current; if (root && typeof root.scrollTo === 'function') root.scrollTo({ top: 0, behavior: 'smooth' }); }, 180); } })),
        ...((Array.isArray(records?.claims) ? records.claims : [])).map(item => { const text = item.text || item.statement || item.claim || item.title || item.id || ''; return { key: `claim-${item.id}`, kind: L('主张/假设', 'Claim/hypothesis'), title: text, subtitle: [claimStatusLabel(item.status), item.confidence !== undefined ? `${item.confidence}/5` : ''].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [text, item.status, claimStatusLabel(item.status), item.notes, ...(Array.isArray(item.tags) ? item.tags : [])].join(' '), updatedAt: item.updatedAt || item.createdAt || '', open: () => { setView('projects'); setRecordFilterQuery(String(text).slice(0, 80)); window.setTimeout(() => { const root = rootRef.current; if (root && typeof root.scrollTo === 'function') root.scrollTo({ top: 0, behavior: 'smooth' }); }, 180); } }; }),
        ...((Array.isArray(records?.ideas) ? records.ideas : [])).map(item => ({ key: `idea-${item.id}`, kind: L('Idea 候选', 'Idea candidate'), title: item.title || item.id, subtitle: [ideaStatusLabel(item.status), item.question, item.method].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.question, item.hypothesis, item.method, item.status, ideaStatusLabel(item.status), ...(Array.isArray(item.tags) ? item.tags : [])].join(' '), updatedAt: item.updatedAt || item.createdAt || '', open: () => { setView('projects'); setIdeaStatusFilter(''); setIdeaTagFilter(''); setIdeaProjectFilter(''); setIdeaQuery(String(item.title || item.question || '').slice(0, 80)); window.setTimeout(() => focusQuickWorkbench(L('Idea 候选看板', 'Idea candidates')), 180); } })),
        ...((Array.isArray(records?.evidence) ? records.evidence : [])).map(item => ({ key: `evidence-${item.id}`, kind: L('证据', 'Evidence'), title: item.source || item.paperId || (item.quote ? String(item.quote).slice(0, 60) : item.id), subtitle: [evidenceRelationLabel(item.relation), evidenceStrengthLabel(item.strength), item.verified ? L('已核验', 'verified') : L('未核验', 'unverified'), String(item.quote || '').slice(0, 90)].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.quote, item.source, item.locator, item.limitations, item.notes, ...(Array.isArray(item.tags) ? item.tags : []), item.relation, item.strength, evidenceRelationLabel(item.relation), evidenceStrengthLabel(item.strength)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('projects'); editEvidenceRecord(item); focusQuickWorkbench(L('科研记录快速录入', 'Quick research records')); } })),
        ...((Array.isArray(knowledgeCards) ? knowledgeCards : [])).map(card => ({ key: `knowledge-${card.id}`, kind: L('知识卡', 'Knowledge card'), title: card.title || card.id, subtitle: [knowledgeTypeLabel(card.type), card.summary, card.question].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [card.title, card.type, knowledgeTypeLabel(card.type || 'concept'), card.summary, card.body, card.question, card.answer, card.sourceQuote, ...(Array.isArray(card.tags) ? card.tags : [])].join(' '), updatedAt: card.updatedAt || '', open: () => { setView('projects'); editKnowledgeCard(card); focusQuickWorkbench(L('知识卡片与概念图', 'Knowledge cards & concept graph')); } })),
        ...((Array.isArray(records?.manuscripts) ? records.manuscripts : [])).map(item => ({ key: `manuscript-${item.id}`, kind: L('手稿', 'Manuscript'), title: item.title || item.id, subtitle: [item.venue, manuscriptStatusLabel(item.status), item.abstract].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.venue, item.abstract, item.keywords?.join(' '), item.status, manuscriptStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('writing'); openManuscript(item.id); focusQuickWorkbench(L('手稿工作台', 'Manuscript workbench')); } })),
        ...((Array.isArray(records?.datasets) ? records.datasets : [])).map(item => ({ key: `dataset-${item.id}`, kind: L('数据集', 'Dataset'), title: item.title || item.path || item.id, subtitle: [item.path, item.format, item.description].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.path, item.description, item.source, item.owner].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('data'); openDatasetEditor(item); focusQuickWorkbench(L('数据集管理', 'Dataset management')); } })),
        ...((Array.isArray(records?.protocols) ? records.protocols : [])).map(item => ({ key: `protocol-${item.id}`, kind: L('协议', 'Protocol'), title: item.title || item.id, subtitle: [progressStatusLabel(item.status), item.objective].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.objective, item.hypothesis, item.notes, item.status, progressStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('data'); openProtocolEditor(item); focusQuickWorkbench(L('协议编辑器', 'Protocol editor')); } })),
        ...((Array.isArray(records?.designs) ? records.designs : [])).map(item => ({ key: `design-${item.id}`, kind: L('研究设计', 'Study design'), title: item.title || item.id, subtitle: [item.designType, progressStatusLabel(item.status)].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.question, item.designType, item.hypothesis, item.status, progressStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('data'); openDesignEditor(item.id); focusQuickWorkbench(L('研究设计与预注册', 'Study design & preregistration')); } })),
        ...((Array.isArray(records?.experiments) ? records.experiments : [])).map(item => ({ key: `experiment-${item.id}`, kind: L('实验', 'Experiment'), title: item.title || item.id, subtitle: [progressStatusLabel(item.status), item.hypothesis, item.results].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.hypothesis, item.design, item.results, item.conclusion, item.status, progressStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('data'); openExperimentEditor(item); focusQuickWorkbench(L('实验记录编辑器', 'Experiment editor')); } })),
        ...((Array.isArray(records?.reproductions) ? records.reproductions : [])).map(item => ({ key: `reproduction-${item.id}`, kind: L('复现', 'Reproduction'), title: item.title || item.id, subtitle: [progressStatusLabel(item.status), item.notes].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.notes, item.codeUrl, item.dataUrl, item.status, progressStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('data'); openReproductionEditor(item); focusQuickWorkbench(L('复现实验项目', 'Reproduction projects')); } })),
        ...((Array.isArray(records?.submissions) ? records.submissions : [])).map(item => ({ key: `submission-${item.id}`, kind: L('投稿', 'Submission'), title: item.title || item.id, subtitle: [item.venue, submissionStatusLabel(item.status), item.guideline].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.venue, item.status, submissionStatusLabel(item.status), item.guideline].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('writing'); openSubmissionDetail(item.id); focusQuickWorkbench(L('投稿清单与审稿回复', 'Submission checklist & reviewer replies')); } })),
        ...((Array.isArray(records?.proposals) ? records.proposals : [])).map(item => ({ key: `proposal-${item.id}`, kind: L('申报书', 'Proposal'), title: item.title || item.id, subtitle: [item.funder, proposalStatusLabel(item.status), item.summary].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.summary, item.funder, item.call, item.type, proposalTypeLabel(item.type), item.status, proposalStatusLabel(item.status)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('communication'); openProposalDetail(item.id); focusQuickWorkbench(L('申报书编辑器', 'Proposal editor')); } })),
...((Array.isArray(records?.reports) ? records.reports : [])).map(item => ({ key: `report-${item.id}`, kind: L('报告', 'Report'), title: item.title || item.id, subtitle: [reportKindLabel(item.kind), item.periodLabel].map(value => String(value || '').trim()).filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.kind, reportKindLabel(item.kind), item.periodLabel, item.markdownFile].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('communication'); openReportDetail(item.id); focusQuickWorkbench(L('报告内容', 'Report content')); } })),
        ...orderedReviewList.map(item => ({ key: `review-${item.id}`, kind: L('系统综述', 'Systematic review'), title: item.title || item.id, subtitle: [reviewStatusLabel(item.status), `${L('纳入', 'included')} ${item.included ?? 0}`, `${L('待定', 'pending')} ${item.pending ?? 0}`, `${L('筛选', 'screening')} ${item.screeningCount ?? 0}`].join(' · '), haystack: [item.title, item.question, item.protocol, item.status, reviewStatusLabel(item.status), ...(item.criteria?.include || []), ...(item.criteria?.exclude || []), ...(item.sources || []).map(source => `${source.name || ''} ${source.note || ''}`)].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('library'); openReviewEditor(item.id); focusQuickWorkbench(L('系统综述工作台', 'Systematic review workbench')); } })),
        ...((Array.isArray(savedQueryList) ? savedQueryList : [])).map(record => ({ key: `saved-query-${record.id}`, kind: L('已保存检索式', 'Saved query'), title: record.name || record.id, subtitle: record.query || '', haystack: [record.name, record.query, ...(record.plan?.all || []), ...(record.plan?.any || []), ...(record.plan?.none || []), ...(record.plan?.title || []), ...(record.plan?.author || [])].join(' '), updatedAt: record.updatedAt || '', open: () => { setView('library'); loadSavedQueryIntoForm(record); focusQuickWorkbench(L('检索式工作台', 'Saved search workbench')); } })),
        ...((Array.isArray(labDecisions) ? labDecisions : [])).map(item => ({ key: `decision-${item.id}`, kind: L('科研决策', 'Research decision'), title: item.title || item.id, subtitle: [String(item.date || '').slice(0, 10), item.decidedBy, String(item.rationale || '').slice(0, 110)].filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.rationale, item.decidedBy, item.impact, ...(Array.isArray(item.alternatives) ? item.alternatives : [])].join(' '), updatedAt: item.updatedAt || item.createdAt || item.date || '', open: () => { setView('projects'); focusQuickWorkbench(L('科研决策与失败教训', 'Research decisions & failure lessons')); } })),
        ...((Array.isArray(labFailures) ? labFailures : [])).map(item => ({ key: `failure-${item.id}`, kind: L('失败教训', 'Failure lesson'), title: item.title || item.id, subtitle: [String(item.createdAt || '').slice(0, 10), ...(Array.isArray(item.tags) ? item.tags.slice(0, 4) : []), String(item.lesson || item.cause || '').slice(0, 110)].filter(Boolean).join(' · ').slice(0, 140), haystack: [item.title, item.whatTried, item.symptom, item.cause, item.resolution, item.lesson, ...(Array.isArray(item.tags) ? item.tags : [])].join(' '), updatedAt: item.updatedAt || item.createdAt || '', open: () => { setView('projects'); focusQuickWorkbench(L('科研决策与失败教训', 'Research decisions & failure lessons')); } })),
        ...((Array.isArray(contributionList) ? contributionList : [])).map(item => ({ key: `contribution-${item.id}`, kind: L('贡献矩阵', 'Contribution matrix'), title: item.title || item.id, subtitle: (item.contributors || []).slice(0, 3).map(person => `${person.name || ''}${person.roles?.length ? ` [${person.roles.join(', ')}]` : ''}`).join('; ').slice(0, 140), haystack: [item.title, ...(item.contributors || []).flatMap(person => [person.name, person.affiliation, person.roles?.join(' '), person.notes])].join(' '), updatedAt: item.updatedAt || '', open: () => { setView('projects'); focusQuickWorkbench(L('CRediT 贡献矩阵', 'CRediT contribution matrix')); } })),
      ].filter(item => item.haystack.toLowerCase().includes(quickNavNeedle)).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 10) : [];
      const quickNavVisibleResults = [...filteredQuickNavItems, ...quickNavRecordCandidates];
      const activeQuickNavResult = Math.min(quickNavActiveIndex, Math.max(0, quickNavVisibleResults.length - 1));
      const activateQuickNavResult = (item) => {
        if (!item) return;
        setQuickNavOpen(false); setQuickNavQuery(''); setQuickNavActiveIndex(0);
        if (item.open) item.open(); else jumpToQuickNavItem(item);
      };
      const quickNavPanel = quickNavOpen ? h('div', { className: 'rs-palette-panel rs-quicknav-panel', role: 'dialog', 'aria-label': L('快速前往', 'Quick jump') },
        h('div', { className: 'rs-palette-title' }, h('span', null, L('快速前往', 'Quick jump')), h('span', { className: 'rs-ann-count' }, quickNavNeedle ? `${filteredQuickNavItems.length + quickNavRecordCandidates.length} ${L('个匹配', 'matches')}` : `${quickNavItems.length} ${L('个目的地', 'destinations')}`)),
        h('p', { className: 'rs-palette-sub' }, L('搜索页面、工作台、功能关键词或真实科研记录的标题/描述；↑↓ 选择结果，回车打开当前项，点击也可跳转并定位。', 'Search pages, workbenches, feature keywords or real research record titles/descriptions; use ↑↓ to choose a result, Enter to open it, or click to jump and locate.')),
        h('input', { type: 'search', className: 'rs-quicknav-search', autoFocus: true, value: quickNavQuery, placeholder: L('搜索页面、工作台或科研记录…', 'Search pages, workbenches or research records…'), 'aria-label': L('搜索快速前往', 'Search quick jump'), onChange: event => { setQuickNavQuery(event.target.value); setQuickNavActiveIndex(0); }, onKeyDown: event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); if (quickNavVisibleResults.length) setQuickNavActiveIndex(previous => Math.min(quickNavVisibleResults.length - 1, previous + 1)); }
          else if (event.key === 'ArrowUp') { event.preventDefault(); if (quickNavVisibleResults.length) setQuickNavActiveIndex(previous => Math.max(0, previous - 1)); }
          else if (event.key === 'Enter') { const item = quickNavVisibleResults[activeQuickNavResult] || quickNavVisibleResults[0]; if (item) { event.preventDefault(); activateQuickNavResult(item); } }
          else if (event.key === 'Escape') { event.preventDefault(); setQuickNavOpen(false); }
        } }),
        !quickNavNeedle && recentQuickNavItems.length ? h('div', { className: 'rs-quicknav-recent' },
          h('div', { className: 'rs-quicknav-group-title' }, L('最近前往', 'Recent destinations')),
          h('div', { className: 'rs-quicknav-recent-list' }, ...recentQuickNavItems.map(item => h('button', { type: 'button', key: `quicknav-recent-${item.id}`, className: 'rs-quicknav-chip', onClick: () => jumpToQuickNavItem(item) }, item.label)))) : null,
        filteredQuickNavItems.length ? h('div', { className: 'rs-quicknav-list' }, ...filteredQuickNavItems.map((item, index) => h('button', { type: 'button', className: `rs-quicknav-item${index === activeQuickNavResult ? ' is-active' : ''}`, 'aria-current': index === activeQuickNavResult ? 'true' : undefined, key: `quicknav-${item.id}`, onClick: () => activateQuickNavResult(item) }, h('span', { className: 'rs-quicknav-copy' }, h('strong', null, item.label), h('span', null, item.hint)), h('span', { className: 'rs-quicknav-go', 'aria-hidden': 'true' }, '→')))) : (quickNavNeedle && quickNavRecordCandidates.length ? null : h('div', { className: 'rs-module-hint' }, L('没有匹配的页面、工作台或科研记录。', 'No matching pages, workbenches or research records.'))),
        quickNavNeedle && quickNavRecordCandidates.length ? h('div', { className: 'rs-quicknav-record-results' }, h('div', { className: 'rs-quicknav-group-title' }, `${L('科研记录', 'Research records')} (${quickNavRecordCandidates.length})`), ...quickNavRecordCandidates.map((item, index) => { const resultIndex = filteredQuickNavItems.length + index; return h('button', { type: 'button', className: `rs-quicknav-item${resultIndex === activeQuickNavResult ? ' is-active' : ''}`, 'aria-current': resultIndex === activeQuickNavResult ? 'true' : undefined, key: `quicknav-record-${item.key}`, onClick: () => activateQuickNavResult(item) }, h('span', { className: 'rs-quicknav-copy' }, h('strong', null, `${item.kind} · ${item.title}`), h('span', null, item.subtitle)), h('span', { className: 'rs-quicknav-go', 'aria-hidden': 'true' }, '→')); })) : null,
        quickNavNeedle && (!records || knowledgeCards === null) ? h('div', { className: 'rs-module-hint rs-quicknav-search-hint' }, !records ? L('工作区记录尚未加载，当前仅搜索页面和工作台。', 'Workspace records are not loaded yet; currently searching pages and workbenches only.') : null, !records && knowledgeCards === null ? ' ' : null, knowledgeCards === null ? L('提示：在「知识卡片与概念图」点击“加载知识卡片”后，即可搜索卡片内容。', 'Tip: load knowledge cards in “Knowledge cards & concept graph” to search their contents.') : null) : null, h('div', { className: 'rs-quicknav-shortcuts' }, h('span', null, h('kbd', null, '↑'), h('kbd', null, '↓'), ` ${L('选择', 'Select')}`), h('span', null, h('kbd', null, 'Enter'), ` ${L('打开', 'Open')}`), h('span', null, h('kbd', null, 'Esc'), ` ${L('关闭', 'Close')}`))) : null;
      const header = h('header', { className: 'rs-topbar' },
        h('div', { className: 'rs-brand' },
          h('div', { className: 'rs-mark', 'aria-hidden': true }, '研'),
          h('div', null,
            h('div', { className: 'rs-name' }, t('brand')),
            h('div', { className: 'rs-badge' }, t('badge')))),
        h('div', { className: 'rs-top-actions' },
          h('button', { type: 'button', className: 'rs-btn', title: L('快速前往（Ctrl+K）', 'Quick jump (Ctrl+K)'), onClick: () => { setQuickNavOpen(open => !open); setQuickNavActiveIndex(0); setPaletteOpen(false); setSettingsOpen(false); setQuickNavQuery(''); }, 'aria-haspopup': 'dialog', 'aria-expanded': quickNavOpen, 'aria-keyshortcuts': 'Control+K Meta+K' }, L('快速前往', 'Quick jump'), h('kbd', { className: 'rs-shortcut-key' }, 'Ctrl K')),
          h('button', { type: 'button', className: 'rs-btn rs-palette-btn', onClick: () => { setPaletteOpen(open => !open); setSettingsOpen(false); setQuickNavOpen(false); }, title: t('paletteHint'), 'aria-label': t('paletteHint'), 'aria-expanded': paletteOpen },
            h('span', { className: 'rs-palette-dot', 'aria-hidden': true }),
            h('span', null, t('palette')),
            h('span', { 'aria-hidden': true }, '⌄')),
          h('button', { type: 'button', className: 'rs-btn', onClick: () => { setSettingsOpen(open => !open); setPaletteOpen(false); setQuickNavOpen(false); setSettingsError(''); setSettingsNotice(''); }, 'aria-label': L('界面设置与备份', 'Interface settings & backup'), 'aria-expanded': settingsOpen }, L('设置', 'Settings')),
          h('button', { type: 'button', className: 'rs-btn', onClick: close, title: t('returnHint'), 'aria-label': t('returnHint') },
            h('span', { 'aria-hidden': true }, '↩ '),
            h('span', { className: 'rs-return-label' }, t('returnFull'))),
          paletteOpen ? h('div', { className: 'rs-palette-panel', role: 'dialog', 'aria-label': t('paletteTitle') },
            h('div', { className: 'rs-palette-title' },
              h('span', null, t('paletteTitle')),
              h('span', { className: 'rs-ann-count' }, themeLabel)),
            h('p', { className: 'rs-palette-sub' }, t('paletteSubtitle')),
            h('div', { className: 'rs-theme-list', role: 'group', 'aria-label': t('paletteTitle') },
              ...THEMES.map(item => h('button', { key: item.id, type: 'button', className: 'rs-theme-option', 'aria-pressed': themeId === item.id, onClick: () => chooseTheme(item.id) },
                h('span', { className: 'rs-theme-swatches', 'aria-hidden': true },
                  ...item.swatches.map((color, index) => h('span', { key: index, className: 'rs-theme-swatch', style: { background: color } }))),
                h('span', null, lang === 'en' ? item.en : item.zh)))),
            h('div', { className: 'rs-color-row' },
              h('span', null, t('customAccent')),
              h('label', { className: 'rs-color-picker' },
                h('input', { type: 'color', value: hasCustomAccent ? customAccent : (vars.accent.startsWith('#') ? vars.accent : '#6db8ff'), 'aria-label': t('customAccent'), onChange: event => setCustomAccent(event.target.value) }))),
            h('div', { className: 'rs-color-row', style: { marginTop: '8px', paddingTop: '8px', borderTop: '0' } },
              h('button', { type: 'button', className: 'rs-btn', onClick: () => { setThemeId('auto'); setCustomAccent(''); } }, t('resetTheme')))) : null,
          settingsPanel, quickNavPanel));

      const areaCopy = {
        literature: {
          title: L('文献工作台', 'Literature desk'),
          summary: L('从检索式、开放获取 PDF、批量解析到 BibTeX 和本地库，一整套文献入口都已接通。', 'Search plans, OA PDFs, batch parsing, BibTeX and the local library are connected in one workflow.'),
          capabilities: [L('结构化 AND/OR/NOT 检索与保存搜索', 'Structured AND/OR/NOT plans and saved searches'), L('多源检索、BibTeX / CSL JSON / RIS / Markdown 导出', 'Multi-source search and BibTeX/CSL JSON/RIS/Markdown export'), L('Google 学术 SerpAPI/镜像、CNKI 链接与官方题录导入', 'SerpAPI/mirror Scholar, CNKI handoff and official record import'), L('上传或导入本地 PDF 并抽取全文', 'Upload/import local PDFs and extract indexed text')],
          tools: ['research_search', 'research_queries', 'research_read', 'research_ingest', 'research_bib', 'research_library', 'research_scholar', 'research_download'],
          example: L('帮我建立检索式“calibration AND selective prediction”，保存后运行；把合适合法 OA 的论文入库并导出 BibTeX。', 'Build and save a structured query for calibration AND selective prediction, run it, add appropriate OA papers, and export BibTeX.'),
          metrics: [['文献', 'papers'], ['检索式', 'queries'], ['知识卡', 'knowledgeCards']],
        },
        writing: {
          title: L('写作与投稿', 'Writing & submission'),
          summary: L('大纲、章节版本、本地引用、导出前检查、PDF/DOCX、审稿回复和投稿包都已接入。', 'Outlines, section versions, local citations, preflight, PDF/DOCX, reviewer responses and submission packages are connected.'),
          capabilities: [L('结构化手稿、快照、引用解析与 PDF/DOCX/Markdown/LaTeX 导出', 'Structured manuscripts, snapshots, citation resolution and PDF/DOCX/Markdown/LaTeX export'), L('导出前检查 TODO、未解析引用和缺失图文件', 'Preflight checks for TODO placeholders, unresolved citations and missing figure files'), L('期刊/会议选择、参考文献核验、投稿清单与审稿回复', 'Venue lookup, reference audit, submission checklist and reviewer responses'), L('Idea 对比与申报书工作台', 'Idea comparison and proposal workspace')],
          tools: ['research_manuscript', 'research_bib', 'research_verify', 'research_venue', 'research_submission', 'research_report', 'research_idea', 'research_proposal'],
          example: L('检查我的手稿有没有 TODO 和未解析引用，然后把最终版导出 PDF 和 DOCX。', 'Preflight my manuscript for TODO placeholders and unresolved citations, then export the final version as PDF and DOCX.'),
          metrics: [['手稿', 'manuscripts'], ['投稿', 'submissions'], ['申报书', 'proposals']],
        },
        analysis: {
          title: L('实验与分析', 'Experiments & analysis'),
          summary: L('研究设计、版本化协议、复现实验、统计、运行对比和 9 类科研图都在同一条可追溯链路里。', 'Design, versioned protocols, reproduction runs, statistics, run comparison and nine figure types share one traceable workflow.'),
          capabilities: [L('版本化协议、偏离记录、复现包 ZIP', 'Versioned protocols, deviations and reproduction ZIP packages'), L('pandas/SciPy 统计、功效与 run compare 对比表', 'pandas/SciPy statistics, power analysis and run comparison tables'), L('bar/line/scatter/box/hist/heatmap/ROC/PR/confusion 图', 'bar/line/scatter/box/hist/heatmap/ROC/PR/confusion figures'), L('数据字典、SHA-256、provenance 与数据文件核验', 'Data dictionaries, SHA-256, provenance and file verification')],
          tools: ['research_design', 'research_protocol', 'research_repro', 'research_data', 'research_plot', 'research_dataset', 'research_review'],
          example: L('对两组结果做 Welch t 检验并画 ROC 和混淆矩阵；把复现实验和统计文件整理成可分享 ZIP。', 'Run a Welch t test, plot ROC and a confusion matrix, and package the reproduction into a shareable ZIP.'),
          metrics: [['实验', 'experiments'], ['复现', 'reproductions'], ['图', 'figures'], ['数据集', 'datasets']],
        },
        projects: {
          title: L('项目与积累', 'Projects & memory'),
          summary: L('科研项目、日志、主张、证据台账、实验记录和实验室交接都由本地工作区保存。', 'Projects, logs, claims, evidence ledger, experiment records and lab handoff are kept in your local workspace.'),
          capabilities: [L('项目、日志、主张、实验台账', 'Projects, logs, claims and experiments'), L('结构化证据台账：引文/定位/支持-矛盾/核验/AI 蒸馏/限制', 'Evidence ledger: quote/locator/support-contradict/verification/AI-distilled/limitations'), L('任务、决策、失败与交接 README', 'Tasks, decisions, failures and handoff README'), L('知识卡片、复习队列与概念图', 'Knowledge cards, review queue and concept graph')],
          tools: ['research_project', 'research_log', 'research_claim', 'research_evidence', 'research_experiment', 'research_lab', 'research_knowledge'],
          example: L('把“校准在分布偏移下是否可靠”拆成可检验主张，关联原文引句与实验，生成交接文档。', 'Turn a calibration-under-shift question into testable claims, link quotes and experiments, then generate a handoff document.'),
          metrics: [['项目', 'projects'], ['日志', 'logs'], ['主张', 'claims'], ['证据', 'evidence']],
        },
        communication: {
          title: L('汇报与申报', 'Talks & proposals'),
          summary: L('周报、组会、海报、幻灯片、答辩提纲和带默认章节模板的申报书工作台均可生成。', 'Weekly reports, group meetings, posters, slides, defense outlines and a templated proposal workspace are available.'),
          capabilities: [L('周报 / 组会 / 海报 / 演示 / 答辩提纲', 'Weekly / group meeting / poster / slides / defense outlines'), L('申报书默认章节、状态、截止日期、预检与 Markdown/DOCX 导出', 'Proposal template, status, deadline, preflight and Markdown/DOCX export'), L('项目/日志/实验/数据/手稿自动汇入报告', 'Reports aggregate projects, logs, experiments, data and manuscripts'), L('明确草稿与未核实占位符', 'Drafts keep unresolved placeholders explicit')],
          tools: ['research_report', 'research_proposal', 'research_design', 'research_protocol', 'research_manuscript'],
          example: L('从本周项目和实验生成组会提纲，再准备一个包含风险、时间线和预算的申报书草稿。', 'Generate a group meeting outline from this week’s records and prepare a grant draft with risks, timeline and budget sections.'),
          metrics: [['申报书', 'proposals'], ['报告', 'reports'], ['协议', 'protocols']],
        },
        integrity: {
          title: L('科研规范', 'Research integrity'),
          summary: L('引用核验、引文追溯、相似度辅助和证据限制提示全部可追溯；它们不会替代人工审查。', 'Reference verification, citation tracing, similarity triage and evidence limits are traceable aids — not substitutes for human review.'),
          capabilities: [L('DOI/arXiv 核验、撤稿状态与 BibTeX 修复', 'DOI/arXiv verification, retraction status and BibTeX audit'), L('OpenAlex 引文 trace 与领域图谱', 'OpenAlex citation tracing and landscape reports'), L('局部相似度辅助，明确不是正式查重报告', 'Local similarity triage, explicitly not a formal plagiarism report'), L('证据台账强制引句/来源/限制，并标明 AI 蒸馏与本地核验', 'Evidence ledger requires quote/source/limitations and flags AI-distilled/local checks')],
          tools: ['research_cite', 'research_verify', 'research_bib', 'research_citations', 'research_similarity', 'research_evidence', 'research_knowledge'],
          example: L('核验这些参考文献是否真实，再为每个关键主张记录原文引句、页码和反证；无法本地核验的就标出来。', 'Verify these references, then record a source quote, page and counter-evidence for each key claim; flag anything that cannot be checked locally.'),
          metrics: [['证据', 'evidence'], ['文献', 'papers'], ['知识卡', 'knowledgeCards']],
        },
      };
      const activeArea = areaPanel ? areaCopy[areaPanel] : null;
      const areaMetrics = activeArea && workspaceOverview ? activeArea.metrics.map(item => [item[0], workspaceOverview[item[1]] ?? '—']) : [];
      const areaViewId = { literature: 'library', writing: 'writing', analysis: 'data', projects: 'projects', communication: 'communication', integrity: 'integrity' };
      const cardViews = (Array.isArray(cards) ? cards : []).map((card, index) => h('button', { type: 'button', className: `rs-card rs-card-action${areaPanel === card[3] ? ' is-active' : ''}`, key: index, 'aria-pressed': areaPanel === card[3], onClick: () => { setAreaPanel(card[3]); setView(areaViewId[card[3]] || 'home'); }, style: { animationDelay: `${index * 45}ms` } },
        h('div', { className: 'rs-card-head' },
          h('span', { className: 'rs-card-icon', 'aria-hidden': true }, card[0]),
          h('span', null, card[1])),
        h('p', null, card[2])));
      const areaPanelView = activeArea ? h('section', { className: 'rs-area-panel', 'aria-label': activeArea.title },
        h('div', { className: 'rs-area-head' }, h('div', null, h('h2', null, activeArea.title), h('p', { className: 'rs-area-summary' }, activeArea.summary)), h('button', { type: 'button', className: 'rs-btn', onClick: () => setAreaPanel('') }, L('收起', 'Close'))),
        overviewStatus === 'loading' ? h('div', { className: 'rs-area-status rs-loading-status' }, L('正在读取本地记录…', 'Loading local records…')) : null,
        overviewError ? h('div', { className: 'rs-area-status rs-web-error' }, `${L('无法读取本地统计：', 'Could not read local counts: ')}${overviewError}`) : null,
        areaMetrics.length ? h('div', { className: 'rs-area-metrics' }, ...areaMetrics.map(item => h('span', { className: 'rs-area-metric', key: item[0] }, h('b', null, String(item[1])), item[0]))) : null,
        h('div', { className: 'rs-area-body' },
          h('div', null, h('h3', null, L('已接通的能力', 'Connected capabilities')), h('ul', null, ...activeArea.capabilities.map((item, index) => h('li', { key: index }, item)))),
          h('div', null, h('h3', null, L('对应工具', 'Tools')), h('div', { className: 'rs-area-tools' }, ...activeArea.tools.map(tool => h('code', { key: tool }, tool))))),
        h('div', { className: 'rs-area-example' }, h('span', null, L('回到对话中可以直接这样用', 'Try asking in the conversation')), h('code', null, activeArea.example)),
        h('div', { className: 'rs-area-actions' },
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', onClick: () => { setView(areaViewId[areaPanel] || 'library'); setAreaPanel(''); } }, L('打开该工作区', 'Open this workspace')),
          areaPanel === 'analysis' ? h('button', { type: 'button', className: 'rs-btn', onClick: () => { setView('library'); if (!figurePanelOpen) toggleFigureGallery(); } }, L('打开科研图库', 'Open figure gallery')) : null)) : null;
      const exampleViews = (Array.isArray(examples) ? examples : []).map((example, index) => h('div', { className: 'rs-example', key: index }, example));
      const left = h('div', { className: 'rs-left' },
        h('section', { className: 'rs-grid', 'aria-label': t('quick') }, ...cardViews),
        areaPanelView,
        h('section', { className: 'rs-examples' },
          h('h2', null, t('quick')),
          h('p', null, t('quickHint')),
          ...exampleViews));

      const selectedBlock = selectedQuote
        ? h('div', { className: 'rs-selected', style: { '--rs-note-color': noteColor } }, h('span', { className: 'rs-selected-label' }, t('notesSelection')), selectedQuote)
        : h('div', { className: 'rs-empty' }, t('notesNoSelection'));
      const swatches = NOTE_COLORS.map(item => h('button', { key: item.id, type: 'button', className: 'rs-swatch', style: { background: item.hex }, title: lang === 'en' ? item.en : item.zh, 'aria-label': lang === 'en' ? item.en : item.zh, 'aria-pressed': noteColor === item.hex, onClick: () => setNoteColor(item.hex) }));
      const noteItems = notes.length === 0
        ? h('div', { className: 'rs-empty' }, t('notesEmpty'))
        : notes.map(note => {
          const color = NOTE_COLORS.some(item => item.hex === note.color) ? note.color : NOTE_COLORS[0].hex;
          return h('article', { key: note.id, className: 'rs-note-item', tabIndex: 0, style: { '--rs-note-color': color, '--rs-note-soft': rgba(color, '.10') } },
            h('div', { className: 'rs-note-quote' }, note.quote),
            note.comment ? h('div', { className: 'rs-note-comment' }, note.comment) : null,
            h('span', { className: 'rs-note-time' }, formatNoteTime(note.createdAt)),
            h('button', { type: 'button', className: 'rs-chip-btn rs-note-copy-btn', onClick: async () => { const text = [note.quote, note.comment].filter(Boolean).join('\n\n'); if (!text.trim()) { showToast(L('该笔记没有可复制的内容。', 'This note has no content to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'reading-note.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制阅读笔记。', 'Reading note copied.') : L('已下载 reading-note.txt。', 'Downloaded reading-note.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制笔记', 'Copy note')),
            h('button', { type: 'button', className: 'rs-note-delete', 'aria-label': t('notesDelete'), title: t('notesDelete'), onClick: () => setNotes(previous => previous.filter(item => item.id !== note.id)) }, '×'));
        });
      const notesPanel = h('aside', { className: 'rs-annotations', 'aria-label': t('notesTitle'), 'aria-busy': bridgeBusy },
        h('div', { className: 'rs-ann-head' },
          h('div', null,
            h('h2', { className: 'rs-ann-title' }, t('notesTitle')),
            h('p', { className: 'rs-ann-sub' }, t('notesSubtitle'))),
          h('span', { className: 'rs-ann-count' }, `${notes.length} ${t('notesCount')}`)),
        selectedBlock,
        h('textarea', { className: 'rs-note-input', value: draft, placeholder: t('notesPlaceholder'), 'aria-label': t('notesPlaceholder'), onChange: event => setDraft(event.target.value) }),
        h('div', { className: 'rs-swatches', role: 'group', 'aria-label': t('notesColorHint') }, ...swatches),
        h('div', { className: 'rs-ann-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-ann-add', onClick: addAnnotation }, t('notesAdd'))),
        h('div', { className: 'rs-notes-list' }, noteItems));
      const layout = h('div', { className: 'rs-layout' }, left, notesPanel);
      const hero = h('section', { className: 'rs-hero' },
        h('p', { className: 'rs-kicker' }, t('kicker')),
        h('h1', { className: 'rs-title' }, t('headline')),
        h('p', { className: 'rs-lead' }, t('lead')),
        h('div', { className: 'rs-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', onClick: close }, t('continue'))),
        h('div', { className: 'rs-note' }, t('hint')));
      const footer = h('footer', { className: 'rs-footer' },
        h('span', null, `dsh-research-suite · ${appVersion ? `v${appVersion}` : '—'}`),
        h('span', { className: 'rs-footer-shortcuts', title: L('在支持的新建或编辑表单中按 Ctrl/Cmd+Enter 快速提交', 'Press Ctrl/Cmd+Enter in supported new or edit forms to submit quickly') }, h('kbd', null, 'Ctrl/Cmd+Enter'), ` ${L('快捷保存表单', 'Quick-save forms')}`),
        h('span', null, `${themeLabel}${hasCustomAccent ? ' · ' + customAccent : ''}`));
      const statusLabel = { unread: L('待读', 'Unread'), reading: L('在读', 'Reading'), read: L('已读', 'Read'), archived: L('归档', 'Archived') };
      const statItems = [
        [libStats?.total ?? papers.length, L('全部文献', 'Papers')],
        [libStats?.byStatus?.reading ?? 0, L('在读', 'Reading')],
        [libStats?.notes ?? 0, L('笔记', 'Notes')],
        [libStats?.annotations ?? 0, L('批注', 'Annotations')],
      ];
      const statsView = h('div', { className: 'rs-lib-stats' }, ...statItems.map((item, index) => h('span', { className: 'rs-lib-stat', key: index }, h('b', null, String(item[0])), item[1])));
      const sortedPapers = libSortMode === 'year-desc' ? [...papers].sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || String(b.addedAt || '').localeCompare(String(a.addedAt || ''))) : libSortMode === 'title' ? [...papers].sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''))) : papers;
      const paperItems = sortedPapers.map(paper => h('button', { key: paper.id, type: 'button', className: 'rs-lib-item', 'aria-current': selectedId === paper.id ? 'true' : 'false', onClick: () => selectPaper(paper.id) },
        h('div', { className: 'rs-lib-item-title' }, paper.title),
        h('div', { className: 'rs-lib-item-meta' }, `${paper.year || '—'} · ${(paper.authors || []).slice(0, 2).join(', ') || '—'}${(paper.authors || []).length > 2 ? L(' 等', ' et al.') : ''}`),
        h('div', { className: 'rs-badge-row' },
          h('span', { className: 'rs-mini-badge' }, statusLabel[paper.status] || paper.status),
          paper.notes ? h('span', { className: 'rs-mini-badge rs-mini-badge-muted' }, `✎ ${paper.notes}`) : null,
          paper.annotations ? h('span', { className: 'rs-mini-badge rs-mini-badge-muted' }, `● ${paper.annotations}`) : null,
          paper.attachments ? h('span', { className: 'rs-mini-badge rs-mini-badge-muted' }, `PDF ${paper.attachments}`) : null)));
      const collectionOptions = Array.isArray(libStats?.collections) ? libStats.collections : [];
      const tagOptions = Array.isArray(libStats?.tags) ? libStats.tags : [];
      const hasActiveLibraryFilter = Boolean(libQuery || libStatusFilter || libCollectionFilter || libTagFilter || libFavoriteFilter || libSortMode !== 'default');
      const changeFilter = (setter, value) => { setter(value); setReaderStart(0); setLibExportNotice(''); };
      const clearLibraryFilters = () => {
        setLibQuery(''); setLibStatusFilter(''); setLibCollectionFilter(''); setLibTagFilter(''); setLibFavoriteFilter(false); setLibSortMode('default');
        setReaderStart(0); setLibExportNotice('');
      };
      const statusOptions = [
        ['', L('全部状态', 'Any status')], ['unread', statusLabel.unread], ['reading', statusLabel.reading], ['read', statusLabel.read], ['archived', statusLabel.archived],
      ];
      const filterControls = h('div', { className: 'rs-filter-grid', role: 'group', 'aria-label': L('文献筛选', 'Library filters') },
        h('label', { className: 'rs-filter-field' },
          h('span', { className: 'rs-filter-label' }, L('阅读状态', 'Reading status')),
          h('select', { className: 'rs-filter-select', value: libStatusFilter, 'aria-label': L('按阅读状态筛选', 'Filter by reading status'), onChange: event => changeFilter(setLibStatusFilter, event.target.value) },
            ...statusOptions.map(item => h('option', { key: item[0] || 'all', value: item[0] }, item[1])))),
        h('button', { type: 'button', className: `rs-filter-favorite${libFavoriteFilter ? ' is-active' : ''}`, 'aria-pressed': libFavoriteFilter, onClick: () => changeFilter(setLibFavoriteFilter, !libFavoriteFilter) },
          `★ ${L('仅收藏', 'Favorites')} ${libStats?.favorites ?? 0}`),
        h('label', { className: 'rs-filter-field rs-filter-wide' },
          h('span', { className: 'rs-filter-label' }, L('合集', 'Collection')),
          h('select', { className: 'rs-filter-select', value: libCollectionFilter, 'aria-label': L('按合集筛选', 'Filter by collection'), onChange: event => changeFilter(setLibCollectionFilter, event.target.value) },
            h('option', { value: '' }, L('全部合集', 'All collections')),
            ...collectionOptions.map(collection => h('option', { key: collection.id, value: collection.id }, `${collection.name} (${collection.count ?? 0})`)))),
        h('label', { className: 'rs-filter-field rs-filter-wide' },
          h('span', { className: 'rs-filter-label' }, L('标签', 'Tag')),
          h('select', { className: 'rs-filter-select', value: libTagFilter, 'aria-label': L('按标签筛选', 'Filter by tag'), onChange: event => changeFilter(setLibTagFilter, event.target.value) },
            h('option', { value: '' }, L('全部标签', 'All tags')),
            ...tagOptions.map(item => h('option', { key: item.tag, value: item.tag }, `${item.tag} (${item.count})`)))),
        h('label', { className: 'rs-filter-field rs-filter-wide' }, h('span', { className: 'rs-filter-label' }, L('排序方式', 'Sort by')), h('select', { className: `rs-filter-select${libSortMode !== 'default' ? ' is-active' : ''}`, value: libSortMode, 'aria-label': L('排序文献', 'Sort papers'), onChange: event => setLibSortMode(event.target.value) }, ...[['default', L('默认顺序', 'Default order')], ['year-desc', L('年份新到旧', 'Newest year first')], ['title', L('标题 A–Z', 'Title A–Z')]].map(item => h('option', { key: item[0], value: item[0] }, item[1])))),
        hasActiveLibraryFilter ? h('button', { type: 'button', className: 'rs-filter-clear', onClick: clearLibraryFilters }, L('重置筛选/排序', 'Reset filters & sort')) : null);
      const scholarUrl = `https://scholar.google.com/scholar?q=${encodeURIComponent(libQuery || '')}`;
      const cnkiUrl = `https://kns.cnki.net/kns8s/defaultresult/index?kw=${encodeURIComponent(libQuery || '')}`;
      const webProviderOptions = [
        ['google_scholar_web', L('Google 学术 · 网页/镜像', 'Google Scholar · web/mirror')],
        ['google_scholar', L('Google 学术 · SerpAPI', 'Google Scholar · SerpAPI')],
        ['cnki', L('知网 CNKI', 'CNKI')],
      ];
      const webSearchRow = h('div', { className: 'rs-web-row' },
        h('button', { type: 'button', className: 'rs-web-link rs-web-toggle', 'aria-expanded': webPanelOpen, 'aria-controls': 'rs-web-search-panel', onClick: () => { setWebPanelOpen(open => !open); if (!webQuery) setWebQuery(libQuery); setWebError(''); } }, L('联网检索', 'Online search')),
        h('a', { className: 'rs-web-link', href: scholarUrl, target: '_blank', rel: 'noreferrer noopener' }, 'Google 学术 ↗'),
        h('a', { className: 'rs-web-link', href: cnkiUrl, target: '_blank', rel: 'noreferrer noopener' }, '知网 ↗'));
      const webResultCards = webResults.map((item, index) => h('article', { className: 'rs-web-result', key: item.id || `web-${index}` },
        h('div', { className: 'rs-web-result-title' }, item.title),
        h('div', { className: 'rs-web-result-meta' }, [item.year, (item.authors || []).slice(0, 3).join(', '), item.venue].filter(Boolean).join(' · ') || L('元数据待核验', 'Verify metadata')),
        item.snippet ? h('div', { className: 'rs-web-result-snippet' }, item.snippet) : null,
        h('div', { className: 'rs-web-result-actions' },
          item.url ? h('a', { className: 'rs-web-link', href: item.url, target: '_blank', rel: 'noreferrer noopener' }, L('打开来源 ↗', 'Open source ↗')) : null,
          item.pdfUrl ? h('a', { className: 'rs-web-link', href: item.pdfUrl, target: '_blank', rel: 'noreferrer noopener' }, 'PDF ↗') : null,
          h('button', { type: 'button', className: 'rs-web-link', disabled: webBusy, onClick: () => importWebResult(item) }, webImportId === (item.id || item.title) ? L('导入中…', 'Importing…') : L('加入文库', 'Add to library')))));
      const webPanel = webPanelOpen ? h('div', { id: 'rs-web-search-panel', className: 'rs-web-panel', role: 'region', 'aria-label': L('联网检索', 'Online literature search'), 'aria-busy': webBusy },
        h('div', { className: 'rs-web-controls' },
          h('select', { className: 'rs-filter-select', value: webProvider, 'aria-label': L('联网检索来源', 'Online source'), onChange: event => { setWebProvider(event.target.value); setWebError(''); setWebResults([]); setWebStatus('idle'); } },
            ...webProviderOptions.map(item => h('option', { key: item[0], value: item[0] }, item[1])))),
        h('div', { className: 'rs-web-search', role: 'search', 'aria-label': L('联网检索搜索', 'Online search') },
          h('input', { type: 'search', value: webQuery, placeholder: L('输入联网检索词…', 'Enter an online query…'), 'aria-label': L('联网检索词', 'Online query'), onChange: event => setWebQuery(event.target.value), onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter') { event.preventDefault(); runWebSearch(); } else if (event.key === 'Escape') setWebQuery(''); } }),
          webQuery ? h('button', { type: 'button', className: 'rs-task-search-clear', 'aria-label': L('清除联网检索词', 'Clear online query'), title: L('清除联网检索词', 'Clear online query'), onClick: () => setWebQuery('') }, '×') : null,
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: webBusy || !webQuery.trim(), onClick: runWebSearch }, webBusy && webStatus === 'loading' ? L('检索中…', 'Searching…') : L('检索', 'Search'))),
        h('div', { className: 'rs-web-status' }, L('谷歌学术无官方免费 API；SerpAPI 需配置 key；网页/镜像与知网可能要求验证码，绝不绕过；也可用上方链接自行检索后导入。', 'Google Scholar has no official free API; SerpAPI needs a key; web/mirror and CNKI may require verification and are never bypassed. You can also open the links above and import.')),
        webStatus === 'loading' ? h('div', { className: 'rs-web-status rs-loading-status', role: 'status', 'aria-live': 'polite' }, L('联网检索中…', 'Searching online…')) : null,
        webError ? h('div', { className: 'rs-web-status rs-web-error', role: 'alert' }, webError) : null,
        webStatus === 'ready' && !webResults.length ? h('div', { className: 'rs-web-status' }, L('没有结果；试试直接打开链接或更换来源。', 'No results; try opening a link directly or switching source.')) : null,
        webResults.length ? h('div', { className: 'rs-web-results' }, ...webResultCards) : null) : null;
      const fileImportRow = h('div', { className: 'rs-import-row' },
        h('label', { className: 'rs-web-link rs-file-btn', tabIndex: 0, role: 'button', 'aria-label': L('导入本地 PDF 到文献库', 'Import local PDF into library'), onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); const input = event.currentTarget.querySelector('input'); if (input) input.click(); } } },
          L('导入 PDF', 'Import PDF'), h('input', { className: 'rs-file-input', type: 'file', accept: '.pdf,application/pdf', onChange: event => importLibraryFile(event, 'pdf') })),
        h('label', { className: 'rs-web-link rs-file-btn', tabIndex: 0, role: 'button', 'aria-label': L('导入 RIS、RefWorks 或 BibTeX 题录', 'Import RIS, RefWorks or BibTeX records'), onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); const input = event.currentTarget.querySelector('input'); if (input) input.click(); } } },
          L('导入题录', 'Import records'), h('input', { className: 'rs-file-input', type: 'file', accept: '.ris,.bib,.txt,.nbib', onChange: event => importLibraryFile(event, 'records') })));
      const runManuscriptTask = async (operation) => {
        if (manuscriptBusy) return;
        setManuscriptBusy(true); setManuscriptError(''); setManuscriptNotice('');
        try { await operation(); } catch (error) { setManuscriptError(error.message || String(error)); } finally { setManuscriptBusy(false); }
      };
      const loadManuscriptIntoDraft = (manuscript) => {
        if (!manuscript) return;
        setManuscriptId(manuscript.id); setManuscriptDraft(manuscript);
        setManuscriptMetaTitle(manuscript.title || ''); setManuscriptMetaVenue(manuscript.venue || '');
        setManuscriptMetaStatus(manuscript.status || 'draft'); setManuscriptMetaAbstract(manuscript.abstract || '');
        setManuscriptMetaAuthors((manuscript.authors || []).join(', ')); setManuscriptMetaKeywords((manuscript.keywords || []).join(', '));
        setManuscriptMetaCitationStyle(manuscript.citationStyle || 'apa');
        const first = (manuscript.sections || [])[0];
        setManuscriptSectionId(first ? first.id : ''); setManuscriptSectionTitle(first ? first.title : ''); setManuscriptSectionContent(first ? first.content : '');
        setManuscriptPreflight(null);
      };
      const openManuscript = (id) => runManuscriptTask(async () => {
        const result = await callBridge('writing.manuscriptGet', { manuscriptId: id });
        loadManuscriptIntoDraft(result.manuscript || result);
      });
      const createNewManuscript = () => runManuscriptTask(async () => {
        const title = newManuscriptTitle.trim(); if (!title) { setManuscriptError(L('手稿标题不能为空。', 'Manuscript title is required.')); return; }
        const result = await callBridge('writing.manuscriptCreate', { title, venue: newManuscriptVenue.trim() });
        loadManuscriptIntoDraft(result.manuscript);
        setNewManuscriptTitle(''); setNewManuscriptVenue('');
        setManuscriptNotice(L(`已创建手稿：${result.manuscript.title}`, `Manuscript created: ${result.manuscript.title}`)); refreshLibrary();
      });
      const copyManuscriptList = async () => {
        if (!visibleManuscriptList.length) return;
        const sortText = manuscriptSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : manuscriptSortMode === 'status' ? L('按稿件状态', 'By status') : L('最近更新', 'Recently updated');
        const lines = [`# ${L('手稿当前视图', 'Manuscripts — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleManuscriptList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleManuscriptList) {
          lines.push(`## ${item.title || L('未命名手稿', 'Untitled manuscript')}`, `${L('稿件状态', 'Status')}: ${manuscriptStatusLabel(item.status || 'draft')}`, `${L('目标期刊/会议', 'Target venue')}: ${item.venue || '—'}`, `${L('词数', 'Words')}: ${item.wordCount ?? 0}`, `${L('章节数', 'Sections')}: ${item.sectionCount ?? 0}`, `${L('快照数', 'Snapshots')}: ${item.versionCount ?? 0}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'manuscripts-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的手稿摘要。', 'Manuscript summary copied.') : L('已下载当前视图的手稿摘要。', 'Manuscript summary downloaded.');
          setManuscriptNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setManuscriptNotice(message); showToast(message, 'error'); }
      };
      const editManuscriptSection = (section) => {
        setManuscriptSectionId(section.id || ''); setManuscriptSectionTitle(section.title || ''); setManuscriptSectionContent(section.content || '');
        setManuscriptError(''); setManuscriptNotice('');
      };
      const startNewManuscriptSection = () => {
        setManuscriptSectionId(''); setManuscriptSectionTitle(''); setManuscriptSectionContent('');
        setManuscriptError(''); setManuscriptNotice('');
      };
      const saveManuscriptMetadata = () => runManuscriptTask(async () => {
        if (!manuscriptId) return;
        const title = manuscriptMetaTitle.trim(); if (!title) { setManuscriptError(L('手稿标题不能为空。', 'Manuscript title is required.')); return; }
        const splitList = text => String(text || '').split(/[,，\n]/).map(item => item.trim()).filter(Boolean);
        const result = await callBridge('writing.manuscriptUpdate', { manuscriptId, patch: { title, venue: manuscriptMetaVenue.trim(), status: manuscriptMetaStatus, abstract: manuscriptMetaAbstract, authors: splitList(manuscriptMetaAuthors), keywords: splitList(manuscriptMetaKeywords), citationStyle: manuscriptMetaCitationStyle } });
        setManuscriptDraft(result.manuscript); setManuscriptMetaTitle(result.manuscript.title || ''); setManuscriptMetaVenue(result.manuscript.venue || '');
        setManuscriptMetaStatus(result.manuscript.status || 'draft'); setManuscriptMetaAbstract(result.manuscript.abstract || '');
        setManuscriptMetaAuthors((result.manuscript.authors || []).join(', ')); setManuscriptMetaKeywords((result.manuscript.keywords || []).join(', '));
        setManuscriptMetaCitationStyle(result.manuscript.citationStyle || 'apa');
        setManuscriptNotice(L('手稿元数据已保存。', 'Manuscript metadata saved.')); refreshLibrary();
      });
      const saveManuscriptSection = () => runManuscriptTask(async () => {
        if (!manuscriptId) return;
        const title = manuscriptSectionTitle.trim(); if (!title) { setManuscriptError(L('章节标题不能为空。', 'Section title is required.')); return; }
        const result = await callBridge('writing.sectionSave', { manuscriptId, ...(manuscriptSectionId ? { sectionId: manuscriptSectionId } : {}), title, content: manuscriptSectionContent });
        setManuscriptDraft(result.manuscript);
        if (result.section) { setManuscriptSectionId(result.section.id); setManuscriptSectionTitle(result.section.title); setManuscriptSectionContent(result.section.content); }
        setManuscriptNotice(L('章节已保存。', 'Section saved.')); refreshLibrary();
      });
      const deleteManuscriptSection = () => runManuscriptTask(async () => {
        if (!manuscriptId || !manuscriptSectionId) return;
        if (typeof window.confirm === 'function' && !window.confirm(L('确定删除当前章节吗？已有快照不会被删除。', 'Delete the current section? Existing snapshots are kept.'))) return;
        const result = await callBridge('writing.sectionDelete', { manuscriptId, sectionId: manuscriptSectionId });
        setManuscriptDraft(result.manuscript);
        const first = (result.manuscript.sections || [])[0];
        setManuscriptSectionId(first ? first.id : ''); setManuscriptSectionTitle(first ? first.title : ''); setManuscriptSectionContent(first ? first.content : '');
        setManuscriptNotice(L(`已删除章节：${result.removed.title}`, `Section deleted: ${result.removed.title}`)); refreshLibrary();
      });
      const checkManuscript = () => runManuscriptTask(async () => {
        if (!manuscriptId) return;
        const result = await callBridge('writing.preflight', { manuscriptId });
        setManuscriptPreflight(result);
        setManuscriptNotice(result.ready ? L(`预检通过，共 ${result.issueCount} 条提示。`, `Preflight passed with ${result.issueCount} notes.`) : L(`预检未通过：${result.errorCount} 个错误，${result.warningCount} 个警告。`, `Preflight failed: ${result.errorCount} errors, ${result.warningCount} warnings.`));
      });
      const saveManuscriptSnapshot = () => runManuscriptTask(async () => {
        if (!manuscriptId) return;
        const result = await callBridge('writing.snapshot', { manuscriptId, label: manuscriptSnapshotLabel.trim(), note: manuscriptSnapshotNote.trim() });
        setManuscriptDraft(result.manuscript); setManuscriptSnapshotLabel(''); setManuscriptSnapshotNote('');
        setManuscriptNotice(L(`已保存版本快照：${result.version?.label || ''}`, `Saved version snapshot: ${result.version?.label || ''}`)); refreshLibrary();
      });
      const prepareSubmissionFromManuscript = () => {
        if (!manuscriptDraft) return;
        setSubmissionForm(prev => ({ ...prev, title: manuscriptDraft.title || prev.title, manuscriptId: manuscriptDraft.id || prev.manuscriptId, venue: manuscriptDraft.venue || prev.venue }));
        setWritingAuxNotice(L('已从当前手稿预填投稿表单，请检查期刊、指南和截止日期。', 'Submission form prefilled from this manuscript; check venue, guideline and deadline.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('投稿记录快速创建', 'Quick submission entry');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 140);
      };
      const downloadManuscriptSnapshot = (version) => runManuscriptTask(async () => {
        if (!manuscriptId || !version?.id) return;
        const result = await callBridge('writing.snapshotRead', { manuscriptId, versionId: version.id });
        const filename = `${String(version.label || version.id).replace(/[^\w.-]+/g, '-')}.json`;
        triggerDownload(filename, result.text || JSON.stringify(result.snapshot, null, 2) + '\n', 'application/json');
        setManuscriptNotice(L(`已下载快照：${filename}`, `Snapshot downloaded: ${filename}`));
      });
      const exportCurrentManuscript = (format) => runManuscriptTask(async () => {
        if (!manuscriptId) return;
        const result = await callBridge('writing.export', { manuscriptId, formats: [format] });
        if (result.exportRecord) setManuscriptDraft(previous => previous ? { ...previous, exports: [...(previous.exports || []), result.exportRecord].slice(-30) } : previous);
        setManuscriptNotice(L(`已导出：${(result.files || []).map(file => file.path).join(', ')}`, `Exported: ${(result.files || []).map(file => file.path).join(', ')}`)); refreshLibrary();
      });
      const downloadManuscriptExportFile = (file) => runManuscriptTask(async () => {
        if (!manuscriptId || !file?.path) return;
        const result = await callBridge('writing.exportFile', { manuscriptId, path: file.path });
        const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const filename = String(file.path).split('/').pop() || 'manuscript-export';
        triggerDownload(filename, bytes, result.mime || 'application/octet-stream');
        setManuscriptNotice(L(`已下载导出文件：${filename}`, `Export downloaded: ${filename}`));
      });
      const runRecordTask = async (operation) => {
        if (recordBusy) return;
        setRecordBusy(true); setRecordError(''); setRecordNotice('');
        try { await operation(); } catch (error) { setRecordError(error.message || String(error)); } finally { setRecordBusy(false); }
      };
      const setLogField = (key, value) => setLogForm(prev => ({ ...prev, [key]: value }));
      const setClaimField = (key, value) => setClaimForm(prev => ({ ...prev, [key]: value }));
      const setEvidenceField = (key, value) => setEvidenceForm(prev => ({ ...prev, [key]: value }));
      const addProjectLog = () => runRecordTask(async () => {
        const title = logForm.title.trim(); if (!title) { setRecordError(L('日志标题不能为空。', 'Log title is required.')); return; }
        const result = await callBridge('workspace.logAdd', { title, content: logForm.content, kind: logForm.kind, ...(logForm.projectId ? { projectId: logForm.projectId } : {}) });
        setLogForm(prev => ({ ...prev, title: '', content: '' }));
        setRecordNotice(L(`已保存项目日志：${result.title}`, `Project log saved: ${result.title}`)); refreshLibrary();
      });
      const setProjectField = (key, value) => setProjectForm(prev => ({ ...prev, [key]: value }));
      const setProjectEditField = (key, value) => setProjectEdit(prev => ({ ...prev, [key]: value }));
      const addProjectFromForm = () => runRecordTask(async () => {
        const title = projectForm.title.trim(); if (title.length < 2) { setRecordError(L('项目标题至少需要 2 个字符。', 'Project title needs at least 2 characters.')); return; }
        const result = await callBridge('workspace.projectAdd', { title, question: projectForm.question.trim(), description: projectForm.description.trim(), field: projectForm.field.trim(), targetVenue: projectForm.targetVenue.trim(), ...(projectForm.deadline ? { deadline: projectForm.deadline } : {}), status: projectForm.status });
        setProjectForm(prev => ({ ...prev, title: '', question: '', description: '', deadline: '' }));
        setRecordNotice(L(`已创建科研项目：${result.title}`, `Research project created: ${result.title}`)); refreshLibrary();
      });
      const copyProjectList = async () => {
        if (!visibleProjectList.length) return;
        const sortText = projectSortMode === 'deadline' ? L('截止日期近到远', 'Due soonest') : projectSortMode === 'status' ? L('按项目状态', 'By project status') : projectSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('默认顺序', 'Default order');
        const lines = [`# ${L('科研项目当前视图', 'Research projects — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleProjectList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleProjectList) {
          lines.push(`## ${item.title || L('未命名项目', 'Untitled project')}`, `${L('状态', 'Status')}: ${progressStatusLabel(item.status || 'planning')}`, `${L('目标期刊/会议', 'Target venue')}: ${item.targetVenue || '—'}`, `${L('截止日期', 'Deadline')}: ${item.deadline || '—'}`, `${L('关联 Idea', 'Linked ideas')}: ${ideaList.filter(idea => idea.projectId === item.id).length}`, `${L('关联任务', 'Linked tasks')}: ${taskList.filter(task => task.projectId === item.id).length}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'projects-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的科研项目摘要。', 'Research project summary copied.') : L('已下载当前视图的科研项目摘要。', 'Research project summary downloaded.');
          setRecordNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setRecordNotice(message); showToast(message, 'error'); }
      };
      const openProjectEditor = (project) => {
        setProjectEditId(project.id || '');
        setProjectEdit({ title: project.title || '', question: project.question || '', description: project.description || '', field: project.field || '', targetVenue: project.targetVenue || '', deadline: project.deadline || '', status: project.status || 'planning' });
        setProjectBundleInfo(null);
        setRecordError(''); setRecordNotice('');
      };
      const saveProjectEdit = () => runRecordTask(async () => {
        if (!projectEditId) return;
        const title = projectEdit.title.trim(); if (title.length < 2) { setRecordError(L('项目标题至少需要 2 个字符。', 'Project title needs at least 2 characters.')); return; }
        const result = await callBridge('workspace.projectUpdate', { projectId: projectEditId, patch: { title, question: projectEdit.question.trim(), description: projectEdit.description.trim(), field: projectEdit.field.trim(), targetVenue: projectEdit.targetVenue.trim(), deadline: projectEdit.deadline || null, status: projectEdit.status } });
        setProjectEdit({ title: result.title || '', question: result.question || '', description: result.description || '', field: result.field || '', targetVenue: result.targetVenue || '', deadline: result.deadline || '', status: result.status || 'planning' });
        setRecordNotice(L(`科研项目已更新：${result.title}`, `Research project updated: ${result.title}`)); refreshLibrary();
      });
      const prepareReportFromProject = () => {
        if (!projectEditId) return;
        const projectLogs = (records?.logs || []).filter(log => log.projectId === projectEditId).slice(0, 3).map(log => log.title || String(log.content || '').slice(0, 120)).filter(Boolean);
        const projectTasks = (records?.tasks || []).filter(task => task.projectId === projectEditId && (task.status || 'todo') !== 'done').slice(0, 5).map(task => task.title || String(task.notes || '').slice(0, 120)).filter(Boolean);
        setReportForm(previous => ({ ...previous, projectId: projectEditId, title: previous.title || `${projectEdit.title || ''} · ${L('周报', 'Weekly report')}`, highlights: previous.highlights.trim() ? previous.highlights : projectLogs.join('\n'), nextSteps: previous.nextSteps.trim() ? previous.nextSteps : projectTasks.join('\n') }));
        setView('communication');
        setWritingAuxNotice(projectLogs.length || projectTasks.length ? L(`已从当前项目预填报告表单：${projectLogs.length} 条最近项目日志作为亮点草稿，${projectTasks.length} 条未完成任务作为下一步草稿；请核对并补充备注。`, `Report form prefilled from this project: ${projectLogs.length} recent project logs as highlight drafts and ${projectTasks.length} open tasks as next-step drafts; review and add notes.`) : L('已从当前项目预填报告表单，请补充本周亮点、下一步和备注。', 'Report form prefilled from this project; add highlights, next steps and notes.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('报告快速生成', 'Quick report generation');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const prepareProposalFromProject = () => {
        if (!projectEditId) return;
        const summary = [projectEdit.question, projectEdit.description].map(value => String(value || '').trim()).filter(Boolean).join('\n\n');
        setProposalForm(previous => ({ ...previous, projectId: projectEditId, title: previous.title || `${projectEdit.title || ''} · ${L('项目申报书', 'Project proposal')}`, summary: previous.summary.trim() ? previous.summary : summary }));
        setView('communication');
        setWritingAuxNotice(L('已从当前项目预填申报书，请补充资助方、截止日期和申报书章节。', 'Proposal form prefilled from this project; add funder, deadline and proposal sections.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('申报书快速创建', 'Quick proposal entry');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const prepareManuscriptFromProject = () => {
        if (!projectEditId) return;
        setNewManuscriptTitle(previous => previous.trim() ? previous : `${projectEdit.title || ''} · ${L('研究论文', 'Research manuscript')}`);
        setNewManuscriptVenue(previous => previous.trim() ? previous : (projectEdit.targetVenue || ''));
        setView('writing');
        setManuscriptNotice(L('已从当前项目预填新手稿标题与目标期刊/会议，请确认后创建。', 'New manuscript title and target venue prefilled from this project; review and create.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('手稿工作台', 'Manuscript workbench');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const prepareExperimentFromProject = () => {
        if (!projectEditId) return;
        setExperimentForm(previous => ({ ...previous, title: previous.title.trim() ? previous.title : `${projectEdit.title || ''} · ${L('实验', 'Experiment')}`, projectId: projectEditId, hypothesis: previous.hypothesis.trim() ? previous.hypothesis : (projectEdit.question || ''), design: previous.design.trim() ? previous.design : (projectEdit.description || '') }));
        setView('data');
        setDataFormNotice(L('已从当前项目预填实验表单：标题、项目关联、假说与设计草稿已带入，请核对后保存。', 'Experiment form prefilled from this project: title, project link, hypothesis and design draft; review and save.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('数据与实验快速录入', 'Quick data & experiment entry');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const prepareProtocolFromProject = () => {
        if (!projectEditId) return;
        setProtocolForm(previous => ({ ...previous, title: previous.title.trim() ? previous.title : `${projectEdit.title || ''} · ${L('实验协议', 'Protocol')}`, projectId: projectEditId, objective: previous.objective.trim() ? previous.objective : (projectEdit.question || '') }));
        setView('data');
        setDataFormNotice(L('已从当前项目预填协议表单：标题、项目关联与研究目标草稿已带入，请补充假设、步骤和材料后创建。', 'Protocol form prefilled from this project: title, project link and objective draft; add hypothesis, steps and materials before creating.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('数据与实验快速录入', 'Quick data & experiment entry');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const prepareReproductionFromProject = () => {
        if (!projectEditId) return;
        setReproductionForm(previous => ({ ...previous, title: previous.title.trim() ? previous.title : `${projectEdit.title || ''} · ${L('复现项目', 'Reproduction')}`, projectId: projectEditId, notes: previous.notes.trim() ? previous.notes : (projectEdit.description || '') }));
        setView('data');
        setDataFormNotice(L('已从当前项目预填复现项目：标题、项目关联与描述草稿已带入，请补充代码/数据 URL、环境、种子和报告指标。', 'Reproduction form prefilled from this project: title, project link and description draft; add code/data URLs, environment, seeds and reported metrics.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('复现实验项目', 'Reproduction projects');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const prepareDesignFromProject = () => {
        if (!projectEditId) return;
        setDesignForm(previous => ({ ...previous, title: previous.title.trim() ? previous.title : `${projectEdit.title || ''} · ${L('研究设计', 'Study design')}`, projectId: projectEditId, question: previous.question.trim() ? previous.question : (projectEdit.question || '') }));
        setView('data');
        setDataFormNotice(L('已从当前项目预填研究设计：标题、项目关联与研究问题已带入，请补充设计类型、结局和分析计划。', 'Study design prefilled from this project: title, project link and research question; add design type, outcomes and analysis plan.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('数据与实验快速录入', 'Quick data & experiment entry');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const showTasksForProject = (projectId = projectEditId) => {
        if (!projectId) return;
        setTaskProjectFilter(projectId); setTaskProjectId(projectId); setTaskQuery(''); setTaskPriorityFilter(''); setView('projects');
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('任务看板', 'Task board');
          for (const node of root.querySelectorAll('section[aria-label], .rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const addProjectClaim = () => runRecordTask(async () => {
        const text = claimForm.text.trim(); if (text.length < 4) { setRecordError(L('主张至少需要 4 个字符。', 'Claim needs at least 4 characters.')); return; }
        const wasEditing = Boolean(editingClaimId);
        const result = editingClaimId
          ? await callBridge('workspace.claimUpdate', { claimId: editingClaimId, patch: { text, status: claimForm.status, confidence: Number(claimForm.confidence) || 3, projectId: claimForm.projectId || null } })
          : await callBridge('workspace.claimAdd', { text, status: claimForm.status, confidence: Number(claimForm.confidence) || 3, ...(claimForm.projectId ? { projectId: claimForm.projectId } : {}) });
        setEditingClaimId('');
        setClaimForm(prev => ({ ...prev, text: '' }));
        setRecordNotice(wasEditing ? L(`主张已更新：${clip(result.text || text, 120)}`, `Claim updated: ${clip(result.text || text, 120)}`) : L(`已保存主张：${clip(result.text || text, 120)}`, `Claim saved: ${clip(result.text || text, 120)}`)); refreshLibrary();
      });
      const editClaimRecord = (item) => {
        if (!item || !item.id) return;
        setEditingClaimId(item.id);
        setClaimForm({ text: item.text || item.statement || item.claim || item.title || '', status: item.status || 'hypothesis', confidence: item.confidence !== undefined ? item.confidence : 3, projectId: item.projectId || '' });
        setRecordError(''); setRecordNotice(L('正在编辑主张/假设，修改后保存。', 'Editing claim/hypothesis; save changes below.'));
        window.setTimeout(() => focusQuickWorkbench(L('科研记录快速录入', 'Quick research records')), 120);
      };
      const addEvidenceRecord = () => runRecordTask(async () => {
        const quote = evidenceForm.quote.trim(); const source = evidenceForm.source.trim();
        if (!quote) { setRecordError(L('证据引句不能为空。', 'Evidence quote is required.')); return; }
        if (!source && !evidenceForm.paperId) { setRecordError(L('请填写来源或关联本地论文。', 'Provide a source or link a local paper.')); return; }
        const pageValue = evidenceForm.page.trim() === '' ? undefined : Number(evidenceForm.page);
        if (pageValue !== undefined && (!Number.isFinite(pageValue) || pageValue < 0)) { setRecordError(L('页码必须是非负数字。', 'Page must be a non-negative number.')); return; }
        const payload = { paperId: evidenceForm.paperId || undefined, source, quote, relation: evidenceForm.relation, strength: evidenceForm.strength, limitations: evidenceForm.limitations.trim(), verify: evidenceForm.verify === true, claimId: evidenceForm.claimId || undefined, projectId: evidenceForm.projectId || undefined, locator: evidenceForm.locator.trim(), page: pageValue, aiDistilled: evidenceForm.aiDistilled === true, tags: evidenceForm.tags.split(/[,，\n]/).map(item => item.trim()).filter(Boolean), notes: evidenceForm.notes.trim() };
        const wasEditing = Boolean(editingEvidenceId);
        const result = editingEvidenceId ? await callBridge('evidence.update', { evidenceId: editingEvidenceId, patch: payload }) : await callBridge('evidence.add', payload);
        setEvidenceForm(prev => ({ ...prev, quote: '', limitations: '', locator: '', page: '', aiDistilled: false, tags: '', notes: '' }));
        setEditingEvidenceId('');
        setRecordNotice(wasEditing ? L(`证据已更新：${result.evidence.id}`, `Evidence updated: ${result.evidence.id}`) : L(`证据已保存${result.evidence.verified ? '并通过本地核验' : '（未通过/未执行本地核验）'}：${result.evidence.id}`, `Evidence saved${result.evidence.verified ? ' and verified locally' : ' (not locally verified)'}: ${result.evidence.id}`)); refreshLibrary();
      });
      const editEvidenceRecord = (item) => {
        if (!item || !item.id) return;
        setEditingEvidenceId(item.id);
        setEvidenceForm({ paperId: item.paperId || '', source: item.source || '', quote: item.quote || '', relation: item.relation || 'supports', strength: item.strength || 'moderate', limitations: item.limitations || '', verify: false, claimId: item.claimId || '', projectId: item.projectId || '', locator: item.locator || '', page: item.page === undefined || item.page === null ? '' : String(item.page), aiDistilled: item.aiDistilled === true, tags: Array.isArray(item.tags) ? item.tags.join(', ') : '', notes: item.notes || '' });
        setRecordError(''); setRecordNotice(L('正在编辑证据记录，修改后保存。', 'Editing evidence record; save changes below.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('科研记录快速录入', 'Quick research records');
          for (const node of root.querySelectorAll('.rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 120);
      };
      const addManuscriptTemplateSections = (template) => runManuscriptTask(async () => {
        if (!manuscriptId) return;
        const titles = template === 'chinese'
          ? ['摘要', '引言', '方法', '结果', '讨论', '结论', '参考文献']
          : ['Introduction', 'Methods', 'Results', 'Discussion', 'Conclusion'];
        const existing = new Set((manuscriptDraft?.sections || []).map(section => section.title.toLowerCase()));
        let latest = manuscriptDraft;
        let added = 0;
        for (const title of titles) {
          if (existing.has(title.toLowerCase())) continue;
          const result = await callBridge('writing.sectionSave', { manuscriptId, title, content: '' });
          latest = result.manuscript; existing.add(title.toLowerCase()); added += 1;
        }
        if (latest) {
          setManuscriptDraft(latest);
          if (!manuscriptSectionId) {
            const first = (latest.sections || [])[0];
            if (first) { setManuscriptSectionId(first.id); setManuscriptSectionTitle(first.title); setManuscriptSectionContent(first.content || ''); }
          }
        }
        setManuscriptNotice(added ? L(`已添加 ${added} 个模板章节。`, `Added ${added} template sections.`) : L('模板章节已经存在。', 'Template sections already exist.'));
        refreshLibrary();
      });
      const runKnowledgeTask = async (operation) => {
        if (knowledgeBusy) return;
        setKnowledgeBusy(true); setKnowledgeError(''); setKnowledgeNotice('');
        try { await operation(); } catch (error) { const message = error.message || String(error); setKnowledgeError(message); showToast(message, 'error'); } finally { setKnowledgeBusy(false); }
      };
      const fetchKnowledgeList = async () => {
        const result = await callBridge('knowledge.list', { query: knowledgeQuery, type: knowledgeTypeFilter || undefined, limit: 100 });
        setKnowledgeCards(result.cards || []); setKnowledgeGraph(result.graph || null);
      };
      React.useEffect(() => {
        if (!mode) return;
        if (knowledgeCards === null && !knowledgeQuery.trim() && !knowledgeTypeFilter) return;
        let alive = true;
        setKnowledgeListLoading(true);
        setKnowledgeError('');
        const timer = window.setTimeout(() => {
          callBridge('knowledge.list', { query: knowledgeQuery, type: knowledgeTypeFilter || undefined, limit: 100 })
            .then(result => { if (!alive) return; setKnowledgeCards(result.cards || []); setKnowledgeGraph(result.graph || null); })
            .catch(error => { if (alive) setKnowledgeError(error.message || String(error)); })
            .finally(() => { if (alive) setKnowledgeListLoading(false); });
        }, 220);
        return () => { alive = false; window.clearTimeout(timer); setKnowledgeListLoading(false); };
      }, [mode, knowledgeQuery, knowledgeTypeFilter]);
      const loadKnowledge = () => runKnowledgeTask(async () => {
        await fetchKnowledgeList();
        setKnowledgeNotice(L('知识卡片与概念图已加载。', 'Knowledge cards and graph loaded.'));
      });
      const setKnowledgeField = (key, value) => setKnowledgeForm(prev => ({ ...prev, [key]: value }));
      const addKnowledgeCard = () => runKnowledgeTask(async () => {
        const title = knowledgeForm.title.trim(); if (!title) { setKnowledgeError(L('知识卡片标题不能为空。', 'Knowledge card title is required.')); return; }
        const tags = knowledgeForm.tags.split(/[,，\n]/).map(item => item.trim()).filter(Boolean);
        const payload = { title, type: knowledgeForm.type, summary: knowledgeForm.summary, body: knowledgeForm.body, question: knowledgeForm.question, answer: knowledgeForm.answer, sourceQuote: knowledgeForm.sourceQuote, tags, paperIds: knowledgeForm.paperId ? [knowledgeForm.paperId] : [] };
        const wasEditing = Boolean(knowledgeEditingId);
        if (knowledgeEditingId) await callBridge('knowledge.update', { cardId: knowledgeEditingId, patch: payload });
        else await callBridge('knowledge.add', payload);
        setKnowledgeEditingId('');
        setKnowledgeForm(prev => ({ ...prev, title: '', summary: '', body: '', question: '', answer: '', sourceQuote: '', tags: '' }));
        await fetchKnowledgeList();
        setKnowledgeNotice(wasEditing ? L('知识卡片已更新。', 'Knowledge card updated.') : L('知识卡片已保存。', 'Knowledge card saved.'));
      });
      const editKnowledgeCard = (card) => {
        setKnowledgeEditingId(card.id || '');
        setKnowledgeForm({ title: card.title || '', type: card.type || 'concept', summary: card.summary || '', body: card.body || '', question: card.question || '', answer: card.answer || '', sourceQuote: card.sourceQuote || '', paperId: (card.paperIds || [])[0] || '', tags: (card.tags || []).join(', ') });
        setKnowledgeError(''); setKnowledgeNotice(L('正在编辑知识卡片，修改后保存。', 'Editing knowledge card; save changes below.'));
      };
      const copyKnowledgeCard = async (card) => {
        const text = [`# ${card.title || L('未命名卡片', 'Untitled card')}`, `${L('类型', 'Type')}: ${knowledgeTypeLabel(card.type || 'concept')}`, card.summary || '', card.body || '', card.question ? `Q: ${card.question}` : '', card.answer ? `A: ${card.answer}` : '', card.sourceQuote ? `> ${card.sourceQuote}` : '', (card.tags || []).map(tag => `#${tag}`).join(' ')].filter(Boolean).join('\n\n');
        try {
          const filename = `knowledge-card-${card.id || Date.now()}.md`;
          const copied = await copyTextOrDownload(text, filename, 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制知识卡片 Markdown。', 'Knowledge card Markdown copied.') : L(`已下载 ${filename}。`, `Downloaded ${filename}.`);
          setKnowledgeNotice(message); showToast(message);
        } catch (error) { setKnowledgeError(error?.message || String(error)); }
      };
      const copyVisibleKnowledgeCards = async () => {
        const cards = Array.isArray(visibleKnowledgeList) ? visibleKnowledgeList : [];
        if (!cards.length) return;
        const sortLabel = knowledgeSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : knowledgeSortMode === 'type' ? L('按类型', 'By type') : L('最近更新', 'Recently updated');
        const lines = [`# ${L('知识卡片当前视图', 'Knowledge cards — current view')}`, '', `${L('卡片数量', 'Cards')}: ${cards.length}`, knowledgeQuery.trim() ? `${L('搜索', 'Query')}: ${knowledgeQuery.trim()}` : '', knowledgeTypeFilter ? `${L('类型筛选', 'Type filter')}: ${knowledgeTypeLabel(knowledgeTypeFilter)}` : '', `${L('排序', 'Sort')}: ${sortLabel}`, ''];
        for (const card of cards) {
          lines.push(`## ${card.title || L('未命名卡片', 'Untitled card')}`, `${L('类型', 'Type')}: ${knowledgeTypeLabel(card.type || 'concept')}`);
          if (card.summary) lines.push(String(card.summary));
          if (card.body) lines.push(String(card.body).slice(0, 2000));
          if (card.question) lines.push(`Q: ${card.question}`);
          if (card.answer) lines.push(`A: ${String(card.answer).slice(0, 2000)}`);
          if (card.sourceQuote) lines.push(`> ${String(card.sourceQuote).replace(/\n/g, '\n> ')}`);
          if (Array.isArray(card.tags) && card.tags.length) lines.push(card.tags.map(tag => `#${tag}`).join(' '));
          if (card.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${card.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'knowledge-cards-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的知识卡摘要。', 'Knowledge card summary copied.') : L('已下载当前视图的知识卡摘要。', 'Knowledge card summary downloaded.');
          setKnowledgeNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setKnowledgeError(message); showToast(message, 'error'); }
      };
      const loadKnowledgeReviewQueue = () => runKnowledgeTask(async () => {
        const result = await callBridge('knowledge.reviewQueue', {});
        setKnowledgeReviewQueue(result.cards || []);
        setKnowledgeNotice(L(`复习队列：${result.total || 0} 张问题卡。`, `Review queue: ${result.total || 0} question cards.`));
      });
      const markKnowledgeReviewed = (cardId) => runKnowledgeTask(async () => {
        await callBridge('knowledge.markReviewed', { cardId });
        setKnowledgeReviewQueue(prev => prev.filter(card => card.id !== cardId));
        await fetchKnowledgeList();
        setKnowledgeNotice(L('已标记本次复习。', 'Card marked as reviewed.'));
      });
      const markAllKnowledgeReviewed = () => runKnowledgeTask(async () => {
        const cardIds = knowledgeReviewQueue.map(card => card.id).filter(Boolean);
        if (!cardIds.length) return;
        let done = 0, errors = 0;
        setBatchProgress({ kind: 'knowledge', label: L('批量复习知识卡', 'Reviewing knowledge cards'), done: 0, total: cardIds.length });
        for (const cardId of cardIds) {
          try { await callBridge('knowledge.markReviewed', { cardId }); done += 1; setKnowledgeReviewQueue(prev => prev.filter(card => card.id !== cardId)); }
          catch { errors += 1; }
          setKnowledgeNotice(L(`正在标记复习… ${done + errors}/${cardIds.length}`, `Marking reviewed… ${done + errors}/${cardIds.length}`));
          setBatchProgress({ kind: 'knowledge', label: L('批量复习知识卡', 'Reviewing knowledge cards'), done: done + errors, total: cardIds.length });
        }
        await fetchKnowledgeList();
        setBatchProgress(previous => previous && previous.kind === 'knowledge' ? { ...previous, done: previous.total } : previous);
        window.setTimeout(() => setBatchProgress(previous => previous && previous.kind === 'knowledge' ? null : previous), 1500);
        setKnowledgeNotice(L(`批量复习完成：已标记 ${done} 张${errors ? `，失败 ${errors} 张` : ''}。`, `Batch review finished: ${done} reviewed${errors ? `, ${errors} failed` : ''}.`));
      });
      const removeKnowledgeCard = (cardId) => runKnowledgeTask(async () => {
        if (typeof window.confirm === 'function' && !window.confirm(L('确定删除这张知识卡片吗？', 'Delete this knowledge card?'))) return;
        await callBridge('knowledge.remove', { cardId });
        await fetchKnowledgeList();
        setKnowledgeReviewQueue(prev => prev.filter(card => card.id !== cardId));
        setKnowledgeNotice(L('知识卡片已删除。', 'Knowledge card removed.'));
      });
      const evidenceToKnowledgeCard = (item) => runKnowledgeTask(async () => {
        const quote = String(item.quote || '').trim();
        if (!quote) { setKnowledgeError(L('该证据没有可转换的引句。', 'This evidence record has no quote to convert.')); return; }
        const title = `证据 · ${quote.length > 80 ? `${quote.slice(0, 80)}…` : quote}`;
        const summary = [item.relation ? `${L('关系', 'Relation')}: ${evidenceRelationLabel(item.relation)}` : '', item.strength ? `${L('强度', 'Strength')}: ${evidenceStrengthLabel(item.strength)}` : '', item.source ? `${L('来源', 'Source')}: ${item.source}` : ''].filter(Boolean).join(' · ');
        const body = [quote, item.locator ? `${L('定位', 'Locator')}: ${item.locator}${item.page !== undefined && item.page !== null ? ` · ${L('页', 'page')} ${item.page}` : ''}` : '', item.limitations ? `${L('限制', 'Limitations')}: ${item.limitations}` : '', item.notes ? `${L('备注', 'Notes')}: ${item.notes}` : ''].filter(Boolean).join('\n\n');
        await callBridge('knowledge.add', { title, type: 'finding', summary, body, sourceQuote: quote, tags: Array.isArray(item.tags) ? item.tags : [], paperIds: item.paperId ? [item.paperId] : [] });
        if (knowledgeCards !== null || knowledgeGraph !== null) await fetchKnowledgeList();
        setKnowledgeNotice(L('已把证据引句转为知识卡片（finding）。', 'Evidence quote converted into a knowledge card (finding).'));
      });
      const createKnowledgeCardFromPaper = () => runKnowledgeTask(async () => {
        const paper = selectedPaper; if (!paper || !paper.id) { setKnowledgeError(L('请先在文献阅读区选择一篇论文。', 'Choose a paper in the reading desk first.')); return; }
        const abstract = String(paper.abstract || paper.summary || '').trim();
        const authors = Array.isArray(paper.authors) ? paper.authors.slice(0, 5).join(', ') : String(paper.authors || '');
        const metadata = [authors, paper.year, paper.venue || paper.journal, paper.doi ? `DOI: ${paper.doi}` : ''].filter(Boolean).join(' · ');
        await callBridge('knowledge.add', { title: String(paper.title || paper.id).slice(0, 500), type: 'concept', summary: abstract.slice(0, 2000), body: [abstract, metadata].filter(Boolean).join('\n\n'), tags: Array.isArray(paper.tags) ? paper.tags : [], paperIds: [paper.id] });
        if (knowledgeCards !== null || knowledgeGraph !== null) await fetchKnowledgeList();
        const message = L(`已基于论文创建知识卡：${paper.title || paper.id}`, `Knowledge card created from paper: ${paper.title || paper.id}`);
        setKnowledgeNotice(message); showToast(message);
      });
      const createKnowledgeCardFromIdea = (idea) => runKnowledgeTask(async () => {
        const title = String(idea && idea.title || '').trim();
        if (!title) { setKnowledgeError(L('该 Idea 没有可用的标题。', 'This idea has no usable title.')); return; }
        const listText = values => (Array.isArray(values) ? values : []).map(value => String(value || '').trim()).filter(Boolean).join('；');
        const project = idea.projectId ? rawProjectList.find(item => item.id === idea.projectId) : null;
        const body = [
          `${L('来源 Idea', 'Source idea')}: ${title}`,
          idea.status ? `${L('状态', 'Status')}: ${ideaStatusLabel(idea.status)}` : '',
          idea.projectId ? `${L('关联科研项目', 'Research project')}: ${project?.title || idea.projectId}` : '',
          idea.question ? `${L('研究问题', 'Research question')}: ${idea.question}` : '',
          idea.hypothesis ? `${L('假设', 'Hypothesis')}: ${idea.hypothesis}` : '',
          idea.method ? `${L('方法', 'Method')}: ${idea.method}` : '',
          idea.motivation ? `${L('研究动机', 'Motivation')}: ${String(idea.motivation).slice(0, 3000)}` : '',
          idea.alternativeApproach ? `${L('替代方法', 'Alternative approach')}: ${String(idea.alternativeApproach).slice(0, 3000)}` : '',
          idea.requiredData ? `${L('所需数据', 'Required data')}: ${String(idea.requiredData).slice(0, 3000)}` : '',
          idea.requiredResources ? `${L('所需资源', 'Required resources')}: ${String(idea.requiredResources).slice(0, 2000)}` : '',
          listText(idea.risks) ? `${L('风险与限制', 'Risks and limitations')}: ${listText(idea.risks).slice(0, 2500)}` : '',
          listText(idea.competingHypotheses) ? `${L('竞争假设', 'Competing hypotheses')}: ${listText(idea.competingHypotheses).slice(0, 2500)}` : '',
          typeof idea.score === 'number' ? `${L('Idea 评分', 'Idea score')}: ${Math.round(idea.score)}/100` : ''
        ].filter(Boolean).join('\n\n').slice(0, 29000);
        const summary = String(idea.hypothesis || idea.question || idea.method || '').trim().slice(0, 5000);
        const tags = [...new Set([...(Array.isArray(idea.tags) ? idea.tags : []), L('Idea', 'Idea')])].map(tag => String(tag || '').trim().slice(0, 80)).filter(Boolean).slice(0, 50);
        await callBridge('knowledge.add', { title: title.slice(0, 500), type: 'question', summary, body, question: String(idea.question || '').slice(0, 5000), answer: String(idea.hypothesis || idea.method || '').slice(0, 20000), tags, paperIds: [] });
        if (knowledgeCards !== null || knowledgeGraph !== null) await fetchKnowledgeList();
        const message = L(`已将 Idea 保存为知识卡：${title}`, `Idea saved as a knowledge card: ${title}`);
        setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'idea-knowledge', detail: title }, ...previous].slice(0, 80));
        setKnowledgeNotice(message); setIdeaNotice(message); showToast(message);
      });
      const exportKnowledgeNow = (format) => runKnowledgeTask(async () => {
        const result = await callBridge('knowledge.export', { formats: [format] });
        setKnowledgeNotice(L(`已导出知识文件：${(result.files || []).map(file => file.path).join(', ')}`, `Knowledge exported: ${(result.files || []).map(file => file.path).join(', ')}`));
      });
      const runDataFormTask = async (operation) => {
        if (dataFormBusy) return;
        setDataFormBusy(true); setDataFormError(''); setDataFormNotice('');
        try { await operation(); } catch (error) { setDataFormError(error.message || String(error)); } finally { setDataFormBusy(false); }
      };
      const setDatasetField = (key, value) => setDatasetForm(prev => ({ ...prev, [key]: value }));
      const setProtocolField = (key, value) => setProtocolForm(prev => ({ ...prev, [key]: value }));
      const setDesignField = (key, value) => setDesignForm(prev => ({ ...prev, [key]: value }));
      const setExperimentField = (key, value) => setExperimentForm(prev => ({ ...prev, [key]: value }));
      const registerDatasetFromForm = () => runDataFormTask(async () => {
        const title = datasetForm.title.trim(); const datasetPath = datasetForm.path.trim();
        if (!title) { setDataFormError(L('数据集标题不能为空。', 'Dataset title is required.')); return; }
        if (!datasetPath) { setDataFormError(L('请填写工作区数据文件路径，例如 data/scores.csv。', 'Enter a workspace data file path such as data/scores.csv.')); return; }
        const result = await callBridge('data.datasetRegister', { title, path: datasetPath, description: datasetForm.description.trim(), profile: datasetForm.profile === true });
        setDatasetForm(prev => ({ ...prev, title: '', path: '', description: '' }));
        setDataFormNotice(L(`已登记数据集：${result.dataset.title}${datasetForm.profile ? '（含自动列画像）' : ''}`, `Dataset registered: ${result.dataset.title}${datasetForm.profile ? ' (with column profile)' : ''}`)); refreshLibrary();
      });
      const copyDatasetList = async () => {
        if (!visibleDatasetList.length) return;
        const sortText = datasetSortMode === 'columns' ? L('列数从多到少', 'Most columns first') : datasetSortMode === 'title' ? L('名称 A–Z', 'Name A–Z') : L('最近登记', 'Recently registered');
        const lines = [`# ${L('数据集当前视图', 'Datasets — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleDatasetList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleDatasetList) {
          lines.push(`## ${item.title || item.path || L('未命名数据集', 'Untitled dataset')}`, `${L('路径', 'Path')}: ${item.path || '—'}`, `${L('格式', 'Format')}: ${item.format || '—'}`, `${L('列数', 'Columns')}: ${item.columnCount ?? 0}`, `${L('来源事件', 'Provenance events')}: ${item.provenanceCount ?? 0}`);
          if (item.description) lines.push(`${L('描述', 'Description')}: ${String(item.description).slice(0, 1500)}`);
          if (item.source) lines.push(`${L('来源', 'Source')}: ${String(item.source).slice(0, 500)}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'datasets-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的数据集摘要。', 'Dataset summary copied.') : L('已下载当前视图的数据集摘要。', 'Dataset summary downloaded.');
          setDataFormNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setDataFormNotice(message); showToast(message, 'error'); }
      };
      const setDatasetEditField = (key, value) => setDatasetEdit(prev => ({ ...prev, [key]: value }));
      const setDatasetProvenanceField = (key, value) => setDatasetProvenanceForm(prev => ({ ...prev, [key]: value }));
      const loadDatasetIntoEdit = (dataset) => {
        setDatasetEditId(dataset.id || '');
        setDatasetEdit({ title: dataset.title || '', description: dataset.description || '', source: dataset.source || '', sourceUrl: dataset.sourceUrl || '', license: dataset.license || '', accession: dataset.accession || '', version: dataset.version || '', owner: dataset.owner || '', notes: dataset.notes || '' });
        setDatasetDictionary(dataset.dictionary || []); setDatasetColumnForm({ name: '', type: '', description: '', unit: '' });
        setDatasetExportFiles([]);
        setDatasetProvenanceEvents(dataset.provenance || []);
        setDatasetProvenanceForm({ stage: 'cleaned', description: '', by: '', command: '', artifacts: '', notes: '' });
        setDataFormError(''); setDataFormNotice('');
      };
      const openDatasetEditor = (dataset) => runDataFormTask(async () => {
        const full = await callBridge('data.datasetGet', { datasetId: dataset.id });
        loadDatasetIntoEdit(full);
      });
      const saveDatasetEdit = () => runDataFormTask(async () => {
        if (!datasetEditId) return;
        const title = datasetEdit.title.trim(); if (!title) { setDataFormError(L('数据集标题不能为空。', 'Dataset title is required.')); return; }
        const result = await callBridge('data.datasetUpdate', { datasetId: datasetEditId, patch: { title, description: datasetEdit.description.trim(), source: datasetEdit.source.trim(), sourceUrl: datasetEdit.sourceUrl.trim(), license: datasetEdit.license.trim(), accession: datasetEdit.accession.trim(), version: datasetEdit.version.trim(), owner: datasetEdit.owner.trim(), notes: datasetEdit.notes.trim() } });
        loadDatasetIntoEdit(result.dataset); setDataFormNotice(L('数据集元数据已保存。', 'Dataset metadata saved.')); refreshLibrary();
      });
      const setDatasetColumnField = (key, value) => setDatasetColumnForm(prev => ({ ...prev, [key]: value }));
      const addDatasetDictionaryColumn = () => runDataFormTask(async () => {
        if (!datasetEditId) return;
        const name = datasetColumnForm.name.trim(); if (!name) { setDataFormError(L('列名不能为空。', 'Column name is required.')); return; }
        const columns = [...datasetDictionary, { name, type: datasetColumnForm.type.trim(), description: datasetColumnForm.description.trim(), unit: datasetColumnForm.unit.trim() }];
        const result = await callBridge('data.datasetDictionarySet', { datasetId: datasetEditId, columns });
        setDatasetDictionary(result.dataset?.dictionary || []); setDatasetColumnForm({ name: '', type: '', description: '', unit: '' });
        setDataFormNotice(L(`数据字典已更新（${result.dataset?.dictionary?.length ?? 0} 列）。`, `Data dictionary updated (${result.dataset?.dictionary?.length ?? 0} columns).`)); refreshLibrary();
      });
      const addDatasetProvenanceNow = () => runDataFormTask(async () => {
        if (!datasetEditId) return;
        const description = datasetProvenanceForm.description.trim(); if (!description) { setDataFormError(L('provenance 描述不能为空。', 'Provenance description is required.')); return; }
        const artifacts = datasetProvenanceForm.artifacts.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const result = await callBridge('data.datasetProvenanceAdd', { datasetId: datasetEditId, stage: datasetProvenanceForm.stage, description, by: datasetProvenanceForm.by.trim(), command: datasetProvenanceForm.command.trim(), artifacts, notes: datasetProvenanceForm.notes.trim() });
        setDatasetProvenanceForm(prev => ({ ...prev, description: '', command: '', artifacts: '', notes: '' }));
        setDatasetProvenanceEvents(result.dataset?.provenance || []);
        setDataFormNotice(L(`已记录 provenance 事件（共 ${result.dataset?.provenance?.length ?? 0} 条）。`, `Provenance event recorded (${result.dataset?.provenance?.length ?? 0} total).`)); refreshLibrary();
      });
      const exportDatasetNow = (formats) => runDataFormTask(async () => {
        if (!datasetEditId) return;
        const result = await callBridge('data.datasetExport', { datasetId: datasetEditId, formats });
        setDatasetExportFiles(result.files || []);
        setDataFormNotice(L(`数据集已导出：${(result.files || []).map(file => file.path).join(', ')}（字典 ${result.dictionaryCount ?? 0} 列，provenance ${result.provenanceCount ?? 0} 条）`, `Dataset exported: ${(result.files || []).map(file => file.path).join(', ')} (dictionary ${result.dictionaryCount ?? 0} columns, provenance ${result.provenanceCount ?? 0} events)`)); refreshLibrary();
      });
      const downloadDatasetExportFile = (file) => runDataFormTask(async () => {
        if (!datasetEditId || !file?.path) return;
        const result = await callBridge('data.datasetExportFile', { datasetId: datasetEditId, path: file.path });
        const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const filename = String(file.path).split('/').pop() || `dataset-export.${file.format === 'json' ? 'json' : 'md'}`;
        triggerDownload(filename, bytes, result.mime || 'application/octet-stream');
        setDataFormNotice(L(`已下载数据集导出文件：${filename}`, `Dataset export downloaded: ${filename}`));
      });
      const parseProtocolParameters = (text) => {
        const raw = String(text || '').trim(); if (!raw) return {};
        let parsed; try { parsed = JSON.parse(raw); } catch { throw new Error(L('协议参数必须是合法 JSON 对象，例如 {"temperature":"25C"}。', 'Protocol parameters must be a valid JSON object, e.g. {"temperature":"25C"}.')); }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(L('协议参数必须是 JSON 对象。', 'Protocol parameters must be a JSON object.'));
        return parsed;
      };
      const createProtocolFromForm = () => runDataFormTask(async () => {
        const title = protocolForm.title.trim(); if (!title) { setDataFormError(L('协议标题不能为空。', 'Protocol title is required.')); return; }
        const splitLines = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const result = await callBridge('data.protocolCreate', {
          title, projectId: protocolForm.projectId || undefined, designId: protocolForm.designId || undefined, status: protocolForm.status, objective: protocolForm.objective.trim(),
          hypothesis: protocolForm.hypothesis.trim(), steps: splitLines(protocolForm.steps), materials: splitLines(protocolForm.materials), parameters: parseProtocolParameters(protocolForm.parameters), notes: protocolForm.notes.trim(),
        });
        setProtocolForm(prev => ({ ...prev, title: '', objective: '', hypothesis: '', steps: '', materials: '', parameters: '', notes: '' }));
        setDataFormNotice(L(`已创建协议：${result.protocol.title}`, `Protocol created: ${result.protocol.title}`)); refreshLibrary();
      });
      const copyProtocolList = async () => {
        if (!visibleProtocolList.length) return;
        const sortText = protocolSortMode === 'status' ? L('按协议状态', 'By protocol status') : protocolSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('最近更新', 'Recently updated');
        const lines = [`# ${L('协议当前视图', 'Protocols — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleProtocolList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleProtocolList) {
          lines.push(`## ${item.title || L('未命名协议', 'Untitled protocol')}`, `${L('状态', 'Status')}: ${progressStatusLabel(item.status || 'draft')}`, `${L('版本', 'Version')}: v${item.version ?? 1}`, `${L('步骤数', 'Steps')}: ${item.stepsCount ?? 0}`, `${L('偏离数', 'Deviations')}: ${item.deviationCount ?? 0}`);
          if (item.objective) lines.push(`${L('目标', 'Objective')}: ${String(item.objective).slice(0, 1500)}`);
          if (item.hypothesis) lines.push(`${L('假设', 'Hypothesis')}: ${String(item.hypothesis).slice(0, 1500)}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'protocols-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的协议摘要。', 'Protocol summary copied.') : L('已下载当前视图的协议摘要。', 'Protocol summary downloaded.');
          setDataFormNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setDataFormNotice(message); showToast(message, 'error'); }
      };
      const createDesignFromForm = () => runDataFormTask(async () => {
        const title = designForm.title.trim(); if (!title) { setDataFormError(L('研究设计标题不能为空。', 'Design title is required.')); return; }
        const result = await callBridge('data.designCreate', {
          title, projectId: designForm.projectId || undefined, question: designForm.question.trim(), designType: designForm.designType.trim(), hypothesis: designForm.hypothesis.trim(),
          primaryOutcome: designForm.primaryOutcome.trim(), analysisPlan: designForm.analysisPlan.trim(),
        });
        setDesignForm(prev => ({ ...prev, title: '', question: '', designType: '', hypothesis: '', primaryOutcome: '', analysisPlan: '', projectId: '' }));
        setDataFormNotice(L(`已创建研究设计：${result.design.title}`, `Study design created: ${result.design.title}`)); refreshLibrary();
      });
      const copyDesignList = async () => {
        if (!visibleDesignList.length) return;
        const sortText = designSortMode === 'status' ? L('按设计状态', 'By design status') : designSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('最近更新', 'Recently updated');
        const lines = [`# ${L('研究设计当前视图', 'Study designs — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleDesignList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleDesignList) {
          lines.push(`## ${item.title || L('未命名研究设计', 'Untitled study design')}`, `${L('状态', 'Status')}: ${progressStatusLabel(item.status || 'draft')}`, `${L('设计类型', 'Design type')}: ${item.designType || '—'}`, `${L('完成度', 'Completion')}: ${item.percentComplete ?? 0}%`);
          if (item.question) lines.push(`${L('研究问题', 'Research question')}: ${String(item.question).slice(0, 1500)}`);
          if (item.hypothesis) lines.push(`${L('假设', 'Hypothesis')}: ${String(item.hypothesis).slice(0, 1500)}`);
          if (item.primaryOutcome) lines.push(`${L('主结局', 'Primary outcome')}: ${String(item.primaryOutcome).slice(0, 1000)}`);
          if (item.sampleSizePlan) lines.push(`${L('样本量计划', 'Sample size plan')}: ${String(item.sampleSizePlan).slice(0, 1000)}`);
          if (item.randomization) lines.push(`${L('随机化', 'Randomization')}: ${String(item.randomization).slice(0, 800)}`);
          if (item.blinding) lines.push(`${L('盲法', 'Blinding')}: ${String(item.blinding).slice(0, 800)}`);
          if (item.approvalId) lines.push(`${L('伦理批准号', 'Ethics approval ID')}: ${item.approvalId}`);
          if (item.approvalStatus) lines.push(`${L('伦理审批状态', 'Ethics approval status')}: ${item.approvalStatus}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'designs-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的研究设计摘要。', 'Study design summary copied.') : L('已下载当前视图的研究设计摘要。', 'Study design summary downloaded.');
          setDataFormNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setDataFormNotice(message); showToast(message, 'error'); }
      };
      const loadDesignIntoEdit = (design) => {
        if (!design) return;
        setDesignDetailId(design.id || '');
        setDesignEdit({
          title: design.title || '', projectId: design.projectId || '', question: design.question || '', designType: design.designType || '', hypothesis: design.hypothesis || '',
          primaryOutcome: design.primaryOutcome || '', secondaryOutcomes: (design.secondaryOutcomes || []).join('\n'), analysisPlan: design.analysisPlan || '',
          sampleSizePlan: design.sampleSizePlan || '', randomization: design.randomization || '', blinding: design.blinding || '', stoppingRules: design.stoppingRules || '',
          inclusionCriteria: (design.inclusionCriteria || []).join('\n'), exclusionCriteria: (design.exclusionCriteria || []).join('\n'), status: design.status || 'draft',
          approvalId: design.ethics?.approvalId || '', approvalStatus: design.ethics?.approvalStatus || '', consentProcedure: design.ethics?.consentProcedure || '',
          dataProtection: design.ethics?.dataProtection || '', risks: (design.ethics?.risks || []).join('\n'), mitigations: (design.ethics?.mitigations || []).join('\n'),
        });
        setDesignRegistration({ platform: design.registration?.platform || '', identifier: design.registration?.identifier || '', url: design.registration?.url || '' });
        setDesignHasRegistration(Boolean(design.registration && (design.registration.snapshotFile || design.registration.registeredAt)));
        setDataFormError(''); setDataFormNotice('');
      };
      const openDesignEditor = (designId) => runDataFormTask(async () => {
        const design = await callBridge('data.designGet', { designId });
        loadDesignIntoEdit(design);
      });
      const setDesignEditField = (key, value) => setDesignEdit(prev => ({ ...prev, [key]: value }));
      const setDesignRegistrationField = (key, value) => setDesignRegistration(prev => ({ ...prev, [key]: value }));
      const saveDesignEdit = () => runDataFormTask(async () => {
        if (!designDetailId) return;
        const title = designEdit.title.trim(); if (!title) { setDataFormError(L('研究设计标题不能为空。', 'Design title is required.')); return; }
        const splitLines = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const result = await callBridge('data.designUpdate', { designId: designDetailId, patch: {
          title, projectId: designEdit.projectId || '', question: designEdit.question.trim(), designType: designEdit.designType.trim(), hypothesis: designEdit.hypothesis.trim(),
          primaryOutcome: designEdit.primaryOutcome.trim(), secondaryOutcomes: splitLines(designEdit.secondaryOutcomes), analysisPlan: designEdit.analysisPlan,
          sampleSizePlan: designEdit.sampleSizePlan, randomization: designEdit.randomization.trim(), blinding: designEdit.blinding.trim(), stoppingRules: designEdit.stoppingRules.trim(),
          inclusionCriteria: splitLines(designEdit.inclusionCriteria), exclusionCriteria: splitLines(designEdit.exclusionCriteria), status: designEdit.status,
          ethics: { approvalId: designEdit.approvalId.trim(), approvalStatus: designEdit.approvalStatus.trim(), consentProcedure: designEdit.consentProcedure.trim(), dataProtection: designEdit.dataProtection.trim(), risks: splitLines(designEdit.risks), mitigations: splitLines(designEdit.mitigations) },
        } });
        loadDesignIntoEdit(result.design);
        setDataFormNotice(L(`研究设计已保存（完整度 ${result.design.completeness?.percent ?? 0}%）。`, `Design saved (completeness ${result.design.completeness?.percent ?? 0}%).`)); refreshLibrary();
      });
      const prepareProtocolFromDesign = () => {
        if (!designDetailId || !designEdit.title.trim()) { setDataFormError(L('请先保存研究设计并填写标题。', 'Save the study design and enter a title first.')); return; }
        const designNotes = [designEdit.designType ? `${L('设计类型', 'Design type')}: ${designEdit.designType}` : '', designEdit.primaryOutcome ? `${L('主结局', 'Primary outcome')}: ${designEdit.primaryOutcome}` : '', designEdit.secondaryOutcomes.trim() ? `${L('次要结局', 'Secondary outcomes')}: ${designEdit.secondaryOutcomes.trim()}` : '', designEdit.randomization.trim() ? `${L('随机化', 'Randomization')}: ${designEdit.randomization.trim()}` : '', designEdit.blinding.trim() ? `${L('盲法', 'Blinding')}: ${designEdit.blinding.trim()}` : '', designEdit.stoppingRules.trim() ? `${L('停止规则', 'Stopping rules')}: ${designEdit.stoppingRules.trim()}` : ''].filter(Boolean).join('\n');
        setProtocolForm(previous => ({ ...previous, title: previous.title.trim() ? previous.title : `${designEdit.title.trim()} · ${L('实验协议', 'Protocol')}`, projectId: previous.projectId || designEdit.projectId || '', designId: designDetailId, objective: previous.objective.trim() ? previous.objective : (designEdit.question || ''), hypothesis: previous.hypothesis.trim() ? previous.hypothesis : (designEdit.hypothesis || ''), steps: previous.steps.trim() ? previous.steps : (designEdit.analysisPlan || ''), notes: previous.notes.trim() ? previous.notes : designNotes }));
        setView('data');
        setDataFormNotice(L('已从研究设计预填协议：标题、项目、研究问题、假说、分析计划与设计约束已带入，请核对后创建。', 'Protocol prefilled from the study design: title, project, question, hypothesis, analysis plan and design constraints were carried over; review before creating.'));
        window.setTimeout(() => {
          const root = rootRef.current; if (!root || typeof root.querySelectorAll !== 'function') return;
          const targetLabel = L('数据与实验快速录入', 'Quick data & experiment entry');
          for (const node of root.querySelectorAll('section[aria-label], .rs-writing-workbench')) { if (node.getAttribute('aria-label') === targetLabel) { if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; } }
        }, 180);
      };
      const preregisterDesignNow = () => runDataFormTask(async () => {
        if (!designDetailId) return;
        const result = await callBridge('data.designPreregister', { designId: designDetailId, platform: designRegistration.platform.trim(), identifier: designRegistration.identifier.trim(), url: designRegistration.url.trim() });
        loadDesignIntoEdit(result.design);
        setDataFormNotice(L(`已生成本地预注册快照：${result.registration?.snapshotMarkdown || ''}`, `Local pre-registration snapshot created: ${result.registration?.snapshotMarkdown || ''}`)); refreshLibrary();
      });
      const downloadDesignSnapshot = (kind) => runDataFormTask(async () => {
        if (!designDetailId) return;
        const result = await callBridge('data.designSnapshotRead', { designId: designDetailId, kind });
        const filename = String(result.path || '').split('/').pop() || `preregistration.${kind === 'json' ? 'json' : 'md'}`;
        triggerDownload(filename, result.text || '', kind === 'json' ? 'application/json' : 'text/markdown;charset=utf-8');
        setDataFormNotice(L(`已下载预注册快照：${filename}`, `Preregistration snapshot downloaded: ${filename}`));
      });
      const addExperimentFromForm = () => runDataFormTask(async () => {
        const title = experimentForm.title.trim(); if (!title) { setDataFormError(L('实验标题不能为空。', 'Experiment title is required.')); return; }
        const result = await callBridge('data.experimentAdd', {
          title, projectId: experimentForm.projectId || undefined, hypothesis: experimentForm.hypothesis.trim(),
          design: experimentForm.design.trim(), status: experimentForm.status,
          variables: experimentForm.variables.split(/\r?\n/).map(line => line.trim()).filter(Boolean), metrics: experimentForm.metrics.split(/\r?\n/).map(line => line.trim()).filter(Boolean),
        });
        setExperimentForm(prev => ({ ...prev, title: '', hypothesis: '', design: '', variables: '', metrics: '' }));
        setDataFormNotice(L(`已记录实验：${result.title}`, `Experiment recorded: ${result.title}`)); refreshLibrary();
      });
      const runWritingAuxTask = async (operation) => {
        if (writingAuxBusy) return;
        setWritingAuxBusy(true); setWritingAuxError(''); setWritingAuxNotice('');
        try { await operation(); } catch (error) { setWritingAuxError(error.message || String(error)); } finally { setWritingAuxBusy(false); }
      };
      const setSubmissionField = (key, value) => setSubmissionForm(prev => ({ ...prev, [key]: value }));
      const setProposalField = (key, value) => setProposalForm(prev => ({ ...prev, [key]: value }));
      const setReportField = (key, value) => setReportForm(prev => ({ ...prev, [key]: value }));
      const createSubmissionFromForm = () => runWritingAuxTask(async () => {
        const title = submissionForm.title.trim(); if (!title) { setWritingAuxError(L('投稿标题不能为空。', 'Submission title is required.')); return; }
        const result = await callBridge('writing.submissionCreate', { title, venue: submissionForm.venue.trim(), manuscriptId: submissionForm.manuscriptId || undefined, guideline: submissionForm.guideline, status: submissionForm.status, deadline: submissionForm.deadline.trim(), notes: submissionForm.notes.trim() });
        setSubmissionForm(prev => ({ ...prev, title: '', venue: '', deadline: '', notes: '' }));
        setWritingAuxNotice(L(`已创建投稿记录：${result.submission.title}（清单 ${result.submission.checklist?.length || 0} 项）`, `Submission created: ${result.submission.title} (${result.submission.checklist?.length || 0} checklist items)`)); refreshLibrary();
      });
      const copySubmissionList = async () => {
        if (!submissionList.length) return;
        const sortText = submissionSortMode === 'deadline' ? L('截止日期近到远', 'Due soonest') : submissionSortMode === 'status' ? L('按投稿状态', 'By status') : submissionSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('默认顺序', 'Default order');
        const lines = [`# ${L('投稿记录当前视图', 'Submission records — current view')}`, '', `${L('记录数量', 'Records')}: ${submissionList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of submissionList) {
          lines.push(`## ${item.title || L('未命名投稿', 'Untitled submission')}`);
          lines.push(`${L('期刊/会议', 'Venue')}: ${item.venue || '—'}`, `${L('状态', 'Status')}: ${submissionStatusLabel(item.status || 'preparing')}`, `${L('截止日期', 'Deadline')}: ${item.deadline || '—'}`, `${L('报告规范', 'Guideline')}: ${item.guideline || '—'}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'submissions-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的投稿记录摘要。', 'Submission record summary copied.') : L('已下载当前视图的投稿记录摘要。', 'Submission record summary downloaded.');
          setWritingAuxNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setWritingAuxNotice(message); showToast(message, 'error'); }
      };
      const openSubmissionDetail = (submissionId) => runWritingAuxTask(async () => {
        const result = await callBridge('writing.submissionGet', { submissionId });
        setSubmissionDetail(result); setReviewerEditingId(''); setReviewerReply(''); setReviewerForm({ reviewer: '', comment: '', response: '' });
      });
      const updateSubmissionStatus = (status) => runWritingAuxTask(async () => {
        if (!submissionDetail) return;
        const result = await callBridge('writing.submissionUpdate', { submissionId: submissionDetail.id, patch: { status } });
        setSubmissionDetail(result.submission); setWritingAuxNotice(L(`投稿状态已更新：${submissionStatusLabel(status)}`, `Submission status updated: ${submissionStatusLabel(status)}`)); refreshLibrary();
      });
      const toggleChecklistItem = (item) => runWritingAuxTask(async () => {
        if (!submissionDetail) return;
        const result = await callBridge('writing.submissionChecklistSet', { submissionId: submissionDetail.id, itemId: item.id, status: item.status === 'done' ? 'todo' : 'done' });
        setSubmissionDetail(result.submission); refreshLibrary();
      });
      const setSubmissionChecklistField = (key, value) => setSubmissionChecklistForm(prev => ({ ...prev, [key]: value }));
      const addSubmissionChecklistItem = () => runWritingAuxTask(async () => {
        if (!submissionDetail) return;
        const label = submissionChecklistForm.label.trim(); if (!label) { setWritingAuxError(L('清单项标签不能为空。', 'Checklist label is required.')); return; }
        const result = await callBridge('writing.submissionChecklistSet', { submissionId: submissionDetail.id, label, status: 'todo', owner: submissionChecklistForm.owner.trim(), notes: submissionChecklistForm.notes.trim() });
        setSubmissionDetail(result.submission); setSubmissionChecklistForm({ label: '', owner: '', notes: '' });
        setWritingAuxNotice(L('已添加投稿清单项。', 'Submission checklist item added.')); refreshLibrary();
      });
      const setReviewerField = (key, value) => setReviewerForm(prev => ({ ...prev, [key]: value }));
      const saveReviewerComment = () => runWritingAuxTask(async () => {
        if (!submissionDetail) return;
        if (reviewerEditingId) {
          const result = await callBridge('writing.submissionReviewerUpdate', { submissionId: submissionDetail.id, commentId: reviewerEditingId, patch: { response: reviewerReply, status: reviewerReply.trim() ? 'responded' : 'open' } });
          setSubmissionDetail(result.submission); setReviewerEditingId(''); setReviewerReply('');
          setWritingAuxNotice(L('审稿回复已更新。', 'Reviewer response updated.')); refreshLibrary(); return;
        }
        const comment = reviewerForm.comment.trim(); if (!comment) { setWritingAuxError(L('审稿意见不能为空。', 'Reviewer comment is required.')); return; }
        const result = await callBridge('writing.submissionReviewerAdd', { submissionId: submissionDetail.id, reviewer: reviewerForm.reviewer.trim(), comment, response: reviewerForm.response.trim(), round: 1 });
        setSubmissionDetail(result.submission); setReviewerForm({ reviewer: '', comment: '', response: '' });
        setWritingAuxNotice(L('审稿意见已保存。', 'Reviewer comment saved.')); refreshLibrary();
      });
      const startReviewerEdit = (comment) => {
        setReviewerEditingId(comment.id); setReviewerReply(comment.response || ''); setWritingAuxError(''); setWritingAuxNotice('');
      };
      const buildSubmissionPackageNow = () => runWritingAuxTask(async () => {
        if (!submissionDetail) return;
        const result = await callBridge('writing.submissionPackage', { submissionId: submissionDetail.id });
        setSubmissionDetail(prev => prev ? { ...prev, packages: [...(prev.packages || []), { id: result.id, archive: result.archive, bytes: result.bytes, entries: result.entries, createdAt: result.createdAt }] } : prev);
        setWritingAuxNotice(L(`投稿包已生成：${result.archive}`, `Submission package built: ${result.archive}`)); refreshLibrary();
      });
      const downloadSubmissionPackage = (pkg) => runWritingAuxTask(async () => {
        if (!submissionDetail || !pkg?.archive) return;
        const result = await callBridge('writing.submissionPackageFile', { submissionId: submissionDetail.id, path: pkg.archive });
        const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const filename = String(pkg.archive).split('/').pop() || 'submission-package.zip';
        triggerDownload(filename, bytes, result.mime || 'application/zip');
        setWritingAuxNotice(L(`已下载投稿包：${filename}`, `Submission package downloaded: ${filename}`));
      });
      const createProposalFromForm = () => runWritingAuxTask(async () => {
        const title = proposalForm.title.trim(); if (!title) { setWritingAuxError(L('申报书标题不能为空。', 'Proposal title is required.')); return; }
        const result = await callBridge('writing.proposalCreate', { title, type: proposalForm.type, status: proposalForm.status, funder: proposalForm.funder.trim(), deadline: proposalForm.deadline.trim(), summary: proposalForm.summary.trim(), projectId: proposalForm.projectId || undefined });
        setProposalForm(prev => ({ ...prev, title: '', funder: '', deadline: '', summary: '' }));
        setWritingAuxNotice(L(`已创建申报书：${result.proposal.title}（默认章节 ${result.proposal.sections?.length || 0} 节）`, `Proposal created: ${result.proposal.title} (${result.proposal.sections?.length || 0} default sections)`)); refreshLibrary();
      });
      const copyProposalList = async () => {
        if (!visibleProposalList.length) return;
        const sortText = proposalSortMode === 'deadline' ? L('截止日期近到远', 'Due soonest') : proposalSortMode === 'status' ? L('按申报状态', 'By status') : proposalSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('默认顺序', 'Default order');
        const lines = [`# ${L('申报书当前视图', 'Proposals — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleProposalList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleProposalList) {
          lines.push(`## ${item.title || L('未命名申报书', 'Untitled proposal')}`, `${L('申报类型', 'Proposal type')}: ${proposalTypeLabel(item.type || 'grant')}`, `${L('状态', 'Status')}: ${proposalStatusLabel(item.status || 'draft')}`, `${L('资助方', 'Funder')}: ${item.funder || '—'}`, `${L('截止日期', 'Deadline')}: ${item.deadline || '—'}`, `${L('章节数', 'Sections')}: ${item.sectionCount ?? 0}`, `${L('词数', 'Words')}: ${item.wordCount ?? 0}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'proposals-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的申报书摘要。', 'Proposal summary copied.') : L('已下载当前视图的申报书摘要。', 'Proposal summary downloaded.');
          setWritingAuxNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setWritingAuxNotice(message); showToast(message, 'error'); }
      };
      const openReportDetail = (reportId) => runWritingAuxTask(async () => {
        const result = await callBridge('writing.reportGet', { reportId });
        setReportDetail(result);
      });
      const loadProposalIntoDraft = (proposal) => {
        if (!proposal) return;
        setProposalDetail(proposal);
        setProposalExportFiles([]);
        setProposalMeta({ title: proposal.title || '', funder: proposal.funder || '', deadline: proposal.deadline || '', status: proposal.status || 'draft', summary: proposal.summary || '', projectId: proposal.projectId || '' });
        const first = (proposal.sections || [])[0];
        setProposalSectionId(first ? first.id : ''); setProposalSectionTitle(first ? first.title : ''); setProposalSectionContent(first ? first.content : '');
        setProposalPreflight(null);
      };
      const openProposalDetail = (proposalId) => runWritingAuxTask(async () => {
        const result = await callBridge('writing.proposalGet', { proposalId });
        loadProposalIntoDraft(result.proposal);
      });
      const setProposalMetaField = (key, value) => setProposalMeta(prev => ({ ...prev, [key]: value }));
      const saveProposalMeta = () => runWritingAuxTask(async () => {
        if (!proposalDetail) return;
        const title = proposalMeta.title.trim(); if (!title) { setWritingAuxError(L('申报书标题不能为空。', 'Proposal title is required.')); return; }
        const result = await callBridge('writing.proposalUpdate', { proposalId: proposalDetail.id, patch: { title, funder: proposalMeta.funder.trim(), deadline: proposalMeta.deadline.trim(), status: proposalMeta.status, summary: proposalMeta.summary, projectId: proposalMeta.projectId || '' } });
        setProposalDetail(result.proposal); setProposalMeta({ title: result.proposal.title || '', funder: result.proposal.funder || '', deadline: result.proposal.deadline || '', status: result.proposal.status || 'draft', summary: result.proposal.summary || '', projectId: result.proposal.projectId || '' });
        setProposalPreflight(null); setWritingAuxNotice(L('申报书元数据已保存。', 'Proposal metadata saved.')); refreshLibrary();
      });
      const editProposalSection = (section) => { setProposalSectionId(section.id || ''); setProposalSectionTitle(section.title || ''); setProposalSectionContent(section.content || ''); setWritingAuxError(''); setWritingAuxNotice(''); };
      const startNewProposalSection = () => { setProposalSectionId(''); setProposalSectionTitle(''); setProposalSectionContent(''); setWritingAuxError(''); setWritingAuxNotice(''); };
      const saveProposalSection = () => runWritingAuxTask(async () => {
        if (!proposalDetail) return;
        const title = proposalSectionTitle.trim(); if (!title) { setWritingAuxError(L('申报书章节标题不能为空。', 'Proposal section title is required.')); return; }
        const result = await callBridge('writing.proposalSectionSave', { proposalId: proposalDetail.id, ...(proposalSectionId ? { sectionId: proposalSectionId } : {}), title, content: proposalSectionContent });
        setProposalDetail(result.proposal);
        if (result.section) { setProposalSectionId(result.section.id); setProposalSectionTitle(result.section.title); setProposalSectionContent(result.section.content); }
        setProposalPreflight(null); setWritingAuxNotice(L('申报书章节已保存。', 'Proposal section saved.')); refreshLibrary();
      });
      const deleteProposalSectionNow = () => runWritingAuxTask(async () => {
        if (!proposalDetail || !proposalSectionId) return;
        if (typeof window.confirm === 'function' && !window.confirm(L('确定删除当前申报书章节吗？', 'Delete the current proposal section?'))) return;
        const result = await callBridge('writing.proposalSectionDelete', { proposalId: proposalDetail.id, sectionId: proposalSectionId });
        setProposalDetail(result.proposal);
        const first = (result.proposal.sections || [])[0];
        setProposalSectionId(first ? first.id : ''); setProposalSectionTitle(first ? first.title : ''); setProposalSectionContent(first ? first.content : '');
        setProposalPreflight(null); setWritingAuxNotice(L(`已删除申报书章节：${result.removed?.title || ''}`, `Proposal section deleted: ${result.removed?.title || ''}`)); refreshLibrary();
      });
      const checkProposal = () => runWritingAuxTask(async () => {
        if (!proposalDetail) return;
        const result = await callBridge('writing.proposalPreflight', { proposalId: proposalDetail.id });
        setProposalPreflight(result);
        setWritingAuxNotice(result.ready ? L(`申报书预检通过，共 ${result.issueCount} 条提示。`, `Proposal preflight passed with ${result.issueCount} notes.`) : L(`申报书预检发现 ${result.issueCount} 条问题。`, `Proposal preflight found ${result.issueCount} issues.`));
      });
      const exportProposalFromEditor = (format) => runWritingAuxTask(async () => {
        if (!proposalDetail) return;
        const result = await callBridge('writing.proposalExport', { proposalId: proposalDetail.id, format });
        setProposalExportFiles(previous => [{ format: result.format, path: result.path, bytes: result.bytes }, ...previous.filter(file => file.path !== result.path)].slice(0, 6));
        setWritingAuxNotice(L(`已导出申报书：${result.path}`, `Proposal exported: ${result.path}`)); refreshLibrary();
      });
      const downloadProposalExportFile = (file) => runWritingAuxTask(async () => {
        if (!proposalDetail || !file?.path) return;
        const result = await callBridge('writing.proposalExportFile', { proposalId: proposalDetail.id, path: file.path });
        const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const filename = String(file.path).split('/').pop() || `proposal.${file.format === 'docx' ? 'docx' : 'md'}`;
        triggerDownload(filename, bytes, result.mime || 'application/octet-stream');
        setWritingAuxNotice(L(`已下载申报书导出文件：${filename}`, `Proposal export downloaded: ${filename}`));
      });
      const reportTemplates = {
        weekly: { title: '', highlights: '本周完成的关键阅读/实验/写作\n需要导师或合作者决定的问题', nextSteps: '完成下周主实验\n整理阶段性结果并更新手稿', notes: '请根据本周真实记录修改模板内容。' },
        group_meeting: { title: '', highlights: '研究问题与当前假设\n本期主要结果或进展', nextSteps: '需要讨论的方案选择\n下一步实验或分析计划', notes: '组会讨论用；请核对数据与引用。' },
        poster: { title: '', highlights: '核心问题与动机\n方法亮点\n主要发现', nextSteps: '准备高清图、二维码与备用讲解', notes: '海报提纲模板；请按会议尺寸排版。' },
        slides: { title: '', highlights: '研究问题\n方法\n主要结果\n结论与局限', nextSteps: '准备现场演示或备用页', notes: '幻灯片提纲模板；请核对每页引用。' },
        defense: { title: '', highlights: '研究背景与问题\n主要贡献\n关键证据', nextSteps: '预演答辩委员会可能追问的问题', notes: '答辩提纲模板；请按学校要求调整。' },
      };
      const applyReportTemplate = (kind) => {
        const template = reportTemplates[kind]; if (!template) return;
        setReportForm(prev => ({ ...prev, ...template, kind }));
        setWritingAuxError(''); setWritingAuxNotice(L('已填入报告模板，可按真实记录修改后生成。', 'Report template loaded; edit with real records before generating.'));
      };
      const generateReportFromForm = () => runWritingAuxTask(async () => {
        const splitLines = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const days = reportForm.days.trim() === '' ? undefined : Number(reportForm.days);
        if (days !== undefined && (!Number.isInteger(days) || days < 1)) { setWritingAuxError(L('报告周期必须是正整数天数。', 'Report period must be a positive integer number of days.')); return; }
        const result = await callBridge('writing.reportGenerate', { kind: reportForm.kind, title: reportForm.title.trim() || undefined, projectId: reportForm.projectId || undefined, days, highlights: splitLines(reportForm.highlights), nextSteps: splitLines(reportForm.nextSteps), notes: reportForm.notes.trim() });
        setReportForm(prev => ({ ...prev, title: '', highlights: '', nextSteps: '', notes: '' }));
        setWritingAuxNotice(L(`已生成报告：${result.markdownFile}`, `Report generated: ${result.markdownFile}`)); refreshLibrary();
      });
      const copyReportList = async () => {
        if (!visibleReportList.length) return;
        const sortText = reportSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : reportSortMode === 'kind' ? L('按报告类型', 'By report kind') : L('最近创建', 'Recently created');
        const lines = [`# ${L('报告当前视图', 'Reports — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleReportList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleReportList) {
          lines.push(`## ${item.title || L('未命名报告', 'Untitled report')}`, `${L('报告类型', 'Report kind')}: ${reportKindLabel(item.kind || 'report')}`);
          if (item.periodLabel) lines.push(`${L('周期', 'Period')}: ${item.periodLabel}`);
          if (item.createdAt) lines.push(`${L('创建时间', 'Created')}: ${item.createdAt}`);
          if (item.markdownFile) lines.push(`${L('Markdown 文件', 'Markdown file')}: ${item.markdownFile}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'reports-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的报告摘要。', 'Report summary copied.') : L('已下载当前视图的报告摘要。', 'Report summary downloaded.');
          setWritingAuxNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setWritingAuxNotice(message); showToast(message, 'error'); }
      };
      const openProtocolEditor = (protocol) => {
        setProtocolEditId(protocol.id || '');
        setProtocolEdit({ title: protocol.title || '', status: protocol.status || 'draft', objective: protocol.objective || '', hypothesis: protocol.hypothesis || '', materials: (protocol.materials || []).join('\n'), steps: (protocol.steps || []).join('\n'), designId: protocol.designId || '', parameters: protocol.parameters && Object.keys(protocol.parameters).length ? JSON.stringify(protocol.parameters, null, 2) : '', notes: protocol.notes || '' });
        setProtocolDeviations(protocol.deviations || []); setProtocolRevisions(protocol.revisions || []);
        setProtocolExportFiles([]);
        setDeviationForm({ description: '', reason: '', impact: '', action: '', recordedBy: '' }); setDataFormError(''); setDataFormNotice('');
      };
      const setProtocolEditField = (key, value) => setProtocolEdit(prev => ({ ...prev, [key]: value }));
      const setDeviationField = (key, value) => setDeviationForm(prev => ({ ...prev, [key]: value }));
      const saveProtocolEdit = () => runDataFormTask(async () => {
        if (!protocolEditId) return;
        const title = protocolEdit.title.trim(); if (!title) { setDataFormError(L('协议标题不能为空。', 'Protocol title is required.')); return; }
        const splitLines = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const result = await callBridge('data.protocolUpdate', { protocolId: protocolEditId, patch: { title, status: protocolEdit.status, objective: protocolEdit.objective.trim(), hypothesis: protocolEdit.hypothesis.trim(), materials: splitLines(protocolEdit.materials), steps: splitLines(protocolEdit.steps), designId: protocolEdit.designId, parameters: parseProtocolParameters(protocolEdit.parameters), notes: protocolEdit.notes.trim() } });
        const protocol = result.protocol;
        setProtocolEdit({ title: protocol.title || '', status: protocol.status || 'draft', objective: protocol.objective || '', hypothesis: protocol.hypothesis || '', materials: (protocol.materials || []).join('\n'), steps: (protocol.steps || []).join('\n'), designId: protocol.designId || '', parameters: protocol.parameters && Object.keys(protocol.parameters).length ? JSON.stringify(protocol.parameters, null, 2) : '', notes: protocol.notes || '' });
        setProtocolDeviations(protocol.deviations || []); setProtocolRevisions(protocol.revisions || []);
        setDataFormNotice(L(`协议已保存，新版本 v${protocol.version ?? '?'}。`, `Protocol saved as version v${protocol.version ?? '?'}.`)); refreshLibrary();
      });
      const createExperimentFromProtocol = () => runDataFormTask(async () => {
        if (!protocolEditId) return;
        const steps = protocolEdit.steps.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const design = [protocolEdit.objective.trim(), steps.length ? `${L('协议步骤', 'Protocol steps')}:\n${steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}` : ''].filter(Boolean).join('\n\n');
        const projectId = (protocolList.find(item => item.id === protocolEditId) || {}).projectId;
        const result = await callBridge('data.experimentAdd', { title: `${protocolEdit.title} · ${L('实验', 'Experiment')}`, projectId: projectId || undefined, hypothesis: protocolEdit.hypothesis.trim(), design, status: 'planned', variables: [], metrics: [] });
        openExperimentEditor(result);
        setDataFormNotice(L(`已基于协议创建实验：${result.title}`, `Created experiment from protocol: ${result.title}`)); refreshLibrary();
      });
      const addProtocolDeviationNow = () => runDataFormTask(async () => {
        if (!protocolEditId) return;
        const description = deviationForm.description.trim(); if (!description) { setDataFormError(L('偏离描述不能为空。', 'Deviation description is required.')); return; }
        const result = await callBridge('data.protocolDeviationAdd', { protocolId: protocolEditId, description, reason: deviationForm.reason.trim(), impact: deviationForm.impact.trim(), action: deviationForm.action.trim(), recordedBy: deviationForm.recordedBy.trim() });
        setDeviationForm(prev => ({ ...prev, description: '', reason: '', impact: '', action: '' }));
        try { const full = await callBridge('data.protocolGet', { protocolId: protocolEditId }); const protocol = full.protocol || {}; setProtocolDeviations(protocol.deviations || []); setProtocolRevisions(protocol.revisions || []); } catch { setProtocolDeviations(prev => [...prev, result.deviation]); }
        setDataFormNotice(L(`已记录协议偏离，共 ${result.total} 条。`, `Protocol deviation recorded; total ${result.total}.`)); refreshLibrary();
      });
      const exportProtocolNow = (format) => runDataFormTask(async () => {
        if (!protocolEditId) return;
        const result = await callBridge('data.protocolExport', { protocolId: protocolEditId, format });
        setProtocolExportFiles(previous => [{ format: result.format, path: result.path, bytes: result.bytes, version: result.version }, ...previous.filter(file => file.path !== result.path)].slice(0, 6));
        setDataFormNotice(L(`协议已导出：${result.path}`, `Protocol exported: ${result.path}`)); refreshLibrary();
      });
      const downloadProtocolExportFile = (file) => runDataFormTask(async () => {
        if (!protocolEditId || !file?.path) return;
        const result = await callBridge('data.protocolExportFile', { protocolId: protocolEditId, path: file.path });
        const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const filename = String(file.path).split('/').pop() || `protocol-${file.version || ''}.${file.format === 'json' ? 'json' : 'md'}`;
        triggerDownload(filename, bytes, result.mime || 'application/octet-stream');
        setDataFormNotice(L(`已下载协议导出文件：${filename}`, `Protocol export downloaded: ${filename}`));
      });
      const openExperimentEditor = (experiment) => {
        setExperimentEditId(experiment.id || '');
        setExperimentEditProjectId(experiment.projectId || '');
        setExperimentEdit({ title: experiment.title || '', status: experiment.status || 'planned', hypothesis: experiment.hypothesis || '', design: experiment.design || '', results: experiment.results || '', conclusion: experiment.conclusion || '', variables: (experiment.variables || []).join('\n'), metrics: (experiment.metrics || []).join('\n') });
        setDataFormError(''); setDataFormNotice('');
      };
      const setExperimentEditField = (key, value) => setExperimentEdit(prev => ({ ...prev, [key]: value }));
      const saveExperimentEdit = () => runDataFormTask(async () => {
        if (!experimentEditId) return;
        const title = experimentEdit.title.trim(); if (!title) { setDataFormError(L('实验标题不能为空。', 'Experiment title is required.')); return; }
        const result = await callBridge('data.experimentUpdate', { experimentId: experimentEditId, patch: { title, status: experimentEdit.status, hypothesis: experimentEdit.hypothesis.trim(), design: experimentEdit.design.trim(), results: experimentEdit.results.trim(), conclusion: experimentEdit.conclusion.trim(), variables: experimentEdit.variables.split(/\r?\n/).map(line => line.trim()).filter(Boolean), metrics: experimentEdit.metrics.split(/\r?\n/).map(line => line.trim()).filter(Boolean) } });
        setExperimentEdit({ title: result.title || '', status: result.status || 'planned', hypothesis: result.hypothesis || '', design: result.design || '', results: result.results || '', conclusion: result.conclusion || '', variables: (result.variables || []).join('\n'), metrics: (result.metrics || []).join('\n') });
        setDataFormNotice(L('实验记录已更新。', 'Experiment record updated.')); refreshLibrary();
      });
      const saveExperimentConclusionAsClaim = () => runDataFormTask(async () => {
        if (!experimentEditId) return;
        const conclusion = experimentEdit.conclusion.trim();
        if (conclusion.length < 4) { setDataFormError(L('请先填写至少 4 个字符的实验结论。', 'Enter an experiment conclusion of at least 4 characters first.')); return; }
        const result = await callBridge('workspace.claimAdd', { text: conclusion.slice(0, 5000), status: 'hypothesis', confidence: 3, ...(experimentEditProjectId ? { projectId: experimentEditProjectId } : {}) });
        const message = L(`已将实验结论保存为待检验主张：${clip(result.text || conclusion, 120)}`, `Experiment conclusion saved as a claim to test: ${clip(result.text || conclusion, 120)}`);
        setDataFormNotice(message); showToast(message); refreshLibrary();
      });
      const setReproductionField = (key, value) => setReproductionForm(prev => ({ ...prev, [key]: value }));
      const setReproductionEditField = (key, value) => setReproductionEdit(prev => ({ ...prev, [key]: value }));
      const setReproductionRunField = (key, value) => setReproductionRunForm(prev => ({ ...prev, [key]: value }));
      const setReproductionCompareField = (key, value) => setReproductionCompareForm(prev => ({ ...prev, [key]: value }));
      const parseMetricsJson = (text) => {
        const raw = String(text || '').trim(); if (!raw) return {};
        let parsed; try { parsed = JSON.parse(raw); } catch { throw new Error(L('指标必须是合法 JSON 对象，例如 {"accuracy":0.91}。', 'Metrics must be valid JSON object, e.g. {"accuracy":0.91}.')); }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(L('指标 JSON 必须是非空对象。', 'Metrics JSON must be an object.'));
        return parsed;
      };
      const parseSeedsText = (text) => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => /^-?\d+(\.\d+)?$/.test(line) ? Number(line) : line);
      const loadReproductionIntoEdit = (project) => {
        setReproductionEditId(project.id || '');
        setReproductionEdit({ title: project.title || '', status: project.status || 'planning', codeUrl: project.codeUrl || '', dataUrl: project.dataUrl || '', notes: project.notes || '', reportedMetrics: project.reportedMetrics && Object.keys(project.reportedMetrics).length ? JSON.stringify(project.reportedMetrics, null, 2) : '', environment: project.environment && Object.keys(project.environment).length ? JSON.stringify(project.environment, null, 2) : '', seeds: (project.seeds || []).join('\n') });
        setReproductionRuns(project.runs || []); setReproductionComparisons(project.comparisons || []);
        setReproductionPackage(null);
        setDataFormError(''); setDataFormNotice('');
      };
      const createReproductionFromForm = () => runDataFormTask(async () => {
        const title = reproductionForm.title.trim(); if (!title) { setDataFormError(L('复现项目标题不能为空。', 'Reproduction title is required.')); return; }
        const paper = paperList.find(item => item.id === reproductionForm.paperId);
        const result = await callBridge('data.reproductionAdd', { title, paperId: reproductionForm.paperId || undefined, paperTitle: paper?.title || '', paperUrl: paper?.url || '', projectId: reproductionForm.projectId || undefined, status: reproductionForm.status, codeUrl: reproductionForm.codeUrl.trim(), dataUrl: reproductionForm.dataUrl.trim(), notes: reproductionForm.notes.trim(), reportedMetrics: parseMetricsJson(reproductionForm.reportedMetrics), environment: reproductionForm.environment.trim() ? parseMetricsJson(reproductionForm.environment) : undefined, seeds: parseSeedsText(reproductionForm.seeds) });
        setReproductionForm(prev => ({ ...prev, title: '', codeUrl: '', dataUrl: '', notes: '', reportedMetrics: '', environment: '', seeds: '' }));
        setDataFormNotice(L(`已创建复现项目：${result.reproduction?.title || title}（${result.dir || ''}）`, `Reproduction project created: ${result.reproduction?.title || title} (${result.dir || ''})`)); refreshLibrary();
      });
      const copyReproductionList = async () => {
        if (!visibleReproList.length) return;
        const sortText = reproSortMode === 'status' ? L('按复现状态', 'By reproduction status') : reproSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('最近更新', 'Recently updated');
        const lines = [`# ${L('复现实验当前视图', 'Reproductions — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleReproList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleReproList) {
          lines.push(`## ${item.title || L('未命名复现项目', 'Untitled reproduction')}`, `${L('状态', 'Status')}: ${progressStatusLabel(item.status || 'planning')}`, `${L('运行次数', 'Runs')}: ${item.runCount ?? 0}`, `${L('对照次数', 'Comparisons')}: ${item.comparisonCount ?? 0}`);
          if (item.lastVerdict) lines.push(`${L('最近判定', 'Last verdict')}: ${item.lastVerdict}`);
          if (item.paperTitle) lines.push(`${L('来源论文', 'Source paper')}: ${item.paperTitle}`);
          if (item.codeUrl) lines.push(`${L('代码仓库', 'Code repository')}: ${item.codeUrl}`);
          if (item.dataUrl) lines.push(`${L('数据/模型', 'Data/model')}: ${item.dataUrl}`);
          if (item.notes) lines.push(`${L('备注', 'Notes')}: ${String(item.notes).slice(0, 1500)}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'reproductions-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的复现实验摘要。', 'Reproduction summary copied.') : L('已下载当前视图的复现实验摘要。', 'Reproduction summary downloaded.');
          setDataFormNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setDataFormNotice(message); showToast(message, 'error'); }
      };
      const openReproductionEditor = (item) => runDataFormTask(async () => {
        const project = await callBridge('data.reproductionGet', { reproId: item.id });
        loadReproductionIntoEdit(project);
      });
      const saveReproductionEdit = () => runDataFormTask(async () => {
        if (!reproductionEditId) return;
        const title = reproductionEdit.title.trim(); if (!title) { setDataFormError(L('复现项目标题不能为空。', 'Reproduction title is required.')); return; }
        const result = await callBridge('data.reproductionUpdate', { reproId: reproductionEditId, patch: { title, status: reproductionEdit.status, codeUrl: reproductionEdit.codeUrl.trim(), dataUrl: reproductionEdit.dataUrl.trim(), notes: reproductionEdit.notes.trim(), reportedMetrics: parseMetricsJson(reproductionEdit.reportedMetrics), environment: parseMetricsJson(reproductionEdit.environment), seeds: parseSeedsText(reproductionEdit.seeds) } });
        const project = result.reproduction || {};
        loadReproductionIntoEdit(project);
        setDataFormNotice(L('复现项目已更新。', 'Reproduction project updated.')); refreshLibrary();
      });
      const runReproductionNow = () => runDataFormTask(async () => {
        if (!reproductionEditId) return;
        const command = reproductionRunForm.command.trim(); if (!command) { setDataFormError(L('运行命令不能为空。', 'Run command is required.')); return; }
        const timeoutMs = Number(reproductionRunForm.timeoutMs); if (!Number.isInteger(timeoutMs) || timeoutMs < 100) { setDataFormError(L('超时必须是至少 100ms 的整数。', 'Timeout must be an integer of at least 100ms.')); return; }
        const splitLines = text => String(text || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const result = await callBridge('data.reproductionRun', { reproId: reproductionEditId, command, args: splitLines(reproductionRunForm.args), timeoutMs, label: reproductionRunForm.label.trim(), note: reproductionRunForm.note.trim(), metrics: parseMetricsJson(reproductionRunForm.metrics) });
        setReproductionRuns(prev => [...prev, result.run]);
        const run = result.run || {};
        const outcome = run.spawnError ? L(`启动失败：${run.spawnError}`, `spawn failed: ${run.spawnError}`) : run.timedOut ? L('运行超时', 'timed out') : L(`退出码 ${run.exitCode}`, `exit code ${run.exitCode}`);
        setDataFormNotice(L(`复现运行完成：${outcome}，耗时 ${Math.round((run.durationMs || 0) / 1000)} 秒。`, `Reproduction run finished: ${outcome}, ${Math.round((run.durationMs || 0) / 1000)}s.`)); refreshLibrary();
      });
      const compareReproductionNow = () => runDataFormTask(async () => {
        if (!reproductionEditId) return;
        const tolerancePct = Number(reproductionCompareForm.tolerancePct); if (!Number.isInteger(tolerancePct) || tolerancePct < 0) { setDataFormError(L('比较容差必须是非负整数百分比。', 'Tolerance must be a non-negative integer percent.')); return; }
        const result = await callBridge('data.reproductionCompare', { reproId: reproductionEditId, ...(reproductionCompareForm.runId ? { runId: reproductionCompareForm.runId } : {}), tolerancePct });
        setReproductionComparisons(prev => [...prev, result.comparison]);
        setDataFormNotice(L(`复现比较完成：${result.comparison?.verdict || '已完成'}（匹配 ${result.comparison?.matched ?? 0}，可比 ${result.comparison?.comparable ?? 0}）。`, `Reproduction comparison finished: ${result.comparison?.verdict || 'done'} (matched ${result.comparison?.matched ?? 0}, comparable ${result.comparison?.comparable ?? 0}).`)); refreshLibrary();
      });
      const runStatsTask = async (operation) => {
        if (statsBusy) return;
        setStatsBusy(true); setStatsError(''); setStatsNotice('');
        try { await operation(); } catch (error) { setStatsError(error.message || String(error)); } finally { setStatsBusy(false); }
      };
      const setStatsField = (key, value) => setStatsForm(prev => ({ ...prev, [key]: value }));
      const applyStatsDataset = (datasetId) => runStatsTask(async () => {
        if (!datasetId) return;
        const dataset = await callBridge('data.datasetGet', { datasetId });
        const dictionary = Array.isArray(dataset.dictionary) ? dataset.dictionary : [];
        const typeOf = column => String(column.type || column.dtype || '').toLowerCase();
        const numeric = dictionary.filter(column => /(int|float|number|numeric|double|decimal|数值|连续)/.test(typeOf(column))).map(column => column.name);
        const categorical = dictionary.filter(column => /(bool|category|categ|object|string|text|enum|分类|类别|文本)/.test(typeOf(column))).map(column => column.name);
        setStatsForm(previous => ({ ...previous, path: dataset.path || '', valueColumn: numeric[0] || previous.valueColumn, groupColumn: categorical[0] || previous.groupColumn, xColumn: numeric[0] || previous.xColumn, yColumn: numeric[1] || numeric[0] || previous.yColumn }));
        setStatsNotice(dictionary.length ? L(`已从数据集“${dataset.title}”填入路径与建议列，请核对后运行。`, `Path and suggested columns filled from dataset “${dataset.title}”; review before running.`) : L('已填入数据集路径；该数据集暂无字典列信息，请手动填写列名。', 'Dataset path filled; no dictionary columns are available yet, so enter column names manually.'));
      });
      const statsNumber = (value) => {
        if (value === '' || value === null || value === undefined) return undefined;
        const number = Number(value); return Number.isFinite(number) ? number : undefined;
      };
      const runCompareAnalysis = () => runStatsTask(async () => {
        const pathValue = statsForm.path.trim(); const valueColumn = statsForm.valueColumn.trim(); const groupColumn = statsForm.groupColumn.trim();
        if (!pathValue || !valueColumn || !groupColumn) throw new Error(L('组间比较需要数据路径、数值列和分组列。', 'Group comparison requires path, value column and group column.'));
        const result = await callBridge('data.compare', { path: pathValue, valueColumn, groupColumn, test: statsForm.test });
        setStatsResult({ kind: 'compare', result, path: pathValue, form: { ...statsForm } }); setStatsNotice(L('组间比较完成。', 'Group comparison finished.'));
      });
      const runCorrelateAnalysis = () => runStatsTask(async () => {
        const pathValue = statsForm.path.trim(); const xColumn = statsForm.xColumn.trim(); const yColumn = statsForm.yColumn.trim();
        if (!pathValue || !xColumn || !yColumn) throw new Error(L('相关分析需要数据路径、X 列和 Y 列。', 'Correlation requires path, X column and Y column.'));
        const result = await callBridge('data.correlate', { path: pathValue, xColumn, yColumn, method: statsForm.method });
        setStatsResult({ kind: 'correlate', result, path: pathValue, form: { ...statsForm } }); setStatsNotice(L('相关分析完成。', 'Correlation analysis finished.'));
      });
      const runPowerCalc = () => runStatsTask(async () => {
        const design = statsForm.powerDesign;
        const payload = { design, alpha: statsNumber(statsForm.alpha), desiredPower: statsNumber(statsForm.desiredPower) };
        if (design === 'two_sample_t' || design === 'one_way_anova' || design === 'correlation') payload.effectSize = statsNumber(statsForm.effectSize);
        if (design === 'two_proportions') { payload.p1 = statsNumber(statsForm.p1); payload.p2 = statsNumber(statsForm.p2); }
        if (design === 'one_way_anova') payload.kGroups = statsNumber(statsForm.kGroups);
        if (statsForm.nPerGroup.trim() !== '') payload.nPerGroup = statsNumber(statsForm.nPerGroup);
        const result = await callBridge('data.power', payload);
        setStatsResult({ kind: 'power', result, form: { ...statsForm } }); setStatsNotice(L('功效/样本量分析完成。', 'Power/sample-size analysis finished.'));
      });
      const saveStatsResultToProjectLog = () => runRecordTask(async () => {
        if (!statsResult) return;
        const kindLabel = { compare: L('组间比较', 'Group comparison'), correlate: L('相关分析', 'Correlation'), power: L('功效/样本量', 'Power / sample size') }[statsResult.kind] || statsResult.kind;
        const form = statsResult.form || statsForm;
        const details = statsResult.kind === 'compare'
          ? [['path', statsResult.path || form.path.trim()], ['valueColumn', form.valueColumn.trim()], ['groupColumn', form.groupColumn.trim()], ['test', form.test]]
          : statsResult.kind === 'correlate'
            ? [['path', statsResult.path || form.path.trim()], ['xColumn', form.xColumn.trim()], ['yColumn', form.yColumn.trim()], ['method', form.method]]
            : [['design', form.powerDesign], ['alpha', form.alpha], ['desiredPower', form.desiredPower], ['effectSize', form.effectSize], ['p1', form.p1], ['p2', form.p2], ['nPerGroup', form.nPerGroup], ['kGroups', form.kGroups]];
        const resultJson = JSON.stringify(statsResult.result, null, 2);
        const content = [`统计类型: ${kindLabel}`, ...details.filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '').map(([key, value]) => `${key}: ${value}`), '', '结果 JSON:', resultJson.length > 45000 ? `${resultJson.slice(0, 45000)}\n…` : resultJson].join('\n');
        await callBridge('workspace.logAdd', { title: `统计结果 · ${kindLabel} · ${new Date().toISOString().slice(0, 10)}`, kind: 'result', content, tags: ['statistics', statsResult.kind], ...(form.projectId ? { projectId: form.projectId } : {}) });
        const message = L(`已将统计结果写入项目日志${form.projectId ? '并关联当前项目' : ''}。`, `Statistical result saved to a project log${form.projectId ? ' linked to the selected project' : ''}.`);
        setStatsNotice(message); showToast(message); refreshLibrary();
      });
      const runDataProfileNow = async () => {
        if (profileBusy) return;
        const pathValue = profilePath.trim();
        if (!pathValue) { setProfileError(L('请填写数据文件路径，或从数据集快速填入路径。', 'Enter a data file path or fill one from a dataset.')); return; }
        setProfileBusy(true); setProfileError(''); setProfileNotice('');
        try {
          const result = await callBridge('data.profile', { path: pathValue, previewRows: Math.min(20, Math.max(1, Math.round(Number(profilePreviewRows) || 5))) });
          setProfileResult(result);
          const message = L(`数据画像完成：${result.rows ?? 0} 行 · ${result.columns ?? 0} 列 · 重复行 ${result.duplicateRows ?? 0}。`, `Data profile ready: ${result.rows ?? 0} rows · ${result.columns ?? 0} columns · ${result.duplicateRows ?? 0} duplicate rows.`);
          setProfileNotice(message); showToast(message);
        } catch (error) { setProfileError(error.message || String(error)); }
        finally { setProfileBusy(false); }
      };
      const setCleanField = (key, value) => setCleanForm(previous => ({ ...previous, [key]: value }));
      const runCleanNow = async () => {
        if (cleanBusy) return;
        const pathValue = cleanForm.path.trim();
        if (!pathValue) { setCleanError(L('请填写待清洗的数据文件路径。', 'Enter a data file path to clean.')); return; }
        const columnList = text => String(text || '').split(/[,，\n]/).map(value => value.trim()).filter(Boolean);
        const selectColumns = columnList(cleanForm.selectColumnsText); const requireColumns = columnList(cleanForm.requireColumnsText);
        setCleanBusy(true); setCleanError(''); setCleanNotice('');
        try {
          const result = await callBridge('data.clean', { path: pathValue, ...(selectColumns.length ? { selectColumns } : {}), ...(requireColumns.length ? { requireColumns } : {}), fillNumeric: cleanForm.fillNumeric || '', dropDuplicates: cleanForm.dropDuplicates, dropAllEmptyRows: cleanForm.dropAllEmptyRows, dropEmptyColumns: cleanForm.dropEmptyColumns, trimText: cleanForm.trimText });
          setCleanResult(result);
          const message = L(`数据清洗完成：${result.inputRows}×${result.inputColumns} → ${result.outputRows}×${result.outputColumns}，已保存到 ${result.outputPath}`, `Data cleaning finished: ${result.inputRows}×${result.inputColumns} → ${result.outputRows}×${result.outputColumns}, saved to ${result.outputPath}`);
          setCleanNotice(message); showToast(message);
        } catch (error) { setCleanError(error.message || String(error)); }
        finally { setCleanBusy(false); }
      };
      const prefillDatasetFromCleanResult = () => {
        if (!cleanResult?.outputPath) return;
        const filename = String(cleanResult.outputPath).split('/').pop() || 'cleaned.csv';
        const title = filename.replace(/\.csv$/i, '').replace(/[-_]+/g, ' ').slice(0, 200) || L('清洗后的数据集', 'Cleaned dataset');
        setDatasetForm(previous => ({ title: previous.title.trim() ? previous.title : title, path: cleanResult.outputPath, description: previous.description.trim() ? previous.description : `${L('由数据清洗生成的派生数据集', 'Derived dataset from data cleaning')}: ${cleanResult.outputPath}`, profile: true }));
        setDataFormError(''); setDataFormNotice(L('已把清洗输出预填到数据集登记表单，请填写/核对元数据后点击“登记数据集”。', 'Cleaned output prefilled into the dataset registration form; review metadata then click “Register dataset”.'));
        window.setTimeout(() => focusQuickWorkbench(L('数据与实验快速录入', 'Quick data & experiment entry')), 100);
      };
      const packageReproductionNow = () => runDataFormTask(async () => {
        if (!reproductionEditId) return;
        const result = await callBridge('data.reproPackage', { reproId: reproductionEditId });
        setReproductionPackage(result);
        setDataFormNotice(L(`复现包已生成：${result.zipFile}（${result.entries} 项，${result.bytes} bytes，省略 ${(result.omitted || []).length} 项）`, `Reproduction package built: ${result.zipFile} (${result.entries} entries, ${result.bytes} bytes, ${(result.omitted || []).length} omitted)`)); refreshLibrary();
      });
      const downloadReproductionPackage = () => runDataFormTask(async () => {
        if (!reproductionPackage?.zipFile) return;
        const result = await callBridge('data.reproPackageFile', { path: reproductionPackage.zipFile });
        const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const filename = String(reproductionPackage.zipFile).split('/').pop() || 'reproduction.zip';
        triggerDownload(filename, bytes, result.mime || 'application/zip');
        setDataFormNotice(L(`已下载复现包：${filename}`, `Reproduction package downloaded: ${filename}`));
      });
      const exportExperiments = (format) => {
        if (!experimentList.length) { showToast(L('当前筛选下没有可导出的实验。', 'No experiments match the current filter.'), 'error'); return; }
        const stamp = new Date().toISOString().slice(0, 10);
        if (format === 'json') {
          triggerDownload(`research-experiments-${stamp}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), count: experimentList.length, experiments: experimentList }, null, 2) + '\n', 'application/json');
        } else {
          const keys = ['title', 'status', 'projectId', 'hypothesis', 'design', 'results', 'conclusion', 'updatedAt'];
          const cell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
          triggerDownload(`research-experiments-${stamp}.csv`, '\uFEFF' + [keys.join(','), ...experimentList.map(item => keys.map(key => cell(item[key])).join(','))].join('\n') + '\n', 'text/csv;charset=utf-8');
        }
        showToast(L(`已导出 ${experimentList.length} 条实验（${format.toUpperCase()}）。`, `Exported ${experimentList.length} experiments (${format.toUpperCase()}).`));
      };
      const copyExperimentList = async () => {
        if (!visibleExperimentList.length) return;
        const sortText = experimentSortMode === 'status' ? L('按实验状态', 'By experiment status') : experimentSortMode === 'title' ? L('标题 A–Z', 'Title A–Z') : L('最近更新', 'Recently updated');
        const lines = [`# ${L('实验台账当前视图', 'Experiment records — current view')}`, '', `${L('记录数量', 'Records')}: ${visibleExperimentList.length}`, `${L('排序', 'Sort')}: ${sortText}`, ''];
        for (const item of visibleExperimentList) {
          lines.push(`## ${item.title || L('未命名实验', 'Untitled experiment')}`, `${L('状态', 'Status')}: ${progressStatusLabel(item.status || 'planned')}`);
          if (item.updatedAt) lines.push(`${L('更新时间', 'Updated')}: ${item.updatedAt}`);
          if (item.hypothesis) lines.push(`${L('假设', 'Hypothesis')}: ${String(item.hypothesis).slice(0, 1500)}`);
          if (item.design) lines.push(`${L('设计', 'Design')}: ${String(item.design).slice(0, 1500)}`);
          if (item.results) lines.push(`${L('结果', 'Results')}: ${String(item.results).slice(0, 1500)}`);
          if (item.conclusion) lines.push(`${L('结论', 'Conclusion')}: ${String(item.conclusion).slice(0, 1500)}`);
          lines.push('');
        }
        const text = `${lines.join('\n').slice(0, 240000).trimEnd()}\n`;
        try {
          const copied = await copyTextOrDownload(text, 'experiments-view.md', 'text/markdown;charset=utf-8');
          const message = copied ? L('已复制当前视图的实验摘要。', 'Experiment summary copied.') : L('已下载当前视图的实验摘要。', 'Experiment summary downloaded.');
          setDataFormNotice(message); showToast(message);
        } catch (error) { const message = error?.message || String(error); setDataFormNotice(message); showToast(message, 'error'); }
      };
      const verifyDatasetRecord = (datasetId) => runDataFormTask(async () => {
        const result = await callBridge('data.datasetVerify', { datasetId });
        const message = result.verified === true
          ? L('数据集文件校验通过（SHA-256 与大小一致）。', 'Dataset verified (SHA-256 and size match).')
          : result.verified === false ? L(`数据集校验失败：${result.reason || '文件不可读或哈希不一致'}`, `Dataset verification failed: ${result.reason || 'unreadable or hash mismatch'}`)
            : L(`数据集没有可校验的本地文件或哈希：${result.reason || ''}`, `Dataset has no local file/hash to verify: ${result.reason || ''}`);
        setDataFormNotice(message); refreshLibrary();
      });
      const verifyEvidenceRecord = (evidenceId) => runRecordTask(async () => {
        const result = await callBridge('evidence.verify', { evidenceId });
        const record = result.records && result.records[0];
        const message = record && record.verified
          ? L('证据与本地论文全文核验通过。', 'Evidence verified against local paper text.')
          : L(`证据核验未通过或缺少可核验全文（未通过 ${result.unverified} 条）。`, `Evidence was not verified or has no local full text (${result.unverified} unverified).`);
        setRecordNotice(message); refreshLibrary();
      });
      const deleteEvidenceRecord = (evidenceId) => runRecordTask(async () => {
        if (!evidenceId) return;
        if (typeof window.confirm === 'function' && !window.confirm(L('确定删除这条证据吗？该操作不可撤销。', 'Delete this evidence record? This cannot be undone.'))) return;
        await callBridge('evidence.delete', { evidenceId });
        if (editingEvidenceId === evidenceId) setEditingEvidenceId('');
        setRecordNotice(L('证据记录已删除。', 'Evidence record deleted.')); refreshLibrary();
      });
      const verifyUnverifiedEvidence = () => runRecordTask(async () => {
        const targets = evidenceList.filter(item => item.id && !item.verified && item.paperId);
        if (!targets.length) { setRecordNotice(L('当前筛选下没有可核验的未核验证据（需要关联本地论文）。', 'No unverified evidence with a linked local paper matches the current filter.')); return; }
        let verified = 0, unverified = 0, errors = 0;
        setBatchProgress({ kind: 'evidence', label: L('批量核验证据', 'Verifying evidence'), done: 0, total: targets.length });
        for (const item of targets) {
          try { const result = await callBridge('evidence.verify', { evidenceId: item.id }); const record = (result.records || []).find(entry => entry.id === item.id) || (result.records || [])[0]; if (record && record.verified) verified += 1; else unverified += 1; }
          catch { errors += 1; }
          setRecordNotice(L(`正在核验证据… ${verified + unverified + errors}/${targets.length}`, `Verifying evidence… ${verified + unverified + errors}/${targets.length}`));
          setBatchProgress({ kind: 'evidence', label: L('批量核验证据', 'Verifying evidence'), done: verified + unverified + errors, total: targets.length });
        }
        setBatchProgress(previous => previous && previous.kind === 'evidence' ? { ...previous, done: previous.total } : previous);
        window.setTimeout(() => setBatchProgress(previous => previous && previous.kind === 'evidence' ? null : previous), 1500);
        setRecordNotice(L(`批量核验完成：通过 ${verified}，未通过 ${unverified}，失败 ${errors}（共 ${targets.length} 条）。`, `Batch verification finished: ${verified} verified, ${unverified} unverified, ${errors} failed (${targets.length} total).`)); refreshLibrary();
      });
      const emptyList = libStatus === 'loading'
        ? L('正在读取本地文献库…', 'Loading the local library…')
        : hasActiveLibraryFilter
          ? L('没有符合当前筛选的文献。调整条件或清除筛选。', 'No papers match the current filters. Adjust them or clear all filters.')
          : L('还没有本地文献。让 Agent 检索并调用 research_download 下载开放获取 PDF，或用 research_library add 导入题录。', 'No local papers yet. Ask the Agent to search and call research_download for an OA PDF, or import metadata with research_library add.');
      const discoverSourceOptions = [...new Set(discoverResults.flatMap(item => Array.isArray(item.sources) ? item.sources : []))].sort();
      const visibleDiscoverResults = discoverResults
        .filter(item => !discoverSourceFilter || (Array.isArray(item.sources) && item.sources.includes(discoverSourceFilter)))
        .slice()
        .sort((a, b) => {
          if (discoverSort === 'year') return (Number(b.year) || 0) - (Number(a.year) || 0);
          if (discoverSort === 'citations') return (Number(b.citations) || 0) - (Number(a.citations) || 0);
          return 0;
        });
      const discoverSortLabels = { relevance: L('相关度', 'Relevance'), year: L('最新年份', 'Newest year'), citations: L('高被引', 'Most cited') };
      const discoverCards = visibleDiscoverResults.map((item, index) => {
        const key = item.id || item.title || `discover-${index}`;
        const categoryName = item.classification && item.classification.primary ? item.classification.primary.name : '';
        const sources = Array.isArray(item.sources) ? item.sources.slice(0, 3) : [];
        return h('article', { className: `rs-disc-card ${item.pdfAvailable ? 'is-downloadable' : 'is-metadata-only'}`, key },
          h('div', { className: 'rs-disc-card-top' }, h('span', { className: 'rs-disc-title' }, item.title || L('未命名结果', 'Untitled result')), h('span', { className: `rs-disc-badge${item.pdfAvailable ? '' : ' is-muted'}` }, item.pdfAvailable ? L('PDF 可下载', 'PDF available') : L('仅题录', 'Metadata only'))),
          h('div', { className: 'rs-disc-meta' }, [item.year, (item.authors || []).slice(0, 3).join(', '), item.venue].filter(Boolean).join(' · ') || L('元数据待核验', 'Verify metadata')),
          item.abstract ? h('div', { className: 'rs-disc-abstract' }, clip(item.abstract, 280)) : null,
          (categoryName || sources.length) ? h('div', { className: 'rs-disc-chips' }, categoryName ? h('span', { className: 'rs-disc-chip is-cat' }, L(`预览分类：${categoryName}`, `Category preview: ${categoryName}`)) : null, ...sources.map(source => h('span', { className: 'rs-disc-chip', key: source }, source))) : null,
          h('div', { className: 'rs-disc-actions' },
            item.url ? h('a', { className: 'rs-web-link', href: item.url, target: '_blank', rel: 'noreferrer noopener' }, L('打开来源 ↗', 'Open source ↗')) : null,
            item.openAccessUrl ? h('a', { className: 'rs-web-link', href: item.openAccessUrl, target: '_blank', rel: 'noreferrer noopener' }, L('PDF 原文 ↗', 'PDF ↗')) : null,
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-disc-acquire', disabled: discoverBusy, onClick: () => acquireDiscoveryResult(item) }, discoverAcquiringId === key ? L('下载并入库中…', 'Downloading…') : (item.pdfAvailable ? L('下载 PDF 并入库', 'Download PDF & add') : L('加入文献库', 'Add metadata')))));
      });
      const failedDiscoverSources = discoverSources.filter(source => source.status === 'error').map(source => source.name).join(', ');
      const discoverPanel = h('section', { className: 'rs-discover', 'aria-label': L('文献发现与一键下载', 'Literature discovery and one-click download'), 'aria-busy': discoverBusy },
        h('div', { className: 'rs-discover-title' }, L('文献发现 · 搜索并直接下载 PDF', 'Discover · search and download PDFs')),
        h('div', { className: 'rs-discover-search', role: 'search', 'aria-label': L('文献发现搜索', 'Literature discovery search') },
          h('input', { type: 'search', value: discoverQuery, maxLength: 500, placeholder: L('输入主题、题名或关键词，回车检索…', 'Enter a topic, title or keywords, then press Enter…'), 'aria-label': L('文献发现检索词', 'Discovery query'), onChange: event => { setDiscoverQuery(event.target.value); setDiscoverLimit(10); setDiscoverSourceFilter(''); }, onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter') { event.preventDefault(); runDiscovery(); } else if (event.key === 'Escape') setDiscoverQuery(''); } }),
          discoverQuery ? h('button', { type: 'button', className: 'rs-task-search-clear', 'aria-label': L('清除文献发现检索词', 'Clear discovery query'), title: L('清除文献发现检索词', 'Clear discovery query'), onClick: () => setDiscoverQuery('') }, '×') : null,
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: discoverBusy || discoverQuery.trim().length < 2, onClick: () => runDiscovery() }, discoverBusy && discoverStatus === 'loading' ? L('检索中…', 'Searching…') : L('检索开放文献', 'Search open literature'))),
        h('div', { className: 'rs-disc-controls' },
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: discoverOpenAccess, disabled: discoverBusy, onChange: event => { setDiscoverOpenAccess(event.target.checked); setDiscoverLimit(10); } }), L('仅显示带开放获取 PDF 的结果', 'Open-access PDF results only')),
          h('label', { className: 'rs-discover-option' }, L('排序', 'Sort'), h('select', { className: 'rs-disc-select', value: discoverSort, 'aria-label': L('结果排序', 'Sort results'), onChange: event => setDiscoverSort(event.target.value) }, ...Object.entries(discoverSortLabels).map(([value, label]) => h('option', { key: value, value }, label)))),
          h('label', { className: 'rs-discover-option' }, L('年份', 'Year'), h('input', { type: 'number', className: 'rs-disc-year', min: 1800, max: 2200, placeholder: L('起', 'from'), 'aria-label': L('起始年份', 'Start year'), value: discoverYearFrom, onChange: event => { setDiscoverYearFrom(event.target.value); setDiscoverLimit(10); } }), '–', h('input', { type: 'number', className: 'rs-disc-year', min: 1800, max: 2200, placeholder: L('止', 'to'), 'aria-label': L('结束年份', 'End year'), value: discoverYearTo, onChange: event => { setDiscoverYearTo(event.target.value); setDiscoverLimit(10); } })),
          discoverSourceOptions.length ? h('label', { className: 'rs-discover-option' }, L('来源', 'Source'), h('select', { className: 'rs-disc-select', value: discoverSourceFilter, 'aria-label': L('按来源筛选', 'Filter by source'), onChange: event => setDiscoverSourceFilter(event.target.value) }, h('option', { value: '' }, L('全部来源', 'All sources')), ...discoverSourceOptions.map(source => h('option', { key: source, value: source }, source)))) : null),
        h('div', { className: 'rs-discover-hint' }, L('聚合 arXiv / OpenAlex / Crossref / Semantic Scholar。点击“下载 PDF 并入库”会保存到默认目录 .research-suite/papers/files/，自动加入文献库、按主题分类并打开阅读。仅下载合法开放获取 PDF，不绕过付费墙。', 'Aggregates arXiv / OpenAlex / Crossref / Semantic Scholar. “Download PDF & add” saves into .research-suite/papers/files/, adds to the library, auto-classifies by topic and opens the reader. Only legal open-access PDFs; no paywall bypass.')),
        discoverHistory.length ? h('div', { className: 'rs-disc-history' }, h('span', { className: 'rs-disc-history-label' }, L('最近检索：', 'Recent searches:')), ...discoverHistory.map(query => h('button', { type: 'button', key: query, className: 'rs-web-link rs-disc-history-item', disabled: discoverBusy, 'aria-label': `${L('重新检索', 'Search again')}: ${query}`, onClick: () => { setDiscoverQuery(query); setDiscoverLimit(10); setDiscoverSourceFilter(''); runDiscovery(10, query); } }, query))) : null,
        discoverError ? h('div', { className: 'rs-web-status rs-web-error', role: 'alert' }, `${L('检索失败：', 'Search failed: ')}${discoverError}`) : null,
        discoverNotice ? h('div', { className: 'rs-web-status', role: 'status' }, discoverNotice) : null,
        discoverRetryPaperId ? h('button', { type: 'button', className: 'rs-btn rs-disc-retry', disabled: discoverBusy, onClick: retryDiscoveryPdf }, discoverBusy ? L('重试中…', 'Retrying…') : L('重试 PDF 下载', 'Retry PDF download')) : null,
        failedDiscoverSources ? h('div', { className: 'rs-web-status' }, L(`部分来源暂不可用：${failedDiscoverSources}（已展示其余来源的结果）。`, `Some sources are unavailable: ${failedDiscoverSources} (results from other sources are shown).`)) : null,
        discoverStatus === 'ready' && discoverResults.length ? h('div', { className: 'rs-web-status' }, `${L('显示', 'Showing')} ${visibleDiscoverResults.length} / ${discoverResults.length} ${L('条结果', 'results')} · ${L('排序', 'Sort')}：${discoverSortLabels[discoverSort] || discoverSort}`) : null,
        discoverStatus === 'loading' ? h('div', { className: 'rs-web-status rs-loading-status', role: 'status', 'aria-live': 'polite' }, L('正在聚合开放文献并筛选可下载 PDF…', 'Aggregating open literature and checking PDF availability…')) : null,
        discoverStatus === 'ready' && !discoverResults.length ? h('div', { className: 'rs-web-status' }, L('没有找到匹配结果。可调整年份范围、来源筛选，或关闭“仅显示带开放获取 PDF”后重试。', 'No matching results. Adjust the year range/source filter or turn off the open-access-only option and retry.')) : null,
        discoverStatus === 'ready' && discoverResults.length && !visibleDiscoverResults.length ? h('div', { className: 'rs-web-status' }, L('当前来源筛选没有结果；切换为“全部来源”。', 'No results in this source; switch to “All sources”.')) : null,
        discoverCards.length ? h('div', { className: 'rs-discover-list' }, ...discoverCards) : null,
        discoverStatus === 'ready' && discoverLimit < 20 && discoverResults.length >= discoverLimit ? h('button', { type: 'button', className: 'rs-btn rs-discover-more', disabled: discoverBusy, onClick: () => { setDiscoverLimit(20); runDiscovery(20); } }, discoverBusy ? L('加载中…', 'Loading…') : L('加载更多（最多 20 条）', 'Load more (up to 20)')) : null);
      const libraryExportRow = h('details', { className: 'rs-lib-export' },
        h('summary', null, L('导出当前筛选（文献库 / 阅读矩阵）', 'Export current filters (library / reading matrix)')),
        h('div', { className: 'rs-writing-actions' },
          h('span', { className: 'rs-pane-kicker' }, L('文献库格式', 'Library formats')),
          ...['bibtex', 'ris', 'csljson', 'json', 'markdown'].map(format => h('button', { type: 'button', key: format, className: 'rs-btn', disabled: bridgeBusy, onClick: () => exportLibraryNow(format) }, format === 'csljson' ? 'CSL JSON' : format === 'markdown' ? 'Markdown' : format.toUpperCase()))),
        h('div', { className: 'rs-writing-actions' },
          h('span', { className: 'rs-pane-kicker' }, L('阅读矩阵', 'Reading matrix')),
          ...['markdown', 'csv', 'json'].map(format => h('button', { type: 'button', key: `matrix-${format}`, className: 'rs-btn', disabled: bridgeBusy, onClick: () => exportReadingMatrixNow(format) }, format === 'markdown' ? 'Markdown' : format.toUpperCase()))));
      const recordImportRow = h('details', { className: 'rs-lib-export' },
        h('summary', null, L('粘贴题录导入（BibTeX / RIS / RefWorks）', 'Paste records (BibTeX / RIS / RefWorks)')),
        h('textarea', { className: 'rs-task-input', rows: 3, value: recordText, maxLength: 200000, placeholder: L('粘贴题录文本后点击导入；自动解析、入库并分类。', 'Paste record text, then import: parsed, added and auto-classified.'), 'aria-label': L('粘贴题录文本', 'Record text'), onChange: event => setRecordText(event.target.value) }),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: bridgeBusy || !recordText.trim(), onClick: importRecordText }, L('导入题录并自动分类', 'Import & auto-classify'))));
      const leftPane = h('section', { className: 'rs-cockpit-pane rs-lib-pane', 'aria-label': L('文献库', 'Paper library'), 'aria-busy': libStatus === 'loading' },
        h('div', { className: 'rs-pane-title' }, h('span', null, L('我的文库', 'My library')), h('span', { className: 'rs-pane-kicker' }, `${papers.length} / ${libStats?.total ?? '—'} ${L('篇', 'papers')}`)),
        h('div', { className: 'rs-lib-search-row', role: 'search', 'aria-label': L('搜索文献库', 'Search paper library') },
          h('input', { className: 'rs-lib-search', type: 'search', value: libQuery, placeholder: L('搜索本地文库（题名、作者、全文…）', 'Search the local library (titles, authors, full text…)'), 'aria-label': L('搜索本地文献库', 'Search local library'), onChange: event => setLibQuery(event.target.value), onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Escape') setLibQuery(''); } }),
          libQuery ? h('button', { type: 'button', className: 'rs-task-search-clear', 'aria-label': L('清除文献库搜索', 'Clear library search'), title: L('清除文献库搜索', 'Clear library search'), onClick: () => setLibQuery('') }, '×') : null,
          libQuery.trim().length >= 2 ? h('button', { type: 'button', className: 'rs-btn rs-lib-bridge', disabled: discoverBusy, title: L('用当前关键词检索开放获取文献', 'Search open-access literature with the current query'), onClick: () => { const query = libQuery.trim(); setDiscoverQuery(query); setDiscoverLimit(10); setDiscoverSourceFilter(''); runDiscovery(10, query); } }, discoverBusy ? L('检索中…', 'Searching…') : L('检索开放文献', 'Search open literature')) : null),
        libStats && libStats.total ? h('div', { className: 'rs-lib-actions' }, h('button', { type: 'button', className: 'rs-btn rs-lib-classify-all', disabled: bridgeBusy, onClick: classifyAllLibraryPapers }, L('批量自动分类未分类文献', 'Auto-classify unclassified'))) : null,
        libraryExportRow,
        recordImportRow,
        discoverPanel,
        webSearchRow,
        webPanel,
        fileImportRow,
        filterControls,
        h('div', { className: 'rs-lib-list', 'aria-busy': libStatus === 'loading' }, ...(paperItems.length ? paperItems : [h('div', { key: 'empty-list', className: `rs-cockpit-empty${libStatus === 'loading' ? ' rs-loading-status' : ''}` }, emptyList)])));
      const readerSearchTerm = readerSearch.trim();
      const readerSearchLower = readerSearchTerm.toLowerCase();
      const readerSearchMatches = [];
      if (reader && reader.hasText && readerSearchLower) {
        const readerHaystack = String(reader.text || '').toLowerCase();
        let matchFrom = 0;
        while (matchFrom < readerHaystack.length) {
          const found = readerHaystack.indexOf(readerSearchLower, matchFrom);
          if (found < 0) break;
          readerSearchMatches.push(found);
          matchFrom = found + readerSearchLower.length;
        }
      }
      const activeReaderMatchIndex = readerSearchMatches.length ? Math.min(readerMatchCursor, readerSearchMatches.length - 1) : 0;
      const jumpReaderMatch = (direction) => {
        if (!readerSearchMatches.length) return;
        const next = (activeReaderMatchIndex + direction + readerSearchMatches.length) % readerSearchMatches.length;
        setReaderMatchCursor(next);
        setTimeout(() => {
          const mark = rootRef.current && rootRef.current.querySelector(`[data-rs-match-index="${next}"]`);
          if (mark && mark.scrollIntoView) mark.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        }, 0);
      };
      const readerTextContent = reader && reader.hasText
        ? (!readerSearchLower ? reader.text : (() => {
          const sourceText = String(reader.text || '');
          const parts = []; let cursor = 0;
          readerSearchMatches.forEach((position, index) => {
            if (position > cursor) parts.push(sourceText.slice(cursor, position));
            parts.push(h('mark', { key: `reader-match-${index}`, className: `rs-reader-match${index === activeReaderMatchIndex ? ' is-current' : ''}`, 'data-rs-match-index': index }, sourceText.slice(position, position + readerSearchLower.length)));
            cursor = position + readerSearchLower.length;
          });
          if (cursor < sourceText.length) parts.push(sourceText.slice(cursor));
          return parts;
        })())
        : '';
      const textReader = readerLoading
        ? h('div', { className: 'rs-doc-empty rs-doc-loading', role: 'status', 'aria-live': 'polite' }, L('正在打开全文…', 'Opening full text…'))
        : readerError
          ? h('div', { className: 'rs-doc-empty' }, `${L('阅读失败：', 'Read failed: ')}${readerError}`)
          : !selectedPaper
            ? h('div', { className: 'rs-doc-empty' }, L('从左侧选择一篇论文，开始精读、做笔记与批注。', 'Choose a paper on the left to read, take notes and annotate.'))
            : reader && reader.hasText
          ? h('div', { className: 'rs-doc', style: { fontSize: `${readerFontSize}px` }, 'aria-label': L('论文正文', 'Paper text') }, readerTextContent)
              : h('div', { className: 'rs-doc-empty' }, (reader && reader.note) || L('此文献还没有文本索引。先调用 research_download（indexText=true）或强制重试。', 'No text index yet. Call research_download with indexText=true or force a retry.'));
      const interactivePdfView = readerFormat === 'pdf-interactive'
        ? pdfPageStatus === 'error'
          ? h('div', { className: 'rs-doc-empty' }, `${L('无法加载可交互 PDF 页面：', 'Could not load the interactive PDF page: ')}${pdfPageError}`)
          : !pdfPageData
            ? h('div', { className: 'rs-doc-empty rs-doc-loading', role: 'status', 'aria-live': 'polite' }, L('正在渲染 PDF 页面与文字层…', 'Rendering PDF page and text layer…'))
            : h('div', { className: 'rs-pdf-interactive' },
              h('div', { className: 'rs-pdf-toolbar' },
                h('button', { type: 'button', className: 'rs-btn', disabled: pdfPageNumber <= 1, onClick: () => goToPdfPage(pdfPageNumber - 1) }, `← ${L('上一页', 'Previous')}`),
                h('label', { className: 'rs-pdf-page-picker' }, `${L('页', 'Page')} `, h('input', { type: 'number', min: 1, max: pdfPageData.pageCount, value: pdfPageNumber, 'aria-label': L('跳转页码', 'Go to page'), onChange: event => goToPdfPage(event.target.value) }), ` / ${pdfPageData.pageCount}`),
                h('button', { type: 'button', className: 'rs-btn', disabled: pdfPageNumber >= pdfPageData.pageCount, onClick: () => goToPdfPage(pdfPageNumber + 1) }, `${L('下一页', 'Next')} →`),
                h('span', { className: 'rs-pdf-hint' }, L('在页面上拖选文字 → 右侧批注面板填评论/选色 → 保存批注；已有批注会高亮回显。', 'Drag-select text on the page → add a comment/color in the right annotation panel → save. Existing annotations are highlighted.')),
                h('span', { className: 'rs-pdf-count' }, `${pdfPageData.highlights.length} ${L('处高亮', 'highlights')} · ${pdfPageData.wordCount} ${L('词', 'words')}`)),
              h('div', { key: `pdf-page-${pdfPageNumber}`, className: 'rs-pdf-page-wrap', 'data-rs-pdf-page': String(pdfPageNumber), style: { aspectRatio: `${pdfPageData.width} / ${pdfPageData.height}` } },
                h('img', { className: 'rs-pdf-page-img', src: `data:${pdfPageData.mime};base64,${pdfPageData.imageBase64}`, alt: L(`PDF 第 ${pdfPageNumber} 页`, `PDF page ${pdfPageNumber}`), draggable: false }),
                ...pdfPageData.highlights.flatMap(highlight => (highlight.boxes || []).map((box, index) => h('div', { key: `highlight-${highlight.id}-${index}`, className: 'rs-pdf-highlight', title: highlight.comment || highlight.quote, style: { left: `${(box.x0 / pdfPageData.width * 100).toFixed(3)}%`, top: `${(box.top / pdfPageData.height * 100).toFixed(3)}%`, width: `${((box.x1 - box.x0) / pdfPageData.width * 100).toFixed(3)}%`, height: `${((box.bottom - box.top) / pdfPageData.height * 100).toFixed(3)}%`, backgroundColor: `${highlight.color}66` } }))),
                h('div', { className: 'rs-pdf-text-layer', 'aria-label': L('PDF 页面文字层，可拖选文字', 'PDF page text layer; drag to select text') },
                  ...pdfPageData.words.flatMap((word, index) => [h('span', { key: index, className: 'rs-pdf-word', style: { left: `${(word.x0 / pdfPageData.width * 100).toFixed(3)}%`, top: `${(word.top / pdfPageData.height * 100).toFixed(3)}%`, width: `${((word.x1 - word.x0) / pdfPageData.width * 100).toFixed(3)}%`, height: `${((word.bottom - word.top) / pdfPageData.height * 100).toFixed(3)}%`, fontSize: `${Math.max(5, (word.bottom - word.top) * 1.12)}px` } }, word.text), index < pdfPageData.words.length - 1 ? ' ' : null]))))
        : null;
      const readerStatus = readerFormat === 'pdf'
        ? pdfStatus === 'ready'
          ? h('iframe', { className: 'rs-pdf-frame', src: pdfUrl, title: L('原始 PDF 阅读器', 'Original PDF viewer') })
          : pdfStatus === 'error'
            ? h('div', { className: 'rs-doc-empty' }, `${L('无法打开原始 PDF：', 'Could not open the original PDF: ')}${pdfError}`)
            : h('div', { className: 'rs-doc-empty rs-doc-loading', role: 'status', 'aria-live': 'polite' }, L('正在加载原始 PDF…', 'Loading the original PDF…'))
        : readerFormat === 'pdf-interactive'
          ? interactivePdfView
          : textReader;
      const readerMeta = selectedPaper ? [selectedPaper.authors?.slice(0, 5).join(', '), selectedPaper.year, selectedPaper.venue].filter(Boolean).join(' · ') : '';
      const readerProgressPct = reader && reader.hasText && Number(reader.totalChars) > 0 ? Math.min(100, Math.max(0, Math.round(Number(reader.end || 0) / Number(reader.totalChars) * 100))) : null;
      const paperLinks = selectedPaper ? [
        selectedPaper.url ? [L('论文主页 ↗', 'Paper page ↗'), selectedPaper.url] : null,
        selectedPaper.doi ? ['DOI ↗', `https://doi.org/${String(selectedPaper.doi).replace(/^https?:\/\/doi\.org\//i, '')}`] : null,
        selectedPaper.arxivId ? ['arXiv ↗', `https://arxiv.org/abs/${selectedPaper.arxivId}`] : null,
        selectedPaper.openAccessUrl ? [L('开放获取 PDF ↗', 'Open-access PDF ↗'), selectedPaper.openAccessUrl] : null,
      ].filter((item, index, all) => item && all.findIndex(other => other && other[1] === item[1]) === index) : [];
      const paperComparePool = Array.from(new Map([...paperCompareOptions, ...papers].filter(item => item && item.id).map(item => [item.id, item])).values());
      const comparedPaper = selectedPaper && paperCompareId && paperCompareId !== selectedId ? (paperCompareDetail && paperCompareDetail.id === paperCompareId ? { ...(paperComparePool.find(item => item.id === paperCompareId) || {}), ...paperCompareDetail } : (paperComparePool.find(item => item.id === paperCompareId) || null)) : null;
      const compareValue = (value) => Array.isArray(value) ? value.filter(Boolean).join(', ') : String(value || '').trim();
      const compareRow = (label, a, b) => [label, a || '—', b || '—'];
      const compareCount = (value) => Array.isArray(value) ? value.length : Number(value) || 0;
      const compareLink = (paper) => { const doi = String(paper.doi || '').trim(); return paper.url || paper.openAccessUrl || (doi ? (/^https?:\/\//i.test(doi) ? doi : 'https://doi.org/' + doi) : ''); };
      const compareRows = selectedPaper && comparedPaper ? [
        compareRow(L('作者', 'Authors'), compareValue(selectedPaper.authors), compareValue(comparedPaper.authors)),
        compareRow(L('年份', 'Year'), selectedPaper.year, comparedPaper.year),
        compareRow(L('期刊 / 会议', 'Venue'), selectedPaper.venue || selectedPaper.journal, comparedPaper.venue || comparedPaper.journal),
        compareRow('DOI', selectedPaper.doi, comparedPaper.doi),
        compareRow(L('链接', 'Links'), compareLink(selectedPaper), compareLink(comparedPaper)),
        compareRow(L('阅读状态', 'Reading status'), statusLabel[selectedPaper.status] || selectedPaper.status, statusLabel[comparedPaper.status] || comparedPaper.status),
        compareRow(L('收藏', 'Favorite'), selectedPaper.favorite ? '★' : '', comparedPaper.favorite ? '★' : ''),
        compareRow(L('评分', 'Rating'), selectedPaper.rating === undefined || selectedPaper.rating === null ? '' : `${selectedPaper.rating}/5`, comparedPaper.rating === undefined || comparedPaper.rating === null ? '' : `${comparedPaper.rating}/5`),
        compareRow(L('标签', 'Tags'), compareValue(selectedPaper.tags), compareValue(comparedPaper.tags)),
        compareRow(L('笔记 / 批注', 'Notes / annotations'), `${compareCount(selectedPaper.notes)} / ${compareCount(selectedPaper.annotations)}`, `${compareCount(comparedPaper.notes)} / ${compareCount(comparedPaper.annotations)}`)
      ] : [];
      const compareAbstract = (paper) => String(paper && (paper.abstract || paper.summary) || '').trim();
      const mdCompareCell = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').slice(0, 1200);
      const compareMarkdown = compareRows.length ? [`# ${L('论文对比', 'Paper comparison')}`, '', `| ${L('维度', 'Field')} | ${mdCompareCell(selectedPaper.title)} | ${mdCompareCell(comparedPaper.title)} |`, '| --- | --- | --- |', ...compareRows.map(row => `| ${row.map(mdCompareCell).join(' | ')} |`), '', `## ${L('摘要', 'Abstract')}`, '', `### ${selectedPaper.title}`, compareAbstract(selectedPaper) || L('无摘要。', 'No abstract.'), '', `### ${comparedPaper.title}`, compareAbstract(comparedPaper) || L('无摘要。', 'No abstract.')].join('\n') : '';
      const readerHead = selectedPaper ? h('div', { className: 'rs-reader-head' },
        h('h2', null, selectedPaper.title),
        h('div', { className: 'rs-reader-meta' }, readerMeta),
        paperLinks.length ? h('div', { className: 'rs-reader-links' }, ...paperLinks.map((link, index) => h('a', { key: index, className: 'rs-chip-link', href: link[1], target: '_blank', rel: 'noreferrer noopener' }, link[0]))) : null,
        h('div', { className: 'rs-badge-row' },
          h('span', { className: 'rs-mini-badge' }, statusLabel[selectedPaper.status] || selectedPaper.status),
          ...(selectedPaper.tags || []).map((tag, index) => h('span', { className: 'rs-mini-badge rs-mini-badge-muted', key: `tag-${index}` }, tag)),
          selectedPaper.attachments?.length ? h('span', { className: 'rs-mini-badge rs-mini-badge-muted' }, `PDF × ${selectedPaper.attachments.length}`) : null),
        h('div', { className: 'rs-rating-row', role: 'group', 'aria-label': L('论文评分', 'Paper rating') },
          h('span', { className: 'rs-filter-label' }, L('评分', 'Rating')),
          ...Array.from({ length: 5 }, (_, index) => h('button', { key: index, type: 'button', className: `rs-star${(selectedPaper.rating || 0) >= index + 1 ? ' is-on' : ''}`, 'aria-label': L(`${index + 1} 星`, `${index + 1} star${index ? 's' : ''}`), 'aria-pressed': (selectedPaper.rating || 0) >= index + 1, disabled: bridgeBusy, onClick: () => setPaperRating(selectedPaper.rating === index + 1 ? 0 : index + 1) }, '★')),
          h('span', { className: 'rs-rating-value' }, `${selectedPaper.rating || 0}/5`)),
        h('div', { className: 'rs-reader-actions' },
          h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy, onClick: toggleLibraryStatus }, `${L('状态', 'Status')}：${statusLabel[selectedPaper.status] || selectedPaper.status}`),
        h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy, 'aria-pressed': Boolean(selectedPaper.favorite), onClick: toggleFavorite }, selectedPaper.favorite ? `★ ${L('已收藏', 'Favorited')}` : `☆ ${L('收藏', 'Favorite')}`),
        h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || paperTaskBusy || !selectedPaper.title, title: L('创建“精读”任务，并附带作者、年份、期刊、DOI 与摘要（若有）', 'Create a close-reading task with authors, year, venue, DOI and abstract when available'), onClick: () => addSelectedPaperToTaskBoard(selectedPaper) }, paperTaskBusy ? L('加入中…', 'Adding…') : L('加入待办', 'Add to tasks')),
        h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || paperIdeaBusy || !selectedPaper.title, title: L('基于当前论文创建阅读延伸 Idea 候选，随后可在 Idea 看板评分', 'Create a reading-lead idea candidate from this paper, then score it in the Idea board'), onClick: () => addSelectedPaperToIdeaBoard(selectedPaper) }, paperIdeaBusy ? L('生成中…', 'Creating…') : L('转为 Idea 候选', 'To idea candidate')),
        h('button', { type: 'button', className: paperCompareOpen ? 'rs-btn rs-btn-primary' : 'rs-btn', disabled: Number(libStats?.total || papers.length) < 2, 'aria-pressed': paperCompareOpen, title: L('选择另一篇本地论文并排比较元数据与摘要', 'Compare metadata and abstracts with another local paper'), onClick: () => { const next = !paperCompareOpen; setPaperCompareOpen(next); if (next && !comparedPaper) { const other = paperComparePool.find(item => item.id !== selectedId); if (other) setPaperCompareId(other.id); } } }, L('论文对比', 'Compare')),
        h('select', { className: 'rs-filter-select', value: readerCiteStyle, 'aria-label': L('引用格式', 'Citation style'), onChange: event => setReaderCiteStyle(event.target.value) }, ...[['apa', 'APA'], ['ieee', 'IEEE'], ['gbt7714', 'GB/T 7714'], ['mla', 'MLA'], ['chicago', 'Chicago'], ['bibtex', 'BibTeX'], ['ris', 'RIS'], ['csljson', 'CSL JSON']].map(item => h('option', { key: item[0], value: item[0] }, item[1]))),
        h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || !selectedId, onClick: copySelectedCitation }, L('复制引用', 'Copy citation')),
        h('button', { type: 'button', className: 'rs-btn', title: L('复制为 Markdown 论文卡片，包含阅读状态、评分、标签与摘要', 'Copy as a Markdown paper card with reading state, rating, tags and abstract'), onClick: copySelectedPaperCard }, L('复制论文卡片', 'Copy paper card')),
        (selectedPaper.abstract || selectedPaper.summary) ? h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const text = String(selectedPaper.abstract || selectedPaper.summary || '').trim(); if (!text) { showToast(L('该文献没有可复制的摘要。', 'This paper has no abstract to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'paper-abstract.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制论文摘要。', 'Paper abstract copied.') : L('已下载 paper-abstract.txt。', 'Downloaded paper-abstract.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制摘要', 'Copy abstract')) : null,
        selectedPaper.doi ? h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy, onClick: () => copySelectedIdentifier('doi') }, L('复制 DOI', 'Copy DOI')) : null,
        selectedPaper.arxivId ? h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy, onClick: () => copySelectedIdentifier('arxiv') }, 'arXiv') : null,
        selectedPaper.openAccessUrl ? h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy, onClick: () => copySelectedIdentifier('oa') }, L('复制 OA 链接', 'Copy OA URL')) : null,
        h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || !selectedId, onClick: classifySelectedPaper }, L('自动分类', 'Auto-classify')),
        (selectedPaper.attachments || []).some(item => item.kind === 'pdf') ? null : h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || !selectedId, onClick: retrySelectedPdf }, L('下载 / 重试 PDF', 'Download / retry PDF')),
          h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || !((selectedPaper.notes && selectedPaper.notes.length) || (selectedPaper.annotations && selectedPaper.annotations.length)), onClick: () => exportLibraryNotes('markdown') }, L('导出笔记 MD', 'Export notes MD')),
          h('button', { type: 'button', className: 'rs-btn', disabled: bridgeBusy || !((selectedPaper.notes && selectedPaper.notes.length) || (selectedPaper.annotations && selectedPaper.annotations.length)), onClick: () => exportLibraryNotes('json') }, L('导出 JSON', 'Export JSON')),
          h('button', { type: 'button', className: readerFormat === 'text' ? 'rs-btn rs-btn-primary' : 'rs-btn', onClick: () => setReaderFormat('text'), disabled: bridgeBusy }, L('文本精读', 'Text view')),
          h('button', { type: 'button', className: readerFormat === 'pdf' ? 'rs-btn rs-btn-primary' : 'rs-btn', onClick: showOriginalPdf, disabled: bridgeBusy || !(selectedPaper.attachments && selectedPaper.attachments.length) }, L('原版 PDF', 'Original PDF')),
          h('button', { type: 'button', className: readerFormat === 'pdf-interactive' ? 'rs-btn rs-btn-primary' : 'rs-btn', onClick: showInteractivePdf, disabled: bridgeBusy || !(selectedPaper.attachments && selectedPaper.attachments.length), title: L('页面上拖选文字并保存高亮/评论；不修改原版 PDF', 'Drag-select text on the page and save highlights/comments; the original PDF is not modified') }, L('PDF 划词', 'Select in PDF')),
          h('button', { type: 'button', className: 'rs-btn', onClick: showHighlightedPdf, disabled: bridgeBusy || !(selectedPaper.annotations || []).some(item => typeof item.quote === 'string' && item.quote.trim()), title: L('从已保存批注的引文生成带高亮的派生 PDF，原件不变', 'Generate a derived PDF with visible highlights from saved annotation quotes; the original stays untouched') }, L('带高亮 PDF', 'Highlighted PDF')),
          h('button', { type: 'button', className: 'rs-btn', onClick: createKnowledgeCardFromPaper, disabled: knowledgeBusy, title: L('把当前论文的标题、摘要、期刊/年份、标签与关联论文 ID 写入知识卡', 'Create a knowledge card from the current paper title, abstract, venue/year, tags and paper id') }, L('保存为知识卡', 'Save as knowledge card')),
          h('button', { type: 'button', className: 'rs-btn', onClick: addSelectedPaperToBibliography, disabled: bibBusy || bridgeBusy, title: L('把当前论文转成 BibTeX 条目加入本地书目库', 'Convert the current paper into a BibTeX entry in the local bibliography') }, L('加入书目库', 'Add to bibliography')),
          readerFormat === 'text' ? h('span', { className: 'rs-reader-font', role: 'group', 'aria-label': L('正文字号', 'Text size') }, h('span', null, L('字号', 'Text size')), h('button', { type: 'button', 'aria-label': L('减小字号', 'Decrease text size'), disabled: readerFontSize <= 12, onClick: () => setReaderFontSize(size => Math.max(12, size - 1)) }, 'A−'), h('b', null, String(readerFontSize)), h('button', { type: 'button', 'aria-label': L('增大字号', 'Increase text size'), disabled: readerFontSize >= 22, onClick: () => setReaderFontSize(size => Math.min(22, size + 1)) }, 'A+')) : null,
          reader && reader.isTruncated ? h('button', { type: 'button', className: 'rs-btn', onClick: () => setReaderStart(reader.nextStart || 0) }, L('继续阅读 →', 'Continue →')) : null,
          reader && reader.start > 0 ? h('button', { type: 'button', className: 'rs-btn', onClick: () => setReaderStart(0) }, L('重新开始', 'Start over')) : null)) : null;
      const paperComparePanel = selectedPaper && paperCompareOpen ? h('section', { className: 'rs-paper-compare', 'aria-label': L('论文对比', 'Paper comparison') },
        h('div', { className: 'rs-paper-compare-head' }, h('strong', null, L('并排对比', 'Side-by-side comparison')), h('select', { className: 'rs-filter-select', value: comparedPaper ? comparedPaper.id : '', 'aria-label': L('选择对比论文', 'Choose paper to compare'), onChange: event => setPaperCompareId(event.target.value) }, h('option', { value: '' }, L('选择另一篇论文…', 'Choose another paper…')), ...paperComparePool.filter(item => item.id !== selectedId).map(item => h('option', { key: item.id, value: item.id }, item.title)))),
        comparedPaper ? h('div', { style: { overflowX: 'auto' } }, h('table', null,
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, L('维度', 'Field')), h('th', { scope: 'col' }, selectedPaper.title), h('th', { scope: 'col' }, comparedPaper.title))),
          h('tbody', null, ...compareRows.map(row => h('tr', { key: row[0] }, ...row.map((cell, index) => index === 0 ? h('th', { key: index, scope: 'row' }, cell) : h('td', { key: index }, index > 0 && /^https?:\/\//i.test(cell) ? h('a', { href: cell, target: '_blank', rel: 'noreferrer noopener' }, cell) : cell))))))) : h('div', { className: 'rs-cockpit-empty' }, L('选择另一篇本地论文开始并排对比。', 'Choose another local paper to compare side by side.')),
        comparedPaper ? h('div', { className: 'rs-paper-compare-abstracts' },
          h('section', null, h('h4', null, selectedPaper.title), h('p', null, compareAbstract(selectedPaper) || L('无摘要。', 'No abstract.'))),
          h('section', null, h('h4', null, comparedPaper.title), h('p', null, paperCompareLoading ? L('正在加载摘要…', 'Loading abstract…') : (compareAbstract(comparedPaper) || L('无摘要。', 'No abstract.'))))) : null,
        comparedPaper ? h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: paperCompareLoading, onClick: async () => { try { const copied = await copyTextOrDownload(compareMarkdown, 'paper-comparison.md', 'text/markdown;charset=utf-8'); showToast(copied ? L('已复制论文对比表。', 'Paper comparison copied.') : L('已下载 paper-comparison.md。', 'Downloaded paper-comparison.md.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制对比表', 'Copy comparison'))) : null
      ) : null;
      const readerFindBar = selectedPaper && readerFormat === 'text' && reader && reader.hasText ? h('div', { className: 'rs-reader-find', role: 'search', 'aria-label': L('当前文本窗口查找', 'Search loaded text window') },
        h('input', { type: 'search', className: 'rs-task-search', value: readerSearch, placeholder: L('在当前窗口查找…', 'Find in current window…'), 'aria-label': L('在当前文本窗口查找', 'Find in loaded text window'), onChange: event => { setReaderSearch(event.target.value); setReaderMatchCursor(0); }, onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Escape') { setReaderSearch(''); setReaderMatchCursor(0); } else if (event.key === 'Enter') { event.preventDefault(); jumpReaderMatch(event.shiftKey ? -1 : 1); } } }),
        h('span', { className: 'rs-reader-find-count', role: 'status', 'aria-live': 'polite' }, readerSearchLower ? `${readerSearchMatches.length ? activeReaderMatchIndex + 1 : 0} / ${readerSearchMatches.length} ${L('处匹配', 'matches')} · ${L('本窗口', 'this window')}` : L('在当前已加载文本中查找', 'Search the loaded text window')),
        readerSearchLower && readerSearchMatches.length ? h('button', { type: 'button', className: 'rs-btn', disabled: readerSearchMatches.length < 2, 'aria-label': L('上一处匹配', 'Previous match'), title: L('上一处匹配', 'Previous match'), onClick: () => jumpReaderMatch(-1) }, L('上一处', 'Prev')) : null,
        readerSearchLower && readerSearchMatches.length ? h('button', { type: 'button', className: 'rs-btn', disabled: readerSearchMatches.length < 2, 'aria-label': L('下一处匹配', 'Next match'), title: L('下一处匹配', 'Next match'), onClick: () => jumpReaderMatch(1) }, L('下一处', 'Next')) : null,
        readerSearch ? h('button', { type: 'button', className: 'rs-btn', onClick: () => { setReaderSearch(''); setReaderMatchCursor(0); } }, L('清除', 'Clear')) : null
      ) : null;
      const readerPane = h('section', { className: 'rs-cockpit-pane rs-reader-pane', 'aria-label': L('论文阅读器', 'Paper reader'), 'aria-busy': readerLoading || pdfStatus === 'loading' || pdfPageStatus === 'loading' || bridgeBusy },
        h('div', { className: 'rs-pane-title' }, h('span', null, L('精读工作区', 'Reading desk')), h('span', { className: 'rs-pane-kicker' }, L('本地全文索引', 'Local full-text index'))),
        readerHead || h('div', { className: 'rs-reader-head' }, h('h2', null, L('选择一篇论文开始阅读', 'Pick a paper to start reading'))),
        paperComparePanel,
        readerFindBar,
        readerStatus,
        readerFormat === 'text' && readerProgressPct !== null ? h('div', { className: 'rs-reader-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': readerProgressPct, 'aria-valuetext': `${readerProgressPct}%`, 'aria-label': L('阅读进度', 'Reading progress') }, h('div', { className: 'rs-reader-progress-fill', style: { width: `${readerProgressPct > 0 ? Math.max(3, readerProgressPct) : 0}%` } })) : null,
        libExportNotice ? h('div', { className: 'rs-export-notice', role: 'status', 'aria-live': 'polite' }, libExportNotice) : null,
        selectedPaper ? h('div', { className: 'rs-reader-foot' },
          h('span', null, selectedPaper.attachments?.some(item => item.kind === 'pdf') ? L('原始 PDF 已原样保存 · 可随时切换原版', 'Original PDF stored intact') : L('未保存原始 PDF', 'No original PDF stored')),
          h('span', null, selectedPaper.textChars ? `${selectedPaper.pageCount || '—'} ${L('页', 'pages')} · ${selectedPaper.textChars} ${L('字符已索引', 'chars indexed')}` : L('尚未索引文本', 'Not indexed yet')),
          readerFormat === 'text' && reader && reader.hasText ? h('span', null, `${L('窗口', 'Window')} ${reader.start}–${reader.end} / ${reader.totalChars}`) : null,
          readerFormat === 'text' && readerProgressPct !== null ? h('span', { className: 'rs-reader-progress' }, `${L('阅读进度', 'Reading progress')} ${readerProgressPct}%`) : null) : null);
      const notesView = selectedPaper && selectedPaper.notes && selectedPaper.notes.length
        ? selectedPaper.notes.map(note => h('article', { key: note.id, className: 'rs-note-item', style: { '--rs-note-color': 'var(--rs-accent)' } },
          h('div', { className: 'rs-note-quote' }, note.text),
          h('span', { className: 'rs-note-time' }, `${note.kind || 'note'} · ${formatNoteTime(note.createdAt)}`),
          h('button', { type: 'button', className: 'rs-note-delete', 'aria-label': L('删除笔记', 'Delete note'), title: L('删除笔记', 'Delete note'), onClick: () => removeLibraryNote(note.id) }, '×')))
        : h('div', { className: 'rs-cockpit-empty' }, L('还没有阅读笔记。', 'No reading notes yet.'));
      const annotationsView = selectedPaper && selectedPaper.annotations && selectedPaper.annotations.length
        ? selectedPaper.annotations.map(annotation => {
          const color = /^#[0-9a-f]{6}$/i.test(annotation.color || '') ? annotation.color : NOTE_COLORS[0].hex;
          return h('article', { key: annotation.id, className: 'rs-note-item', style: { '--rs-note-color': color, '--rs-note-soft': rgba(color, '.10') } },
            h('div', { className: 'rs-note-quote' }, annotation.quote),
            annotation.comment ? h('div', { className: 'rs-note-comment' }, annotation.comment) : null,
h('span', { className: 'rs-note-time' }, `${annotation.page !== undefined && annotation.page !== null ? `${L('第', 'p. ')} ${annotation.page}${L(' 页', '')} · ` : ''}${formatNoteTime(annotation.createdAt)}`),
h('button', { type: 'button', className: 'rs-chip-btn rs-note-copy-btn', onClick: async () => { const text = String(annotation.quote || '').trim(); if (!text) { showToast(L('该批注没有可复制的引句。', 'This annotation has no quote to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'annotation-quote.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制批注引句。', 'Annotation quote copied.') : L('已下载 annotation-quote.txt。', 'Downloaded annotation-quote.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制引句', 'Copy quote')),
h('button', { type: 'button', className: 'rs-note-delete', 'aria-label': L('删除批注', 'Delete annotation'), title: L('删除批注', 'Delete annotation'), onClick: () => removeLibraryAnnotation(annotation.id) }, '×'));
        })
        : h('div', { className: 'rs-cockpit-empty' }, L('还没有批注。选中正文或粘贴一句话开始标注。', 'No annotations yet. Select text or paste a passage to begin.'));
      const noteForm = h('div', null,
        h('textarea', { className: 'rs-note-input', value: noteDraft, placeholder: L('写下阅读笔记、问题、方法要点…', 'Write a reading note, question or method point…'), 'aria-label': L('阅读笔记', 'Reading note'), onChange: event => setNoteDraft(event.target.value) }),
        h('div', { className: 'rs-ann-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-ann-add', disabled: bridgeBusy, onClick: saveLibraryNote }, L('保存笔记', 'Save note'))),
        h('div', { className: 'rs-notes-list' }, notesView));
      const annotationForm = h('div', null,
        libQuote ? h('div', { className: 'rs-selected', style: { '--rs-note-color': annotationColor } }, h('span', { className: 'rs-selected-label' }, L('已捕获选文', 'Captured passage')), libQuote) : null,
        h('textarea', { className: 'rs-note-input', value: annotationDraft, placeholder: libQuote ? L('补充你的批注（可选）…', 'Add a comment (optional)…') : L('选中正文，或粘贴要标注的句子…', 'Select text or paste a passage to highlight…'), 'aria-label': L('批注内容', 'Annotation text'), onChange: event => setAnnotationDraft(event.target.value) }),
        h('div', { className: 'rs-swatches', role: 'group', 'aria-label': L('标注颜色', 'Annotation color') }, ...NOTE_COLORS.map(item => h('button', { key: `lib-${item.id}`, type: 'button', className: 'rs-swatch', style: { background: item.hex }, title: lang === 'en' ? item.en : item.zh, 'aria-label': lang === 'en' ? item.en : item.zh, 'aria-pressed': annotationColor === item.hex, onClick: () => setAnnotationColor(item.hex) }))),
        h('div', { className: 'rs-ann-actions' }, libQuote ? h('button', { type: 'button', className: 'rs-btn', style: { minHeight: '30px', padding: '5px 10px', fontSize: '11px', marginRight: '7px' }, onClick: () => { setLibQuote(''); setSelectedQuote(''); } }, L('清除选文', 'Clear selection')) : null, h('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-ann-add', disabled: bridgeBusy, onClick: saveLibraryAnnotation }, L('保存批注', 'Save annotation'))),
        h('div', { className: 'rs-notes-list' }, annotationsView));
      const sidePane = h('aside', { className: 'rs-cockpit-pane rs-cockpit-side' },
        h('div', { className: 'rs-side-tabs', role: 'tablist', 'aria-label': L('笔记和批注', 'Notes and annotations') },
          h('button', { type: 'button', className: 'rs-side-tab', role: 'tab', 'aria-selected': sideTab === 'notes', onClick: () => setSideTab('notes') }, `${L('笔记', 'Notes')} ${selectedPaper?.notes?.length || 0}`),
          h('button', { type: 'button', className: 'rs-side-tab', role: 'tab', 'aria-selected': sideTab === 'annotations', onClick: () => setSideTab('annotations') }, `${L('批注', 'Annotations')} ${selectedPaper?.annotations?.length || 0}`)),
        sideTab === 'notes' ? noteForm : annotationForm);
      const cockpitHead = h('section', { className: 'rs-cockpit-top' },
        h('div', null, h('h1', null, L('我的本地文献库', 'My local paper library')), h('p', null, L('检索、精读、笔记与批注都在工作区里；不依赖 Zotero 或任何外部文献软件。', 'Search, read, note and annotate — all in your workspace, with no external reference manager.')), statsView),
        h('div', { className: 'rs-reader-actions' },
          h('button', { type: 'button', className: 'rs-btn', onClick: refreshLibrary, disabled: libStatus === 'loading' }, libStatus === 'loading' ? L('读取中…', 'Loading…') : L('刷新文献库', 'Refresh library')),
          h('button', { type: 'button', className: 'rs-btn', onClick: toggleFigureGallery, 'aria-expanded': figurePanelOpen }, L('图库', 'Figure gallery')),
          h('button', { type: 'button', className: 'rs-btn', onClick: openChartWorkbench, 'aria-expanded': chartPanelOpen }, L('图表工作台', 'Chart workbench'))));
      const libraryErrorView = libError ? h('div', { className: 'rs-cockpit-empty', style: { marginTop: '12px', color: 'var(--rs-state-error, var(--rs-accent))' } }, `${L('本地库暂时打不开：', 'Could not load the library: ')}${libError}`) : null;
      const orderFigureList = list => [...list].sort((a, b) => {
        if (figureSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (figureSortMode === 'type') return String(a.type || '').localeCompare(String(b.type || '')) || String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
      const sortedFigures = orderFigureList(figures);
      const figurePanel = figurePanelOpen ? h('section', { className: 'rs-figure-panel', 'aria-label': L('科研图库', 'Figure gallery'), 'aria-busy': figuresStatus === 'loading' },
        h('div', { className: 'rs-pane-title' }, h('span', null, L('科研图库', 'Figure gallery')), h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('图表排序', 'Sort figures')), h('select', { className: `rs-task-input${figureSortMode !== 'default' ? ' is-active' : ''}`, value: figureSortMode, 'aria-label': L('图表排序', 'Sort figures'), onChange: event => setFigureSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近生成', 'Recently generated')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')), h('option', { value: 'type' }, L('按图类型', 'By figure type')))), h('button', { type: 'button', className: 'rs-btn', disabled: figuresStatus === 'loading' || !sortedFigures.length, title: L('复制当前排序下的图表列表 Markdown 摘要', 'Copy a Markdown summary of figures in the current sort order'), onClick: copyFigureList }, L('复制当前列表', 'Copy current list')), h('button', { type: 'button', className: 'rs-btn', disabled: figuresStatus === 'loading', onClick: downloadFigureManifest }, L('下载 manifest', 'Download manifest')), h('button', { type: 'button', className: 'rs-btn', onClick: () => setFigurePanelOpen(false) }, L('关闭', 'Close')))),
        figuresStatus === 'loading' ? h('div', { className: 'rs-cockpit-empty' }, L('正在载入图库…', 'Loading gallery…')) : null,
        figuresError ? h('div', { className: 'rs-cockpit-empty' }, `${L('图库加载失败：', 'Gallery failed: ')}${figuresError}`) : null,
        figuresStatus === 'ready' && !sortedFigures.length ? h('div', { className: 'rs-cockpit-empty' }, L('还没有图。让 Agent 用 research_plot 生成后在此查看。', 'No figures yet. Ask the Agent to create one with research_plot.')) : null,
        sortedFigures.length ? h('div', { className: 'rs-figure-grid' }, ...sortedFigures.map(figure => h('article', { className: 'rs-figure-card', key: figure.id },
          figure.preview ? h('img', { className: 'rs-figure-img', src: figure.preview, alt: figure.title || figureTypeLabel(figure.type) || 'figure' }) : h('div', { className: 'rs-figure-nofig' }, L('无预览', 'No preview')),
          h('div', { className: 'rs-figure-title' }, figure.title || figureTypeLabel(figure.type) || 'Untitled figure'),
          h('div', { className: 'rs-figure-meta' }, `${figureTypeLabel(figure.type)} · ${figure.files?.[0]?.path || ''}`),
                h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: figuresStatus === 'loading', onClick: () => downloadFigureFile(figure) }, L('下载 PNG/SVG', 'Download PNG/SVG')), h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const text = String(figure.title || figureTypeLabel(figure.type)).trim(); if (!text) { showToast(L('该图没有可复制的图题。', 'This figure has no title to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'figure-title.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制图题。', 'Figure title copied.') : L('已下载 figure-title.txt。', 'Downloaded figure-title.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制图题', 'Copy title')), figure.specFile ? h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const text = figure.specFile || ''; try { const copied = await copyTextOrDownload(text, 'figure-spec-path.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制图表 spec 路径。', 'Figure spec path copied.') : L('已下载 figure-spec-path.txt。', 'Downloaded figure-spec-path.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制 spec 路径', 'Copy spec path')) : null, figure.specFile ? h('button', { type: 'button', className: 'rs-btn', disabled: figuresStatus === 'loading', onClick: () => downloadFigureSpec(figure) }, L('下载 spec', 'Download spec')) : null)))) : null) : null;
      const chartColumns = Array.isArray(chartMeta?.columns) ? chartMeta.columns : [];
      const chartNumericColumns = chartColumns.filter(column => column.kind === 'numeric');
      const columnPicker = (label, value, setValue, columns, { allowEmpty = false, multiple = false } = {}) => h('label', { className: 'rs-chart-field' },
        h('span', null, label),
        h('select', { value, multiple, size: multiple ? Math.min(4, Math.max(2, columns.length)) : undefined, onChange: event => setValue(multiple ? Array.from(event.target.selectedOptions).map(option => option.value) : event.target.value) },
          allowEmpty ? h('option', { value: '' }, L('无', 'None')) : null,
          ...columns.map(column => h('option', { key: column.name, value: column.name }, `${column.name} · ${datasetColumnKindLabel(column.kind)}`))));
      const chartControls = chartType === 'bar' || chartType === 'line'
        ? [columnPicker(L('X 轴 / 分组列', 'X / category column'), chartX, setChartX, chartColumns),
          columnPicker(L('数值列（可多选）', 'Value columns (multi-select)'), chartValueColumns, setChartValueColumns, chartNumericColumns, { multiple: true }),
          h('label', { className: 'rs-chart-field' }, h('span', null, L('聚合方式', 'Aggregate')), h('select', { value: chartAggregate, onChange: event => setChartAggregate(event.target.value) }, ...[['mean', L('均值', 'Mean')], ['sum', L('总和', 'Sum')], ['median', L('中位数', 'Median')], ['count', L('计数', 'Count')], ['none', L('不聚合', 'None')]].map(item => h('option', { key: item[0], value: item[0] }, item[1])))),
          h('label', { className: 'rs-chart-check' }, h('input', { type: 'checkbox', checked: chartShowStd, onChange: event => setChartShowStd(event.target.checked) }), L('均值图显示标准差误差棒', 'Show SD error bars for means'))]
        : chartType === 'scatter'
          ? [columnPicker(L('X 轴（数值）', 'X (numeric)'), chartX, setChartX, chartNumericColumns), columnPicker(L('Y 轴（数值）', 'Y (numeric)'), chartY, setChartY, chartNumericColumns), columnPicker(L('分组（可选）', 'Group (optional)'), chartGroup, setChartGroup, chartColumns, { allowEmpty: true })]
          : chartType === 'hist'
            ? [columnPicker(L('数值列', 'Value column'), chartValue, setChartValue, chartNumericColumns), h('label', { className: 'rs-chart-field' }, h('span', null, L('分箱数（可选）', 'Bins (optional)')), h('input', { type: 'number', min: 3, max: 100, value: chartBins, onChange: event => setChartBins(event.target.value) }))]
            : chartType === 'box'
              ? [columnPicker(L('分组列', 'Category column'), chartX, setChartX, chartColumns), columnPicker(L('数值列', 'Value column'), chartValue, setChartValue, chartNumericColumns)]
              : chartType === 'heatmap'
                ? [columnPicker(L('行变量', 'Row variable'), chartRow, setChartRow, chartColumns), columnPicker(L('列变量', 'Column variable'), chartColumn, setChartColumn, chartColumns), columnPicker(L('数值列（均值）', 'Value column (mean)'), chartValue, setChartValue, chartNumericColumns)]
                : chartType === 'roc' || chartType === 'pr'
                  ? [columnPicker(L('真实标签列（0/1 数值）', 'True label column (numeric 0/1)'), chartLabel, setChartLabel, chartNumericColumns), columnPicker(L('分数列', 'Score column'), chartScore, setChartScore, chartNumericColumns)]
                  : [columnPicker(L('真实标签列', 'True label column'), chartTruth, setChartTruth, chartColumns), columnPicker(L('预测标签列', 'Predicted label column'), chartPred, setChartPred, chartColumns)];
      const applyChartPreset = (type) => {
        setChartType(type); setChartTheme('colorblind'); setChartError('');
        setChartNotice(L('已应用图表预设；可继续调整变量后生成。', 'Chart preset applied; adjust variables and generate.'));
      };
      const activeChartSource = chartSources.find(item => item.path === chartPath);
      const chartPanel = chartPanelOpen ? h('section', { className: `rs-chart-panel${chartBusy ? ' is-busy' : ''}`, 'aria-label': L('图表工作台', 'Chart workbench'), 'aria-busy': chartBusy },
        h('div', { className: 'rs-pane-title' }, h('span', null, L('图表工作台', 'Chart workbench')), h('button', { type: 'button', className: 'rs-btn', onClick: () => setChartPanelOpen(false) }, L('关闭', 'Close'))),
        h('p', { className: 'rs-chart-hint' }, L('从已登记数据集或任意工作区 CSV/TSV/JSON/XLSX 读取列，选择变量生成可复现图表；PNG/SVG、spec 与 manifest 自动进入图库。', 'Inspect columns from a registered dataset or any workspace CSV/TSV/JSON/XLSX, choose variables, and generate a reproducible figure; PNG/SVG, spec and manifest enter the gallery automatically.')),
      chartBusy ? h('div', { className: 'rs-progress', role: 'progressbar', 'aria-label': L('图表任务进行中', 'Chart task running'), 'aria-valuetext': L('进行中', 'In progress') }, h('span', { className: 'rs-progress-bar' })) : null,
        h('div', { className: 'rs-chart-source' },
          h('select', { className: 'rs-filter-select', value: chartSources.some(item => item.path === chartPath) ? chartPath : '', 'aria-label': L('选择已登记数据集', 'Choose registered dataset'), onChange: event => { setChartPath(event.target.value); setChartMeta(null); setChartError(''); setChartNotice(''); } },
            h('option', { value: '' }, L('选择已登记数据集…', 'Choose a registered dataset…')),
            ...chartSources.map(dataset => h('option', { key: dataset.id, value: dataset.path }, `${dataset.title} · ${dataset.path}`))),
          h('input', { className: 'rs-chart-path', type: 'text', value: chartPath, placeholder: L('或输入工作区数据路径，如 data/demo.csv', 'Or enter a workspace data path, e.g. data/demo.csv'), 'aria-label': L('数据文件路径', 'Data file path'), onChange: event => { setChartPath(event.target.value); setChartMeta(null); setChartError(''); setChartNotice(''); } }),
          h('button', { type: 'button', className: 'rs-btn', onClick: inspectChartDataset, disabled: chartBusy || !chartPath.trim() }, chartBusy && chartMetaStatus === 'loading' ? L('读取中…', 'Inspecting…') : L('读取列', 'Inspect columns'))),
        chartSourceStatus === 'loading' ? h('div', { className: 'rs-chart-status rs-loading-status' }, L('正在读取已登记数据集…', 'Loading registered datasets…')) : null,
        h('div', { className: 'rs-chart-source-context' },
          activeChartSource ? h('span', { className: 'rs-chart-source-badge' }, `${L('已登记数据集', 'Registered dataset')} · ${activeChartSource.title || activeChartSource.id}`) : (chartPath.trim() ? h('span', { className: 'rs-chart-source-badge is-custom' }, L('手动工作区路径', 'Manual workspace path')) : null),
          chartPath.trim() ? h('span', { className: 'rs-chart-source-hint' }, chartMeta ? L('列画像已就绪；切换路径后请重新读取列。', 'Column profile ready; inspect again after changing the path.') : L('选择数据源后点击“读取列”获取列画像。', 'After choosing a data source, click “Inspect columns” to load the column profile.')) : null),
        chartMeta ? h('div', { className: 'rs-chart-builder' },
          h('div', { className: 'rs-chart-meta' }, `${L('行数', 'Rows')}: ${chartMeta.rows} · ${L('列数', 'Columns')}: ${chartMeta.columns.length} · ${chartPath}`, chartSources.some(item => item.path === chartPath) ? h('button', { type: 'button', className: 'rs-btn', onClick: () => { const dataset = chartSources.find(item => item.path === chartPath); if (dataset) { setView('data'); openDatasetEditor(dataset); } } }, L('管理数据集', 'Manage dataset')) : null),
          h('div', { className: 'rs-chart-grid' },
            h('label', { className: 'rs-chart-field' }, h('span', null, L('图型', 'Chart type')), h('select', { value: chartType, onChange: event => setChartType(event.target.value) }, ...[['bar', 'bar'], ['line', 'line'], ['scatter', 'scatter'], ['box', 'box'], ['hist', 'hist'], ['heatmap', 'heatmap'], ['roc', 'ROC'], ['pr', 'PR'], ['confusion', 'confusion']].map(item => h('option', { key: item[0], value: item[0] }, figureTypeLabel(item[0]))))),
            ...chartControls,
            h('label', { className: 'rs-chart-field' }, h('span', null, L('主题', 'Theme')), h('select', { value: chartTheme, onChange: event => setChartTheme(event.target.value) }, ...[['colorblind', 'colorblind'], ['ocean', 'ocean'], ['warm', 'warm'], ['forest', 'forest']].map(item => h('option', { key: item[0], value: item[0] }, chartThemeLabel(item[0]))))),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: chartTrendline, onChange: event => setChartTrendline(event.target.checked) }), L('散点图显示线性趋势线', 'Linear trendline for scatter plot')),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: chartFormats.includes('png'), onChange: () => setChartFormats(prev => prev.includes('png') ? prev.filter(item => item !== 'png') : [...prev, 'png']) }), 'PNG'),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: chartFormats.includes('svg'), onChange: () => setChartFormats(prev => prev.includes('svg') ? prev.filter(item => item !== 'svg') : [...prev, 'svg']) }), 'SVG'),
            h('label', { className: 'rs-chart-field rs-chart-wide' }, h('span', null, L('标题（可选）', 'Title (optional)')), h('input', { type: 'text', value: chartTitle, onChange: event => setChartTitle(event.target.value), placeholder: L('图表标题', 'Chart title') })),
            h('label', { className: 'rs-chart-field' }, h('span', null, L('X 轴标签（可选）', 'X-axis label (optional)')), h('input', { type: 'text', value: chartXLabel, onChange: event => setChartXLabel(event.target.value), placeholder: L('例如：训练轮数', 'e.g. Training epochs') })),
            h('label', { className: 'rs-chart-field' }, h('span', null, L('Y 轴标签（可选）', 'Y-axis label (optional)')), h('input', { type: 'text', value: chartYLabel, onChange: event => setChartYLabel(event.target.value), placeholder: L('例如：准确率', 'e.g. Accuracy') })),
            h('label', { className: 'rs-chart-field' }, h('span', null, L('宽度（英寸）', 'Width (in)')), h('input', { type: 'number', min: 3, max: 20, step: '0.1', value: chartWidth, onChange: event => setChartWidth(event.target.value) })),
            h('label', { className: 'rs-chart-field' }, h('span', null, L('高度（英寸）', 'Height (in)')), h('input', { type: 'number', min: 2.5, max: 16, step: '0.1', value: chartHeight, onChange: event => setChartHeight(event.target.value) })),
            h('label', { className: 'rs-chart-field' }, h('span', null, L('DPI（72–600）', 'DPI (72–600)')), h('input', { type: 'number', min: 72, max: 600, step: 1, value: chartDpi, onChange: event => setChartDpi(event.target.value) }))),
          h('div', { className: 'rs-chart-actions' }, h('span', { className: 'rs-pane-kicker' }, L('预设', 'Presets')), ...[['bar', L('柱状', 'Bar')], ['box', L('箱线', 'Box')], ['hist', L('直方图', 'Hist')], ['scatter', L('散点', 'Scatter')], ['line', L('折线', 'Line')]].map(item => h('button', { type: 'button', key: item[0], className: 'rs-btn', disabled: chartBusy, onClick: () => applyChartPreset(item[0]) }, item[1])), h('button', { type: 'button', className: 'rs-btn rs-btn-primary', onClick: generateWorkbenchChart, disabled: chartBusy }, chartBusy ? L('生成中…', 'Generating…') : L('生成图表并加入图库', 'Generate chart & add to gallery')))) : null,
        chartError ? h('div', { className: 'rs-chart-status rs-web-error', role: 'alert' }, chartError) : null,
        chartNotice ? h('div', { className: 'rs-chart-status rs-chart-success', role: 'status' }, chartNotice) : null) : null;
      const setReviewField = (key, value) => setReviewForm(previous => ({ ...previous, [key]: value }));
      const reviewPrismaRows = reviewDetail?.prisma ? [
        [L('识别记录', 'Identified'), reviewDetail.prisma.identified], [L('去除重复', 'Duplicates removed'), reviewDetail.prisma.duplicatesRemoved], [L('已筛选', 'Screened'), reviewDetail.prisma.recordsScreened],
        [L('标题摘要排除', 'Title/abstract excluded'), reviewDetail.prisma.titleAbstractExcluded], [L('寻求全文', 'Full text sought'), reviewDetail.prisma.fullTextSought], [L('全文评估', 'Full text assessed'), reviewDetail.prisma.fullTextAssessed],
        [L('全文排除', 'Full text excluded'), reviewDetail.prisma.fullTextExcluded], [L('最终纳入', 'Included'), reviewDetail.prisma.included], [L('待定/可能', 'Pending / maybe'), reviewDetail.prisma.pending], [L('已追踪记录', 'Records tracked'), reviewDetail.prisma.recordsTracked],
      ] : [];
      const systematicReviewWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('系统综述工作台', 'Systematic review workbench'), 'aria-busy': reviewBusy },
        h('h2', null, L('系统综述工作台', 'Systematic review workbench')),
        h('p', null, L('创建系统综述，维护研究问题、协议、纳入/排除标准与数据库来源；基于本地筛选记录自动计算 PRISMA 流程计数。', 'Create systematic reviews with a question, protocol, inclusion/exclusion criteria and database sources; PRISMA counts are derived from locally tracked screening records.')),
        reviewStatus === 'loading' ? h('div', { className: 'rs-module-hint' }, L('正在读取系统综述…', 'Loading systematic reviews…')) : null,
        reviewError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, reviewError) : null,
        reviewNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, reviewNotice) : null,
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: refreshReviewList }, L('刷新综述', 'Refresh reviews')), h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: reviewBusy, onClick: newReviewForm }, L('新建综述', 'New review')), h('label', { className: 'rs-writing-field' }, h('span', null, L('按状态筛选综述', 'Filter reviews by status')), h('select', { className: `rs-task-input${reviewStatusFilter ? ' is-active' : ''}`, value: reviewStatusFilter, 'aria-label': L('按状态筛选综述', 'Filter reviews by status'), onChange: event => setReviewStatusFilter(event.target.value) }, h('option', { value: '' }, L('全部状态', 'All statuses')), h('option', { value: 'active' }, reviewStatusLabel('active')), h('option', { value: 'completed' }, reviewStatusLabel('completed')))), h('label', { className: 'rs-writing-field' }, h('span', null, L('综述排序', 'Sort reviews')), h('select', { className: `rs-task-input${reviewSortMode !== 'default' ? ' is-active' : ''}`, value: reviewSortMode, 'aria-label': L('综述排序', 'Sort reviews'), onChange: event => setReviewSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')), h('option', { value: 'status' }, L('按综述状态', 'By review status')))), h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy || !visibleReviewList.length, title: L('复制当前筛选与排序下的系统综述 Markdown 摘要', 'Copy a Markdown summary of systematic reviews under the current filter and sort'), onClick: copyReviewList }, L('复制当前列表', 'Copy current list')), (reviewStatusFilter || reviewSortMode !== 'default') ? h('button', { type: 'button', className: 'rs-btn', onClick: () => { setReviewStatusFilter(''); setReviewSortMode('default'); } }, L('重置筛选与排序', 'Reset filters and sorting')) : null),
        reviewStatus === 'ready' ? h('div', { className: 'rs-module-hint', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, `${visibleReviewList.length} / ${reviewList.length} ${L('篇综述', 'reviews')}${reviewStatusFilter ? ` · ${reviewStatusLabel(reviewStatusFilter)}` : ''}`) : null,
        h('div', { className: 'rs-writing-section-list' }, visibleReviewList.length ? h(React.Fragment, null, ...visibleReviewList.map(review => h('button', { type: 'button', key: `review-${review.id}`, className: `rs-chip-btn rs-review-chip-${review.status === 'completed' ? 'done' : 'active'}`, disabled: reviewBusy, onClick: () => openReviewEditor(review.id) }, `${review.title} · ${reviewStatusLabel(review.status)} · ${L('纳入', 'included')} ${review.included ?? 0} · ${L('待定', 'pending')} ${review.pending ?? 0}`))) : (reviewStatus === 'ready' ? h('div', { className: 'rs-module-hint' }, reviewList.length ? L('当前状态筛选下没有综述。', 'No systematic reviews match the current status filter.') : L('还没有系统综述。填写下方基本信息并创建第一个综述。', 'No systematic reviews yet. Fill in the form below to create the first one.')) : null)),
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveReviewNow(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('综述标题 *', 'Review title *')), h('input', { type: 'text', value: reviewForm.title, maxLength: 500, onChange: event => setReviewField('title', event.target.value), placeholder: L('例如：某疗法的系统综述', 'e.g. A systematic review of a treatment') })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: reviewForm.status, onChange: event => setReviewField('status', event.target.value) }, h('option', { value: 'active' }, reviewStatusLabel('active')), h('option', { value: 'completed' }, reviewStatusLabel('completed')))),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('研究问题', 'Review question')), h('textarea', { rows: 2, value: reviewForm.question, maxLength: 5000, onChange: event => setReviewField('question', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('综述协议', 'Review protocol')), h('textarea', { rows: 3, value: reviewForm.protocol, maxLength: 30000, onChange: event => setReviewField('protocol', event.target.value), placeholder: L('检索策略、PICO、筛选流程、数据提取与偏倚评估计划…', 'Search strategy, PICO, screening workflow, data extraction and risk-of-bias plan…') })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('纳入标准（每行一条）', 'Inclusion criteria (one per line)')), h('textarea', { rows: 3, value: reviewForm.includeCriteria, onChange: event => setReviewField('includeCriteria', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('排除标准（每行一条）', 'Exclusion criteria (one per line)')), h('textarea', { rows: 3, value: reviewForm.excludeCriteria, onChange: event => setReviewField('excludeCriteria', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('数据库来源（每行：来源 | 记录数 | 备注）', 'Sources (one per line: source | records | note)')), h('textarea', { rows: 3, value: reviewForm.sourcesText, onChange: event => setReviewField('sourcesText', event.target.value), placeholder: 'PubMed | 120 | search executed 2026-01-01' }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: reviewBusy || !reviewForm.title.trim(), onClick: saveReviewNow }, reviewDetailId ? L('保存综述修改', 'Save review changes') : L('创建综述', 'Create review'))),
        reviewDetail ? h('div', { className: 'rs-writing-checks' },
          h('strong', null, L('PRISMA 本地计数', 'PRISMA local counts')),
          h('div', { className: 'rs-writing-actions' }, ...reviewPrismaRows.map(([label, value]) => h('span', { key: `review-prisma-${label}`, className: 'rs-task-due' }, `${label}: ${value ?? 0}`))),
          reviewDetail.prisma?.caveat ? h('div', { className: 'rs-writing-check' }, reviewDetail.prisma.caveat) : null,
          h('div', { className: 'rs-writing-check' }, `${L('筛选记录', 'Screening records')}: ${reviewDetail.screeningCount ?? 0} · ${L('证据矩阵', 'Evidence matrix')}: ${reviewDetail.matrixCount ?? 0} · ${L('偏倚评估', 'Risk of bias')}: ${reviewDetail.biasCount ?? 0}`)) : h('div', { className: 'rs-module-hint' }, L('选择已有综述或填写表单创建新综述。', 'Select an existing review or fill the form to create a new one.')),
        reviewDetail ? h('div', { className: 'rs-writing-checks rs-review-screen-form' },
          h('strong', null, L('标题摘要 / 全文筛选', 'Title-abstract / full-text screening')),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveReviewScreeningNow(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('筛选记录标题 *', 'Record title *')), h('input', { type: 'text', value: reviewScreenForm.title, maxLength: 1000, onChange: event => setReviewScreenField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联论文 ID（可选）', 'Linked paper ID (optional)')), h('input', { type: 'text', value: reviewScreenForm.paperId, maxLength: 500, onChange: event => setReviewScreenField('paperId', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('阶段', 'Stage')), h('select', { value: reviewScreenForm.stage, onChange: event => setReviewScreenField('stage', event.target.value) }, h('option', { value: 'title_abstract' }, L('标题摘要', 'Title/abstract')), h('option', { value: 'full_text' }, L('全文', 'Full text')))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('决策', 'Decision')), h('select', { value: reviewScreenForm.decision, onChange: event => setReviewScreenField('decision', event.target.value) }, ...['pending', 'include', 'exclude', 'maybe'].map(value => h('option', { key: value, value }, reviewDecisionLabel(value))))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('作者（逗号分隔）', 'Authors (comma-separated)')), h('input', { type: 'text', value: reviewScreenForm.authorsText, onChange: event => setReviewScreenField('authorsText', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('年份', 'Year')), h('input', { type: 'number', value: reviewScreenForm.year, onChange: event => setReviewScreenField('year', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('期刊/会议', 'Venue')), h('input', { type: 'text', value: reviewScreenForm.venue, onChange: event => setReviewScreenField('venue', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('DOI', 'DOI')), h('input', { type: 'text', value: reviewScreenForm.doi, onChange: event => setReviewScreenField('doi', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('数据库来源', 'Source')), h('input', { type: 'text', value: reviewScreenForm.source, onChange: event => setReviewScreenField('source', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('标签（逗号分隔）', 'Tags (comma-separated)')), h('input', { type: 'text', value: reviewScreenForm.tagsText, onChange: event => setReviewScreenField('tagsText', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('排除原因 / 筛选备注', 'Exclusion reason / screening notes')), h('textarea', { rows: 2, value: reviewScreenForm.reason, maxLength: 2000, onChange: event => setReviewScreenField('reason', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('详细笔记', 'Notes')), h('textarea', { rows: 2, value: reviewScreenForm.notes, maxLength: 10000, onChange: event => setReviewScreenField('notes', event.target.value) })),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: reviewScreenForm.duplicate, onChange: event => setReviewScreenField('duplicate', event.target.checked) }), L('标记为重复记录', 'Mark as duplicate'))),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: reviewBusy || !reviewScreenForm.title.trim(), onClick: saveReviewScreeningNow }, reviewScreenForm.recordId ? L('保存筛选修改', 'Save screening changes') : L('保存筛选记录', 'Save screening record')),
            reviewScreenForm.recordId ? h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => { setReviewScreenForm(blankReviewScreenForm()); setReviewError(''); setReviewNotice(''); } }, L('取消筛选编辑', 'Cancel screening edit')) : null),
          reviewDetail.screeningCount ? h('div', { className: 'rs-review-screening-list' }, ...reviewDetail.screening.map(record => h('div', { key: `review-screening-${record.id}`, className: 'rs-writing-check' },
            h('span', null, `${record.title} · ${record.stage === 'title_abstract' ? L('标题摘要', 'Title/abstract') : L('全文', 'Full text')} · ${reviewDecisionLabel(record.decision)}${record.duplicate ? ` · ${L('重复', 'duplicate')}` : ''}${record.year ? ` · ${record.year}` : ''}${record.reason ? ` · ${record.reason}` : ''}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: reviewBusy, onClick: () => editReviewScreening(record) }, L('编辑筛选', 'Edit screening')),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: reviewBusy, onClick: () => removeReviewScreening(record.id) }, L('移除', 'Remove'))))) : h('div', { className: 'rs-module-hint' }, L('还没有筛选记录。从上方添加标题摘要或全文筛选记录。', 'No screening records yet. Add a title/abstract or full-text record above.'))) : null,
        reviewDetail ? h('div', { className: 'rs-writing-checks rs-review-matrix-form' },
          h('strong', null, L('证据矩阵', 'Evidence matrix')),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveReviewMatrixNow(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('标题', 'Title')), h('input', { type: 'text', value: reviewMatrixForm.title, maxLength: 1000, onChange: event => setReviewMatrixField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联论文 ID（可选）', 'Linked paper ID (optional)')), h('input', { type: 'text', value: reviewMatrixForm.paperId, maxLength: 500, onChange: event => setReviewMatrixField('paperId', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('矩阵列（每行：列名 | 值）', 'Matrix columns (one per line: column | value)')), h('textarea', { rows: 3, value: reviewMatrixForm.columnsText, onChange: event => setReviewMatrixField('columnsText', event.target.value), placeholder: '样本量 | 120\n随访月数 | 12' })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('矩阵备注', 'Matrix notes')), h('textarea', { rows: 2, value: reviewMatrixForm.notes, onChange: event => setReviewMatrixField('notes', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: reviewBusy || (!reviewMatrixForm.title.trim() && !reviewMatrixForm.paperId.trim()), onClick: saveReviewMatrixNow }, reviewMatrixForm.rowId ? L('保存矩阵行修改', 'Save matrix row changes') : L('保存矩阵行', 'Save matrix row')),
            reviewMatrixForm.rowId ? h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => { setReviewMatrixForm(blankReviewMatrixForm()); setReviewError(''); setReviewNotice(''); } }, L('取消矩阵编辑', 'Cancel matrix edit')) : null),
          reviewDetail.matrixCount ? h('div', { className: 'rs-review-matrix-list' }, ...reviewDetail.matrix.map(row => h('div', { key: `review-matrix-${row.id}`, className: 'rs-writing-check' },
            h('span', null, `${row.title}${row.year ? ` · ${row.year}` : ''} · ${Object.entries(row.columns || {}).map(([key, value]) => `${key}=${Array.isArray(value) ? value.join('; ') : value ?? ''}`).join(' · ') || L('无矩阵列', 'No columns')}${row.notes ? ` · ${row.notes}` : ''}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: reviewBusy, onClick: () => editReviewMatrixRow(row) }, L('编辑矩阵行', 'Edit matrix row'))))) : h('div', { className: 'rs-module-hint' }, L('还没有证据矩阵行。填写标题和矩阵列后保存。', 'No evidence matrix rows yet. Add a title and matrix columns above.'))) : null,
        reviewDetail ? h('div', { className: 'rs-writing-checks rs-review-bias-form' },
          h('strong', null, L('偏倚风险评估', 'Risk-of-bias assessment')),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveReviewBiasNow(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('标题', 'Title')), h('input', { type: 'text', value: reviewBiasForm.title, maxLength: 1000, onChange: event => setReviewBiasField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联论文 ID（可选）', 'Linked paper ID (optional)')), h('input', { type: 'text', value: reviewBiasForm.paperId, maxLength: 500, onChange: event => setReviewBiasField('paperId', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('评估工具', 'Assessment tool')), h('input', { type: 'text', value: reviewBiasForm.tool, maxLength: 200, placeholder: L('例如：RoB 2 / ROBINS-I', 'e.g. RoB 2 / ROBINS-I'), onChange: event => setReviewBiasField('tool', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('总体判定', 'Overall judgement')), h('input', { type: 'text', value: reviewBiasForm.overall, maxLength: 100, placeholder: 'low / some_concerns / high / unclear', onChange: event => setReviewBiasField('overall', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('偏倚域（每行：域名称 | 判定 | 理由）', 'Domains (one per line: domain | judgement | rationale)')), h('textarea', { rows: 3, value: reviewBiasForm.domainsText, onChange: event => setReviewBiasField('domainsText', event.target.value), placeholder: '随机化 | low | 方法充分\n结局评估 | some_concerns | 评估者未设盲' })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('偏倚评估备注', 'Risk-of-bias notes')), h('textarea', { rows: 2, value: reviewBiasForm.notes, onChange: event => setReviewBiasField('notes', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: reviewBusy || (!reviewBiasForm.title.trim() && !reviewBiasForm.paperId.trim()), onClick: saveReviewBiasNow }, reviewBiasForm.biasId ? L('保存偏倚修改', 'Save bias changes') : L('保存偏倚评估', 'Save bias assessment')),
            reviewBiasForm.biasId ? h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => { setReviewBiasForm(blankReviewBiasForm()); setReviewError(''); setReviewNotice(''); } }, L('取消偏倚编辑', 'Cancel bias edit')) : null),
          reviewDetail.biasCount ? h('div', { className: 'rs-review-bias-list' }, ...reviewDetail.bias.map(row => h('div', { key: `review-bias-${row.id}`, className: 'rs-writing-check' },
            h('span', null, `${row.title} · ${row.tool || L('未选工具', 'No tool')} · ${L('总体', 'Overall')} ${row.overall ? reviewBiasLabel(row.overall) : '—'} · ${Object.entries(row.domains || {}).map(([name, domain]) => `${name}=${reviewBiasLabel(domain?.judgement || 'unclear')}`).join(', ') || L('无偏倚域', 'No domains')}${row.notes ? ` · ${row.notes}` : ''}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: reviewBusy, onClick: () => editReviewBiasRow(row) }, L('编辑偏倚评估', 'Edit bias assessment'))))) : h('div', { className: 'rs-module-hint' }, L('还没有偏倚评估。填写标题和偏倚域后保存。', 'No risk-of-bias assessments yet. Add a title and bias domains above.'))) : null,
        reviewDetail ? h('div', { className: 'rs-writing-checks rs-review-export' },
          h('strong', null, L('系统综述导出', 'Systematic review export')),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => exportReviewNow('markdown') }, L('导出 Markdown', 'Export Markdown')),
            h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => exportReviewNow('csv') }, L('导出 CSV', 'Export CSV')),
            h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => exportReviewNow('json') }, L('导出 JSON', 'Export JSON')),
            h('button', { type: 'button', className: 'rs-btn', disabled: reviewBusy, onClick: () => refreshReviewExports() }, L('刷新导出文件', 'Refresh exports'))),
          reviewExportFiles.length ? h('div', { className: 'rs-review-export-list' }, ...reviewExportFiles.map(file => h('div', { key: `review-export-${file.path}`, className: 'rs-writing-check' },
            h('span', null, `${file.name || file.path} · ${file.format || ''} · ${file.bytes ?? 0} bytes · ${String(file.updatedAt || '').slice(0, 10)}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: reviewBusy, onClick: () => downloadReviewExportFile(file) }, L('下载', 'Download'))))) : h('div', { className: 'rs-module-hint' }, L('还没有导出文件。点击上方格式按钮生成。', 'No exported files yet. Use a format button above.'))) : null);
      const bibliographyWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('本地书目库', 'Local bibliography'), 'aria-busy': bibBusy },
        h('h2', null, L('本地书目库', 'Local bibliography')),
        h('p', null, L('管理可导出的本地书目：从当前阅读论文添加条目、导入 BibTeX 或 JSON、去重、移除，并导出 BibTeX、JSON 或 CSL JSON。', 'Manage exportable local bibliography entries: add the current paper, import BibTeX or JSON, deduplicate, remove and export BibTeX, JSON or CSL JSON.')),
        bibStatus === 'loading' ? h('div', { className: 'rs-module-hint rs-loading-status' }, L('正在读取书目库…', 'Loading bibliography…')) : null,
        bibError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, bibError) : null,
        bibNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, bibNotice) : null,
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy, onClick: refreshBibliography }, L('刷新书目', 'Refresh bibliography')),
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy || !selectedPaper, onClick: addSelectedPaperToBibliography }, selectedPaper ? L('将当前论文加入书目', 'Add current paper') : L('先选择一篇论文', 'Select a paper first')),
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy || !bibEntries.length, onClick: dedupeBibliographyNow }, L('去重书目', 'Deduplicate bibliography')),
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy || !bibEntries.length, onClick: copyBibliographyNow }, L('复制 BibTeX', 'Copy BibTeX')),
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy || !bibEntries.length, onClick: () => exportBibliographyNow('bibtex') }, 'BibTeX'),
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy || !bibEntries.length, onClick: () => exportBibliographyNow('json') }, 'JSON'),
          h('button', { type: 'button', className: 'rs-btn', disabled: bibBusy || !bibEntries.length, onClick: () => exportBibliographyNow('csljson') }, 'CSL JSON')),
        h('div', { className: 'rs-writing-checks rs-bibliography-panel' },
          h('strong', null, `${L('书目条目', 'Bibliography entries')}: ${bibEntries.length}`),
          bibEntries.length ? h('div', { className: 'rs-bibliography-list' }, ...bibEntries.map(entry => h('div', { key: `bib-${entry.key}`, className: 'rs-writing-check rs-bibliography-item' },
            h('span', null, `${entry.key} · ${bibEntryTypeLabel(entry.type)} · ${entry.fields?.title || ''}${entry.fields?.year ? ` · ${entry.fields.year}` : ''}${entry.fields?.doi ? ` · ${entry.fields.doi}` : ''}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: bibBusy, onClick: () => removeBibliographyEntry(entry.key) }, L('移除', 'Remove'))))) : h('div', { className: 'rs-module-hint' }, L('书目库为空。可从当前阅读论文加入，或导入 BibTeX / JSON。', 'Bibliography is empty. Add the current paper or import BibTeX / JSON.'))),
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('导入 BibTeX 或 JSON', 'Import BibTeX or JSON')), h('textarea', { rows: 5, value: bibImportText, onChange: event => setBibImportText(event.target.value), placeholder: '@article{...}\n或 JSON 数组' })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('导入格式', 'Import format')), h('select', { value: bibImportFormat, onChange: event => setBibImportFormat(event.target.value) }, h('option', { value: 'auto' }, L('自动识别', 'Auto-detect')), h('option', { value: 'bibtex' }, 'BibTeX'), h('option', { value: 'json' }, 'JSON'))),
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: bibOverwrite, onChange: event => setBibOverwrite(event.target.checked) }), L('覆盖已有条目', 'Overwrite existing entries'))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: bibBusy || !bibImportText.trim(), onClick: importBibliographyNow }, L('导入书目', 'Import bibliography'))));
      const citationNetworkWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('引文网络与领域脉络', 'Citation network & research landscape'), 'aria-busy': citationTraceBusy || citationLandscapeBusy },
        h('h2', null, L('引文网络与领域脉络', 'Citation network & research landscape')),
        h('p', null, L('以当前本地论文、DOI 或标题为种子，调用 OpenAlex 抓取参考文献和被引文献；也可按领域检索词分析样本中的年份、期刊、关键词和高被引论文。结果受检索来源与样本限制，不等同于系统综述。', 'Trace references and citing works via OpenAlex from the current local paper, a DOI or a title; analyze a sampled field by year, venue, keywords and highly cited papers. Results depend on queried sources and sample limits and are not a systematic review.')),
        h('strong', null, L('引文追踪（OpenAlex）', 'Citation tracing (OpenAlex)')),
        citationTraceError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, citationTraceError) : null,
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn', disabled: citationTraceBusy || !selectedId, onClick: () => runCitationTrace(true) }, citationTraceBusy ? L('追踪中…', 'Tracing…') : L('追踪当前论文', 'Trace current paper')),
          h('span', { className: 'rs-writing-check' }, selectedPaper ? selectedPaper.title : L('阅读区未选择论文', 'No paper selected'))),
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('种子 DOI', 'Seed DOI')), h('input', { type: 'text', value: citationTraceForm.doi, onChange: event => setCitationTraceField('doi', event.target.value), placeholder: '10.xxxx/xxxxx' })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('种子标题', 'Seed title')), h('input', { type: 'text', value: citationTraceForm.title, maxLength: 500, onChange: event => setCitationTraceField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('参考文献/被引数量上限（1–25）', 'Reference/citation limit (1–25)')), h('input', { type: 'number', min: 1, max: 25, value: citationTraceForm.limit, onChange: event => setCitationTraceField('limit', event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: citationTraceBusy || (!citationTraceForm.doi.trim() && !citationTraceForm.title.trim()), onClick: () => runCitationTrace(false) }, L('按 DOI / 标题追踪', 'Trace by DOI / title'))),
        citationTrace ? h('div', { className: 'rs-writing-checks rs-citation-results' },
          h('strong', null, L('追踪种子', 'Trace seed')),
          h('div', { className: 'rs-writing-check' }, `${citationTrace.seed?.title || ''}${citationTrace.seed?.year ? ` · ${citationTrace.seed.year}` : ''}${citationTrace.seed?.doi ? ` · DOI ${citationTrace.seed.doi}` : ''}`),
          h('div', { className: 'rs-writing-check' }, `${L('参考文献', 'References')}: ${citationTrace.counts?.references ?? (citationTrace.references || []).length} (${L('可用', 'available')} ${citationTrace.counts?.referencesAvailable ?? '—'}) · ${L('被引文献', 'Citing works')}: ${citationTrace.counts?.citations ?? (citationTrace.citations || []).length} · ${L('来源', 'Source')}: ${citationTrace.source || 'openalex'}`),
          citationTrace.traceFile ? h('div', { className: 'rs-writing-check' }, `${L('保存到', 'Saved to')}: ${citationTrace.traceFile}`) : null,
          (citationTrace.warnings || []).length ? h('div', { className: 'rs-writing-check' }, `${L('警告', 'Warnings')}: ${citationTrace.warnings.length} · ${citationTrace.warnings.slice(0, 3).map(warning => `${warning.relation || ''}:${warning.error || ''}`).join(' | ')}`) : null,
          h('pre', { className: 'rs-writing-report-content' }, citationTrace.mermaid || ''),
          citationTrace.mermaid ? h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const text = citationTrace.mermaid || ''; try { const copied = await copyTextOrDownload(text, 'citation-network.mmd', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制 Mermaid 引文图。', 'Mermaid citation graph copied.') : L('已下载 citation-network.mmd。', 'Downloaded citation-network.mmd.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制 Mermaid 图', 'Copy Mermaid'))) : null,
          (citationTrace.references || []).length ? h('div', { className: 'rs-writing-actions' }, ...citationTrace.references.slice(0, 25).map(item => h('a', { key: `cite-ref-${item.id || item.title}`, className: 'rs-chip-link', href: item.url || undefined, target: '_blank', rel: 'noreferrer noopener' }, `${item.title || ''}${item.year ? ` (${item.year})` : ''}`))) : null,
          (citationTrace.citations || []).length ? h('div', { className: 'rs-writing-actions' }, ...citationTrace.citations.slice(0, 25).map(item => h('a', { key: `cite-citing-${item.id || item.title}`, className: 'rs-chip-link', href: item.url || undefined, target: '_blank', rel: 'noreferrer noopener' }, `${item.title || ''}${item.year ? ` (${item.year})` : ''}${item.citations !== null && item.citations !== undefined ? ` · cited ${item.citations}` : ''}`))) : null) : null,
        h('strong', null, L('领域检索脉络', 'Research landscape')),
        citationLandscapeError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, citationLandscapeError) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('领域检索词', 'Landscape query')), h('input', { type: 'text', value: citationLandscapeForm.query, maxLength: 500, onChange: event => setCitationLandscapeField('query', event.target.value), placeholder: L('例如：single-cell RNA sequencing', 'e.g. single-cell RNA sequencing') })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('样本上限（1–20）', 'Sample limit (1–20)')), h('input', { type: 'number', min: 1, max: 20, value: citationLandscapeForm.limit, onChange: event => setCitationLandscapeField('limit', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('起始年份', 'Year from')), h('input', { type: 'number', value: citationLandscapeForm.yearFrom, onChange: event => setCitationLandscapeField('yearFrom', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('结束年份', 'Year to')), h('input', { type: 'number', value: citationLandscapeForm.yearTo, onChange: event => setCitationLandscapeField('yearTo', event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: citationLandscapeBusy || citationLandscapeForm.query.trim().length < 2, onClick: runCitationLandscape }, citationLandscapeBusy ? L('分析中…', 'Analyzing…') : L('分析领域脉络', 'Analyze landscape'))),
        citationLandscape ? h('div', { className: 'rs-writing-checks' },
          h('strong', null, `${L('领域', 'Landscape')}: ${citationLandscape.query} · ${L('样本', 'sample')} ${citationLandscape.count ?? 0}`),
          h('div', { className: 'rs-writing-check' }, `${L('来源状态', 'Source status')}: ${(citationLandscape.sourceStatus || []).map(source => `${source.name}:${source.status}${source.returned !== undefined ? `(${source.returned})` : ''}`).join(' · ')}`),
          (citationLandscape.byYear || []).length ? h('div', { className: 'rs-writing-check' }, `${L('年份分布', 'By year')}: ${citationLandscape.byYear.map(item => `${item.name}:${item.count}`).join(' · ')}`) : null,
          (citationLandscape.topVenues || []).length ? h('div', { className: 'rs-writing-check' }, `${L('核心期刊/会议', 'Top venues')}: ${citationLandscape.topVenues.map(item => `${item.name}:${item.count}`).join(' · ')}`) : null,
          (citationLandscape.topKeywords || []).length ? h('div', { className: 'rs-writing-check' }, `${L('标题关键词', 'Title keywords')}: ${citationLandscape.topKeywords.map(item => `${item.name}:${item.count}`).join(' · ')}`) : null,
          (citationLandscape.topPapers || []).length ? h('div', { className: 'rs-writing-actions' }, ...citationLandscape.topPapers.map(item => h('a', { key: `landscape-${item.doi || item.title}`, className: 'rs-chip-link', href: item.url || (item.doi ? `https://doi.org/${String(item.doi).replace(/^https?:\/\/doi\.org\//i, '')}` : undefined), target: '_blank', rel: 'noreferrer noopener' }, `${item.title || ''}${item.year ? ` (${item.year})` : ''}${item.citations !== null && item.citations !== undefined ? ` · cited ${item.citations}` : ''}`))) : null,
          citationLandscape.caveat ? h('div', { className: 'rs-writing-check' }, citationLandscape.caveat) : null,
          citationLandscape.markdownFile ? h('div', { className: 'rs-writing-check' }, `${L('Markdown 文件', 'Markdown file')}: ${citationLandscape.markdownFile}`) : null,
          citationLandscape.jsonFile ? h('div', { className: 'rs-writing-check' }, `${L('JSON 文件', 'JSON file')}: ${citationLandscape.jsonFile}`) : null) : null);
      const savedQueryResultLinks = queryResult && (queryResult.results || []).length ? h('div', { className: 'rs-writing-actions' }, ...(queryResult.results || []).map((paper, index) => {
        const doi = paper.doi ? String(paper.doi).replace(/^https?:\/\/doi\.org\//i, '') : '';
        return h('a', { key: `query-result-${index}-${doi || paper.title}`, className: 'rs-chip-link', href: paper.url || (doi ? `https://doi.org/${doi}` : undefined), target: '_blank', rel: 'noreferrer noopener' }, `${paper.title || ''}${paper.year ? ` (${paper.year})` : ''}${paper.venue ? ` · ${paper.venue}` : ''}${paper.citations !== null && paper.citations !== undefined ? ` · cited ${paper.citations}` : ''}`);
      })) : null;
      const savedSearchWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('检索式工作台', 'Saved search workbench'), 'aria-busy': queryBusy },
        h('h2', null, L('检索式工作台', 'Saved search workbench')),
        h('p', null, L('构建可复用的文献检索式：all/any/none 布尔词、标题/作者过滤、年份、语言、开放获取和来源；可预览、保存、加载、运行并删除。保存的每次运行会记录时间与结果数量。', 'Build reusable literature queries with all/any/none terms, title/author filters, year, language, open access and sources; preview, save, load, run and remove them. Each run of a saved query records time and result count.')),
        savedQueryError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, savedQueryError) : null,
        savedQueryNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, savedQueryNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('检索式名称', 'Saved query name')), h('input', { type: 'text', value: searchQueryForm.name, maxLength: 200, onChange: event => setSearchQueryField('name', event.target.value), placeholder: L('例如：graph neural networks 综述', 'e.g. graph neural networks review') })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('候选结果上限（1–100）', 'Candidate limit (1–100)')), h('input', { type: 'number', min: 1, max: 100, value: searchQueryForm.limit, onChange: event => setSearchQueryField('limit', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('原始检索式（可选，填写后保存为原始式）', 'Raw query (optional; if filled, saved as a raw query)')), h('textarea', { rows: 2, value: searchQueryForm.rawQuery, maxLength: 500, onChange: event => setSearchQueryField('rawQuery', event.target.value), placeholder: 'e.g. (graph neural network) AND drug discovery' })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('all（每行一个关键词，全部匹配）', 'all (one per line, AND)')), h('textarea', { rows: 2, value: searchQueryForm.all, onChange: event => setSearchQueryField('all', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('any（每行一个关键词，任一匹配）', 'any (one per line, OR)')), h('textarea', { rows: 2, value: searchQueryForm.any, onChange: event => setSearchQueryField('any', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('none（每行一个关键词，排除）', 'none (one per line, NOT)')), h('textarea', { rows: 2, value: searchQueryForm.none, onChange: event => setSearchQueryField('none', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('标题过滤（每行一个）', 'Title filter (one per line)')), h('textarea', { rows: 2, value: searchQueryForm.title, onChange: event => setSearchQueryField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('作者过滤（每行一个）', 'Author filter (one per line)')), h('textarea', { rows: 2, value: searchQueryForm.author, onChange: event => setSearchQueryField('author', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('起始年份', 'Year from')), h('input', { type: 'number', value: searchQueryForm.yearFrom, onChange: event => setSearchQueryField('yearFrom', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('结束年份', 'Year to')), h('input', { type: 'number', value: searchQueryForm.yearTo, onChange: event => setSearchQueryField('yearTo', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('语言后过滤', 'Language post-filter')), h('select', { value: searchQueryForm.language, onChange: event => setSearchQueryField('language', event.target.value) }, h('option', { value: '' }, L('不限', 'Any')), h('option', { value: 'en' }, 'en'), h('option', { value: 'zh' }, 'zh'))),
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: searchQueryForm.openAccessOnly, onChange: event => setSearchQueryField('openAccessOnly', event.target.checked) }), L('仅开放获取', 'Open access only')),
          h('div', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('检索来源（不勾选使用默认来源）', 'Sources (none checked uses defaults)')), h('div', { className: 'rs-writing-actions' }, ...['arxiv', 'openalex', 'crossref', 'semanticscholar', 'pubmed', 'europepmc', 'dblp'].map(source => h('label', { key: `query-source-${source}`, className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: searchQueryForm.sources.includes(source), onChange: event => setSearchQueryField('sources', event.target.checked ? [...searchQueryForm.sources, source] : searchQueryForm.sources.filter(value => value !== source)) }), source))))),
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn', disabled: queryBusy, onClick: previewSearchQueryNow }, L('预览检索式', 'Preview query')),
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: queryBusy || !searchQueryForm.name.trim(), onClick: saveSearchQueryNow }, L('保存检索式', 'Save query')),
          h('button', { type: 'button', className: 'rs-btn', disabled: queryBusy, onClick: () => runSearchQueryNow('') }, queryBusy ? L('运行中…', 'Running…') : L('运行当前检索式', 'Run current query'))),
        queryPreview ? h('div', { className: 'rs-writing-checks rs-query-preview' },
          h('strong', null, L('检索式预览', 'Query preview')),
          h('pre', { className: 'rs-writing-report-content' }, queryPreview.query || ''),
          queryPreview.note ? h('div', { className: 'rs-writing-check' }, queryPreview.note) : null) : null,
        h('div', { className: 'rs-writing-checks rs-saved-queries-panel' },
          h('strong', null, `${L('已保存检索式', 'Saved queries')}: ${savedQueryList.length}`),
          savedQueryList.length ? h('div', { className: 'rs-saved-query-list' }, ...savedQueryList.map(record => {
            const loadRecord = () => loadSavedQueryIntoForm(record);
            return h('div', { key: `saved-query-${record.id}`, className: 'rs-writing-check rs-saved-query-item' },
              h('span', null, `${record.name} · ${record.query} · ${L('上次运行', 'Last run')} ${record.lastRunAt ? String(record.lastRunAt).slice(0, 10) : '—'} · ${L('结果', 'results')} ${record.lastResultCount ?? '—'}`),
              h('button', { type: 'button', className: 'rs-chip-btn', disabled: queryBusy, onClick: loadRecord }, L('加载', 'Load')),
              h('button', { type: 'button', className: 'rs-chip-btn', disabled: queryBusy, onClick: () => runSearchQueryNow(record.id) }, L('运行', 'Run')),
              h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = record.query || ''; try { const copied = await copyTextOrDownload(text, 'research-query.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制检索式。', 'Search query copied.') : L('已下载 research-query.txt。', 'Downloaded research-query.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制', 'Copy')),
              h('button', { type: 'button', className: 'rs-chip-btn', disabled: queryBusy, onClick: () => removeSavedQueryNow(record.id) }, L('删除', 'Remove')));
          })) : (savedQueryStatus === 'ready' ? h('div', { className: 'rs-module-hint' }, L('还没有已保存检索式。填写名称和检索条件后保存。', 'No saved queries yet. Enter a name and query terms then save.')) : null)),
        queryResult ? h('div', { className: 'rs-writing-checks rs-query-results' },
          h('strong', null, `${L('候选结果', 'Candidate results')}: ${queryResult.name || queryResult.query} · ${L('返回', 'returned')} ${queryResult.count ?? 0}${queryResult.returnedBeforePostFilters !== undefined ? ` (${L('过滤前', 'before post-filters')} ${queryResult.returnedBeforePostFilters})` : ''}`),
          h('div', { className: 'rs-writing-check' }, `${L('检索式', 'Query')}: ${queryResult.query || ''}`),
          h('div', { className: 'rs-writing-check' }, `${L('来源状态', 'Source status')}: ${(queryResult.sources || []).map(source => `${source.name}:${source.status}${source.returned !== undefined ? `(${source.returned})` : ''}`).join(' · ')}`),
          queryResult.note ? h('div', { className: 'rs-writing-check' }, queryResult.note) : null,
          savedQueryResultLinks || h('div', { className: 'rs-module-hint' }, L('当前检索式没有返回候选结果。', 'No candidate results were returned for this query.'))) : null);
      const sourceReaderWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('外部来源与文档阅读器', 'External source & document reader'), 'aria-busy': sourceReaderBusy },
        h('h2', null, L('外部来源与文档阅读器', 'External source & document reader')),
        h('p', null, L('按 DOI、arXiv ID、公共 URL 或工作区本地文档路径读取摘要或全文窗口；展示标题、作者、年份、页面/字符窗口、标题结构、摘要、提示和续读偏移。公网 URL 会经过安全校验，只允许公共 HTTP(S) 地址。', 'Read an abstract or full-text window from a DOI, arXiv ID, public URL or workspace document path; shows title, authors, year, page/char window, headings, abstract, notes and continuation offsets. Public URLs are safety-checked and must be public HTTP(S) addresses.')),
        sourceReaderError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, sourceReaderError) : null,
        sourceReaderNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, sourceReaderNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('来源目标：DOI / arXiv / URL / 本地文档路径', 'Source target: DOI / arXiv / URL / local document path')), h('input', { type: 'text', value: sourceReaderTarget, maxLength: 2000, onChange: event => setSourceReaderTarget(event.target.value), placeholder: L('例如：10.xxxx/xxxxx、arXiv:2301.xxxxx、https://… 或 docs/paper.pdf', 'e.g. 10.xxxx/xxxxx, arXiv:2301.xxxxx, https://… or docs/paper.pdf') })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('读取模式', 'Read mode')), h('select', { value: sourceReaderMode, onChange: event => setSourceReaderMode(event.target.value) }, h('option', { value: 'auto' }, L('自动读取全文', 'Auto full text')), h('option', { value: 'abstract' }, L('仅摘要/预览', 'Abstract/preview only')))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('起始字符偏移', 'Start character offset')), h('input', { type: 'number', min: 0, value: sourceReaderStart, onChange: event => setSourceReaderStart(event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('窗口最大字符（500–50000）', 'Window max chars (500–50000)')), h('input', { type: 'number', min: 500, max: 50000, value: sourceReaderMaxChars, onChange: event => setSourceReaderMaxChars(event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: sourceReaderBusy || !sourceReaderTarget.trim(), onClick: () => runSourceReaderNow() }, sourceReaderBusy ? L('读取中…', 'Reading…') : L('读取来源', 'Read source'))),
        sourceReaderResult ? h('div', { className: 'rs-writing-checks' },
          h('strong', null, `${sourceReaderResult.kind || ''} · ${sourceReaderResult.title || sourceReaderResult.target || sourceReaderTarget}`),
          h('div', { className: 'rs-writing-check' }, `${[sourceReaderResult.authors?.join?.(', '), sourceReaderResult.year, sourceReaderResult.venue].filter(Boolean).join(' · ') || ''}${sourceReaderResult.pageCount ? `${sourceReaderResult.authors?.length || sourceReaderResult.year || sourceReaderResult.venue ? ' · ' : ''}${L('页数', 'pages')} ${sourceReaderResult.pageCount}` : ''}${sourceReaderResult.totalChars !== undefined ? ` · ${L('总字符', 'total chars')} ${sourceReaderResult.totalChars}` : ''}${sourceReaderResult.sourceFormat ? ` · ${sourceReaderResult.sourceFormat}` : ''}${sourceReaderResult.fulltextAvailable !== undefined ? ` · ${L('全文可用', 'full text')} ${sourceReaderResult.fulltextAvailable ? '✓' : '—'}` : ''}`),
          sourceReaderResult.url ? h('div', { className: 'rs-writing-check' }, h('a', { className: 'rs-chip-link', href: sourceReaderResult.url, target: '_blank', rel: 'noreferrer noopener' }, `${L('来源链接', 'Source link')} ↗`)) : null,
          sourceReaderResult.doi ? h('div', { className: 'rs-writing-check' }, `DOI: ${sourceReaderResult.doi}`) : null,
          sourceReaderResult.note ? h('div', { className: 'rs-writing-check' }, sourceReaderResult.note) : null,
          sourceReaderResult.abstract ? h('div', { className: 'rs-writing-check' }, `${L('摘要', 'Abstract')}: ${sourceReaderResult.abstract}`) : null,
          (sourceReaderResult.headings || []).length ? h('div', { className: 'rs-writing-check' }, `${L('标题结构', 'Headings')}: ${sourceReaderResult.headings.slice(0, 20).map(heading => heading?.title || String(heading)).join(' · ')}`) : null,
          h('div', { className: 'rs-writing-check' }, `${L('窗口', 'Window')} ${sourceReaderResult.start ?? 0}–${sourceReaderResult.end ?? ''} / ${sourceReaderResult.totalChars ?? '—'}${sourceReaderResult.isTruncated ? ` · ${L('下一页偏移', 'next offset')} ${sourceReaderResult.nextStart ?? sourceReaderResult.end ?? ''}` : ` · ${L('已读到末尾', 'end of text')}`}`),
          h('div', { className: 'rs-writing-actions' },
            sourceReaderResult.isTruncated && sourceReaderResult.nextStart !== undefined ? h('button', { type: 'button', className: 'rs-btn', disabled: sourceReaderBusy, onClick: () => runSourceReaderNow(sourceReaderResult.nextStart) }, L('继续阅读 →', 'Continue →')) : null,
            (sourceReaderResult.start ?? 0) > 0 ? h('button', { type: 'button', className: 'rs-btn', disabled: sourceReaderBusy, onClick: () => runSourceReaderNow(0) }, L('从头开始', 'Start over')) : null),
          h('pre', { className: 'rs-writing-report-content' }, sourceReaderResult.text || L('（没有返回文本）', '(no text returned)'))) : null);
      const libraryView = h(React.Fragment, null, cockpitHead, libraryErrorView, h('div', { className: 'rs-cockpit' }, leftPane, readerPane, sidePane), chartPanel, figurePanel, systematicReviewWorkbench, bibliographyWorkbench, citationNetworkWorkbench, savedSearchWorkbench, sourceReaderWorkbench);
      const rec = records || {};
      const shortDate = value => value ? String(value).slice(0, 10) : '—';
      const clip = (value, max = 180) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
      const entity = (key, title, meta, notes, actions = null, extraClass = '', extraStyle = null) => h('article', { className: `rs-entity${extraClass ? ` ${extraClass}` : ''}`, key, style: extraStyle || undefined },
        h('div', { className: 'rs-entity-title' }, title || L('未命名', 'Untitled')),
        meta ? h('div', { className: 'rs-entity-meta' }, meta) : null,
        notes ? h('div', { className: 'rs-entity-notes' }, notes) : null,
        actions || null);
      const entityList = (items, renderer, emptyText) => items?.length ? h('div', { className: 'rs-entity-list' }, ...items.map(renderer)) : h('div', { className: 'rs-entity-empty' }, emptyText);
      const moduleCard = (key, title, count, body, hint = null) => h('section', { className: 'rs-module-card', key },
        h('div', { className: 'rs-module-head' }, h('h3', null, title), h('span', { className: 'rs-module-count' }, String(count ?? '—'))),
        body,
        hint ? h('div', { className: 'rs-module-hint' }, hint) : null);
      const externalLink = (label, href) => h('a', { className: 'rs-chip-link', href, target: '_blank', rel: 'noreferrer noopener' }, label);
      const recordsNotice = recordsStatus === 'loading' && !records
        ? h('div', { className: 'rs-area-page-note' }, L('正在读取工作区记录…', 'Loading workspace records…'))
        : recordsError ? h('div', { className: 'rs-area-page-note rs-web-error' }, `${L('读取工作区记录失败：', 'Could not load workspace records: ')}${recordsError}`) : null;
      const areaLoading = recordsStatus === 'loading' && !records;
      const skeletonCards = areaLoading ? Array.from({ length: 6 }, (_, index) => h('div', { className: 'rs-skeleton-card', key: `skeleton-${index}`, 'aria-hidden': 'true' },
        h('span', { className: 'rs-skeleton rs-skeleton-title' }), h('span', { className: 'rs-skeleton rs-skeleton-line' }), h('span', { className: 'rs-skeleton rs-skeleton-line rs-skeleton-short' }))) : [];
      const areaPage = (title, subtitle, stats, modules, actions = null, extra = null) => h('section', { className: 'rs-area-page' },
        h('div', { className: 'rs-area-page-head' }, h('div', null, h('h1', null, title), h('p', { className: 'rs-area-page-lead' }, subtitle), h('div', { className: 'rs-area-stats' }, ...stats.map(item => h('span', { className: 'rs-area-stat', key: item[0] }, h('b', null, String(item[1] ?? '—')), item[0])))),
          h('div', { className: 'rs-reader-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: recordsStatus === 'loading', onClick: () => setLibRefresh(value => value + 1) }, recordsStatus === 'loading' ? L('读取中…', 'Loading…') : L('刷新记录', 'Refresh records')), h('input', { type: 'search', className: `rs-task-input rs-record-filter${recordFilterQuery ? ' is-active' : ''}`, value: recordFilterQuery, placeholder: L('筛选当前页记录（标题、问题、状态…）', 'Filter records on this page (title, question, status…)'), 'aria-label': L('筛选当前页记录', 'Filter records on this page'), onChange: event => setRecordFilterQuery(event.target.value), onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Escape') { event.preventDefault(); setRecordFilterQuery(''); } } }), recordFilterQuery ? h('button', { type: 'button', className: 'rs-btn', onClick: () => setRecordFilterQuery('') }, L('清空筛选', 'Clear filter')) : null, h('button', { type: 'button', className: 'rs-btn', disabled: areaLoading, onClick: () => exportActiveRecords('csv') }, L('导出本页 CSV', 'Export page CSV')), h('button', { type: 'button', className: 'rs-btn', disabled: areaLoading, onClick: () => exportActiveRecords('json') }, 'JSON'), actions)),
        recordsNotice, h('div', { className: 'rs-module-grid' }, ...(areaLoading ? skeletonCards : modules)), extra);
      const recordFilterText = recordFilterQuery.trim().toLowerCase();
      const recordMatches = (...parts) => !recordFilterText || parts.flat(3).filter(Boolean).join(' ').toLowerCase().includes(recordFilterText);
      const rawDatasetList = rec.datasets || [], rawFigureList = rec.figures || [], rawProtocolList = rec.protocols || [], rawReproList = rec.reproductions || [], rawDesignList = rec.designs || [], rawExperimentList = rec.experiments || [];
      const rawManuscriptList = rec.manuscripts || [], rawProposalList = rec.proposals || [], rawSubmissionList = rec.submissions || [], rawReportList = rec.reports || [];
      const rawProjectList = rec.projects || [], rawLogList = rec.logs || [], rawClaimList = rec.claims || [], rawEvidenceList = rec.evidence || [], taskList = rec.tasks || [];
      const ideaList = rec.ideas || [], paperList = rec.papers || [];
      const datasetList = rawDatasetList.filter(item => recordMatches(item.title, item.path, item.description, item.format, item.source));
      const visibleDatasetList = [...datasetList].sort((a, b) => {
        if (datasetSortMode === 'title') return String(a.title || a.path || '').localeCompare(String(b.title || b.path || ''), undefined, { sensitivity: 'base' });
        if (datasetSortMode === 'columns') return (Number(b.columnCount) || 0) - (Number(a.columnCount) || 0) || String(a.title || a.path || '').localeCompare(String(b.title || b.path || ''));
        return String(b.createdAt || b.updatedAt || '').localeCompare(String(a.createdAt || a.updatedAt || ''));
      });
      const figureList = rawFigureList.filter(item => recordMatches(item.title, item.type, item.createdAt));
      const visibleFigureList = orderFigureList(figureList);
      const protocolList = rawProtocolList.filter(item => recordMatches(item.title, item.objective, item.hypothesis, item.status, progressStatusLabel(item.status), item.materials, item.steps, item.notes));
      const protocolStatusRank = { draft: 1, active: 2, completed: 3, archived: 4 };
      const visibleProtocolList = [...protocolList].sort((a, b) => {
        if (protocolSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (protocolSortMode === 'status') return ((protocolStatusRank[a.status || 'draft'] || 99) - (protocolStatusRank[b.status || 'draft'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      const reproList = rawReproList.filter(item => recordMatches(item.title, item.status, progressStatusLabel(item.status), item.paperTitle, item.codeUrl, item.dataUrl));
      const reproStatusRank = { planning: 1, in_progress: 2, completed: 3, failed: 4, abandoned: 5 };
      const visibleReproList = [...reproList].sort((a, b) => {
        if (reproSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (reproSortMode === 'status') return ((reproStatusRank[a.status || 'planning'] || 99) - (reproStatusRank[b.status || 'planning'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      const designList = rawDesignList.filter(item => recordMatches(item.title, item.question, item.designType, item.hypothesis, item.primaryOutcome, item.analysisPlan, item.status, progressStatusLabel(item.status)));
      const designStatusRank = { draft: 1, active: 2, completed: 3, archived: 4 };
      const visibleDesignList = [...designList].sort((a, b) => {
        if (designSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (designSortMode === 'status') return ((designStatusRank[a.status || 'draft'] || 99) - (designStatusRank[b.status || 'draft'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      const experimentList = rawExperimentList.filter(item => recordMatches(item.title, item.status, progressStatusLabel(item.status), item.hypothesis, item.design, item.results, item.conclusion));
      const experimentStatusRank = { planned: 1, running: 2, completed: 3, failed: 4, abandoned: 5 };
      const visibleExperimentList = [...experimentList].sort((a, b) => {
        if (experimentSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (experimentSortMode === 'status') return ((experimentStatusRank[a.status || 'planned'] || 99) - (experimentStatusRank[b.status || 'planned'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      const manuscriptList = rawManuscriptList.filter(item => recordMatches(item.title, item.venue, item.status, manuscriptStatusLabel(item.status)));
      const manuscriptStatusRank = { draft: 1, revising: 2, in_review: 3, submitted: 4, accepted: 5, published: 6, archived: 7 };
      const visibleManuscriptList = [...manuscriptList].sort((a, b) => {
        if (manuscriptSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (manuscriptSortMode === 'status') return ((manuscriptStatusRank[a.status || 'draft'] || 99) - (manuscriptStatusRank[b.status || 'draft'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      const proposalList = rawProposalList.filter(item => recordMatches(item.title, item.funder, item.deadline, item.status, proposalStatusLabel(item.status), item.summary, item.type, proposalTypeLabel(item.type)));
      const proposalStatusRank = { idea: 1, draft: 2, internal_review: 3, submitted: 4, funded: 5, rejected: 6, archived: 7 };
      const visibleProposalList = [...proposalList].sort((a, b) => {
        if (proposalSortMode === 'deadline') { const aDue = String(a.deadline || '').trim(), bDue = String(b.deadline || '').trim(); if (!aDue && !bDue) return 0; if (!aDue) return 1; if (!bDue) return -1; return aDue.localeCompare(bDue) || String(a.title || '').localeCompare(String(b.title || '')); }
        if (proposalSortMode === 'status') return ((proposalStatusRank[a.status || 'draft'] || 99) - (proposalStatusRank[b.status || 'draft'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        if (proposalSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        return 0;
      });
      const submissionList = rawSubmissionList.filter(item => recordMatches(item.title, item.venue, item.status, submissionStatusLabel(item.status), item.guideline, item.deadline));
      if (submissionSortMode === 'deadline') submissionList.sort((a, b) => { const aDue = String(a.deadline || '').trim(), bDue = String(b.deadline || '').trim(); if (!aDue && !bDue) return 0; if (!aDue) return 1; if (!bDue) return -1; return aDue.localeCompare(bDue); });
      else if (submissionSortMode === 'status') { const rank = { preparing: 1, ready: 2, revise: 3, submitted: 4, accepted: 5, rejected: 6, withdrawn: 7 }; submissionList.sort((a, b) => ((rank[a.status || 'preparing'] || 99) - (rank[b.status || 'preparing'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''))); }
      else if (submissionSortMode === 'title') submissionList.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' }));
      const reportList = rawReportList.filter(item => recordMatches(item.title, item.kind, reportKindLabel(item.kind), item.periodLabel));
      const reportKindRank = { weekly: 1, group_meeting: 2, poster: 3, slides: 4, defense: 5, report: 6 };
      const visibleReportList = [...reportList].sort((a, b) => {
        if (reportSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (reportSortMode === 'kind') return ((reportKindRank[a.kind || 'report'] || 99) - (reportKindRank[b.kind || 'report'] || 99)) || String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
      const projectList = rawProjectList.filter(item => recordMatches(item.title, item.question, item.description, item.field, item.targetVenue, item.status, progressStatusLabel(item.status)));
      const projectStatusRank = { planning: 1, active: 2, paused: 3, completed: 4, archived: 5 };
      const visibleProjectList = [...projectList].sort((a, b) => {
        if (projectSortMode === 'deadline') { const aDue = String(a.deadline || '').trim(), bDue = String(b.deadline || '').trim(); if (!aDue && !bDue) return 0; if (!aDue) return 1; if (!bDue) return -1; return aDue.localeCompare(bDue) || String(a.title || '').localeCompare(String(b.title || '')); }
        if (projectSortMode === 'status') return ((projectStatusRank[a.status || 'planning'] || 99) - (projectStatusRank[b.status || 'planning'] || 99)) || String(a.title || '').localeCompare(String(b.title || ''));
        if (projectSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        return 0;
      });
      const logList = rawLogList.filter(item => recordMatches(item.title, item.kind, logKindLabel(item.kind), item.content));
      const claimList = rawClaimList.filter(item => recordMatches(item.text, item.statement, item.claim, item.title, item.status, claimStatusLabel(item.status)));
      const evidenceList = rawEvidenceList.filter(item => recordMatches(item.source, item.quote, item.relation, evidenceRelationLabel(item.relation), item.strength, evidenceStrengthLabel(item.strength), item.limitations, item.locator, item.notes));
      const exportActiveRecords = (format) => {
        const rows = [];
        const push = (type, items) => rows.push(...(items || []).map(item => ({
          type, id: item.id || '', title: item.title || item.text || item.quote || item.source || '',
          status: item.status || item.kind || item.relation || item.type || '', updatedAt: item.updatedAt || item.createdAt || '',
          extra: item.path || item.venue || item.funder || item.designType || item.paperTitle || '',
        })));
        if (view === 'data') {
          push('dataset', datasetList); push('figure', figureList); push('protocol', protocolList); push('reproduction', reproList); push('design', designList); push('experiment', experimentList);
        } else if (view === 'writing') {
          push('manuscript', manuscriptList); push('proposal', proposalList); push('submission', submissionList); push('report', reportList);
        } else if (view === 'projects') {
          push('project', projectList); push('log', logList); push('claim', claimList); push('evidence', evidenceList); push('task', taskList); push('idea', ideaList);
          if (Array.isArray(knowledgeCards)) push('knowledge', knowledgeCards);
        } else if (view === 'communication') {
          push('proposal', proposalList); push('report', reportList); push('manuscript', manuscriptList);
        } else if (view === 'integrity') {
          push('evidence', evidenceList); push('paper', paperList);
        }
        const stamp = new Date().toISOString().slice(0, 10);
        if (format === 'csv') {
          const cell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
          const keys = ['type', 'id', 'title', 'status', 'updatedAt', 'extra'];
          triggerDownload(`research-records-${view}-${stamp}.csv`, '\uFEFF' + [keys.join(','), ...rows.map(row => keys.map(key => cell(row[key])).join(','))].join('\n') + '\n', 'text/csv;charset=utf-8');
        } else {
          triggerDownload(`research-records-${view}-${stamp}.json`, JSON.stringify({ view, filter: recordFilterQuery, exportedAt: new Date().toISOString(), count: rows.length, records: rows }, null, 2) + '\n', 'application/json;charset=utf-8');
        }
      };
      const previewWorkspaceSnapshotFile = async (event) => {
        const file = event.target.files && event.target.files[0]; event.target.value = '';
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) { setSnapshotPreview(null); setSnapshotError(L('快照文件超过 10 MB，无法预览。', 'Snapshot exceeds 10 MB.')); return; }
        try {
          const parsed = JSON.parse(await file.text());
          if (!parsed || typeof parsed !== 'object' || !parsed.records || typeof parsed.records !== 'object') throw new Error(L('不是有效的科研工作区快照（缺少 records）。', 'Not a valid research workspace snapshot (missing records).'));
          const keys = ['papers', 'datasets', 'figures', 'protocols', 'reproductions', 'designs', 'experiments', 'manuscripts', 'proposals', 'submissions', 'reports', 'projects', 'logs', 'claims', 'evidence', 'tasks', 'ideas'];
          const counts = Object.fromEntries(keys.map(key => [key, Array.isArray(parsed.records[key]) ? parsed.records[key].length : 0]));
          setSnapshotPreview({ name: file.name, exportedAt: parsed.exportedAt || '', format: parsed.format || '', total: Object.values(counts).reduce((sum, value) => sum + value, 0), counts });
          setSnapshotError('');
        } catch (error) { setSnapshotPreview(null); setSnapshotError(error.message || String(error)); }
      };
      const exportWorkspaceSnapshot = () => {
        if (!records) { showToast(L('工作区记录尚未加载，请稍后重试。', 'Workspace records are not loaded yet.'), 'error'); return; }
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const snapshot = { format: 'research-workspace-snapshot-v1', exportedAt: new Date().toISOString(), recordFilter: recordFilterQuery || '', records, overview: workspaceOverview || null, knowledgeGraph: knowledgeGraph || null };
        triggerDownload(`research-workspace-snapshot-${stamp}.json`, JSON.stringify(snapshot, null, 2) + '\n', 'application/json');
        showToast(L('已导出全工作区快照 JSON。', 'Workspace snapshot exported as JSON.'));
      };
      const bulkStatusDefinitions = {
        project: { label: L('科研项目', 'Research projects'), items: projectList, idField: 'projectId', update: 'workspace.projectUpdate', statuses: ['planning', 'active', 'paused', 'completed', 'archived'] },
        protocol: { label: L('协议', 'Protocols'), items: protocolList, idField: 'protocolId', update: 'data.protocolUpdate', statuses: ['draft', 'active', 'completed', 'archived'] },
        design: { label: L('研究设计', 'Study designs'), items: designList, idField: 'designId', update: 'data.designUpdate', statuses: ['draft', 'active', 'completed', 'archived'] },
        experiment: { label: L('实验记录', 'Experiments'), items: experimentList, idField: 'experimentId', update: 'data.experimentUpdate', statuses: ['planned', 'running', 'completed', 'failed', 'abandoned'] },
        reproduction: { label: L('复现项目', 'Reproductions'), items: reproList, idField: 'reproId', update: 'data.reproductionUpdate', statuses: ['planning', 'in_progress', 'completed', 'failed', 'abandoned'] },
        manuscript: { label: L('手稿', 'Manuscripts'), items: manuscriptList, idField: 'manuscriptId', update: 'writing.manuscriptUpdate', statuses: ['draft', 'revising', 'in_review', 'submitted', 'accepted', 'published', 'archived'] },
        submission: { label: L('投稿记录', 'Submissions'), items: submissionList, idField: 'submissionId', update: 'writing.submissionUpdate', statuses: ['preparing', 'ready', 'submitted', 'accepted', 'rejected', 'revise', 'withdrawn'] },
        proposal: { label: L('申报书', 'Proposals'), items: proposalList, idField: 'proposalId', update: 'writing.proposalUpdate', statuses: ['idea', 'draft', 'internal_review', 'submitted', 'funded', 'rejected', 'archived'] },
      };
      const applyBulkStatus = async () => {
        const definition = bulkStatusDefinitions[bulkStatusTarget];
        if (!definition) { setBulkStatusError(L('请选择要批量更新的记录类型。', 'Choose a record type.')); return; }
        if (!bulkStatusValue || !definition.statuses.includes(bulkStatusValue)) { setBulkStatusError(L('请选择目标状态。', 'Choose a target status.')); return; }
        if (!definition.items.length) { setBulkStatusError(L('当前筛选下没有可更新的记录。', 'No records match the current filter.')); return; }
        setBulkStatusBusy(true); setBulkStatusError(''); setBulkStatusMessage('');
        let updated = 0; const failures = [];
        setBatchProgress({ kind: 'bulk-status', label: L(`${definition.label} 批量状态`, `${definition.label} bulk status`), done: 0, total: definition.items.length });
        for (const item of definition.items) {
          try { await callBridge(definition.update, { [definition.idField]: item.id, patch: { status: bulkStatusValue } }); updated += 1; }
          catch (error) { failures.push(error.message || String(error)); }
          setBatchProgress({ kind: 'bulk-status', label: L(`${definition.label} 批量状态`, `${definition.label} bulk status`), done: updated + failures.length, total: definition.items.length });
        }
        setBatchProgress(previous => previous && previous.kind === 'bulk-status' ? { ...previous, done: previous.total } : previous);
        window.setTimeout(() => setBatchProgress(previous => previous && previous.kind === 'bulk-status' ? null : previous), 1500);
        setBulkStatusBusy(false);
        setBulkStatusMessage(L(`批量状态：${updated}/${definition.items.length} 条更新为 ${bulkStatusValue}。`, `Bulk status: ${updated}/${definition.items.length} updated to ${bulkStatusValue}.`));
        if (failures.length) setBulkStatusError(L(`部分更新失败：${failures[0]}`, `Some updates failed: ${failures[0]}`));
        refreshLibrary();
      };
      const bulkStatusPanel = (targetKeys) => h('section', { className: 'rs-writing-checks', 'aria-label': L('批量状态调整', 'Bulk status update') },
        h('strong', null, L('批量状态调整', 'Bulk status update')),
        h('p', null, L('作用范围：当前筛选后的记录；选择类型与目标状态后逐条调用本地更新接口。', 'Scope: records after current filter; choose type and target status to update each through local RPC.')),
        h('div', { className: 'rs-writing-actions' },
          h('select', { className: 'rs-task-input', value: targetKeys.includes(bulkStatusTarget) ? bulkStatusTarget : '', 'aria-label': L('批量更新记录类型', 'Bulk record type'), onChange: event => { setBulkStatusTarget(event.target.value); setBulkStatusValue(''); setBulkStatusError(''); setBulkStatusMessage(''); } }, h('option', { value: '' }, L('选择记录类型', 'Choose type')), ...targetKeys.map(key => h('option', { key, value: key }, bulkStatusDefinitions[key].label))),
          h('select', { className: 'rs-task-input', value: bulkStatusValue, disabled: !targetKeys.includes(bulkStatusTarget), 'aria-label': L('批量目标状态', 'Bulk target status'), onChange: event => setBulkStatusValue(event.target.value) }, h('option', { value: '' }, L('选择目标状态', 'Choose status')), ...((bulkStatusDefinitions[bulkStatusTarget]?.statuses) || []).map(status => h('option', { key: status, value: status }, status))),
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: bulkStatusBusy || !bulkStatusValue || !targetKeys.includes(bulkStatusTarget), onClick: applyBulkStatus }, bulkStatusBusy ? L('更新中…', 'Updating…') : L('应用批量状态', 'Apply bulk status'))),
        bulkStatusError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, bulkStatusError) : null,
        bulkStatusMessage ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, bulkStatusMessage) : null);
      const renderEvidence = (item, index) => entity(`evidence-${item.id || index}`, item.source || item.paperId || L('来源未记录', 'Source not recorded'),
        `${evidenceRelationLabel(item.relation || 'unclear')} · ${evidenceStrengthLabel(item.strength || 'moderate')} · ${item.verified ? L('本地核验 ✓', 'locally verified ✓') : L('未核验', 'unverified')}${item.aiDistilled ? L(' · AI 蒸馏', ' · AI-distilled') : ''}${item.page !== null && item.page !== undefined ? ` · p. ${item.page}` : ''}${item.locator ? ` · ${item.locator}` : ''}`,
        `“${clip(item.quote, 260)}”${item.limitations ? `\n${L('限制', 'Limitations')}: ${clip(item.limitations, 240)}` : ''}`,
        h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: recordBusy || !item.id, onClick: () => verifyEvidenceRecord(item.id) }, L('核验本地全文', 'Verify local text')), h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = item.quote || ''; try { const copied = await copyTextOrDownload(text, 'evidence-quote.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制证据引句。', 'Evidence quote copied.') : L('已下载 evidence-quote.txt。', 'Downloaded evidence-quote.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制引句', 'Copy quote')), h('button', { type: 'button', className: 'rs-chip-btn', disabled: knowledgeBusy || !item.id, onClick: () => evidenceToKnowledgeCard(item) }, L('转为知识卡', 'Turn into knowledge card')), h('button', { type: 'button', className: 'rs-chip-btn', disabled: recordBusy || !item.id, onClick: () => editEvidenceRecord(item) }, L('编辑证据', 'Edit evidence')), h('button', { type: 'button', className: 'rs-chip-btn', disabled: recordBusy || !item.id, onClick: () => deleteEvidenceRecord(item.id) }, L('删除证据', 'Delete evidence'))), `rs-evidence${item.verified ? ' is-verified' : ''}${item.aiDistilled ? ' is-ai-distilled' : ''}${item.relation === 'supports' ? ' is-supporting' : item.relation === 'contradicts' ? ' is-contradicting' : item.relation === 'neutral' ? ' is-neutral' : ' is-unclear'}`);
      const datasetModule = moduleCard('datasets', L('数据集', 'Datasets'), visibleDatasetList.length,
        entityList(visibleDatasetList, (dataset, index) => entity(`dataset-${dataset.id || index}`, dataset.title || dataset.path, `${dataset.path || ''} · ${dataset.format || ''} · ${dataset.columnCount ?? 0} ${L('列', 'columns')} · ${dataset.provenanceCount ?? 0} ${L('来源事件', 'provenance events')}`, null,
          h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: dataFormBusy || !dataset.id, 'aria-label': `${L('编辑数据集', 'Edit dataset')}: ${dataset.title || dataset.path}`, onClick: () => { openDatasetEditor(dataset); focusQuickWorkbench(L('数据集管理', 'Dataset management')); } }, L('编辑', 'Edit')), h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = dataset.path || ''; try { const copied = await copyTextOrDownload(text, 'dataset-path.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制数据集路径。', 'Dataset path copied.') : L('已下载 dataset-path.txt。', 'Downloaded dataset-path.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制路径', 'Copy path')), h('button', { type: 'button', className: 'rs-chip-btn', onClick: () => openDatasetInChart(dataset) }, L('在图表工作台打开', 'Open in chart workbench')), h('button', { type: 'button', className: 'rs-chip-btn', disabled: dataFormBusy || !dataset.id, onClick: () => verifyDatasetRecord(dataset.id) }, L('验证文件', 'Verify file')))), L('还没有登记数据。可使用本页“登记数据集”表单选择工作区文件，或在对话里用 research_dataset register 登记 CSV/TSV/JSON/XLSX。', 'No datasets registered yet. Use the “Register dataset” form on this page, or register a CSV/TSV/JSON/XLSX with research_dataset register in the conversation.')),
        L('登记数据后可生成数据字典、SHA-256、provenance，并进入图表工作台。', 'Registering adds a dictionary, SHA-256, provenance and makes the data available to the chart workbench.'));
      const figureModule = moduleCard('figures', L('科研图库', 'Figure gallery'), visibleFigureList.length,
        h('div', null, entityList(visibleFigureList, (figure, index) => entity(`figure-${figure.id || index}`, figure.title || figureTypeLabel(figure.type), `${figureTypeLabel(figure.type)} · ${shortDate(figure.createdAt)} · ${figure.files?.[0]?.path || ''}`, null), L('还没有图。打开图表工作台生成第一张图，或让 Agent 用 research_plot 生成。', 'No figures yet. Generate one in the chart workbench or ask the Agent to use research_plot.')),
          h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', onClick: () => { setFigurePanelOpen(true); loadFigureGallery(); } }, L('打开图库预览', 'Open gallery preview')))),
        L('图表以 PNG/SVG 保存；spec 记录数据映射，manifest 供驾驶舱预览。', 'Figures are stored as PNG/SVG; specs record the data mapping and the manifest powers cockpit previews.'));
      const chartModule = moduleCard('chart-workbench', L('图表工作台', 'Chart workbench'), figureList.length,
        h('div', { className: 'rs-module-hint' }, L('读取本地数据列 → 选择图型/变量 → 生成可复现图表并自动进入图库。', 'Inspect local columns → choose chart and variables → generate a reproducible figure into the gallery.')),
        null);
      const protocolModule = moduleCard('protocols', L('协议与记录', 'Protocols'), visibleProtocolList.length, entityList(visibleProtocolList, (item, index) => entity(`protocol-${item.id || index}`, item.title, `${progressStatusLabel(item.status || 'draft')} · v${item.version ?? 1} · ${item.stepsCount ?? 0} ${L('步', 'steps')} · ${item.deviationCount ?? 0} ${L('偏离', 'deviations')}`, clip(item.objective, 200), h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: dataFormBusy || !item.id, 'aria-label': `${L('编辑协议', 'Edit protocol')}: ${item.title}`, onClick: () => { openProtocolEditor(item); focusQuickWorkbench(L('协议编辑器', 'Protocol editor')); } }, L('编辑', 'Edit')), h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const steps = Array.isArray(item.steps) ? item.steps : []; const text = steps.map((step, index) => `${index + 1}. ${typeof step === 'string' ? step : step?.text || step?.description || String(step || '')}`).join('\n'); if (!text.trim()) { showToast(L('该协议没有可复制的步骤。', 'This protocol has no steps to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'protocol-steps.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制协议步骤。', 'Protocol steps copied.') : L('已下载 protocol-steps.txt。', 'Downloaded protocol-steps.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制步骤', 'Copy steps'))), `rs-protocol rs-protocol-${String(item.status || 'draft').replace(/[^a-z_]/gi, '').toLowerCase() || 'draft'}`), L('还没有协议。可使用本页“新建实验协议”表单，或在对话里用 research_protocol create 建立版本化材料/步骤记录。', 'No protocols yet. Use the “New protocol” form on this page, or use research_protocol create in the conversation to start a versioned protocol.')));
      const reproModule = moduleCard('reproductions', L('复现实验', 'Reproductions'), visibleReproList.length, entityList(visibleReproList, (item, index) => entity(`repro-${item.id || index}`, item.title, `${progressStatusLabel(item.status || 'planning')} · ${item.runCount ?? 0} ${L('次运行', 'runs')} · ${item.comparisonCount ?? 0} ${L('次对照', 'comparisons')}${item.lastVerdict ? ` · ${item.lastVerdict}` : ''}`, item.paperTitle || item.paperId || clip(item.codeUrl, 160),
        h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: dataFormBusy || !item.id, 'aria-label': `${L('编辑复现', 'Edit reproduction')}: ${item.title}`, onClick: () => { openReproductionEditor(item); focusQuickWorkbench(L('复现实验项目', 'Reproduction projects')); } }, L('编辑', 'Edit')), item.paperUrl ? externalLink(L('论文页面 ↗', 'Paper page ↗'), item.paperUrl) : null, item.codeUrl ? externalLink(L('代码仓库 ↗', 'Code repository ↗'), item.codeUrl) : null, item.dataUrl ? externalLink(L('数据与模型 ↗', 'Data & models ↗'), item.dataUrl) : null), `rs-repro rs-repro-${String(item.status || 'planning').replace(/[^a-z_]/gi, '').toLowerCase() || 'planning'}`), L('还没有复现记录。可使用本页的复现项目表单，或在对话里用 research_repro create 建立复现信息卡。', 'No reproduction records yet. Use the reproduction form on this page, or use research_repro create in the conversation.')));
      const designModule = moduleCard('designs', L('研究设计', 'Study designs'), visibleDesignList.length, entityList(visibleDesignList, (item, index) => entity(`design-${item.id || index}`, item.title, `${progressStatusLabel(item.status || 'draft')} · ${item.percentComplete ?? 0}% ${L('完成', 'complete')} · ${shortDate(item.updatedAt)}`, null, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: dataFormBusy || !item.id, 'aria-label': `${L('编辑研究设计', 'Edit study design')}: ${item.title}`, onClick: () => { openDesignEditor(item.id); focusQuickWorkbench(L('研究设计与预注册', 'Study design & preregistration')); } }, L('编辑', 'Edit'))), `rs-design rs-design-${String(item.status || 'draft').replace(/[^a-z_]/gi, '').toLowerCase() || 'draft'}`, { '--rs-design-progress': `${Math.max(0, Math.min(100, Number(item.percentComplete) || 0))}%` }), L('还没有研究设计。可使用本页研究设计表单，或在对话里用 research_design create 建立假设、结局和伦理字段。', 'No designs yet. Use the study design form on this page, or use research_design create in the conversation.')));
      const experimentModule = moduleCard('experiments', L('实验台账', 'Experiments'), visibleExperimentList.length, entityList(visibleExperimentList, (item, index) => entity(`experiment-${item.id || index}`, item.title, `${progressStatusLabel(item.status || 'planned')} · ${shortDate(item.updatedAt)}`, item.results ? clip(item.results, 200) : null, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: dataFormBusy || !item.id, 'aria-label': `${L('编辑实验', 'Edit experiment')}: ${item.title}`, onClick: () => { openExperimentEditor(item); focusQuickWorkbench(L('实验记录编辑器', 'Experiment editor')); } }, L('编辑', 'Edit')), h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = String(item.results || '').trim(); if (!text) { showToast(L('该实验没有可复制的结果。', 'This experiment has no result to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'experiment-result.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制实验结果。', 'Experiment result copied.') : L('已下载 experiment-result.txt。', 'Downloaded experiment-result.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制结果', 'Copy result'))), `rs-experiment rs-experiment-${String(item.status || 'planned').replace(/[^a-z_]/gi, '').toLowerCase() || 'planned'}`), L('还没有实验记录。可使用本页实验表单，或在对话里用 research_experiment add 记下假设、状态与结果。', 'No experiment records yet. Use the experiment form on this page, or use research_experiment add in the conversation.')));
      const inlineGallery = sortedFigures.length ? h('section', { className: 'rs-gallery-showcase', 'aria-label': L('图表一览', 'Figures at a glance') },
        h('div', { className: 'rs-showcase-head' }, h('div', null, h('h2', null, L('图表一览', 'Figures at a glance')), h('p', null, L('从本地图库读取的真实 PNG 缩略图；点击“打开图库预览”可看完整说明。', 'Real PNG thumbnails from the local gallery; open the gallery for full captions.'))), h('span', { className: 'rs-showcase-count' }, `${sortedFigures.length} ${L('张图', 'figures')}`)),
        h('div', { className: 'rs-showcase-grid' }, ...sortedFigures.slice(0, 4).map(figure => h('figure', { className: 'rs-showcase-card', key: figure.id },
          figure.preview ? h('img', { className: 'rs-showcase-img', src: figure.preview, alt: figure.title || figureTypeLabel(figure.type) || 'figure' }) : h('div', { className: 'rs-showcase-empty' }, L('无预览', 'No preview')),
          h('figcaption', null, h('strong', null, figure.title || figureTypeLabel(figure.type) || 'Untitled figure'), h('span', null, `${figureTypeLabel(figure.type)} · ${shortDate(figure.createdAt)}`))))))
        : figuresStatus === 'loading' ? h('div', { className: 'rs-area-page-note rs-loading-status' }, L('正在载入图表缩略图…', 'Loading figure thumbnails…')) : null;
      const protocolStatusOptions = ['draft', 'active', 'completed', 'archived'];
      const experimentStatusOptions = ['planned', 'running', 'completed', 'failed', 'abandoned'];
      const dataProjectPicker = (value, onChange) => h('select', { value, onChange: event => onChange(event.target.value) }, h('option', { value: '' }, L('不绑定项目', 'No project')), ...projectList.map(project => h('option', { key: project.id, value: project.id }, project.title)));
      const protocolTemplates = {
        rct: { title: '随机对照试验（RCT）协议', objective: '评估干预相对对照对主要结局的影响。', hypothesis: '与对照组相比，干预组的主要结局将显著改善。', materials: '知情同意书\n随机化序列\n干预方案与对照方案\n结局评估表', steps: '筛选并纳入符合标准的受试者\n签署知情同意并按随机序列分组\n执行干预或对照方案\n在预设时间点评估主要与次要结局\n记录缺失、偏离与不良事件\n按预先约定的统计分析计划分析数据' },
        lab: { title: '湿实验操作协议', objective: '明确本实验要验证的假设与测量指标。', hypothesis: '在处理条件下，目标指标相对对照发生预期变化。', materials: '样本\n试剂/培养基\n仪器与耗材\n对照样品', steps: '核对样本与试剂批号及有效期\n设置处理组与对照组\n按参数执行实验并记录条件\n记录原始读数与异常情况\n独立重复实验并汇总' },
        data: { title: '数据分析计划协议', objective: '在查看主要结果前约定分析步骤与判读标准。', hypothesis: '预设主分析将支持或拒绝研究假设。', materials: '原始数据文件\n数据字典\n分析脚本与环境记录', steps: '核对数据版本与完整性并登记哈希\n清洗数据并记录排除规则\n进行描述性统计与可视化\n执行预设主分析\n进行敏感性分析与缺失数据检查\n记录偏离、局限与结论' },
      };
      const applyProtocolTemplate = (key) => {
        const template = protocolTemplates[key]; if (!template) return;
        setProtocolForm(prev => ({ ...prev, ...template }));
        setDataFormError(''); setDataFormNotice(L('已填入协议模板，可直接修改后创建。', 'Protocol template loaded; edit then create.'));
      };
      const dataQuickWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('数据与实验快速录入', 'Quick data & experiment entry'), 'aria-busy': dataFormBusy },
        h('h2', null, L('数据与实验快速录入', 'Quick data & experiment entry')),
        h('p', null, L('登记数据集、新建协议与研究设计、记录实验假设；保存后写入当前工作区并进入数据/实验/协议/设计记录。', 'Register datasets, create protocols and study designs, record experiment hypotheses; entries persist in the current workspace.')),
        dataFormError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, dataFormError) : null,
        dataFormNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, dataFormNotice) : null,
        h('div', { className: 'rs-record-grid' },
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('登记数据集', 'Register dataset')),
            h('p', null, L('从工作区数据文件登记 SHA-256；可自动生成列画像与数据字典。', 'Register a workspace data file with SHA-256; optionally profile columns and build a dictionary.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); registerDatasetFromForm(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('数据集标题 *', 'Dataset title *')), h('input', { type: 'text', value: datasetForm.title, maxLength: 500, placeholder: L('例如：校准实验主数据', 'e.g. Calibration main data'), onChange: event => setDatasetField('title', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('工作区文件路径 *', 'Workspace file path *')), h('input', { type: 'text', value: datasetForm.path, maxLength: 2000, placeholder: 'data/scores.csv', onChange: event => setDatasetField('path', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('描述（可选）', 'Description (optional)')), h('textarea', { rows: 3, value: datasetForm.description, maxLength: 10000, placeholder: L('数据来源、变量与用途…', 'Data source, variables, intended use…'), onChange: event => setDatasetField('description', event.target.value) }))),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: datasetForm.profile, onChange: event => setDatasetField('profile', event.target.checked) }), L('自动做列画像并生成数据字典', 'Auto-profile columns and generate dictionary')),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !datasetForm.title.trim() || !datasetForm.path.trim(), onClick: registerDatasetFromForm }, L('登记数据集', 'Register dataset')))),
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('新建实验协议', 'New protocol')),
            h('p', null, L('建立目标、假设、材料与步骤；材料与步骤每行一条。', 'Set objective, hypothesis, materials and steps; one item per line.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createProtocolFromForm(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('协议标题 *', 'Protocol title *')), h('input', { type: 'text', value: protocolForm.title, maxLength: 500, placeholder: L('例如：校准干预实验流程', 'e.g. Calibration intervention protocol'), onChange: event => setProtocolField('title', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), dataProjectPicker(protocolForm.projectId, value => setProtocolField('projectId', value))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: protocolForm.status, onChange: event => setProtocolField('status', event.target.value) }, ...protocolStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('研究目标', 'Objective')), h('textarea', { rows: 2, value: protocolForm.objective, maxLength: 20000, onChange: event => setProtocolField('objective', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('假设', 'Hypothesis')), h('textarea', { rows: 2, value: protocolForm.hypothesis, maxLength: 20000, onChange: event => setProtocolField('hypothesis', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('材料（每行一条）', 'Materials (one per line)')), h('textarea', { rows: 3, value: protocolForm.materials, maxLength: 20000, onChange: event => setProtocolField('materials', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('步骤（每行一条）', 'Steps (one per line)')), h('textarea', { rows: 4, value: protocolForm.steps, maxLength: 20000, onChange: event => setProtocolField('steps', event.target.value) }))),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createProtocolFromForm(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联研究设计', 'Linked study design')), h('select', { value: protocolForm.designId, onChange: event => setProtocolField('designId', event.target.value) }, h('option', { value: '' }, L('不关联', 'None')), ...designList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('参数 JSON（可选）', 'Parameters JSON (optional)')), h('textarea', { rows: 2, value: protocolForm.parameters, maxLength: 10000, placeholder: '{"temperature":"25C"}', onChange: event => setProtocolField('parameters', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('textarea', { rows: 2, value: protocolForm.notes, maxLength: 20000, onChange: event => setProtocolField('notes', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !protocolForm.title.trim(), onClick: createProtocolFromForm }, L('创建协议', 'Create protocol')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => applyProtocolTemplate('rct') }, L('RCT 模板', 'RCT template')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => applyProtocolTemplate('lab') }, L('湿实验模板', 'Lab template')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => applyProtocolTemplate('data') }, L('数据分析模板', 'Data analysis template')))),
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('新建研究设计', 'New study design')),
            h('p', null, L('填写研究问题、设计类型、主结局与分析计划。', 'Capture the question, design type, primary outcome and analysis plan.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createDesignFromForm(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('研究设计标题 *', 'Design title *')), h('input', { type: 'text', value: designForm.title, maxLength: 500, placeholder: L('例如：校准对预测偏差的影响', 'e.g. Effect of calibration on prediction bias'), onChange: event => setDesignField('title', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), h('select', { value: designForm.projectId, onChange: event => setDesignField('projectId', event.target.value) }, h('option', { value: '' }, L('不关联', 'None')), ...projectList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('研究问题', 'Question')), h('textarea', { rows: 2, value: designForm.question, maxLength: 5000, onChange: event => setDesignField('question', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('设计类型', 'Design type')), h('input', { type: 'text', value: designForm.designType, maxLength: 300, placeholder: L('RCT / cohort / cross-sectional…', 'RCT / cohort / cross-sectional…'), onChange: event => setDesignField('designType', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('假设', 'Hypothesis')), h('textarea', { rows: 2, value: designForm.hypothesis, maxLength: 10000, onChange: event => setDesignField('hypothesis', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('主要结局指标', 'Primary outcome')), h('textarea', { rows: 2, value: designForm.primaryOutcome, maxLength: 5000, onChange: event => setDesignField('primaryOutcome', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('统计分析计划', 'Analysis plan')), h('textarea', { rows: 3, value: designForm.analysisPlan, maxLength: 50000, onChange: event => setDesignField('analysisPlan', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !designForm.title.trim(), onClick: createDesignFromForm }, L('创建设计', 'Create design')))),
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('新增实验记录', 'New experiment record')),
            h('p', null, L('记录实验假设、设计与状态，后续可在实验台账查看。', 'Record experiment hypothesis, design and status; visible in the experiment ledger.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addExperimentFromForm(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('实验标题 *', 'Experiment title *')), h('input', { type: 'text', value: experimentForm.title, maxLength: 300, placeholder: L('例如：校准样本规模试验', 'e.g. Calibration sample-size pilot'), onChange: event => setExperimentField('title', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), dataProjectPicker(experimentForm.projectId, value => setExperimentField('projectId', value))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: experimentForm.status, onChange: event => setExperimentField('status', event.target.value) }, ...experimentStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('实验假设', 'Hypothesis')), h('textarea', { rows: 2, value: experimentForm.hypothesis, maxLength: 10000, onChange: event => setExperimentField('hypothesis', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('实验设计', 'Design')), h('textarea', { rows: 3, value: experimentForm.design, maxLength: 20000, onChange: event => setExperimentField('design', event.target.value) }))),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addExperimentFromForm(); } } },
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('变量（每行一个）', 'Variables (one per line)')), h('textarea', { rows: 2, value: experimentForm.variables, maxLength: 10000, onChange: event => setExperimentField('variables', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('指标（每行一个）', 'Metrics (one per line)')), h('textarea', { rows: 2, value: experimentForm.metrics, maxLength: 10000, onChange: event => setExperimentField('metrics', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !experimentForm.title.trim(), onClick: addExperimentFromForm }, L('保存实验', 'Save experiment'))))));
      const datasetStageOptions = ['collected', 'cleaned', 'transformed', 'validated', 'analyzed', 'exported', 'other'];
      const datasetStageLabels = { collected: L('已收集', 'Collected'), cleaned: L('已清洗', 'Cleaned'), transformed: L('已转换', 'Transformed'), validated: L('已验证', 'Validated'), analyzed: L('已分析', 'Analyzed'), exported: L('已导出', 'Exported'), other: L('其他', 'Other') };
      const datasetStageLabel = value => datasetStageLabels[value] || value || '';
      const datasetQualityChecks = [
        { label: L('标题', 'Title'), ok: Boolean(datasetEdit.title.trim()) },
        { label: L('描述', 'Description'), ok: Boolean(datasetEdit.description.trim()) },
        { label: L('来源', 'Source'), ok: Boolean(datasetEdit.source.trim()) },
        { label: L('来源 URL', 'Source URL'), ok: Boolean(datasetEdit.sourceUrl.trim()) },
        { label: L('许可', 'License'), ok: Boolean(datasetEdit.license.trim()) },
        { label: L('负责人', 'Owner'), ok: Boolean(datasetEdit.owner.trim()) },
        { label: L('版本', 'Version'), ok: Boolean(datasetEdit.version.trim()) },
        { label: L('数据字典', 'Data dictionary'), ok: datasetDictionary.length > 0 },
        { label: L('Provenance', 'Provenance'), ok: datasetProvenanceEvents.length > 0 },
      ];
      const datasetQualityDone = datasetQualityChecks.filter(check => check.ok).length;
      const datasetQualityPercent = Math.round(datasetQualityDone / datasetQualityChecks.length * 100);
      const datasetQualityMissing = datasetQualityChecks.filter(check => !check.ok).map(check => check.label);
      const datasetEditorWorkbench = visibleDatasetList.length ? h('section', { className: 'rs-writing-workbench', 'aria-label': L('数据集管理', 'Dataset management'), 'aria-busy': dataFormBusy },
        h('h2', null, L('数据集管理', 'Dataset management')),
        h('p', null, L('选择数据集后编辑元数据（来源、许可、版本、负责人、摘要），或记录 collected/cleaned/transformed/validated/analyzed/exported 等 provenance 事件。', 'Choose a dataset to edit metadata (source, license, version, owner, description) or record provenance events across collected/cleaned/transformed/validated/analyzed/exported stages.')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('数据集排序', 'Sort datasets')), h('select', { className: `rs-task-input${datasetSortMode !== 'default' ? ' is-active' : ''}`, value: datasetSortMode, 'aria-label': L('数据集排序', 'Sort datasets'), onChange: event => setDatasetSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近登记', 'Recently registered')), h('option', { value: 'columns' }, L('列数从多到少', 'Most columns first')), h('option', { value: 'title' }, L('名称 A–Z', 'Name A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !visibleDatasetList.length, title: L('复制当前排序下的数据集 Markdown 摘要', 'Copy a Markdown summary of datasets in the current sort order'), onClick: copyDatasetList }, L('复制当前列表', 'Copy current list'))),
        h('div', { className: 'rs-writing-section-list' }, ...visibleDatasetList.map(dataset => h('button', { type: 'button', key: dataset.id, className: 'rs-chip-btn', disabled: dataFormBusy, onClick: () => openDatasetEditor(dataset) }, dataset.title || dataset.path || L('未命名数据集', 'Untitled dataset')))),
        datasetEditId ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, `${L('元数据完整度', 'Metadata completeness')}: ${datasetQualityPercent}% · ${datasetQualityDone}/${datasetQualityChecks.length}`),
        h('div', { className: 'rs-writing-actions' }, datasetQualityChecks.length ? h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = datasetQualityChecks.map(check => `${check.ok ? '✓' : '○'} ${check.label}`).join('\n'); try { const copied = await copyTextOrDownload(text, 'dataset-quality-checks.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制数据质量检查摘要。', 'Dataset quality summary copied.') : L('已下载 dataset-quality-checks.txt。', 'Downloaded dataset-quality-checks.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制质量摘要', 'Copy quality summary')) : null, ...datasetQualityChecks.map(check => h('span', { key: `dataset-quality-${check.label}`, className: `rs-task-due ${check.ok ? 'rs-task-due-ok' : 'rs-task-due-overdue'}` }, `${check.ok ? '✓' : '○'} ${check.label}`))),
            datasetQualityMissing.length ? h('div', { className: 'rs-writing-check' }, `${L('待补充', 'To complete')}: ${datasetQualityMissing.join('、')}`) : h('div', { className: 'rs-writing-check' }, L('核心元数据已齐全。', 'Core metadata is complete.'))),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveDatasetEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('数据集标题 *', 'Dataset title *')), h('input', { type: 'text', value: datasetEdit.title, maxLength: 500, onChange: event => setDatasetEditField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('来源', 'Source')), h('input', { type: 'text', value: datasetEdit.source, maxLength: 500, onChange: event => setDatasetEditField('source', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('来源 URL', 'Source URL')), h('input', { type: 'text', value: datasetEdit.sourceUrl, maxLength: 2000, onChange: event => setDatasetEditField('sourceUrl', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('许可', 'License')), h('input', { type: 'text', value: datasetEdit.license, maxLength: 500, onChange: event => setDatasetEditField('license', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('登录号/Accesion', 'Accession')), h('input', { type: 'text', value: datasetEdit.accession, maxLength: 500, onChange: event => setDatasetEditField('accession', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('版本', 'Version')), h('input', { type: 'text', value: datasetEdit.version, maxLength: 200, onChange: event => setDatasetEditField('version', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('负责人', 'Owner')), h('input', { type: 'text', value: datasetEdit.owner, maxLength: 500, onChange: event => setDatasetEditField('owner', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('描述', 'Description')), h('textarea', { rows: 2, value: datasetEdit.description, maxLength: 20000, onChange: event => setDatasetEditField('description', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注', 'Notes')), h('textarea', { rows: 2, value: datasetEdit.notes, maxLength: 20000, onChange: event => setDatasetEditField('notes', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy, onClick: saveDatasetEdit }, L('保存数据集元数据', 'Save dataset metadata')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => exportDatasetNow(['markdown']) }, L('导出数据字典 MD', 'Export dictionary MD')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => exportDatasetNow(['json']) }, L('导出数据集 JSON', 'Export dataset JSON'))),
          datasetExportFiles.length ? h('div', { className: 'rs-writing-actions' }, h('span', { className: 'rs-pane-kicker' }, L('最近导出文件', 'Recent export files')), ...datasetExportFiles.map((file, index) => h('span', { key: `dataset-export-file-${index}`, className: 'rs-writing-check' }, `${String(file.path || '').split('/').pop()} `, h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => downloadDatasetExportFile(file) }, L('下载', 'Download'))))) : null,
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('数据字典', 'Data dictionary')),
            ...(datasetDictionary.length ? datasetDictionary.map(column => h('div', { className: 'rs-writing-check', key: `dict-${column.name}` }, `${column.name} · ${datasetDtypeLabel(column.type)}${column.unit ? ` (${column.unit})` : ''} · ${datasetDictionaryDescriptionLabel(column.description)}`)) : [h('div', { className: 'rs-writing-check', key: 'dict-empty' }, L('尚未登记列说明。', 'No column descriptions yet.'))]),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('列名 *', 'Column name *')), h('input', { type: 'text', value: datasetColumnForm.name, maxLength: 200, onChange: event => setDatasetColumnField('name', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('类型', 'Type')), h('input', { type: 'text', value: datasetColumnForm.type, maxLength: 200, placeholder: 'numeric / category', onChange: event => setDatasetColumnField('type', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('单位（可选）', 'Unit (optional)')), h('input', { type: 'text', value: datasetColumnForm.unit, maxLength: 200, onChange: event => setDatasetColumnField('unit', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('说明', 'Description')), h('input', { type: 'text', value: datasetColumnForm.description, maxLength: 3000, onChange: event => setDatasetColumnField('description', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !datasetColumnForm.name.trim(), onClick: addDatasetDictionaryColumn }, L('添加/更新字典列', 'Add/update dictionary column')))),
          datasetProvenanceEvents.length ? h('details', { className: 'rs-writing-checks' },
            h('summary', null, `${L('已有 provenance 事件', 'Recorded provenance events')} (${datasetProvenanceEvents.length})`),
            ...datasetProvenanceEvents.slice().reverse().slice(0, 20).map(event => h('div', { className: 'rs-writing-check', key: event.id }, `${String(event.at || '').replace('T', ' ').slice(0, 16)} · ${datasetStageLabel(event.stage)} · ${clip(event.description, 220)}${event.by ? ` · ${L('记录人', 'By')}: ${event.by}` : ''}${event.command ? ` · ${L('命令', 'Command')}: ${clip(event.command, 140)}` : ''}${Array.isArray(event.artifacts) && event.artifacts.length ? ` · ${L('工件', 'Artifacts')}: ${event.artifacts.length}` : ''}${event.notes ? ` · ${L('备注', 'Notes')}: ${clip(event.notes, 140)}` : ''}`))) : null,
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('新增 provenance 事件', 'Add provenance event')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addDatasetProvenanceNow(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('阶段', 'Stage')), h('select', { value: datasetProvenanceForm.stage, onChange: event => setDatasetProvenanceField('stage', event.target.value) }, ...datasetStageOptions.map(stage => h('option', { key: stage, value: stage }, datasetStageLabel(stage))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('记录人（可选）', 'By (optional)')), h('input', { type: 'text', value: datasetProvenanceForm.by, maxLength: 500, onChange: event => setDatasetProvenanceField('by', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('事件描述 *', 'Description *')), h('textarea', { rows: 2, value: datasetProvenanceForm.description, maxLength: 5000, onChange: event => setDatasetProvenanceField('description', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('命令/处理脚本（可选）', 'Command/script (optional)')), h('input', { type: 'text', value: datasetProvenanceForm.command, maxLength: 4000, onChange: event => setDatasetProvenanceField('command', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('产生文件/工件（每行一个，可选）', 'Artifacts (one per line, optional)')), h('textarea', { rows: 2, value: datasetProvenanceForm.artifacts, maxLength: 20000, onChange: event => setDatasetProvenanceField('artifacts', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('textarea', { rows: 2, value: datasetProvenanceForm.notes, maxLength: 10000, onChange: event => setDatasetProvenanceField('notes', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !datasetProvenanceForm.description.trim(), onClick: addDatasetProvenanceNow }, L('记录 provenance', 'Record provenance'))))) : h('div', { className: 'rs-module-hint' }, L('选择上方数据集开始编辑或记录 provenance。', 'Choose a dataset above to edit or record provenance.'))) : null;
      const statsWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('统计分析工作台', 'Statistical analysis workbench'), 'aria-busy': statsBusy },
        h('h2', null, L('统计分析工作台', 'Statistical analysis workbench')),
        h('p', null, L('对本地数据结构进行组间比较、相关分析或功效/样本量计算；结果来自本地 Python 统计脚本，请结合研究设计解释。', 'Run group comparison, correlation or power/sample-size analysis on local data; results come from the local Python statistics script and must be interpreted with the study design.')),
        datasetList.length ? h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('已登记数据集快速填入', 'Pick a registered dataset')), h('select', { value: (datasetList.find(item => item.path === statsForm.path) || {}).id || '', onChange: event => applyStatsDataset(event.target.value) }, h('option', { value: '' }, L('选择一个已登记数据集…', 'Choose a registered dataset…')), ...datasetList.filter(item => item.path).map(item => h('option', { key: item.id || item.path, value: item.id || '' }, `${item.title || item.id} · ${item.path}`)))), h('span', { className: 'rs-module-hint' }, L('选择后会自动填入数据路径，并根据数据字典推荐数值列、分组列和散点列。', 'Selecting fills the data path and suggests value, group and scatter columns from the data dictionary.'))) : null,
        statsError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, statsError) : null,
        statsNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, statsNotice) : null,
        h('div', { className: 'rs-record-grid' },
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('组间比较', 'Group comparison')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('数据路径 *', 'Data path *')), h('input', { type: 'text', value: statsForm.path, maxLength: 2000, placeholder: 'data/scores.csv', onChange: event => setStatsField('path', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('数值列 *', 'Value column *')), h('input', { type: 'text', value: statsForm.valueColumn, maxLength: 300, placeholder: 'score', onChange: event => setStatsField('valueColumn', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('分组列 *', 'Group column *')), h('input', { type: 'text', value: statsForm.groupColumn, maxLength: 300, placeholder: 'group', onChange: event => setStatsField('groupColumn', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('检验方法', 'Test')), h('select', { value: statsForm.test, onChange: event => setStatsField('test', event.target.value) }, ...['auto', 'welch', 'student', 'mannwhitney', 'anova', 'kruskal'].map(test => h('option', { key: test, value: test }, test))))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: statsBusy, onClick: runCompareAnalysis }, L('运行组间比较', 'Run comparison')))),
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('相关与线性拟合', 'Correlation & linear fit')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('数据路径 *', 'Data path *')), h('input', { type: 'text', value: statsForm.path, maxLength: 2000, placeholder: 'data/scores.csv', onChange: event => setStatsField('path', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('X 列 *', 'X column *')), h('input', { type: 'text', value: statsForm.xColumn, maxLength: 300, onChange: event => setStatsField('xColumn', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('Y 列 *', 'Y column *')), h('input', { type: 'text', value: statsForm.yColumn, maxLength: 300, onChange: event => setStatsField('yColumn', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('方法', 'Method')), h('select', { value: statsForm.method, onChange: event => setStatsField('method', event.target.value) }, ...['auto', 'pearson', 'spearman', 'kendall'].map(method => h('option', { key: method, value: method }, method))))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: statsBusy, onClick: runCorrelateAnalysis }, L('运行相关分析', 'Run correlation')))),
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('功效与样本量', 'Power & sample size')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('设计/检验', 'Design/test')), h('select', { value: statsForm.powerDesign, onChange: event => setStatsField('powerDesign', event.target.value) }, ...['two_sample_t', 'one_way_anova', 'two_proportions', 'correlation'].map(design => h('option', { key: design, value: design }, design)))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('效应量（t/ANOVA/correlation）', 'Effect size (t/ANOVA/correlation)')), h('input', { type: 'number', step: 'any', value: statsForm.effectSize, onChange: event => setStatsField('effectSize', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('p1（两组比例）', 'p1 (proportions)')), h('input', { type: 'number', step: 'any', value: statsForm.p1, onChange: event => setStatsField('p1', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('p2（两组比例）', 'p2 (proportions)')), h('input', { type: 'number', step: 'any', value: statsForm.p2, onChange: event => setStatsField('p2', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('组数 k（ANOVA）', 'k groups (ANOVA)')), h('input', { type: 'number', value: statsForm.kGroups, onChange: event => setStatsField('kGroups', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('每组 n（可选）', 'n per group (optional)')), h('input', { type: 'number', value: statsForm.nPerGroup, onChange: event => setStatsField('nPerGroup', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('alpha', 'Alpha')), h('input', { type: 'number', step: 'any', value: statsForm.alpha, onChange: event => setStatsField('alpha', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('目标 power', 'Desired power')), h('input', { type: 'number', step: 'any', value: statsForm.desiredPower, onChange: event => setStatsField('desiredPower', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: statsBusy, onClick: runPowerCalc }, L('计算功效/样本量', 'Calculate power / n'))))),
        statsResult ? h('div', { className: 'rs-writing-checks rs-stats-result' },
          h('strong', null, `${L('统计结果', 'Statistical result')} · ${statsResult.kind}`),
          h('pre', { className: 'rs-writing-report-content' }, JSON.stringify(statsResult.result, null, 2)),
          h('div', { className: 'rs-writing-actions' },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目（写入日志用）', 'Project for log')), dataProjectPicker(statsForm.projectId, value => setStatsField('projectId', value))),
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: recordBusy, onClick: saveStatsResultToProjectLog }, L('写入项目日志', 'Save to project log')),
            statsResult.kind !== 'power' && (statsResult.path || statsForm.path.trim()) ? h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || chartBusy, onClick: () => openPathInChart(statsResult.path || statsForm.path.trim()) }, L('在图表工作台查看', 'Open in chart workbench')) : null,
            h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const text = JSON.stringify(statsResult, null, 2) + '\n'; try { const stamp = new Date().toISOString().replace(/[:.]/g, '-'); const filename = `research-stats-${statsResult.kind}-${stamp}.json`; const copied = await copyTextOrDownload(text, filename, 'application/json;charset=utf-8'); const message = copied ? L('已复制统计结果 JSON。', 'Stats JSON copied.') : L(`已下载 ${filename}。`, `Downloaded ${filename}.`); setDataFormNotice(message); showToast(message); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制统计结果 JSON', 'Copy stats JSON')),
            h('button', { type: 'button', className: 'rs-btn', onClick: () => { const stamp = new Date().toISOString().replace(/[:.]/g, '-'); triggerDownload(`research-stats-${statsResult.kind}-${stamp}.json`, JSON.stringify(statsResult, null, 2) + '\n', 'application/json'); } }, L('导出统计结果 JSON', 'Export stats JSON')))) : null);
      const protocolEditorWorkbench = visibleProtocolList.length ? h('section', { className: 'rs-writing-workbench', 'aria-label': L('协议编辑器', 'Protocol editor'), 'aria-busy': dataFormBusy },
        h('h2', null, L('协议编辑器与偏离记录', 'Protocol editor & deviations')),
        h('p', null, L('选择协议后修改状态、目标、假设、材料与步骤；保存会生成新版本。可记录偏离并导出 Markdown/JSON。', 'Choose a protocol to edit status, objective, hypothesis, materials and steps; each save creates a new version. Record deviations and export Markdown/JSON.')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('协议排序', 'Sort protocols')), h('select', { className: `rs-task-input${protocolSortMode !== 'default' ? ' is-active' : ''}`, value: protocolSortMode, 'aria-label': L('协议排序', 'Sort protocols'), onChange: event => setProtocolSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'status' }, L('按协议状态', 'By protocol status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !visibleProtocolList.length, title: L('复制当前排序下的协议列表 Markdown 摘要', 'Copy a Markdown summary of protocols in the current sort order'), onClick: copyProtocolList }, L('复制当前列表', 'Copy current list'))),
        h('div', { className: 'rs-writing-section-list' }, ...visibleProtocolList.map(item => h('button', { type: 'button', key: item.id, className: 'rs-chip-btn', disabled: dataFormBusy, onClick: () => openProtocolEditor(item) }, `${item.title} · v${item.version ?? 1}`))),
        protocolEditId ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveProtocolEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('协议标题 *', 'Protocol title *')), h('input', { type: 'text', value: protocolEdit.title, maxLength: 500, onChange: event => setProtocolEditField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: protocolEdit.status, onChange: event => setProtocolEditField('status', event.target.value) }, ...protocolStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('研究目标', 'Objective')), h('textarea', { rows: 3, value: protocolEdit.objective, maxLength: 20000, onChange: event => setProtocolEditField('objective', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('假设', 'Hypothesis')), h('textarea', { rows: 3, value: protocolEdit.hypothesis, maxLength: 20000, onChange: event => setProtocolEditField('hypothesis', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('材料（每行一条）', 'Materials (one per line)')), h('textarea', { rows: 4, value: protocolEdit.materials, maxLength: 20000, onChange: event => setProtocolEditField('materials', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('步骤（每行一条）', 'Steps (one per line)')), h('textarea', { rows: 6, value: protocolEdit.steps, maxLength: 20000, onChange: event => setProtocolEditField('steps', event.target.value) }))),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveProtocolEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联研究设计', 'Linked study design')), h('select', { value: protocolEdit.designId, onChange: event => setProtocolEditField('designId', event.target.value) }, h('option', { value: '' }, L('不关联', 'None')), ...designList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('参数 JSON（可选）', 'Parameters JSON (optional)')), h('textarea', { rows: 3, value: protocolEdit.parameters, maxLength: 10000, placeholder: '{"temperature":"25C"}', onChange: event => setProtocolEditField('parameters', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('textarea', { rows: 3, value: protocolEdit.notes, maxLength: 20000, onChange: event => setProtocolEditField('notes', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy, onClick: saveProtocolEdit }, L('保存协议新版本', 'Save new protocol version')),
            h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => exportProtocolNow('markdown') }, L('导出 Markdown', 'Export Markdown')),
            h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => exportProtocolNow('json') }, L('导出 JSON', 'Export JSON')),
            h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: createExperimentFromProtocol }, L('基于协议创建实验', 'Create experiment from protocol'))),
          protocolExportFiles.length ? h('div', { className: 'rs-writing-actions' }, h('span', { className: 'rs-pane-kicker' }, L('最近导出文件', 'Recent export files')), ...protocolExportFiles.map((file, index) => h('span', { key: `protocol-export-file-${index}`, className: 'rs-writing-check' }, `${String(file.path || '').split('/').pop()} `, h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => downloadProtocolExportFile(file) }, L('下载', 'Download'))))) : null,
          (protocolDeviations.length || protocolRevisions.length) ? h('div', { className: 'rs-writing-checks' },
            h('strong', null, `${L('协议历史', 'Protocol history')} · ${protocolDeviations.length} ${L('条偏离', 'deviations')} · ${protocolRevisions.length} ${L('个修订', 'revisions')}`),
            protocolDeviations.length ? h('details', { className: 'rs-writing-checks' },
              h('summary', null, `${L('查看已有偏离', 'View recorded deviations')} (${protocolDeviations.length})`),
              ...protocolDeviations.slice().reverse().slice(0, 20).map(deviation => h('div', { className: 'rs-writing-check', key: deviation.id }, `${deviation.occurredAt || String(deviation.createdAt || '').slice(0, 10)} · ${clip(deviation.description, 220)}${deviation.reason ? ` · ${L('原因', 'Reason')}: ${clip(deviation.reason, 120)}` : ''}${deviation.action ? ` · ${L('措施', 'Action')}: ${clip(deviation.action, 120)}` : ''}${deviation.recordedBy ? ` · ${L('记录人', 'By')}: ${deviation.recordedBy}` : ''}`))) : null,
            protocolRevisions.length ? h('details', { className: 'rs-writing-checks' },
              h('summary', null, `${L('查看历史修订', 'View previous revisions')} (${protocolRevisions.length})`),
              ...protocolRevisions.slice(0, 10).map((revision, index) => h('div', { className: 'rs-writing-check', key: revision.savedAt || index }, `v${revision.version} · ${shortDate(revision.savedAt)}${revision.note ? ` · ${revision.note}` : ''}${revision.snapshot?.title ? ` · ${clip(revision.snapshot.title, 90)}` : ''}`))) : null) : null,
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('新增偏离记录', 'Record a deviation')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('偏离描述 *', 'Description *')), h('textarea', { rows: 2, value: deviationForm.description, maxLength: 10000, onChange: event => setDeviationField('description', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('原因', 'Reason')), h('textarea', { rows: 2, value: deviationForm.reason, maxLength: 5000, onChange: event => setDeviationField('reason', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('影响', 'Impact')), h('textarea', { rows: 2, value: deviationForm.impact, maxLength: 5000, onChange: event => setDeviationField('impact', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('纠正措施', 'Action')), h('textarea', { rows: 2, value: deviationForm.action, maxLength: 5000, onChange: event => setDeviationField('action', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('记录人（可选）', 'Recorded by')), h('input', { type: 'text', value: deviationForm.recordedBy, maxLength: 300, onChange: event => setDeviationField('recordedBy', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !deviationForm.description.trim(), onClick: addProtocolDeviationNow }, L('记录偏离', 'Record deviation'))))) : h('div', { className: 'rs-module-hint' }, L('选择上方协议开始编辑。', 'Choose a protocol above to start editing.'))) : null;
      const experimentEditorWorkbench = visibleExperimentList.length ? h('section', { className: 'rs-writing-workbench', 'aria-label': L('实验记录编辑器', 'Experiment editor'), 'aria-busy': dataFormBusy },
        h('h2', null, L('实验记录推进', 'Update experiment records')),
        h('div', { className: 'rs-writing-actions' }, h('span', { className: 'rs-pane-kicker' }, L('导出当前筛选实验', 'Export filtered experiments')), h('button', { type: 'button', className: 'rs-btn', disabled: !experimentList.length, onClick: () => exportExperiments('csv') }, 'CSV'), h('button', { type: 'button', className: 'rs-btn', disabled: !experimentList.length, onClick: () => exportExperiments('json') }, 'JSON')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('实验排序', 'Sort experiments')), h('select', { className: `rs-task-input${experimentSortMode !== 'default' ? ' is-active' : ''}`, value: experimentSortMode, 'aria-label': L('实验排序', 'Sort experiments'), onChange: event => setExperimentSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'status' }, L('按实验状态', 'By experiment status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !visibleExperimentList.length, title: L('复制当前排序下的实验台账 Markdown 摘要', 'Copy a Markdown summary of experiments in the current sort order'), onClick: copyExperimentList }, L('复制当前列表', 'Copy current list'))),
        h('p', null, L('选择实验后推进状态、补充假设/设计/结果与结论；用于把实验从 planned 推到 running/completed/failed。', 'Choose an experiment to advance status and record hypothesis, design, results and conclusion.')),
        h('div', { className: 'rs-writing-section-list' }, ...visibleExperimentList.map(item => h('button', { type: 'button', key: item.id, className: 'rs-chip-btn', disabled: dataFormBusy, onClick: () => openExperimentEditor(item) }, `${item.title} · ${progressStatusLabel(item.status || 'planned')}`))),
        experimentEditId ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveExperimentEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('实验标题 *', 'Experiment title *')), h('input', { type: 'text', value: experimentEdit.title, maxLength: 300, onChange: event => setExperimentEditField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: experimentEdit.status, onChange: event => setExperimentEditField('status', event.target.value) }, ...experimentStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('实验假设', 'Hypothesis')), h('textarea', { rows: 2, value: experimentEdit.hypothesis, maxLength: 10000, onChange: event => setExperimentEditField('hypothesis', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('实验设计', 'Design')), h('textarea', { rows: 3, value: experimentEdit.design, maxLength: 20000, onChange: event => setExperimentEditField('design', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('结果', 'Results')), h('textarea', { rows: 4, value: experimentEdit.results, maxLength: 20000, onChange: event => setExperimentEditField('results', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('结论', 'Conclusion')), h('textarea', { rows: 3, value: experimentEdit.conclusion, maxLength: 10000, onChange: event => setExperimentEditField('conclusion', event.target.value) }))),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveExperimentEdit(); } } },
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('变量（每行一个）', 'Variables (one per line)')), h('textarea', { rows: 2, value: experimentEdit.variables, maxLength: 10000, onChange: event => setExperimentEditField('variables', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('指标（每行一个）', 'Metrics (one per line)')), h('textarea', { rows: 2, value: experimentEdit.metrics, maxLength: 10000, onChange: event => setExperimentEditField('metrics', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy, onClick: saveExperimentEdit }, L('保存实验进展', 'Save experiment update')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, title: L('把当前结论文本转为一条 hypothesis 主张，置信度为 3，并继承实验关联项目', 'Save the current conclusion text as a hypothesis claim with confidence 3 and the experiment project link'), onClick: saveExperimentConclusionAsClaim }, L('结论保存为主张', 'Save conclusion as claim')))) : h('div', { className: 'rs-module-hint' }, L('选择上方实验记录开始编辑。', 'Choose an experiment above to start editing.'))) : null;
      const reproductionStatusOptions = ['planning', 'in_progress', 'completed', 'failed', 'abandoned'];
      const reproductionWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('复现实验项目', 'Reproduction projects'), 'aria-busy': dataFormBusy },
        h('h2', null, L('复现实验项目', 'Reproduction projects')),
        h('p', null, L('从本地论文或自由标题建立复现项目并生成脚手架（src/data/config/runs/artifacts）；可记录代码/数据链接与状态，也可在页面内运行本地复现命令并比较报告指标。', 'Create a reproduction project scaffold from a local paper or free title; record code/data links and status, run local reproduction commands and compare reported metrics.')),
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createReproductionFromForm(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('复现项目标题 *', 'Reproduction title *')), h('input', { type: 'text', value: reproductionForm.title, maxLength: 500, placeholder: L('例如：复现校准方法主图', 'e.g. Reproduce the calibration main figure'), onChange: event => setReproductionField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联本地论文（可选）', 'Linked local paper (optional)')), h('select', { value: reproductionForm.paperId, onChange: event => setReproductionField('paperId', event.target.value) }, h('option', { value: '' }, L('不关联论文', 'No linked paper')), ...paperList.map(paper => h('option', { key: paper.id, value: paper.id }, paper.title)))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), dataProjectPicker(reproductionForm.projectId, value => setReproductionField('projectId', value))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: reproductionForm.status, onChange: event => setReproductionField('status', event.target.value) }, ...reproductionStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('代码仓库 URL', 'Code repository URL')), h('input', { type: 'text', value: reproductionForm.codeUrl, maxLength: 2000, placeholder: 'https://github.com/...', onChange: event => setReproductionField('codeUrl', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('数据/模型 URL', 'Data/model URL')), h('input', { type: 'text', value: reproductionForm.dataUrl, maxLength: 2000, placeholder: 'https://zenodo.org/...', onChange: event => setReproductionField('dataUrl', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注', 'Notes')), h('textarea', { rows: 2, value: reproductionForm.notes, maxLength: 20000, onChange: event => setReproductionField('notes', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('论文报告指标 JSON（可选，用于比较）', 'Reported metrics JSON (optional, for comparison)')), h('textarea', { rows: 2, value: reproductionForm.reportedMetrics, maxLength: 10000, placeholder: '{"accuracy":0.91,"f1":0.88}', onChange: event => setReproductionField('reportedMetrics', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('环境信息 JSON（可选）', 'Environment JSON (optional)')), h('textarea', { rows: 2, value: reproductionForm.environment, maxLength: 10000, placeholder: '{"python":"3.12","gpu":"RTX 4090"}', onChange: event => setReproductionField('environment', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('随机种子（每行一个）', 'Seeds (one per line)')), h('textarea', { rows: 2, value: reproductionForm.seeds, maxLength: 5000, placeholder: '42\n2025', onChange: event => setReproductionField('seeds', event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !reproductionForm.title.trim(), onClick: createReproductionFromForm }, L('创建复现项目', 'Create reproduction project'))),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('复现排序', 'Sort reproductions')), h('select', { className: `rs-task-input${reproSortMode !== 'default' ? ' is-active' : ''}`, value: reproSortMode, 'aria-label': L('复现排序', 'Sort reproductions'), onChange: event => setReproSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'status' }, L('按复现状态', 'By reproduction status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !visibleReproList.length, title: L('复制当前排序下的复现实验 Markdown 摘要', 'Copy a Markdown summary of reproductions in the current sort order'), onClick: copyReproductionList }, L('复制当前列表', 'Copy current list'))),
        visibleReproList.length ? h('div', { className: 'rs-writing-section-list' }, ...visibleReproList.map(item => h('button', { type: 'button', key: item.id, className: 'rs-chip-btn', disabled: dataFormBusy, onClick: () => openReproductionEditor(item) }, `${item.title} · ${progressStatusLabel(item.status || 'planning')}`))) : null,
        reproductionEditId ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveReproductionEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('标题 *', 'Title *')), h('input', { type: 'text', value: reproductionEdit.title, maxLength: 500, onChange: event => setReproductionEditField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: reproductionEdit.status, onChange: event => setReproductionEditField('status', event.target.value) }, ...reproductionStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('代码 URL', 'Code URL')), h('input', { type: 'text', value: reproductionEdit.codeUrl, maxLength: 2000, onChange: event => setReproductionEditField('codeUrl', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('数据 URL', 'Data URL')), h('input', { type: 'text', value: reproductionEdit.dataUrl, maxLength: 2000, onChange: event => setReproductionEditField('dataUrl', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注', 'Notes')), h('textarea', { rows: 3, value: reproductionEdit.notes, maxLength: 20000, onChange: event => setReproductionEditField('notes', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('论文报告指标 JSON（比较基线）', 'Reported metrics JSON (comparison baseline)')), h('textarea', { rows: 3, value: reproductionEdit.reportedMetrics, maxLength: 10000, placeholder: '{"accuracy":0.91,"f1":0.88}', onChange: event => setReproductionEditField('reportedMetrics', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('环境信息 JSON', 'Environment JSON')), h('textarea', { rows: 3, value: reproductionEdit.environment, maxLength: 10000, placeholder: '{"python":"3.12","gpu":"RTX 4090"}', onChange: event => setReproductionEditField('environment', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('随机种子（每行一个）', 'Seeds (one per line)')), h('textarea', { rows: 2, value: reproductionEdit.seeds, maxLength: 5000, placeholder: '42\n2025', onChange: event => setReproductionEditField('seeds', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy, onClick: saveReproductionEdit }, L('保存复现项目', 'Save reproduction project')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: packageReproductionNow }, L('打包复现 ZIP', 'Package reproduction ZIP'))),
          h('details', { className: 'rs-writing-checks' },
            h('summary', null, L('运行本地复现命令（谨慎）', 'Run local reproduction command (careful)')),
            h('p', null, L('命令会在当前复现项目目录内本地执行；仅运行你信任的命令。超时默认 300000ms，范围 100–1800000ms。', 'The command runs locally in the reproduction directory; only run commands you trust. Timeout 100–1800000ms, default 300000ms.')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('命令 *', 'Command *')), h('input', { type: 'text', value: reproductionRunForm.command, maxLength: 2000, placeholder: 'python', onChange: event => setReproductionRunField('command', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('超时 ms', 'Timeout ms')), h('input', { type: 'number', min: 100, max: 1800000, value: reproductionRunForm.timeoutMs, onChange: event => setReproductionRunField('timeoutMs', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('标签', 'Label')), h('input', { type: 'text', value: reproductionRunForm.label, maxLength: 300, onChange: event => setReproductionRunField('label', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('参数（每行一个）', 'Arguments (one per line)')), h('textarea', { rows: 2, value: reproductionRunForm.args, maxLength: 20000, placeholder: 'run.py', onChange: event => setReproductionRunField('args', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('运行指标 JSON（可选）', 'Run metrics JSON (optional)')), h('textarea', { rows: 2, value: reproductionRunForm.metrics, maxLength: 10000, placeholder: '{"accuracy":0.90}', onChange: event => setReproductionRunField('metrics', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('说明', 'Note')), h('input', { type: 'text', value: reproductionRunForm.note, maxLength: 4000, onChange: event => setReproductionRunField('note', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy || !reproductionRunForm.command.trim(), onClick: runReproductionNow }, L('运行复现命令', 'Run reproduction command')))),
          reproductionRuns.length ? h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('本会话运行记录', 'Runs in this session')),
            ...reproductionRuns.slice(-10).map(run => h('div', { className: 'rs-writing-check', key: run.id },
              h('div', null, `${run.label || run.command || 'run'} · ${run.spawnError ? L('启动失败', 'spawn failed') : run.timedOut ? L('超时', 'timed out') : `exit ${run.exitCode}`} · ${Math.round((run.durationMs || 0) / 1000)}s · ${run.command} ${(run.args || []).join(' ')}`),
              (run.stdoutTail || run.stderrTail || run.spawnError) ? h('details', { className: 'rs-writing-checks' },
                h('summary', null, L('查看运行输出', 'View run output')),
                run.spawnError ? h('div', { className: 'rs-writing-check' }, `spawnError: ${run.spawnError}`) : null,
                run.stdoutTail ? h('div', null, h('strong', null, 'stdout'), h('pre', { className: 'rs-writing-report-content' }, run.stdoutTail)) : null,
                run.stderrTail ? h('div', null, h('strong', null, 'stderr'), h('pre', { className: 'rs-writing-report-content' }, run.stderrTail)) : null) : null))) : null,
          h('details', { className: 'rs-writing-checks' },
            h('summary', null, L('比较报告指标与运行指标', 'Compare reported vs run metrics')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('容差 %', 'Tolerance %')), h('input', { type: 'number', min: 0, max: 10000, value: reproductionCompareForm.tolerancePct, onChange: event => setReproductionCompareField('tolerancePct', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('运行记录（默认最新）', 'Run (default latest)')), h('select', { value: reproductionCompareForm.runId, onChange: event => setReproductionCompareField('runId', event.target.value) }, h('option', { value: '' }, L('最新运行', 'Latest run')), ...reproductionRuns.map(run => h('option', { key: run.id, value: run.id }, `${run.label || run.id} · ${run.command || ''}`))))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy, onClick: compareReproductionNow }, L('比较指标', 'Compare metrics')))),
          reproductionComparisons.length ? h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('本会话比较结果', 'Comparisons in this session')),
            ...reproductionComparisons.slice(-10).map(comparison => h('div', { className: 'rs-writing-check', key: comparison.id }, `${comparison.verdict || 'done'} · matched ${comparison.matched ?? 0} · comparable ${comparison.comparable ?? 0} · tolerance ${comparison.tolerancePct ?? 0}%`))) : null,
          reproductionPackage ? h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('复现包', 'Reproduction package')),
            h('div', { className: 'rs-writing-check' }, `${reproductionPackage.zipFile || ''} · ${reproductionPackage.entries ?? 0} ${L('项', 'files')} · ${reproductionPackage.bytes ?? 0} bytes · ${L('省略', 'omitted')} ${(reproductionPackage.omitted || []).length}`),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !reproductionPackage.zipFile, onClick: downloadReproductionPackage }, L('下载复现 ZIP', 'Download reproduction ZIP'))),
            ...(reproductionPackage.omitted || []).slice(0, 20).map((item, index) => h('div', { className: 'rs-writing-check', key: `repro-omitted-${index}` }, `${item.path || ''} · ${item.reason || ''}`))) : null) : null);
      const designEditorWorkbench = visibleDesignList.length ? h('section', { className: 'rs-writing-workbench', 'aria-label': L('研究设计与预注册', 'Study design & preregistration'), 'aria-busy': dataFormBusy },
        h('h2', null, L('研究设计与预注册', 'Study design & preregistration')),
        h('p', null, L('选择研究设计后编辑问题、结局、分析计划、样本量、随机化/盲法、纳排标准与伦理字段，并生成本地预注册快照。', 'Edit questions, outcomes, analysis plan, sample size, randomization/blinding, criteria and ethics; create a local preregistration snapshot.')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('设计排序', 'Sort designs')), h('select', { className: `rs-task-input${designSortMode !== 'default' ? ' is-active' : ''}`, value: designSortMode, 'aria-label': L('设计排序', 'Sort designs'), onChange: event => setDesignSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'status' }, L('按设计状态', 'By design status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !visibleDesignList.length, title: L('复制当前排序下的研究设计 Markdown 摘要', 'Copy a Markdown summary of study designs in the current sort order'), onClick: copyDesignList }, L('复制当前列表', 'Copy current list'))),
        h('div', { className: 'rs-writing-section-list' }, ...visibleDesignList.map(item => h('button', { type: 'button', key: item.id, className: 'rs-chip-btn', disabled: dataFormBusy, onClick: () => openDesignEditor(item.id) }, `${item.title} · ${item.percentComplete ?? 0}%`))),
        designDetailId ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveDesignEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('研究设计标题 *', 'Design title *')), h('input', { type: 'text', value: designEdit.title, maxLength: 500, onChange: event => setDesignEditField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), h('select', { value: designEdit.projectId, onChange: event => setDesignEditField('projectId', event.target.value) }, h('option', { value: '' }, L('不关联', 'None')), ...projectList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: designEdit.status, onChange: event => setDesignEditField('status', event.target.value) }, ...['draft', 'active', 'completed', 'archived'].map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('研究问题', 'Question')), h('textarea', { rows: 2, value: designEdit.question, maxLength: 5000, onChange: event => setDesignEditField('question', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('设计类型', 'Design type')), h('input', { type: 'text', value: designEdit.designType, maxLength: 300, onChange: event => setDesignEditField('designType', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('假设', 'Hypothesis')), h('textarea', { rows: 3, value: designEdit.hypothesis, maxLength: 10000, onChange: event => setDesignEditField('hypothesis', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('主要结局指标', 'Primary outcome')), h('textarea', { rows: 2, value: designEdit.primaryOutcome, maxLength: 5000, onChange: event => setDesignEditField('primaryOutcome', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('次要结局（每行一条）', 'Secondary outcomes (one per line)')), h('textarea', { rows: 2, value: designEdit.secondaryOutcomes, maxLength: 20000, onChange: event => setDesignEditField('secondaryOutcomes', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('纳入标准（每行一条）', 'Inclusion criteria (one per line)')), h('textarea', { rows: 3, value: designEdit.inclusionCriteria, maxLength: 20000, onChange: event => setDesignEditField('inclusionCriteria', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('排除标准（每行一条）', 'Exclusion criteria (one per line)')), h('textarea', { rows: 3, value: designEdit.exclusionCriteria, maxLength: 20000, onChange: event => setDesignEditField('exclusionCriteria', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('统计分析计划', 'Analysis plan')), h('textarea', { rows: 5, value: designEdit.analysisPlan, maxLength: 50000, onChange: event => setDesignEditField('analysisPlan', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('样本量与功效计划', 'Sample size / power plan')), h('textarea', { rows: 3, value: designEdit.sampleSizePlan, maxLength: 20000, onChange: event => setDesignEditField('sampleSizePlan', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('随机化', 'Randomization')), h('textarea', { rows: 2, value: designEdit.randomization, maxLength: 10000, onChange: event => setDesignEditField('randomization', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('盲法', 'Blinding')), h('textarea', { rows: 2, value: designEdit.blinding, maxLength: 10000, onChange: event => setDesignEditField('blinding', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('停止规则', 'Stopping rules')), h('textarea', { rows: 2, value: designEdit.stoppingRules, maxLength: 10000, onChange: event => setDesignEditField('stoppingRules', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('伦理审批号', 'Ethics approval id')), h('input', { type: 'text', value: designEdit.approvalId, maxLength: 500, onChange: event => setDesignEditField('approvalId', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('伦理审批状态', 'Ethics approval status')), h('input', { type: 'text', value: designEdit.approvalStatus, maxLength: 500, onChange: event => setDesignEditField('approvalStatus', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('知情同意流程', 'Consent procedure')), h('textarea', { rows: 2, value: designEdit.consentProcedure, maxLength: 10000, onChange: event => setDesignEditField('consentProcedure', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('数据保护', 'Data protection')), h('textarea', { rows: 2, value: designEdit.dataProtection, maxLength: 10000, onChange: event => setDesignEditField('dataProtection', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('风险（每行一条）', 'Risks (one per line)')), h('textarea', { rows: 2, value: designEdit.risks, maxLength: 20000, onChange: event => setDesignEditField('risks', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('缓解措施（每行一条）', 'Mitigations (one per line)')), h('textarea', { rows: 2, value: designEdit.mitigations, maxLength: 20000, onChange: event => setDesignEditField('mitigations', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: dataFormBusy, onClick: saveDesignEdit }, L('保存研究设计', 'Save study design')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !designDetailId, onClick: () => { const stamp = new Date().toISOString().slice(0, 10); triggerDownload(`research-design-${designDetailId}-${stamp}.json`, JSON.stringify({ id: designDetailId, exportedAt: new Date().toISOString(), ...designEdit, registration: designRegistration }, null, 2) + '\n', 'application/json'); showToast(L('已导出研究设计 JSON。', 'Study design JSON exported.')); } }, L('导出设计 JSON', 'Export design JSON')), h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy || !designDetailId, onClick: prepareProtocolFromDesign }, L('基于设计创建协议', 'Create protocol from design')), designHasRegistration ? h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => downloadDesignSnapshot('markdown') }, L('下载预注册 MD', 'Download prereg MD')) : null, designHasRegistration ? h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: () => downloadDesignSnapshot('json') }, L('下载预注册 JSON', 'Download prereg JSON')) : null),
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('本地预注册快照', 'Local preregistration snapshot')),
            h('p', null, L('仅生成本地不可变快照，不提交外部注册机构；可填写平台、注册号与 URL 作为参考记录。', 'Creates a local immutable snapshot only; not submitted to any external registry. Platform/id/URL are reference fields.')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('注册平台（可选）', 'Platform (optional)')), h('input', { type: 'text', value: designRegistration.platform, maxLength: 300, onChange: event => setDesignRegistrationField('platform', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('注册号（可选）', 'Identifier (optional)')), h('input', { type: 'text', value: designRegistration.identifier, maxLength: 500, onChange: event => setDesignRegistrationField('identifier', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('注册 URL（可选）', 'Registration URL (optional)')), h('input', { type: 'text', value: designRegistration.url, maxLength: 2000, onChange: event => setDesignRegistrationField('url', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: dataFormBusy, onClick: preregisterDesignNow }, L('生成本地预注册快照', 'Create local preregistration snapshot'))))) : h('div', { className: 'rs-module-hint' }, L('选择上方设计开始编辑。', 'Choose a design above to start editing.'))) : null;
      const protocolExperimentWorkbench = h(React.Fragment, null, protocolEditorWorkbench, experimentEditorWorkbench, reproductionWorkbench, designEditorWorkbench);
      const dataProfileWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('数据画像与质量预览', 'Data profile & quality preview'), 'aria-busy': profileBusy },
        h('h2', null, L('数据画像与质量预览', 'Data profile & quality preview')),
        h('p', null, L('对本地 CSV/TSV/JSON/XLSX 运行数据画像：查看行数、列数、重复行、内存占用、每列类型与缺失/唯一值、数值统计和预览行；同时标出高缺失、常数列和高基数文本列。数据不离开本机。', 'Profile local CSV/TSV/JSON/XLSX data: row/column counts, duplicate rows, memory, per-column type/missing/unique, numeric statistics and preview rows; flags high-missing, constant and high-cardinality text columns. Data stays local.')),
        profileError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, profileError) : null,
        profileNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, profileNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('数据文件路径（工作区内）', 'Data file path (inside workspace)')), h('input', { type: 'text', value: profilePath, maxLength: 2000, onChange: event => setProfilePath(event.target.value), placeholder: 'data/your-data.csv' })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('预览行数（1–20）', 'Preview rows (1–20)')), h('input', { type: 'number', min: 1, max: 20, value: profilePreviewRows, onChange: event => setProfilePreviewRows(event.target.value) })),
          datasetList.length ? h('label', { className: 'rs-writing-field' }, h('span', null, L('从已登记数据集填入路径', 'Fill path from registered dataset')), h('select', { value: (datasetList.find(item => item.path === profilePath) || {}).id || '', onChange: event => { const dataset = datasetList.find(item => item.id === event.target.value); if (dataset) setProfilePath(dataset.path || ''); } }, h('option', { value: '' }, L('选择一个数据集…', 'Choose a dataset…')), ...datasetList.filter(item => item.path).map(item => h('option', { key: item.id || item.path, value: item.id || '' }, `${item.title || item.id} · ${item.path}`)))) : null),
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: profileBusy || !profilePath.trim(), onClick: runDataProfileNow }, profileBusy ? L('画像中…', 'Profiling…') : L('运行数据画像', 'Run data profile')),
          h('button', { type: 'button', className: 'rs-btn', disabled: profileBusy || !statsForm.path.trim(), onClick: () => setProfilePath(statsForm.path) }, L('使用统计工作台路径', 'Use stats path')),
          h('button', { type: 'button', className: 'rs-btn', disabled: profileBusy || !profileResult, onClick: async () => { if (!profileResult) return; const text = JSON.stringify(profileResult, null, 2); try { const copied = await copyTextOrDownload(text, 'data-profile.json', 'application/json;charset=utf-8'); showToast(copied ? L('已复制数据画像 JSON。', 'Data profile JSON copied.') : L('已下载 data-profile.json。', 'Downloaded data-profile.json.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制 JSON', 'Copy JSON'))),
        profileResult ? h('div', { className: 'rs-writing-checks rs-profile-result' },
          h('strong', null, `${L('数据画像', 'Data profile')}: ${profileResult.path || profilePath}`),
          h('div', { className: 'rs-writing-check' }, `${L('行', 'Rows')}: ${profileResult.rows ?? 0} · ${L('列', 'Columns')}: ${profileResult.columns ?? 0} · ${L('重复行', 'Duplicate rows')}: ${profileResult.duplicateRows ?? 0} · ${L('内存', 'Memory')}: ${((Number(profileResult.memoryBytes) || 0) / 1024 / 1024).toFixed(2)} MB`),
          (profileResult.columnProfiles || []).length ? h('div', { className: 'rs-data-profile-columns' }, ...profileResult.columnProfiles.map(column => {
            const missingPct = profileResult.rows ? Math.round((Number(column.missing) || 0) / profileResult.rows * 1000) / 10 : 0;
            const flags = []; if (missingPct >= 20) flags.push(L('高缺失', 'high missing')); if ((Number(column.unique) || 0) <= 1) flags.push(L('常数列', 'constant')); if (column.kind === 'text') flags.push(L('高基数文本', 'high-cardinality text'));
            const numeric = column.kind === 'numeric' ? ` · mean ${column.mean ?? '—'} · std ${column.std ?? '—'} · min ${column.min ?? '—'} · median ${column.median ?? '—'} · max ${column.max ?? '—'}` : '';
            return h('div', { key: `profile-column-${column.name}`, className: 'rs-writing-check' }, `${column.name} · ${datasetDtypeLabel(column.dtype)} · ${datasetColumnKindLabel(column.kind)} · ${L('缺失', 'missing')} ${column.missing ?? 0} (${missingPct}%) · ${L('唯一值', 'unique')} ${column.unique ?? 0}${numeric}${(column.examples || []).length ? ` · ${L('示例', 'examples')}: ${column.examples.join(' | ')}` : ''}${flags.length ? ` · ⚠ ${flags.join(', ')}` : ''}`);
          })) : null,
          (profileResult.preview || []).length ? h('div', { className: 'rs-writing-check' }, L('预览', 'Preview'), h('pre', { className: 'rs-writing-report-content' }, JSON.stringify(profileResult.preview, null, 2))) : null) : h('div', { className: 'rs-module-hint' }, L('还没有数据画像。输入路径后运行。', 'No data profile yet. Enter a path and run.')));
      const dataCleanWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('数据清洗与派生数据集', 'Data cleaning & derived datasets'), 'aria-busy': cleanBusy },
        h('h2', null, L('数据清洗与派生数据集', 'Data cleaning & derived datasets')),
        h('p', null, L('对本地数据生成新的派生 CSV，不覆盖原始文件：可去重、删除全空行/列、按必填列删除缺失行、数值列均值/中位数/0填充、修剪文本首尾空白和选择列。结果保存在 .research-suite/data/cleaned。', 'Create a new derived CSV without modifying the source: deduplicate, drop all-empty rows/columns, drop rows missing required columns, fill numeric missing with mean/median/zero, trim text and select columns. Outputs are written under .research-suite/data/cleaned.')),
        cleanError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, cleanError) : null,
        cleanNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, cleanNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('待清洗数据路径', 'Data path to clean')), h('input', { type: 'text', value: cleanForm.path, maxLength: 2000, onChange: event => setCleanField('path', event.target.value), placeholder: 'data/raw.csv' })),
          datasetList.length ? h('label', { className: 'rs-writing-field' }, h('span', null, L('从已登记数据集填入路径', 'Fill path from registered dataset')), h('select', { value: (datasetList.find(item => item.path === cleanForm.path) || {}).id || '', onChange: event => { const dataset = datasetList.find(item => item.id === event.target.value); if (dataset) setCleanField('path', dataset.path || ''); } }, h('option', { value: '' }, L('选择一个数据集…', 'Choose a dataset…')), ...datasetList.filter(item => item.path).map(item => h('option', { key: item.id || item.path, value: item.id || '' }, `${item.title || item.id} · ${item.path}`)))) : null,
          h('label', { className: 'rs-writing-field' }, h('span', null, L('保留列（可选，逗号分隔）', 'Select columns (optional, comma-separated)')), h('input', { type: 'text', value: cleanForm.selectColumnsText, onChange: event => setCleanField('selectColumnsText', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('必填列（可选，缺失即删行）', 'Required columns (drop rows if missing)')), h('input', { type: 'text', value: cleanForm.requireColumnsText, onChange: event => setCleanField('requireColumnsText', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('数值缺失处理', 'Numeric missing fill')), h('select', { value: cleanForm.fillNumeric, onChange: event => setCleanField('fillNumeric', event.target.value) }, h('option', { value: '' }, L('不填充', 'No fill')), h('option', { value: 'mean' }, L('均值填充', 'Mean')), h('option', { value: 'median' }, L('中位数填充', 'Median')), h('option', { value: 'zero' }, L('填充 0', 'Fill zero')))),
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: cleanForm.dropDuplicates, onChange: event => setCleanField('dropDuplicates', event.target.checked) }), L('删除重复行', 'Drop duplicates')),
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: cleanForm.dropAllEmptyRows, onChange: event => setCleanField('dropAllEmptyRows', event.target.checked) }), L('删除全空行', 'Drop all-empty rows')),
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: cleanForm.dropEmptyColumns, onChange: event => setCleanField('dropEmptyColumns', event.target.checked) }), L('删除全空列', 'Drop all-empty columns')),
          h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: cleanForm.trimText, onChange: event => setCleanField('trimText', event.target.checked) }), L('修剪文本首尾空白', 'Trim text whitespace'))),
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: cleanBusy || !cleanForm.path.trim(), onClick: runCleanNow }, cleanBusy ? L('清洗中…', 'Cleaning…') : L('运行数据清洗', 'Run data cleaning')),
          h('button', { type: 'button', className: 'rs-btn', disabled: cleanBusy || !profilePath.trim(), onClick: () => setCleanField('path', profilePath) }, L('使用画像路径', 'Use profile path')),
          h('button', { type: 'button', className: 'rs-btn', disabled: cleanBusy || !statsForm.path.trim(), onClick: () => setCleanField('path', statsForm.path) }, L('使用统计路径', 'Use stats path'))),
        cleanResult ? h('div', { className: 'rs-writing-checks rs-clean-result' },
          h('strong', null, L('清洗结果', 'Cleaning result')),
          h('div', { className: 'rs-writing-check' }, `${cleanResult.inputRows ?? '—'}×${cleanResult.inputColumns ?? '—'} → ${cleanResult.outputRows ?? '—'}×${cleanResult.outputColumns ?? '—'} · ${L('输出', 'Output')}: ${cleanResult.outputPath || ''}`),
          h('div', { className: 'rs-writing-check' }, `${L('操作统计', 'Operations')}: ${Object.entries(cleanResult.operations || {}).map(([key, value]) => `${key}=${value}`).join(' · ') || '—'}`),
          (cleanResult.preview || []).length ? h('pre', { className: 'rs-writing-report-content' }, JSON.stringify(cleanResult.preview, null, 2)) : null,
          h('div', { className: 'rs-writing-actions' },
            cleanResult.outputPath ? h('button', { type: 'button', className: 'rs-btn', onClick: () => setProfilePath(cleanResult.outputPath) }, L('将结果填入画像路径', 'Use result for profile')) : null,
            cleanResult.outputPath ? h('button', { type: 'button', className: 'rs-btn', onClick: () => setStatsField('path', cleanResult.outputPath) }, L('将结果填入统计路径', 'Use result for stats')) : null,
            cleanResult.outputPath ? h('button', { type: 'button', className: 'rs-btn', onClick: prefillDatasetFromCleanResult }, L('将结果填入数据集登记', 'Use result in dataset registration')) : null,
            h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const text = JSON.stringify(cleanResult, null, 2); try { const copied = await copyTextOrDownload(text, 'data-cleaning-result.json', 'application/json;charset=utf-8'); showToast(copied ? L('已复制数据清洗结果 JSON。', 'Data cleaning result JSON copied.') : L('已下载 data-cleaning-result.json。', 'Downloaded data-cleaning-result.json.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制 JSON', 'Copy JSON')))) : null);
      const dataView = h(React.Fragment, null,
        areaPage(L('数据与实验', 'Data & experiments'), L('把数据集、协议、复现、实验台账和图表放在同一个工作区；从这里直接进入图表工作台或图库。', 'Datasets, protocols, reproductions, experiments and figures in one workspace; jump directly to the chart workbench or gallery.'),
          [[L('数据集', 'Datasets'), datasetList.length], [L('图', 'Figures'), figureList.length], [L('协议', 'Protocols'), protocolList.length], [L('复现', 'Reproductions'), reproList.length], [L('设计', 'Designs'), designList.length], [L('实验', 'Experiments'), experimentList.length]],
          [inlineGallery, datasetModule, figureModule, chartModule, protocolModule, reproModule, designModule, experimentModule].filter(Boolean),
        h('button', { type: 'button', className: 'rs-btn rs-btn-primary', onClick: () => { if (!chartPanelOpen) openChartWorkbench(); } }, L('打开图表工作台', 'Open chart workbench'))),
        null, h(React.Fragment, null, dataQuickWorkbench, datasetEditorWorkbench, protocolExperimentWorkbench, statsWorkbench, dataProfileWorkbench, dataCleanWorkbench, chartPanel, figurePanel, bulkStatusPanel(['protocol', 'design', 'experiment', 'reproduction'])));
      const paperLinksModule = moduleCard('paper-links', L('论文与引用链接', 'Paper & citation links'), paperList.length, entityList(paperList, (paper, index) => entity(`paper-link-${paper.id || index}`, paper.title, [paper.year, paper.venue].filter(Boolean).join(' · '), null,
        h('div', { className: 'rs-entity-actions' }, paper.url ? externalLink(L('论文主页 ↗', 'Paper page ↗'), paper.url) : null, paper.doi ? externalLink('DOI ↗', `https://doi.org/${String(paper.doi).replace(/^https?:\/\/doi\.org\//i, '')}`) : null, paper.arxivId ? externalLink('arXiv ↗', `https://arxiv.org/abs/${paper.arxivId}`) : null, paper.openAccessUrl ? externalLink(L('开放获取 PDF ↗', 'Open-access PDF ↗'), paper.openAccessUrl) : null)), L('还没有本地文献。先在「文献与阅读」导入或检索论文。', 'No local papers yet. Import or search papers in Literature & reading first.')), L('链接由本地题录生成；只打开公开页面或开放获取 PDF，不绕过付费墙。', 'Links come from local metadata; they open public pages or open-access PDFs only, never bypassing paywalls.'));
      const manuscriptModule = moduleCard('manuscripts', L('手稿', 'Manuscripts'), visibleManuscriptList.length, entityList(visibleManuscriptList, (item, index) => entity(`manuscript-${item.id || index}`, item.title, `${manuscriptStatusLabel(item.status || 'draft')} · ${item.wordCount ?? 0} ${L('词', 'words')} · ${item.sectionCount ?? 0} ${L('节', 'sections')} · ${item.versionCount ?? 0} ${L('个快照', 'snapshots')} · ${shortDate(item.updatedAt)}`, null, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: manuscriptBusy || !item.id, 'aria-label': `${L('编辑手稿', 'Edit manuscript')}: ${item.title}`, onClick: () => { openManuscript(item.id); focusQuickWorkbench(L('手稿工作台', 'Manuscript workbench')); } }, L('编辑', 'Edit'))), `rs-manuscript rs-manuscript-${String(item.status || 'draft').replace(/[^a-z_]/gi, '').toLowerCase() || 'draft'}`), L('还没有手稿。使用上方的标题与目标期刊创建手稿，或在对话里用 research_manuscript create 继续建立章节与引用。', 'No manuscripts yet. Create one with the title and target venue form above, or use research_manuscript create in the conversation for sections and citations.')), L('可用 research_manuscript preflight 检查占位符/未解析引用，再导出 Markdown、LaTeX、DOCX 或 PDF。', 'Use research_manuscript preflight, then export Markdown, LaTeX, DOCX or PDF.'));
      const proposalModule = moduleCard('proposals', L('申报书', 'Proposals'), visibleProposalList.length, entityList(visibleProposalList, (item, index) => entity(`proposal-${item.id || index}`, item.title, `${proposalTypeLabel(item.type || 'grant')} · ${proposalStatusLabel(item.status || 'draft')} · ${item.funder || L('资助方未填', 'funder unset')} · ${item.deadline || L('截止日期未填', 'deadline unset')}${projectDeadlineBadge(item) ? ` · ${projectDeadlineBadge(item).label}` : ''} · ${item.sectionCount ?? 0} ${L('节', 'sections')} · ${item.wordCount ?? 0} ${L('词', 'words')}`, item.summary ? clip(item.summary, 220) : null, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: writingAuxBusy || !item.id, 'aria-label': `${L('编辑申报书', 'Edit proposal')}: ${item.title}`, onClick: () => { openProposalDetail(item.id); focusQuickWorkbench(L('申报书编辑器', 'Proposal editor')); } }, L('编辑', 'Edit')), h('button', { type: 'button', className: 'rs-chip-btn', disabled: !String(item.summary || '').trim(), onClick: async () => { const text = String(item.summary || '').trim(); if (!text) return; try { const copied = await copyTextOrDownload(text, 'proposal-summary.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制申报书摘要。', 'Proposal summary copied.') : L('已下载 proposal-summary.txt。', 'Downloaded proposal-summary.txt.'); setWritingAuxNotice(message); showToast(message); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制摘要', 'Copy summary'))), `rs-proposal rs-proposal-${String(item.status || 'draft').replace(/[^a-z_]/gi, '').toLowerCase() || 'draft'} rs-deadline-${projectDeadlineBadge(item)?.tone || 'normal'}`), L('还没有申报书草稿。可使用本页“新建申报书草稿”表单，或在对话里用 research_proposal create 建立模板与章节。', 'No proposal drafts yet. Use the “New proposal draft” form on this page, or use research_proposal create in the conversation.')), L('默认章节模板可增删改；preflight 标出占位符与空章节；仅本地起草，不代替资助方检查。', 'Edit the default sections, run preflight for placeholders/empty sections, and verify funder rules manually.'));
      const submissionModule = moduleCard('submissions', L('投稿与审稿', 'Submissions'), submissionList.length, entityList(submissionList, (item, index) => entity(`submission-${item.id || index}`, item.title, `${item.venue || L('未填期刊/会议', 'venue unset')} · ${submissionStatusLabel(item.status || 'preparing')} · ${item.deadline || L('无截止日期', 'no deadline')}`, null, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: writingAuxBusy || !item.id, 'aria-label': `${L('查看投稿', 'View submission')}: ${item.title}`, onClick: () => { openSubmissionDetail(item.id); focusQuickWorkbench(L('投稿清单与审稿回复', 'Submission checklist & reviewer replies')); } }, L('查看', 'View'))), `rs-submission rs-submission-${String(item.status || 'preparing').replace(/[^a-z_]/gi, '').toLowerCase() || 'preparing'}${projectDeadlineBadge(item) ? ` rs-deadline-${projectDeadlineBadge(item).tone}` : ''}`), L('还没有投稿记录。可使用本页“新建投稿记录”表单建立清单与审稿回复，或在对话里用 research_submission create。', 'No submissions yet. Use the “New submission record” form on this page to create a checklist and reviewer replies, or use research_submission create in the conversation.')));
      const manuscriptStatusOptions = ['draft', 'revising', 'in_review', 'submitted', 'accepted', 'published', 'archived'];
      const manuscriptWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('手稿工作台', 'Manuscript workbench'), 'aria-busy': manuscriptBusy },
        h('h2', null, L('手稿工作台', 'Manuscript workbench')),
        h('p', null, L('在页面内新建手稿、编辑章节与摘要、保存元数据、预检引用/占位符并导出 Markdown/DOCX；修改会写入本地工作区。', 'Create a manuscript, edit sections and abstract, save metadata, preflight citations/placeholders and export Markdown/DOCX — all written locally.')),
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createNewManuscript(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('新稿件标题 *', 'New manuscript title *')), h('input', { type: 'text', value: newManuscriptTitle, maxLength: 500, placeholder: L('例如：面向可复现科研的文献工作流', 'e.g. A reproducible literature workflow'), onChange: event => setNewManuscriptTitle(event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('目标期刊/会议（可选）', 'Target venue (optional)')), h('input', { type: 'text', value: newManuscriptVenue, maxLength: 500, placeholder: L('期刊或会议名称', 'Journal or conference'), onChange: event => setNewManuscriptVenue(event.target.value) })),
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: manuscriptBusy || !newManuscriptTitle.trim(), onClick: createNewManuscript }, manuscriptBusy ? L('处理中…', 'Working…') : L('＋ 新建手稿', '＋ New manuscript'))),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('手稿排序', 'Sort manuscripts')), h('select', { className: `rs-task-input${manuscriptSortMode !== 'default' ? ' is-active' : ''}`, value: manuscriptSortMode, 'aria-label': L('手稿排序', 'Sort manuscripts'), onChange: event => setManuscriptSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')), h('option', { value: 'status' }, L('按稿件状态', 'By status')))), h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy || !visibleManuscriptList.length, title: L('复制当前排序下的手稿列表 Markdown 摘要', 'Copy a Markdown summary of manuscripts in the current sort order'), onClick: copyManuscriptList }, L('复制当前列表', 'Copy current list'))),
        visibleManuscriptList.length ? h('div', { className: 'rs-writing-section-list', 'aria-label': L('选择要编辑的手稿', 'Choose a manuscript to edit') }, ...visibleManuscriptList.map(item => h('button', { type: 'button', key: item.id, className: 'rs-chip-btn', disabled: manuscriptBusy, onClick: () => openManuscript(item.id) }, `${item.title} · ${item.wordCount ?? 0} ${L('词', 'words')}`))) : null,
        manuscriptError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, manuscriptError) : null,
        manuscriptNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, manuscriptNotice) : null,
        manuscriptDraft ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveManuscriptMetadata(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('手稿标题 *', 'Manuscript title *')), h('input', { type: 'text', value: manuscriptMetaTitle, maxLength: 500, onChange: event => setManuscriptMetaTitle(event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('目标期刊/会议', 'Target venue')), h('input', { type: 'text', value: manuscriptMetaVenue, maxLength: 500, onChange: event => setManuscriptMetaVenue(event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('稿件状态', 'Status')), h('select', { value: manuscriptMetaStatus, onChange: event => setManuscriptMetaStatus(event.target.value) }, ...manuscriptStatusOptions.map(status => h('option', { key: status, value: status }, manuscriptStatusLabel(status))))),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('作者（逗号分隔）', 'Authors (comma separated)')), h('input', { type: 'text', value: manuscriptMetaAuthors, maxLength: 5000, onChange: event => setManuscriptMetaAuthors(event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关键词（逗号分隔）', 'Keywords (comma separated)')), h('input', { type: 'text', value: manuscriptMetaKeywords, maxLength: 5000, onChange: event => setManuscriptMetaKeywords(event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('引用样式', 'Citation style')), h('select', { value: manuscriptMetaCitationStyle, onChange: event => setManuscriptMetaCitationStyle(event.target.value) }, ...['apa', 'ieee', 'gbt7714', 'mla', 'chicago'].map(style => h('option', { key: style, value: style }, citationStyleLabel(style))))),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('摘要', 'Abstract')), h('textarea', { rows: 4, value: manuscriptMetaAbstract, maxLength: 50000, onChange: event => setManuscriptMetaAbstract(event.target.value), placeholder: L('研究问题、方法、主要发现与意义…', 'Question, methods, key findings and significance…') }))),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: manuscriptBusy, onClick: saveManuscriptMetadata }, L('保存手稿元数据', 'Save metadata')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: checkManuscript }, L('预检引用与占位符', 'Preflight citations & placeholders')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy || !manuscriptPreflight, onClick: async () => { if (!manuscriptPreflight) return; const header = `${L('预检', 'Preflight')}: ${manuscriptPreflight.ready ? L('通过', 'passed') : L('未通过', 'failed')} · ${manuscriptPreflight.issueCount} ${L('条', 'issues')} · ${manuscriptPreflight.counts?.words ?? 0} ${L('词', 'words')}`; const details = (manuscriptPreflight.checks || []).map(check => `${check.severity === 'error' ? '✖' : '⚠'} ${check.message}`); const text = [header, ...details].join('\n'); try { const copied = await copyTextOrDownload(text, 'manuscript-preflight.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制手稿预检摘要。', 'Manuscript preflight summary copied.') : L('已下载 manuscript-preflight.txt。', 'Downloaded manuscript-preflight.txt.'); setManuscriptNotice(message); showToast(message); } catch (error) { setManuscriptError(error?.message || String(error)); } } }, L('复制预检摘要', 'Copy preflight')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy || !manuscriptMetaAbstract.trim(), onClick: async () => { const text = manuscriptMetaAbstract.trim(); if (!text) return; try { const copied = await copyTextOrDownload(text, 'manuscript-abstract.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制手稿摘要。', 'Manuscript abstract copied.') : L('已下载 manuscript-abstract.txt。', 'Downloaded manuscript-abstract.txt.'); setManuscriptNotice(message); showToast(message); } catch (error) { setManuscriptError(error?.message || String(error)); } } }, L('复制摘要', 'Copy abstract')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: () => exportCurrentManuscript('markdown') }, L('导出 Markdown', 'Export Markdown')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: () => exportCurrentManuscript('docx') }, L('导出 DOCX', 'Export DOCX')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy || !manuscriptId, onClick: prepareSubmissionFromManuscript }, L('基于手稿创建投稿', 'Create submission from manuscript'))),
        manuscriptPreflight ? h('div', { className: `rs-writing-checks rs-preflight-result ${manuscriptPreflight.ready ? 'is-ready' : 'is-blocked'}`, role: 'status' },
            h('div', { className: 'rs-writing-check' }, `${L('预检', 'Preflight')}: ${manuscriptPreflight.ready ? L('通过', 'passed') : L('未通过', 'failed')} · ${manuscriptPreflight.issueCount} ${L('条', 'issues')} · ${manuscriptPreflight.counts?.words ?? 0} ${L('词', 'words')}`),
            ...((manuscriptPreflight.checks || []).length ? manuscriptPreflight.checks.slice(0, 30).map((check, index) => h('div', { className: `rs-writing-check${check.severity === 'error' ? ' is-error' : ''}`, key: `ms-check-${index}` }, `${check.severity === 'error' ? '✖' : '⚠'} ${check.message}`)) : [h('div', { className: 'rs-writing-check', key: 'ms-check-empty' }, L('未发现可报告的问题。', 'No reportable issues.'))])) : null,
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('版本快照', 'Version snapshots')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('快照标签（可选）', 'Snapshot label (optional)')), h('input', { type: 'text', value: manuscriptSnapshotLabel, maxLength: 200, placeholder: 'v1', onChange: event => setManuscriptSnapshotLabel(event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('快照备注（可选）', 'Snapshot note (optional)')), h('input', { type: 'text', value: manuscriptSnapshotNote, maxLength: 4000, placeholder: L('本次修改摘要…', 'Summary of this revision…'), onChange: event => setManuscriptSnapshotNote(event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: manuscriptBusy, onClick: saveManuscriptSnapshot }, L('保存版本快照', 'Save snapshot'))),
            ...((manuscriptDraft.versions || []).slice(-5).reverse().map(version => h('div', { className: 'rs-writing-check rs-version-item', key: `ms-version-${version.id}` }, h('div', null, `${version.label || ''} · ${version.sectionCount ?? 0} ${L('节', 'sections')} · ${version.wordCount ?? 0} ${L('词', 'words')} · ${shortDate(version.createdAt)}${version.note ? ` · ${version.note}` : ''}`), h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: () => downloadManuscriptSnapshot(version) }, L('下载快照', 'Download snapshot'))))))),
          (manuscriptDraft.exports || []).length ? h('details', { className: 'rs-writing-checks' },
            h('summary', null, `${L('最近导出', 'Recent exports')} (${manuscriptDraft.exports.length})`),
            ...[...manuscriptDraft.exports].reverse().slice(0, 5).map(record => h('div', { className: 'rs-writing-check rs-export-record', key: `ms-export-${record.id || record.createdAt}` },
              h('div', null, `${shortDate(record.createdAt)} · ${citationStyleLabel(record.citationStyle)} · ${(record.format || []).join(', ')}`),
              ...(record.files || []).map((file, index) => h('div', { className: 'rs-writing-actions', key: `ms-export-file-${record.id || record.createdAt}-${index}` },
                h('span', null, String(file.path || '').split('/').pop()),
                h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: () => downloadManuscriptExportFile(file) }, L('下载', 'Download'))))))) : null,
          h('div', { className: 'rs-writing-editor-grid' },
            h('div', null,
              h('div', { className: 'rs-writing-actions' }, h('strong', null, L('章节编辑器', 'Section editor')), h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: startNewManuscriptSection }, L('＋ 新建章节', '＋ New section')), h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: () => addManuscriptTemplateSections('imrad') }, L('IMRaD 模板', 'IMRaD template')), h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: () => addManuscriptTemplateSections('chinese') }, L('中文结构模板', 'Chinese structure template'))),
              h('div', { className: 'rs-writing-form-grid' },
                h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('章节标题 *', 'Section title *')), h('input', { type: 'text', value: manuscriptSectionTitle, maxLength: 300, placeholder: L('引言、方法、结果、讨论…', 'Introduction, Methods, Results, Discussion…'), onChange: event => setManuscriptSectionTitle(event.target.value) })),
                h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('章节内容（支持 Markdown、{{cite:key}} 引用）', 'Section content (Markdown, {{cite:key}} citations)')), h('textarea', { className: 'rs-writing-content', rows: 16, value: manuscriptSectionContent, maxLength: 300000, onChange: event => setManuscriptSectionContent(event.target.value), placeholder: L('在这里撰写正文…', 'Write the section here…') }))),
              h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: manuscriptBusy, onClick: saveManuscriptSection }, L('保存章节', 'Save section')),
            h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy || !manuscriptSectionContent.trim(), onClick: async () => { const title = manuscriptSectionTitle.trim(); const text = `${title ? `## ${title}\n\n` : ''}${manuscriptSectionContent}`; try { const copied = await copyTextOrDownload(text, 'manuscript-section.md', 'text/markdown;charset=utf-8'); const message = copied ? L('已复制章节 Markdown。', 'Section Markdown copied.') : L('已下载 manuscript-section.md。', 'Downloaded manuscript-section.md.'); setManuscriptNotice(message); showToast(message); } catch (error) { setManuscriptError(error?.message || String(error)); } } }, L('复制章节', 'Copy section')),
            manuscriptSectionId ? h('button', { type: 'button', className: 'rs-btn', disabled: manuscriptBusy, onClick: deleteManuscriptSection }, L('删除当前章节', 'Delete current section')) : null)),
            h('div', { className: 'rs-writing-outline' },
              h('strong', null, L('章节大纲', 'Sections')),
              ...(manuscriptDraft.sections || []).map(section => h('button', { type: 'button', className: 'rs-chip-btn', key: section.id, disabled: manuscriptBusy, onClick: () => editManuscriptSection(section) }, `${section.title} · ${section.wordCount ?? 0} ${L('词', 'words')}`)),
              !(manuscriptDraft.sections || []).length ? h('div', { className: 'rs-module-hint' }, L('还没有章节，先在左侧添加并保存。', 'No sections yet — add and save one on the left.')) : null))) : h('div', { className: 'rs-module-hint' }, L('选择上方一篇手稿打开编辑器，或新建手稿。', 'Choose a manuscript above to edit, or create a new one.')));
      const submissionStatusOptions = ['preparing', 'ready', 'submitted', 'accepted', 'rejected', 'revise', 'withdrawn'];
      const guidelineOptions = ['GENERIC', 'CONSORT', 'STROBE', 'PRISMA', 'ARRIVE', 'TRIPOD'];
      const submissionQuickWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('投稿记录快速创建', 'Quick submission entry'), 'aria-busy': writingAuxBusy },
        h('h2', null, L('新建投稿记录', 'New submission record')),
        h('p', null, L('选择关联手稿并生成投稿清单（GENERIC/CONSORT/STROBE/PRISMA/ARRIVE/TRIPOD）；后续可在记录中更新状态与审稿回复。', 'Link a manuscript and generate a submission checklist (GENERIC/CONSORT/STROBE/PRISMA/ARRIVE/TRIPOD); status and reviewer replies remain editable by agent for now.')),
        writingAuxError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, writingAuxError) : null,
        writingAuxNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, writingAuxNotice) : null,
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createSubmissionFromForm(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('投稿标题 *', 'Submission title *')), h('input', { type: 'text', value: submissionForm.title, maxLength: 700, placeholder: L('稿件正式标题', 'Formal manuscript title'), onChange: event => setSubmissionField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联手稿', 'Linked manuscript')), h('select', { value: submissionForm.manuscriptId, onChange: event => setSubmissionField('manuscriptId', event.target.value) }, h('option', { value: '' }, L('不关联手稿', 'No linked manuscript')), ...manuscriptList.map(item => h('option', { key: item.id, value: item.id }, item.title)))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('目标期刊/会议', 'Target venue')), h('input', { type: 'text', value: submissionForm.venue, maxLength: 500, placeholder: L('期刊或会议名称', 'Journal or conference'), onChange: event => setSubmissionField('venue', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('文章类型', 'Article type')), h('input', { type: 'text', value: submissionForm.articleType || '', maxLength: 200, placeholder: L('research article / short paper…', 'research article / short paper…'), onChange: event => setSubmissionField('articleType', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('报告规范清单', 'Reporting checklist')), h('select', { value: submissionForm.guideline, onChange: event => setSubmissionField('guideline', event.target.value) }, ...guidelineOptions.map(guideline => h('option', { key: guideline, value: guideline }, guideline)))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('投稿状态', 'Submission status')), h('select', { value: submissionForm.status, onChange: event => setSubmissionField('status', event.target.value) }, ...submissionStatusOptions.map(status => h('option', { key: status, value: status }, submissionStatusLabel(status))))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('截止日期', 'Deadline')), h('input', { type: 'date', value: submissionForm.deadline, onChange: event => setSubmissionField('deadline', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('textarea', { rows: 3, value: submissionForm.notes, maxLength: 30000, placeholder: L('投稿要求、待办、编辑沟通…', 'Submission requirements, TODOs, editor correspondence…'), onChange: event => setSubmissionField('notes', event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy || !submissionForm.title.trim(), onClick: createSubmissionFromForm }, L('创建投稿记录', 'Create submission'))));
      const submissionDetailWorkbench = submissionList.length ? h('section', { className: 'rs-writing-workbench', 'aria-label': L('投稿清单与审稿回复', 'Submission checklist & reviewer replies'), 'aria-busy': writingAuxBusy },
        h('h2', null, L('投稿清单与审稿回复', 'Submission checklist & reviewer replies')),
        h('p', null, L('选择投稿记录后更新状态、勾选报告清单、记录审稿意见与逐条回复，并可一键构建投稿包（需要该投稿关联最新手稿导出）。', 'Choose a submission to update status, tick reporting checklist items, record reviewer comments/replies and build a submission package (requires a linked manuscript export).')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('投稿排序', 'Sort submissions')), h('select', { className: `rs-task-input${submissionSortMode !== 'default' ? ' is-active' : ''}`, value: submissionSortMode, 'aria-label': L('投稿记录排序', 'Sort submissions'), onChange: event => setSubmissionSortMode(event.target.value) }, h('option', { value: 'default' }, L('默认顺序', 'Default order')), h('option', { value: 'deadline' }, L('截止日期近到远', 'Due soonest')), h('option', { value: 'status' }, L('按投稿状态', 'By status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !submissionList.length, title: L('复制当前排序下的投稿记录 Markdown 摘要', 'Copy a Markdown summary of submission records in the current sort order'), onClick: copySubmissionList }, L('复制当前列表', 'Copy current list'))),
        h('div', { className: 'rs-writing-section-list' }, ...submissionList.map(item => { const deadline = projectDeadlineBadge(item); return h('button', { type: 'button', key: item.id, className: `rs-chip-btn rs-submission-chip rs-submission-${String(item.status || 'preparing').replace(/[^a-z_]/gi, '').toLowerCase() || 'preparing'}${deadline ? ` rs-deadline-${deadline.tone}` : ''}`, disabled: writingAuxBusy, onClick: () => openSubmissionDetail(item.id) }, `${item.title} · ${submissionStatusLabel(item.status || 'preparing')}${deadline ? ` · ${deadline.label}` : ''}`); })),
        submissionDetail ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-actions' },
            h('strong', null, submissionDetail.title),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('投稿状态', 'Submission status')), h('select', { value: submissionDetail.status || 'preparing', disabled: writingAuxBusy, onChange: event => updateSubmissionStatus(event.target.value) }, ...submissionStatusOptions.map(status => h('option', { key: status, value: status }, submissionStatusLabel(status))))),
            h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: buildSubmissionPackageNow }, L('构建投稿包', 'Build submission package'))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !(submissionDetail.checklist || []).length, onClick: async () => { const items = submissionDetail.checklist || []; if (!items.length) return; const header = `${L('清单完成度', 'Checklist completion')}: ${submissionDetail.checklistSummary?.completionPercent ?? 0}% · ${submissionDetail.checklistSummary?.done ?? 0}/${submissionDetail.checklistSummary?.applicable ?? 0}`; const text = [header, ...items.map(item => `[${item.status || 'todo'}] ${item.label}`)].join('\n'); try { const copied = await copyTextOrDownload(text, 'submission-checklist.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制投稿清单摘要。', 'Submission checklist summary copied.') : L('已下载 submission-checklist.txt。', 'Downloaded submission-checklist.txt.'); setWritingAuxNotice(message); showToast(message); } catch (error) { setWritingAuxError(error?.message || String(error)); } } }, L('复制清单摘要', 'Copy checklist'))),
          (submissionDetail.packages || []).length ? h('details', { className: 'rs-writing-checks' },
            h('summary', null, `${L('投稿包历史', 'Submission package history')} (${submissionDetail.packages.length})`),
            ...[...submissionDetail.packages].reverse().map(pkg => h('div', { className: 'rs-writing-check', key: pkg.id }, h('div', null, `${shortDate(pkg.createdAt)} · ${pkg.entries ?? 0} ${L('项', 'entries')} · ${pkg.bytes ?? 0} bytes`), h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => downloadSubmissionPackage(pkg) }, L('下载 ZIP', 'Download ZIP')))))) : null,
          h('div', { className: 'rs-writing-checks' },
            h('div', { className: 'rs-writing-check' }, `${L('清单完成度', 'Checklist completion')}: ${submissionDetail.checklistSummary?.completionPercent ?? 0}% · ${submissionDetail.checklistSummary?.done ?? 0}/${submissionDetail.checklistSummary?.applicable ?? 0}`),
        h('div', { className: 'rs-submission-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Number(submissionDetail.checklistSummary?.completionPercent) || 0, 'aria-valuetext': `${Number(submissionDetail.checklistSummary?.completionPercent) || 0}% · ${submissionDetail.checklistSummary?.done ?? 0}/${submissionDetail.checklistSummary?.applicable ?? 0}`, 'aria-label': L('投稿清单完成度', 'Submission checklist completion') }, h('div', { className: 'rs-submission-progress-fill', style: { width: `${Math.max(0, Math.min(100, Number(submissionDetail.checklistSummary?.completionPercent) || 0))}%` } })),
            h('div', { className: 'rs-submission-checklist' }, ...(submissionDetail.checklist || []).map(item => h('label', { className: `rs-discover-option rs-submission-item${item.status === 'done' ? ' is-done' : ''}`, key: item.id }, h('input', { type: 'checkbox', checked: item.status === 'done', disabled: writingAuxBusy, onChange: () => toggleChecklistItem(item) }), `[${checklistStatusLabel(item.status)}] ${item.label}`)))),
          h('details', { className: 'rs-writing-checks' },
            h('summary', null, L('添加自定义清单项', 'Add custom checklist item')),
            h('div', { className: 'rs-writing-form-grid' },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('清单项标签 *', 'Checklist label *')), h('input', { type: 'text', value: submissionChecklistForm.label, maxLength: 500, onChange: event => setSubmissionChecklistField('label', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('负责人（可选）', 'Owner (optional)')), h('input', { type: 'text', value: submissionChecklistForm.owner, maxLength: 300, onChange: event => setSubmissionChecklistField('owner', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('input', { type: 'text', value: submissionChecklistForm.notes, maxLength: 5000, onChange: event => setSubmissionChecklistField('notes', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy || !submissionChecklistForm.label.trim(), onClick: addSubmissionChecklistItem }, L('添加清单项', 'Add checklist item')))),
          h('div', { className: 'rs-writing-checks rs-reviewer-comments' },
            h('div', { className: 'rs-writing-actions' }, h('strong', null, L('审稿意见与回复', 'Reviewer comments & responses')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !((submissionDetail.reviewerComments || []).length), onClick: async () => { const comments = submissionDetail.reviewerComments || []; if (!comments.length) return; const text = comments.map(comment => `${comment.reviewer || L('未署名审稿人', 'Anonymous reviewer')} · ${L('第', 'round')} ${comment.round} · ${reviewerStatusLabel(comment.status)}\n“${comment.comment}”${comment.response ? `\n↳ ${comment.response}` : ''}`).join('\n\n'); try { const copied = await copyTextOrDownload(text, 'reviewer-comments.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制审稿意见与回复。', 'Reviewer comments and responses copied.') : L('已下载 reviewer-comments.txt。', 'Downloaded reviewer-comments.txt.'); setWritingAuxNotice(message); showToast(message); } catch (error) { setWritingAuxError(error?.message || String(error)); } } }, L('复制审稿意见', 'Copy reviews'))),
            ...((submissionDetail.reviewerComments || []).length ? submissionDetail.reviewerComments.map(comment => h('div', { className: `rs-writing-check rs-reviewer-comment${comment.status === 'responded' ? ' is-responded' : ''}`, key: comment.id },
              h('div', null, `${comment.reviewer || L('未署名审稿人', 'Anonymous reviewer')} · ${L('第', 'round')} ${comment.round} · ${reviewerStatusLabel(comment.status)}`),
              h('div', null, `“${clip(comment.comment, 360)}”`),
              comment.response ? h('div', { className: 'rs-reviewer-response' }, `↳ ${clip(comment.response, 240)}`) : null,
              h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => startReviewerEdit(comment) }, L('编辑回复', 'Edit response'))))) : [h('div', { className: 'rs-writing-check', key: 'no-reviewer-comments' }, L('还没有审稿意见。', 'No reviewer comments yet.'))])),
          h('div', { className: 'rs-writing-checks' },
            h('strong', null, reviewerEditingId ? L('编辑审稿回复', 'Edit reviewer response') : L('新增审稿意见', 'Add reviewer comment')),
            reviewerEditingId ? h(React.Fragment, null,
              h('label', { className: 'rs-writing-field' }, h('span', null, L('回复内容 *', 'Response *')), h('textarea', { rows: 4, value: reviewerReply, maxLength: 20000, onChange: event => setReviewerReply(event.target.value) })),
              h('div', { className: 'rs-writing-actions' },
                h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy, onClick: saveReviewerComment }, L('保存回复', 'Save response')),
                h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => { setReviewerEditingId(''); setReviewerReply(''); } }, L('取消', 'Cancel'))))
              : h(React.Fragment, null,
                h('div', { className: 'rs-writing-form-grid' },
                  h('label', { className: 'rs-writing-field' }, h('span', null, L('审稿人（可选）', 'Reviewer (optional)')), h('input', { type: 'text', value: reviewerForm.reviewer, maxLength: 200, onChange: event => setReviewerField('reviewer', event.target.value) })),
                  h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('审稿意见 *', 'Reviewer comment *')), h('textarea', { rows: 3, value: reviewerForm.comment, maxLength: 20000, onChange: event => setReviewerField('comment', event.target.value) })),
                  h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('回复（可选）', 'Response (optional)')), h('textarea', { rows: 3, value: reviewerForm.response, maxLength: 20000, onChange: event => setReviewerField('response', event.target.value) }))),
                h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy || !reviewerForm.comment.trim(), onClick: saveReviewerComment }, L('保存审稿意见', 'Save reviewer comment')))))) : h('p', { className: 'rs-module-hint' }, L('点击上方投稿记录查看清单与审稿回复。', 'Choose a submission above to inspect its checklist and reviewer replies.'))) : null;
      const referenceCheckWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('参考文献核验', 'Reference verification'), 'aria-busy': referenceCheckBusy },
        h('h2', null, L('参考文献核验', 'Reference verification')),
        h('p', null, L('逐条核验参考文献：识别 DOI 后查 Crossref 与 OpenAlex，报告身份/年份/作者问题及撤稿标记。一次最多 20 条；网络不可用或未命中不代表文献不存在，提交前仍需到出版方核对撤稿通知。', 'Verify references one by one: resolve DOI via Crossref and OpenAlex, report identity/year/author issues and retraction flags. Up to 20 per run; unavailable or unmatched results do not prove a work does not exist, and retraction notices must still be checked at the publisher before submission.')),
        referenceCheckError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, referenceCheckError) : null,
        referenceCheckNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, referenceCheckNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('参考文献列表（每行一条，最多 20 条）', 'References (one per line, up to 20)')), h('textarea', { rows: 6, value: referenceCheckText, onChange: event => setReferenceCheckText(event.target.value), placeholder: L('例如：Smith, J. et al. (2024). Title. Journal. https://doi.org/10.xxxx/xxxxx', 'e.g. Smith, J. et al. (2024). Title. Journal. https://doi.org/10.xxxx/xxxxx') }))),
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: referenceCheckBusy || !referenceCheckText.trim(), onClick: runReferenceVerificationNow }, referenceCheckBusy ? L('核验中…', 'Verifying…') : L('核验参考文献', 'Verify references')),
          h('button', { type: 'button', className: 'rs-btn', disabled: referenceCheckBusy, onClick: fillReferenceCheckFromBibliography }, L('从书目库载入', 'Load from bibliography')),
          h('button', { type: 'button', className: 'rs-btn', disabled: referenceCheckBusy, onClick: () => { setReferenceCheckText(''); setReferenceCheckResult(null); setReferenceCheckError(''); setReferenceCheckNotice(''); } }, L('清空', 'Clear'))),
        referenceCheckResult ? h('div', { className: 'rs-writing-checks rs-reference-results' },
          h('strong', null, `${L('核验结果', 'Verification results')}: ${referenceCheckResult.total ?? 0}`),
          h('div', { className: 'rs-writing-actions' }, ...['verified', 'needs_review', 'not_found', 'unavailable', 'retracted'].map(status => h('span', { key: `reference-status-${status}`, className: `rs-task-due rs-ref-status rs-ref-${status}` }, `${status}: ${referenceCheckResult.counts?.[status] ?? 0}`))),
          referenceCheckResult.limitations ? h('div', { className: 'rs-writing-check' }, referenceCheckResult.limitations) : null,
          ...(referenceCheckResult.results || []).map((item, index) => h('div', { key: `reference-result-${index}`, className: `rs-writing-check rs-ref-item rs-ref-${String(item.status || 'unavailable').replace(/[^a-z_]/gi, '').toLowerCase() || 'unavailable'}` },
            h('span', null, `${index + 1}. ${item.input || ''} · ${item.status || ''}${item.doi ? ` · DOI ${item.doi}` : ''}${item.reason ? ` — ${item.reason}` : ''}${item.matched ? ` · ${L('匹配', 'matched')}: ${item.matched.title || ''}${item.matched.year ? ` (${item.matched.year})` : ''}${item.matched.doi ? ` · ${item.matched.doi}` : ''}` : ''}${item.titleCoverage !== undefined ? ` · coverage ${item.titleCoverage}` : ''}${(item.issues || []).length ? ` · ${L('问题', 'issues')}: ${item.issues.join('; ')}` : ''}${item.retractionCheck ? ` · ${L('撤稿检查', 'retraction check')}: ${item.retractionCheck}` : ''}`),
            item.matched?.url ? h('a', { className: 'rs-chip-link', href: item.matched.url, target: '_blank', rel: 'noreferrer noopener' }, 'Crossref / DOI ↗') : null))) : null);
      const similarityCheckWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('本地文本相似度自查', 'Local text similarity check'), 'aria-busy': similarityBusy },
        h('h2', null, L('本地文本相似度自查', 'Local text similarity check')),
        h('p', null, L('把待检查文本与若干来源文本做本地词面 shingle 重叠分析，标出重叠来源与高风险段落。它只比较你提供的来源，不是 Turnitin/CNKI/iThenticate 报告，也不能证明抄袭或原创。', 'Compare text against supplied source blocks using local lexical shingles to flag overlapping sources and passages. It only compares the sources you provide; it is not a Turnitin/CNKI/iThenticate report and cannot prove plagiarism or originality.')),
        similarityError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, similarityError) : null,
        similarityNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, similarityNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('待检查文本（至少 20 字符）', 'Text to check (at least 20 characters)')), h('textarea', { rows: 6, value: similarityTargetText, onChange: event => setSimilarityTargetText(event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('来源文本块（每个以 [来源名称] 或 # 来源名称 开头）', 'Source blocks (each starts with [Source name] or # Source name)')), h('textarea', { rows: 6, value: similaritySourcesText, onChange: event => setSimilaritySourcesText(event.target.value), placeholder: '[Reference paper]\nSource text here...\n\n[Web page]\nAnother source...' })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('shingle 大小（3–12）', 'Shingle size (3–12)')), h('input', { type: 'number', min: 3, max: 12, value: similarityShingleSize, onChange: event => setSimilarityShingleSize(event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('Top 可疑段落（1–50）', 'Top suspicious passages (1–50)')), h('input', { type: 'number', min: 1, max: 50, value: similarityTop, onChange: event => setSimilarityTop(event.target.value) }))),
        h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: similarityBusy || !similarityTargetText.trim(), onClick: runSimilarityCheckNow }, similarityBusy ? L('检查中…', 'Checking…') : L('运行本地相似度自查', 'Run local similarity check')),
          h('button', { type: 'button', className: 'rs-btn', disabled: similarityBusy, onClick: () => { setSimilarityTargetText(''); setSimilaritySourcesText(''); setSimilarityResult(null); setSimilarityError(''); setSimilarityNotice(''); } }, L('清空', 'Clear'))),
        similarityResult ? h('div', { className: 'rs-writing-checks rs-similarity-results' },
          h('strong', null, `${L('本地相似度结果', 'Local similarity results')} · ${L('总词面重叠', 'overall lexical overlap')} ${((Number(similarityResult.overallOverlap) || 0) * 100).toFixed(1)}%`),
          h('div', { className: 'rs-writing-check' }, `${similarityResult.method || ''} · shingle ${similarityResult.shingleSize ?? ''} · ${L('待检查字符', 'query chars')} ${similarityResult.queryChars ?? 0} · ${L('shingles', 'shingles')} ${similarityResult.queryShingles ?? 0}`),
          similarityResult.disclaimer ? h('div', { className: 'rs-writing-check' }, similarityResult.disclaimer) : null,
          (similarityResult.matches || []).length ? h('div', { className: 'rs-similarity-matches' }, ...similarityResult.matches.map(match => h('div', { key: `sim-match-${match.id || match.label}`, className: `rs-writing-check rs-similarity-match ${Number(match.overlap) >= 0.5 ? 'is-high' : Number(match.overlap) >= 0.25 ? 'is-medium' : 'is-low'}` }, `${match.label || match.id} · ${((Number(match.overlap) || 0) * 100).toFixed(1)}% · ${match.matchedShingles ?? 0} ${L('个匹配 shingle', 'matched shingles')}${(match.examples || []).length ? ` · ${L('示例', 'examples')}: ${match.examples.join(' | ')}` : ''}`))) : null,
          (similarityResult.suspiciousPassages || []).length ? h('div', { className: 'rs-similarity-passages' }, ...similarityResult.suspiciousPassages.map((item, index) => h('div', { key: `sim-passage-${index}`, className: `rs-writing-check rs-similarity-passage ${Number(item.overlap) >= 0.5 ? 'is-high' : Number(item.overlap) >= 0.25 ? 'is-medium' : 'is-low'}` }, `${((Number(item.overlap) || 0) * 100).toFixed(1)}% · ${item.characters ?? 0} ${L('字符', 'chars')} — ${item.passage || ''}`))) : h('div', { className: 'rs-module-hint' }, L('没有达到 25% 重叠阈值的片段。', 'No passages reached the 25% overlap threshold.'))) : null);
      const venueSearchWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('期刊与会议检索', 'Venue search'), 'aria-busy': venueSearchBusy },
        h('h2', null, L('期刊与会议检索', 'Venue search')),
        h('p', null, L('通过 OpenAlex 查询期刊、会议或论文仓库的候选发表场所，查看类型、出版商、ISSN、开放获取、作品数、被引数和 h-index。排名、录用率、范围匹配和当前征稿必须到官网核对。', 'Search OpenAlex for candidate journals, conferences or repositories with type, publisher, ISSN, open access, works, citations and h-index. Rankings, acceptance rates, scope fit and current calls must be checked on the official website.')),
        venueSearchError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, venueSearchError) : null,
        venueSearchNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, venueSearchNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('场所名称或关键词', 'Venue name or keywords')), h('input', { type: 'text', value: venueSearchQuery, maxLength: 200, onChange: event => setVenueSearchQuery(event.target.value), placeholder: L('例如：Nature Machine Intelligence / ACL', 'e.g. Nature Machine Intelligence / ACL') })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('场所类型', 'Venue type')), h('select', { value: venueSearchType, onChange: event => setVenueSearchType(event.target.value) }, ...['all', 'journal', 'conference', 'repository'].map(type => h('option', { key: type, value: type }, type)))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('候选数量（1–20）', 'Candidate count (1–20)')), h('input', { type: 'number', min: 1, max: 20, value: venueSearchLimit, onChange: event => setVenueSearchLimit(event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: venueSearchBusy || venueSearchQuery.trim().length < 2, onClick: runVenueSearchNow }, venueSearchBusy ? L('检索中…', 'Searching…') : L('检索期刊/会议', 'Search venues'))),
        venueSearchResult ? h('div', { className: 'rs-writing-checks rs-venue-results-panel' },
          h('strong', null, `${L('场所检索结果', 'Venue results')}: ${venueSearchResult.query || ''} · ${venueSearchResult.type || ''} · ${venueSearchResult.count ?? 0}`),
          venueSearchResult.note ? h('div', { className: 'rs-writing-check' }, venueSearchResult.note) : null,
          (venueSearchResult.results || []).length ? h('div', { className: 'rs-venue-results' }, ...venueSearchResult.results.map(venue => h('div', { key: `venue-${venue.id}`, className: `rs-writing-check rs-venue-item rs-venue-${String(venue.type || 'journal').replace(/[^a-z_]/gi, '').toLowerCase() || 'journal'}` },
            h('span', null, `${venue.name || ''} · ${venue.type || ''}${venue.publisher ? ` · ${venue.publisher}` : ''}${venue.issnL ? ` · ISSN ${venue.issnL}` : ''}${venue.worksCount !== undefined ? ` · ${L('作品', 'works')} ${venue.worksCount}` : ''}${venue.citedByCount !== undefined ? ` · ${L('被引', 'citations')} ${venue.citedByCount}` : ''}${venue.hIndex !== undefined ? ` · h-index ${venue.hIndex}` : ''}${venue.isOpenAccess ? ' · OA' : ''}${venue.countryCode ? ` · ${venue.countryCode}` : ''}`),
            venue.homepageUrl ? h('a', { className: 'rs-chip-link', href: venue.homepageUrl, target: '_blank', rel: 'noreferrer noopener' }, L('官网 ↗', 'Website ↗')) : (venue.id ? h('a', { className: 'rs-chip-link', href: String(venue.id).replace('https://openalex.org/', 'https://openalex.org/'), target: '_blank', rel: 'noreferrer noopener' }, 'OpenAlex ↗') : null)))) : h('div', { className: 'rs-module-hint' }, L('没有返回候选场所。', 'No candidate venues were returned.'))) : null);
      const writingWorkbenchBundle = h(React.Fragment, null, manuscriptWorkbench, submissionQuickWorkbench, submissionDetailWorkbench, referenceCheckWorkbench, similarityCheckWorkbench, venueSearchWorkbench, bulkStatusPanel(['manuscript', 'submission', 'proposal']));
      const writingView = areaPage(L('写作与投稿', 'Writing & submission'), L('手稿、申报书和投稿状态都在这里；从章节、引用、预检到导出/投稿包，不再只跳回文献库。', 'Manuscripts, proposals and submission status live here — from sections and citations through preflight to export/package.'),
        [[L('手稿', 'Manuscripts'), manuscriptList.length], [L('申报书', 'Proposals'), proposalList.length], [L('投稿', 'Submissions'), submissionList.length], [L('报告', 'Reports'), reportList.length]],
        [manuscriptModule, proposalModule, submissionModule, paperLinksModule], null, writingWorkbenchBundle);
      const projectDeadlineBadge = (project) => {
        const match = String(project.deadline || '').trim().match(/^(\d{4}-\d{2}-\d{2})/);
        if (!match || ['completed', 'archived', 'submitted', 'funded', 'rejected', 'accepted', 'withdrawn'].includes(project.status || 'planning')) return null;
        const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        const due = match[1];
        if (due < today) { const days = Math.max(1, Math.round((new Date(`${today}T00:00:00`) - new Date(`${due}T00:00:00`)) / 86400000)); return { tone: 'overdue', label: `${L('逾期', 'Overdue')} ${days}${L('天', 'd')}` }; }
        if (due === today) return { tone: 'today', label: L('今日截止', 'Due today') };
        const diff = Math.round((new Date(`${due}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
        if (diff >= 0 && diff <= 7) return { tone: 'soon', label: `${L('即将截止', 'Due soon')} ${diff}${L('天', 'd')}` };
        return null;
      };
      const projectModule = moduleCard('projects', L('科研项目', 'Projects'), visibleProjectList.length, entityList(visibleProjectList, (item, index) => entity(`project-${item.id || index}`, item.title, `${progressStatusLabel(item.status || 'planning')} · ${item.targetVenue || L('目标期刊未填', 'venue unset')} · ${item.deadline || L('截止日期未填', 'deadline unset')}${projectDeadlineBadge(item) ? ` · ${projectDeadlineBadge(item).label}` : ''}${ideaList.some(idea => idea.projectId === item.id) ? ` · ${ideaList.filter(idea => idea.projectId === item.id).length} ${L('个 Idea', 'ideas')}` : ''}`, item.question ? clip(item.question, 240) : clip(item.description, 200), h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: recordBusy || !item.id, 'aria-label': `${L('编辑项目', 'Edit project')}: ${item.title}`, onClick: () => { openProjectEditor(item); focusQuickWorkbench(L('科研项目管理', 'Research project management')); } }, L('编辑', 'Edit')), ideaList.some(idea => idea.projectId === item.id) ? h('button', { type: 'button', className: 'rs-chip-btn', title: L('在 Idea 看板中查看该项目的关联候选', 'View this project’s linked ideas in the Idea board'), disabled: !item.id, onClick: () => { setView('projects'); setIdeaProjectFilter(item.id); setIdeaQuery(''); setIdeaStatusFilter(''); setIdeaTagFilter(''); focusQuickWorkbench(L('Idea 候选看板', 'Idea candidates')); } }, `${L('Idea', 'Idea')} ${ideaList.filter(idea => idea.projectId === item.id).length}`) : null, taskList.some(task => task.projectId === item.id) ? h('button', { type: 'button', className: 'rs-chip-btn', title: L('在任务看板中查看该项目的关联任务', 'View this project’s tasks in the Task board'), disabled: !item.id, onClick: () => { setView('projects'); setTaskProjectFilter(item.id); setTaskProjectId(item.id); setTaskQuery(''); setTaskPriorityFilter(''); focusQuickWorkbench(L('任务看板', 'Task board')); } }, `${L('任务', 'Tasks')} ${taskList.filter(task => task.projectId === item.id).length}`) : null, h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = [item.question ? `${L('研究问题', 'Research question')}: ${String(item.question).trim()}` : '', item.description ? `${L('项目描述', 'Project description')}: ${String(item.description).trim()}` : ''].filter(Boolean).join('\n\n'); if (!text) { showToast(L('该项目没有可复制的问题或描述。', 'This project has no question or description to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'project-question.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制项目研究问题/描述。', 'Project question/description copied.') : L('已下载 project-question.txt。', 'Downloaded project-question.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制问题/描述', 'Copy question'))), `rs-project rs-project-${String(item.status || 'planning').replace(/[^a-z_]/gi, '').toLowerCase() || 'planning'} rs-deadline-${projectDeadlineBadge(item)?.tone || 'normal'}`), L('还没有项目。使用上方的项目表单开始一个科研项目，或在对话里用 research_project create 补充更多字段。', 'No projects yet. Start one with the project form above, or use research_project create in the conversation for more fields.')));
      const logModule = moduleCard('logs', L('项目日志', 'Project logs'), logList.length, entityList(logList, (item, index) => entity(`log-${item.id || index}`, item.title || logKindLabel(item.kind), `${logKindLabel(item.kind || 'note')} · ${shortDate(item.createdAt || item.at)}`, clip(item.content, 220), h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = String(item.content || '').trim(); if (!text) { showToast(L('该日志没有可复制的内容。', 'This log has no content to copy.'), 'error'); return; } try { const copied = await copyTextOrDownload(text, 'project-log.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制项目日志内容。', 'Project log content copied.') : L('已下载 project-log.txt。', 'Downloaded project-log.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制日志', 'Copy log')))), L('还没有日志。可使用本页日志表单，或在对话里用 research_log add 记录阅读、决策、实验与失败。', 'No logs yet. Use the log form on this page, or use research_log add in the conversation.')));
      const claimEvidenceSummary = (claim) => {
        const linked = rawEvidenceList.filter(item => item.claimId === claim.id);
        const supports = linked.filter(item => item.relation === 'supports').length;
        const contradicts = linked.filter(item => item.relation === 'contradicts').length;
        const neutral = linked.filter(item => item.relation === 'neutral').length;
        const unclear = linked.filter(item => item.relation === 'unclear').length;
        return { total: linked.length, supports, contradicts, neutral, unclear, uncertain: neutral + unclear, conflict: supports > 0 && contradicts > 0 };
      };
      const claimModule = moduleCard('claims', L('主张与假设', 'Claims'), claimList.length, entityList(claimList, (item, index) => { const text = item.text || item.statement || item.claim || item.title || ''; const evidence = claimEvidenceSummary(item); const meta = `${claimStatusLabel(item.status || 'hypothesis')}${item.confidence !== undefined ? ` · ${item.confidence}/5` : ''} · ${L('证据', 'Evidence')} ${evidence.total}${evidence.total ? ` (${L('支持', 'support')} ${evidence.supports} · ${L('矛盾', 'contradict')} ${evidence.contradicts} · ${L('不确定', 'uncertain')} ${evidence.uncertain})` : ''}`; const evidenceBody = evidence.total ? (evidence.conflict ? h('div', { className: 'rs-writing-check' }, L('支持与矛盾证据并存，请核对证据强度与限制。', 'Both supporting and contradicting evidence exist; review strength and limitations.')) : null) : h('div', { className: 'rs-writing-check' }, L('暂无关联证据；可在证据台账的“关联主张/假设”中选择此主张。', 'No linked evidence yet; choose this claim in the evidence ledger link field.')); return entity(`claim-${item.id || index}`, text, meta, evidenceBody, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { try { const copied = await copyTextOrDownload(text, 'claim.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制主张文本。', 'Claim text copied.') : L('已下载 claim.txt。', 'Downloaded claim.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制主张', 'Copy claim')), h('button', { type: 'button', className: 'rs-chip-btn', disabled: recordBusy || !item.id, onClick: () => editClaimRecord(item) }, L('编辑主张', 'Edit claim'))), `rs-claim${item.status === 'supported' ? ' is-supported' : item.status === 'contested' ? ' is-contested' : item.status === 'refuted' ? ' is-refuted' : ' is-hypothesis'}${evidence.conflict ? ' has-conflict' : ''}${evidence.total ? '' : ' has-no-evidence'}`); }, L('还没有主张。可使用本页主张表单，或在对话里用 research_claim add 保存假设/支持/争议/反驳状态。', 'No claims yet. Use the claim form on this page, or use research_claim add in the conversation.')));
      const evidenceModule = moduleCard('evidence', L('证据台账', 'Evidence ledger'), evidenceList.length, entityList(evidenceList, renderEvidence, L('还没有证据。可使用本页“新增证据台账”表单录入原文引句、来源、关系与限制，或在对话里用 research_evidence add（verify=true）。', 'No evidence records yet. Use the “New evidence record” form on this page to add a source quote, source, relation and limitations, or use research_evidence add with verify=true in the conversation.')));
      const taskModule = moduleCard('tasks', L('协作任务', 'Lab tasks'), taskList.length, entityList(taskList, (item, index) => entity(`task-${item.id || index}`, item.title, `${(taskStatusOptions.find(option => option.id === (item.status || 'todo')) || taskStatusOptions[0]).label} · ${item.owner || L('未指派', 'unassigned')} · ${item.due || L('无截止日', 'no due')} · ${(taskPriorityOptions.find(option => option[0] === (item.priority || 'normal')) || taskPriorityOptions[0])[1]}`, item.notes ? clip(item.notes, 200) : null), L('还没有任务。使用上方任务看板表单添加负责人、截止日、优先级与状态，或在对话里用 research_lab task_add。', 'No tasks yet. Add owner, due date, priority and status with the task board form above, or use research_lab task_add in the conversation.')));
      const copyWorkspaceTask = async (task) => {
        if (!task) return;
        const statusText = (taskStatusOptions.find(option => option.id === (task.status || 'todo')) || taskStatusOptions[0]).label;
        const priorityText = (taskPriorityOptions.find(option => option[0] === (task.priority || 'normal')) || taskPriorityOptions[0])[1];
        const project = task.projectId ? rawProjectList.find(item => item.id === task.projectId) : null;
        const lines = [
          `# ${task.title || L('未命名任务', 'Untitled task')}`,
          task.projectId ? `${L('项目', 'Project')}: ${(project && project.title) || task.projectId}` : '',
          `${L('状态', 'Status')}: ${statusText}`,
          `${L('优先级', 'Priority')}: ${priorityText}`,
          task.owner ? `${L('负责人', 'Owner')}: ${task.owner}` : '',
          task.due ? `${L('截止', 'Due')}: ${task.due}` : '',
          task.notes ? `${L('备注', 'Notes')}: ${task.notes}` : ''
        ].filter(Boolean);
        const text = lines.join('\n');
        try {
          const copied = await copyTextOrDownload(text, 'task-card.md', 'text/markdown;charset=utf-8');
          showToast(copied ? L('已复制任务卡片。', 'Task card copied.') : L('已下载 task-card.md。', 'Downloaded task-card.md.'));
        } catch (error) { showToast(error?.message || String(error), 'error'); }
      };
      const activityResolvedDetail = (item) => {
        if (!item) return '';
        const raw = String(item.detail || '').trim();
        if (item.kind === 'view') return activityViewLabel[raw] || raw;
        if (item.kind === 'task-status') {
          const parts = raw.split(/\s+/);
          const task = taskList.find(candidate => candidate.id === parts[0]);
          if (task) {
            const statusText = (taskStatusOptions.find(option => option.id === parts[parts.length - 1]) || {}).label || parts[parts.length - 1];
            return `${task.title || task.id} → ${statusText}`;
          }
        }
        if (item.kind === 'idea-score') {
          const parts = raw.split(/\s+/);
          const idea = ideaList.find(candidate => candidate.id === parts[0]);
          if (idea) return `${idea.title || idea.id}${parts[1] ? ` · ${parts[1]}/100` : ''}`;
        }
        return raw;
      };
      const exportTaskBoard = (format) => {
        const csvCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
        const mdCell = value => String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
        const rows = visibleTaskList.map(task => ({ id: task.id || '', title: task.title || '', project: rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId || '', status: task.status || 'todo', owner: task.owner || '', due: task.due || '', priority: task.priority || 'normal', notes: task.notes || '' }));
        const stamp = new Date().toISOString().slice(0, 10);
        const scopeParts = [];
        if (taskQuery.trim() || taskProjectFilter || taskPriorityFilter) scopeParts.push('filtered');
        if (taskSortMode !== 'default') scopeParts.push('sorted');
        const scope = scopeParts.length ? `${scopeParts.join('-')}-` : '';
        if (format === 'csv') {
          const keys = ['id', 'title', 'project', 'status', 'owner', 'due', 'priority', 'notes'];
          triggerDownload(`research-task-board-${scope}${stamp}.csv`, '\uFEFF' + [keys.join(','), ...rows.map(row => keys.map(key => csvCell(row[key])).join(','))].join('\n') + '\n', 'text/csv;charset=utf-8');
        } else {
          const lines = ['# Research task board', '', '| Status | Title | Project | Owner | Due | Priority | Notes |', '| --- | --- | --- | --- | --- | --- | --- |', ...rows.map(row => `| ${mdCell(row.status)} | ${mdCell(row.title)} | ${mdCell(row.project)} | ${mdCell(row.owner)} | ${mdCell(row.due)} | ${mdCell(row.priority)} | ${mdCell(row.notes)} |`)];
          triggerDownload(`research-task-board-${scope}${stamp}.md`, lines.join('\n') + '\n', 'text/markdown');
        }
        setActivityLog(previous => [{ at: new Date().toISOString(), kind: 'task-export', detail: format }, ...previous].slice(0, 80));
      };
      const taskQueryNorm = taskQuery.trim().toLowerCase();
      const visibleTaskList = taskList.filter(task => (!taskProjectFilter || task.projectId === taskProjectFilter) && (!taskPriorityFilter || (task.priority || 'normal') === taskPriorityFilter) && (!taskQueryNorm || [task.title, task.owner, task.notes, task.priority, (taskPriorityOptions.find(item => item[0] === (task.priority || 'normal')) || taskPriorityOptions[0])[1], task.status, (taskStatusOptions.find(item => item.id === (task.status || 'todo')) || taskStatusOptions[0]).label, task.due, task.projectId ? (rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId) : ''].join(' ').toLowerCase().includes(taskQueryNorm)));
      const visibleTaskDone = visibleTaskList.filter(task => task.status === 'done').length;
      const visibleTaskPct = visibleTaskList.length ? Math.round(visibleTaskDone / visibleTaskList.length * 100) : 0;
      if (taskSortMode === 'due') visibleTaskList.sort((a, b) => { const aDue = String(a.due || '').trim(), bDue = String(b.due || '').trim(); if (!aDue && !bDue) return 0; if (!aDue) return 1; if (!bDue) return -1; return aDue.localeCompare(bDue); });
      else if (taskSortMode === 'priority') { const taskPriorityRank = { urgent: 4, high: 3, normal: 2, low: 1 }; visibleTaskList.sort((a, b) => (taskPriorityRank[String(b.priority || 'normal').toLowerCase()] || 0) - (taskPriorityRank[String(a.priority || 'normal').toLowerCase()] || 0)); }
      else if (taskSortMode === 'title') visibleTaskList.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' }));
      const onTaskComposerKeyDown = (event) => {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === 'Escape' && editingTaskId) { event.preventDefault(); cancelEditingTask(); return; }
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addWorkspaceTask(); return; }
        if (event.key === 'Enter' && event.target && event.target.tagName === 'INPUT') { event.preventDefault(); addWorkspaceTask(); }
      };
      const localTodayKey = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      const taskDueBadge = (task) => {
        const dueText = String(task.due || '').trim(); const match = dueText.match(/^(\d{4}-\d{2}-\d{2})/);
        if (!match || (task.status || 'todo') === 'done') return null;
        const due = match[1];
        if (due < localTodayKey) { const days = Math.max(1, Math.round((new Date(`${localTodayKey}T00:00:00`) - new Date(`${due}T00:00:00`)) / 86400000)); return { tone: 'overdue', label: `${L('逾期', 'Overdue')} ${days}${L('天', 'd')}` }; }
        if (due === localTodayKey) return { tone: 'today', label: L('今日到期', 'Due today') };
        const diff = Math.round((new Date(`${due}T00:00:00`) - new Date(`${localTodayKey}T00:00:00`)) / 86400000);
        if (diff >= 0 && diff <= 3) return { tone: 'soon', label: `${L('即将到期', 'Due soon')} ${diff}${L('天', 'd')}` };
        return null;
      };
      const taskBoardDone = taskList.filter(item => item.status === 'done').length;
      const taskBoardTotal = taskList.length;
      const taskBoardPct = taskBoardTotal ? Math.round(taskBoardDone / taskBoardTotal * 100) : 0;
      const taskBoard = h('section', { className: 'rs-task-board-shell', 'aria-label': L('任务看板', 'Task board'), 'aria-busy': taskBusy },
        h('div', { className: 'rs-task-board-head' }, h('div', null, h('h2', null, L('任务看板', 'Task board')), h('p', null, L('在这里安排下一步、指定负责人和截止日，并直接更新任务状态；所有任务保存在本地工作区。', 'Plan the next step, assign an owner and due date, and update task status directly; tasks are stored in the local workspace.'))), h('div', { className: 'rs-task-board-tools', role: 'search', 'aria-label': L('搜索与筛选任务', 'Search and filter tasks') }, h('input', { type: 'search', className: 'rs-task-search', value: taskQuery, placeholder: L('筛选任务…', 'Filter tasks…'), 'aria-label': L('筛选任务', 'Filter tasks'), onChange: event => setTaskQuery(event.target.value), onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Escape') setTaskQuery(''); } }), taskQuery ? h('button', { type: 'button', className: 'rs-task-search-clear', 'aria-label': L('清除任务筛选', 'Clear task filter'), onClick: () => setTaskQuery('') }, '×') : null, h('span', { className: 'rs-task-board-summary', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, `${(taskQueryNorm || taskProjectFilter || taskPriorityFilter) ? `${visibleTaskList.length} / ${taskList.length} ${L('项匹配', 'matched')} · ` : ''}${visibleTaskList.filter(item => (item.status || 'todo') !== 'done').length} ${L('项未完成', 'open')}`), h('button', { type: 'button', className: 'rs-btn', onClick: () => exportTaskBoard('csv'), disabled: !visibleTaskList.length }, (taskQueryNorm || taskProjectFilter || taskPriorityFilter) ? L('导出筛选 CSV', 'Export filtered CSV') : L('导出任务 CSV', 'Export tasks CSV')), h('button', { type: 'button', className: 'rs-btn', onClick: () => exportTaskBoard('markdown'), disabled: !visibleTaskList.length }, (taskQueryNorm || taskProjectFilter || taskPriorityFilter) ? L('导出筛选 MD', 'Export filtered MD') : L('导出任务 MD', 'Export tasks MD')), h('button', { type: 'button', className: 'rs-btn', disabled: !visibleTaskList.length, onClick: async () => { const counts = taskStatusOptions.map(option => `${option.label}: ${visibleTaskList.filter(task => (task.status || 'todo') === option.id).length}`); const blocked = visibleTaskList.filter(task => task.status === 'blocked').map(task => `${task.title}${task.owner ? ` (${task.owner})` : ''}`); const filterLines = [taskProjectFilter ? `${L('项目筛选', 'Project filter')}: ${rawProjectList.find(item => item.id === taskProjectFilter)?.title || taskProjectFilter}` : '', taskQueryNorm ? `${L('关键词', 'Keyword')}: ${taskQuery.trim()}` : '', taskPriorityFilter ? `${L('优先级筛选', 'Priority filter')}: ${taskPriorityOptions.find(item => item[0] === taskPriorityFilter)?.[1] || taskPriorityFilter}` : '', taskSortMode !== 'default' ? `${L('排序', 'Sort')}: ${taskSortMode === 'due' ? L('截止日期近到远', 'Due soonest') : taskSortMode === 'priority' ? L('优先级高到低', 'Highest priority') : L('标题 A–Z', 'Title A–Z')}` : ''].filter(Boolean); const lines = [`${L('当前视图完成度', 'Current view completion')}: ${visibleTaskPct}% · ${visibleTaskDone}/${visibleTaskList.length}`, ...filterLines, ...counts]; if (blocked.length) lines.push(`${L('阻塞任务', 'Blocked tasks')}: ${blocked.join('; ')}`); const text = lines.join('\n'); try { const copied = await copyTextOrDownload(text, 'task-board-summary.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制当前视图的任务摘要。', 'Current task view summary copied.') : L('已下载 task-board-summary.txt。', 'Downloaded task-board-summary.txt.'); setTaskNotice(message); showToast(message); } catch (error) { setTaskError(error?.message || String(error)); } } }, L('复制摘要', 'Copy summary')))),
        h('div', { className: 'rs-task-board-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': visibleTaskPct, 'aria-valuetext': `${visibleTaskPct}% · ${visibleTaskDone}/${visibleTaskList.length} ${L('完成', 'done')}`, 'aria-label': L('任务看板完成度', 'Task board completion') }, h('div', { className: 'rs-task-board-progress-fill', style: { width: `${visibleTaskPct}%` } })),
        h('div', { className: 'rs-task-board-tools' }, h('label', { className: 'rs-task-field' }, h('span', null, L('按项目筛选任务', 'Filter tasks by project')), h('select', { className: `rs-task-input${taskProjectFilter ? ' is-active' : ''}`, value: taskProjectFilter, onChange: event => { const value = event.target.value; setTaskProjectFilter(value); setTaskProjectId(value); }, 'aria-label': L('按项目筛选任务', 'Filter tasks by project') }, h('option', { value: '' }, L('全部项目', 'All projects')), ...rawProjectList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))), h('label', { className: 'rs-task-field' }, h('span', null, L('按优先级筛选', 'Filter by priority')), h('select', { className: `rs-task-input${taskPriorityFilter ? ' is-active' : ''}`, value: taskPriorityFilter, 'aria-label': L('按优先级筛选任务', 'Filter tasks by priority'), onChange: event => setTaskPriorityFilter(event.target.value) }, h('option', { value: '' }, L('全部优先级', 'All priorities')), ...taskPriorityOptions.map(item => h('option', { key: item[0], value: item[0] }, item[1])))), h('label', { className: 'rs-task-field' }, h('span', null, L('任务排序', 'Sort tasks')), h('select', { className: `rs-task-input${taskSortMode !== 'default' ? ' is-active' : ''}`, value: taskSortMode, 'aria-label': L('任务排序', 'Sort tasks'), onChange: event => setTaskSortMode(event.target.value) }, ...[['default', L('默认顺序', 'Default order')], ['due', L('截止日期近到远', 'Due soonest')], ['priority', L('优先级高到低', 'Highest priority')], ['title', L('标题 A–Z', 'Title A–Z')]].map(item => h('option', { key: item[0], value: item[0] }, item[1])))), (taskQueryNorm || taskProjectFilter || taskPriorityFilter || taskSortMode !== 'default') ? h('button', { type: 'button', className: 'rs-btn', onClick: () => { setTaskQuery(''); setTaskProjectFilter(''); setTaskProjectId(''); setTaskPriorityFilter(''); setTaskSortMode('default'); } }, L('重置筛选', 'Reset filters')) : null),
        h('div', { className: 'rs-task-composer', onKeyDown: onTaskComposerKeyDown }, h('div', { className: 'rs-task-composer-grid' },
          h('label', { className: 'rs-task-field rs-task-field-title' }, h('span', null, L('任务标题 *', 'Task title *')), h('input', { type: 'text', className: 'rs-task-input', value: taskTitle, maxLength: 500, placeholder: L('下一步要做什么？', 'What should happen next?'), onChange: event => setTaskTitle(event.target.value), 'aria-label': L('任务标题', 'Task title') })),
          h('label', { className: 'rs-task-field' }, h('span', null, L('负责人', 'Owner')), h('input', { type: 'text', className: 'rs-task-input', value: taskOwner, maxLength: 300, placeholder: L('姓名', 'Name'), onChange: event => setTaskOwner(event.target.value), 'aria-label': L('任务负责人', 'Task owner') })),
          h('label', { className: 'rs-task-field' }, h('span', null, L('关联项目（可选）', 'Linked project (optional)')), h('select', { className: 'rs-task-input', value: taskProjectId, onChange: event => setTaskProjectId(event.target.value), 'aria-label': L('任务关联项目', 'Task project') }, h('option', { value: '' }, L('不关联', 'None')), ...projectList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
          h('label', { className: 'rs-task-field' }, h('span', null, L('截止日', 'Due')), h('input', { type: 'date', className: 'rs-task-input', value: taskDue, onChange: event => setTaskDue(event.target.value), 'aria-label': L('任务截止日', 'Task due date') })),
          h('label', { className: 'rs-task-field' }, h('span', null, L('优先级', 'Priority')), h('select', { className: 'rs-task-input', value: taskPriority, onChange: event => setTaskPriority(event.target.value), 'aria-label': L('任务优先级', 'Task priority') }, ...taskPriorityOptions.map(item => h('option', { key: item[0], value: item[0] }, item[1])))),
          h('label', { className: 'rs-task-field' }, h('span', null, L('状态', 'Status')), h('select', { className: 'rs-task-input', value: taskStatus, onChange: event => setTaskStatus(event.target.value), 'aria-label': L('新任务状态', 'New task status') }, ...taskStatusOptions.map(item => h('option', { key: item.id, value: item.id }, item.label)))),
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-task-add-btn', disabled: taskBusy || !taskTitle.trim(), onClick: addWorkspaceTask }, taskBusy ? L('保存中…', 'Saving…') : (editingTaskId ? L('保存修改', 'Save changes') : L('＋ 添加任务', '＋ Add task'))),
          editingTaskId ? h('button', { type: 'button', className: 'rs-btn rs-task-cancel', disabled: taskBusy, onClick: cancelEditingTask }, L('取消编辑', 'Cancel edit')) : null,
          h('label', { className: 'rs-task-field rs-task-field-notes' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('input', { type: 'text', className: 'rs-task-input', value: taskNotes, maxLength: 10000, placeholder: L('补充说明、链接或依赖…', 'Context, link or dependency…'), onChange: event => setTaskNotes(event.target.value), 'aria-label': L('任务备注', 'Task notes') }))),
          taskError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, taskError) : null,
        taskNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status', 'aria-live': 'polite' }, taskNotice) : null),
        h('div', { className: 'rs-task-board' }, ...taskStatusOptions.map(status => {
          const items = visibleTaskList.filter(item => (item.status || 'todo') === status.id);
          return h('section', { className: `rs-task-col rs-task-col-${status.id}`, key: status.id, 'aria-label': status.label },
            h('div', { className: 'rs-task-col-head' }, h('span', null, status.label), h('div', { className: 'rs-task-col-tools' }, h('span', { className: 'rs-task-col-count' }, String(items.length)), status.id !== 'done' && items.length ? h('button', { type: 'button', className: 'rs-task-bulk', disabled: taskBusy, 'aria-label': (taskQueryNorm || taskProjectFilter || taskPriorityFilter) ? `${L('完成当前筛选结果', 'Complete filtered tasks')}: ${status.label}` : `${L('完成本列全部任务', 'Complete all in column')}: ${status.label}`, onClick: () => bulkWorkspaceTaskStatus(items.map(item => item.id), 'done') }, (taskQueryNorm || taskProjectFilter || taskPriorityFilter) ? L('完成可见', 'Complete shown') : L('完成本列', 'Complete all')) : null)),
            ...(items.length ? items.map(task => h('article', { className: 'rs-task-card', key: task.id },
              h('div', { className: 'rs-task-card-title' }, task.title || L('未命名任务', 'Untitled task')),
              h('div', { className: 'rs-task-card-meta' }, h('span', null, task.owner || L('未指派', 'Unassigned')), task.due ? (() => { const badge = taskDueBadge(task); return h('span', { className: `rs-task-due${badge ? ` rs-task-due-${badge.tone}` : ''}` }, badge ? badge.label : task.due); })() : null, h('button', { type: 'button', className: `rs-task-priority rs-task-priority-${String(task.priority || 'normal').toLowerCase()}${taskPriorityFilter === (task.priority || 'normal') ? ' is-active' : ''}`, 'aria-pressed': taskPriorityFilter === (task.priority || 'normal'), 'aria-label': L(`按优先级筛选：${taskPriorityOptions.find(item => item[0] === (task.priority || 'normal'))?.[1] || task.priority || 'normal'}`, `Filter by priority: ${taskPriorityOptions.find(item => item[0] === (task.priority || 'normal'))?.[1] || task.priority || 'normal'}`), title: L(`按优先级筛选：${taskPriorityOptions.find(item => item[0] === (task.priority || 'normal'))?.[1] || task.priority || 'normal'}`, `Filter by priority: ${taskPriorityOptions.find(item => item[0] === (task.priority || 'normal'))?.[1] || task.priority || 'normal'}`), onClick: () => setTaskPriorityFilter(taskPriorityFilter === (task.priority || 'normal') ? '' : (task.priority || 'normal')) }, taskPriorityOptions.find(item => item[0] === (task.priority || 'normal'))?.[1] || task.priority || 'normal'), task.projectId ? h('button', { type: 'button', className: `rs-task-project${taskProjectFilter === task.projectId ? ' is-active' : ''}`, 'aria-pressed': taskProjectFilter === task.projectId, 'aria-label': L(`按项目筛选任务：${rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId}`, `Filter tasks by project: ${rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId}`), title: L(`按项目筛选任务：${rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId}`, `Filter tasks by project: ${rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId}`), onClick: () => { if (taskProjectFilter === task.projectId) { setTaskProjectFilter(''); setTaskProjectId(''); } else { setTaskQuery(''); setTaskProjectFilter(task.projectId); setTaskProjectId(task.projectId); } } }, rawProjectList.find(item => item.id === task.projectId)?.title || task.projectId) : null),
              task.notes ? h('div', { className: 'rs-task-card-notes' }, clip(task.notes, 180)) : null,
        h('div', { className: 'rs-task-card-actions' }, h('button', { type: 'button', className: 'rs-task-move', 'aria-label': `${L('复制', 'Copy')}: ${task.title}`, title: L('复制任务标题、状态、优先级、负责人、截止日与备注', 'Copy title, status, priority, owner, due date and notes'), onClick: () => copyWorkspaceTask(task) }, L('复制', 'Copy')), h('button', { type: 'button', className: 'rs-task-move', disabled: taskBusy, 'aria-label': `${L('编辑', 'Edit')}: ${task.title}`, onClick: () => startEditingTask(task) }, L('编辑', 'Edit')), ...taskStatusOptions.filter(option => option.id !== (task.status || 'todo')).map(option => h('button', { type: 'button', key: option.id, className: `rs-task-move rs-task-move-${option.id}`, disabled: taskBusy, 'aria-label': `${option.action}: ${task.title}`, onClick: () => setWorkspaceTaskStatus(task.id, option.id) }, option.action))))) : [h('div', { className: 'rs-task-empty', key: 'empty' }, taskQuery.trim() ? L('没有匹配任务', 'No matching tasks') : L('暂无任务', 'No tasks'))]));
        })));
      const ideaMetricDefs = [['novelty', L('新颖性', 'Novelty')], ['impact', L('影响力', 'Impact')], ['feasibility', L('可行性', 'Feasibility')], ['dataReadiness', L('数据就绪', 'Data readiness')], ['risk', L('风险', 'Risk')]];
      const recommendationLabel = { prioritize: L('优先推进', 'Prioritize'), explore: L('值得探索', 'Explore'), park: L('暂缓', 'Park'), 'park-or-de-risk': L('暂缓或先降低风险', 'Park or de-risk'), unscored: L('未评分', 'Unscored') };
      const ideaQueryNorm = ideaQuery.trim().toLowerCase();
      const ideaAdvancedField = (key, labelZh, labelEn, placeholderZh, placeholderEn, maxLength) => h('label', { key, className: 'rs-task-field' }, h('span', null, L(labelZh, labelEn)), h('textarea', { className: 'rs-task-input', rows: 2, maxLength, value: ideaAdvanced[key], placeholder: L(placeholderZh, placeholderEn), onChange: event => setIdeaAdvanced(prev => ({ ...prev, [key]: event.target.value })) }));
      const ideaAdvancedEditor = h('details', { className: 'rs-idea-advanced', style: { gridColumn: '1 / -1' } },
        h('summary', null, L('高级字段（动机、替代方法、数据需求、风险等）', 'Advanced fields (motivation, alternatives, data needs, risks)')),
        h('div', { className: 'rs-idea-composer-grid', style: { marginTop: '8px' } },
          ideaAdvancedField('motivation', '研究动机', 'Motivation', '为什么值得研究？', 'Why is this worth studying?', 10000),
          ideaAdvancedField('alternativeApproach', '替代方法', 'Alternative approach', '还有哪些实现或验证路线？', 'What other route could test it?', 10000),
          ideaAdvancedField('requiredData', '所需数据', 'Required data', '需要哪些数据、样本或字段？', 'What data, samples or fields are needed?', 10000),
          ideaAdvancedField('requiredResources', '所需资源', 'Required resources', '需要哪些计算、设备或协作资源？', 'What compute, equipment or collaborators are needed?', 10000),
          ideaAdvancedField('risks', '风险与限制（每行一条）', 'Risks and limitations (one per line)', '例如：样本量不足可能降低统计功效', 'e.g. small sample may reduce statistical power', 5000),
          ideaAdvancedField('competingHypotheses', '竞争假设（每行一条）', 'Competing hypotheses (one per line)', '例如：效应可能由数据泄漏导致', 'e.g. the effect could come from data leakage', 5000)));
      const filteredIdeaList = ideaList.filter(idea => (!ideaStatusFilter || (idea.status || 'seed') === ideaStatusFilter) && (!ideaProjectFilter || idea.projectId === ideaProjectFilter) && (!ideaTagFilter || (Array.isArray(idea.tags) ? idea.tags : []).includes(ideaTagFilter)) && (!ideaQueryNorm || [idea.title, idea.question, idea.hypothesis, idea.method, idea.status, ideaStatusLabel(idea.status), idea.projectId ? (rawProjectList.find(item => item.id === idea.projectId)?.title || idea.projectId) : '', ...(idea.tags || [])].join(' ').toLowerCase().includes(ideaQueryNorm)));
      const visibleIdeaList = ideaSortMode === 'score' ? [...filteredIdeaList].sort((a, b) => (Number.isFinite(b.score) ? b.score : -1) - (Number.isFinite(a.score) ? a.score : -1)) : ideaSortMode === 'updated' ? [...filteredIdeaList].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))) : ideaSortMode === 'title' ? [...filteredIdeaList].sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' })) : filteredIdeaList;
      const ideaBoard = h('section', { className: 'rs-idea-board-shell', 'aria-label': L('Idea 候选看板', 'Idea candidates'), 'aria-busy': ideaBusy || ideaScoreBusy },
        h('div', { className: 'rs-task-board-head' }, h('div', null, h('h2', null, L('Idea 候选看板', 'Idea candidates')), h('p', null, L('把研究问题、假设、方法、所需数据与风险摆在一起；评分为研究者自评，仅用于排序，不代表新颖性已被证明。', 'See the question, hypothesis, method, data needs and risks together; self-entered scores only help ranking, not proof of novelty.'))), h('div', { className: 'rs-task-board-tools', role: 'search', 'aria-label': L('搜索与筛选 Idea', 'Search and filter ideas') }, h('input', { type: 'search', className: 'rs-task-search', value: ideaQuery, placeholder: L('筛选 Idea…', 'Filter ideas…'), 'aria-label': L('筛选 Idea', 'Filter ideas'), onChange: event => setIdeaQuery(event.target.value), onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Escape') setIdeaQuery(''); } }), ideaQuery ? h('button', { type: 'button', className: 'rs-task-search-clear', 'aria-label': L('清除 Idea 筛选', 'Clear idea filter'), onClick: () => setIdeaQuery('') }, '×') : null, ideaTagFilter ? h('button', { type: 'button', className: 'rs-chip-btn', title: L('移除标签筛选', 'Remove tag filter'), 'aria-label': L(`移除标签筛选：${ideaTagFilter}`, `Remove tag filter: ${ideaTagFilter}`), onClick: () => setIdeaTagFilter('') }, `#${ideaTagFilter} ×`) : null, ideaProjectFilter ? h('button', { type: 'button', className: 'rs-chip-btn', title: L('移除项目筛选', 'Remove project filter'), 'aria-label': L(`移除项目筛选：${rawProjectList.find(item => item.id === ideaProjectFilter)?.title || ideaProjectFilter}`, `Remove project filter: ${rawProjectList.find(item => item.id === ideaProjectFilter)?.title || ideaProjectFilter}`), onClick: () => setIdeaProjectFilter('') }, `${L('项目', 'Project')}：${rawProjectList.find(item => item.id === ideaProjectFilter)?.title || ideaProjectFilter} ×`) : null, h('select', { className: `rs-filter-select${ideaStatusFilter ? ' is-active' : ''}`, value: ideaStatusFilter, 'aria-label': L('按状态筛选 Idea', 'Filter ideas by status'), onChange: event => setIdeaStatusFilter(event.target.value) }, h('option', { value: '' }, L('全部状态', 'All statuses')), ...ideaStatusOptions.map(item => h('option', { key: item[0], value: item[0] }, item[1]))), h('select', { className: `rs-filter-select${ideaSortMode !== 'original' ? ' is-active' : ''}`, value: ideaSortMode, 'aria-label': L('排序 Idea', 'Sort ideas'), onChange: event => setIdeaSortMode(event.target.value) }, ...[['original', L('默认顺序', 'Default order')], ['score', L('评分从高到低', 'Highest score')], ['updated', L('最近更新', 'Recently updated')], ['title', L('标题 A–Z', 'Title A–Z')]].map(item => h('option', { key: item[0], value: item[0] }, item[1]))), (ideaQuery || ideaStatusFilter || ideaTagFilter || ideaProjectFilter || ideaSortMode !== 'original') ? h('button', { type: 'button', className: 'rs-btn', 'aria-label': L('重置 Idea 筛选与排序', 'Reset idea filters and sorting'), onClick: () => { setIdeaQuery(''); setIdeaStatusFilter(''); setIdeaTagFilter(''); setIdeaProjectFilter(''); setIdeaSortMode('original'); } }, L('重置', 'Reset')) : null, h('span', { className: 'rs-task-board-summary', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, `${visibleIdeaList.length} / ${ideaList.length} ${L('个想法', 'ideas')}`), h('button', { type: 'button', className: 'rs-btn', disabled: !visibleIdeaList.length, onClick: async () => { const counts = ideaStatusOptions.map(item => `${item[1]}: ${visibleIdeaList.filter(idea => (idea.status || 'seed') === item[0]).length}`); const filterLines = [ideaStatusFilter ? `${L('状态筛选', 'Status filter')}: ${ideaStatusLabel(ideaStatusFilter)}` : '', ideaTagFilter ? `${L('标签筛选', 'Tag filter')}: #${ideaTagFilter}` : '', ideaProjectFilter ? `${L('项目筛选', 'Project filter')}: ${rawProjectList.find(item => item.id === ideaProjectFilter)?.title || ideaProjectFilter}` : '', ideaQueryNorm ? `${L('关键词', 'Keyword')}: ${ideaQuery.trim()}` : '', ideaSortMode !== 'original' ? `${L('排序', 'Sort')}: ${{ score: L('评分从高到低', 'Highest score'), updated: L('最近更新', 'Recently updated'), title: L('标题 A–Z', 'Title A–Z') }[ideaSortMode] || ideaSortMode}` : ''].filter(Boolean); const ranked = [...visibleIdeaList].filter(idea => typeof idea.score === 'number').sort((a, b) => b.score - a.score).slice(0, 5).map((idea, index) => `${index + 1}. ${idea.title} — ${Math.round(idea.score)}/100`); const lines = [`${L('当前视图候选', 'Ideas in current view')}: ${visibleIdeaList.length} / ${ideaList.length}`, ...filterLines, ...counts]; if (ranked.length) lines.push('', L('高分候选', 'Top scored'), ...ranked); const text = lines.join('\n'); try { const copied = await copyTextOrDownload(text, 'idea-board-summary.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制当前视图的 Idea 摘要。', 'Current idea view summary copied.') : L('已下载 idea-board-summary.txt。', 'Downloaded idea-board-summary.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制摘要', 'Copy summary')))),
        h('div', { className: 'rs-idea-composer', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addWorkspaceIdea(); return; } if (event.key === 'Enter' && event.target && event.target.tagName === 'INPUT') { event.preventDefault(); addWorkspaceIdea(); } } },
          h('div', { className: 'rs-idea-composer-title' }, editingIdeaId ? L('编辑 Idea', 'Edit idea') : L('快速记录 Idea', 'Quick idea capture')),
          h('div', { className: 'rs-idea-composer-grid' },
            h('label', { className: 'rs-task-field rs-task-field-title' }, h('span', null, L('标题 *', 'Title *')), h('input', { type: 'text', className: 'rs-task-input', value: ideaTitle, maxLength: 500, placeholder: L('一句话的想法标题', 'One-line idea title'), onChange: event => setIdeaTitle(event.target.value) })),
            h('label', { className: 'rs-task-field' }, h('span', null, L('研究问题', 'Question')), h('input', { type: 'text', className: 'rs-task-input', value: ideaQuestion, maxLength: 5000, placeholder: L('想回答什么问题？', 'What question?'), onChange: event => setIdeaQuestion(event.target.value) })),
            h('label', { className: 'rs-task-field' }, h('span', null, L('假设', 'Hypothesis')), h('input', { type: 'text', className: 'rs-task-input', value: ideaHypothesis, maxLength: 5000, placeholder: L('可检验的猜测', 'Testable claim'), onChange: event => setIdeaHypothesis(event.target.value) })),
            h('label', { className: 'rs-task-field' }, h('span', null, L('方法', 'Method')), h('input', { type: 'text', className: 'rs-task-input', value: ideaMethod, maxLength: 5000, placeholder: L('打算怎么做？', 'How to test it?'), onChange: event => setIdeaMethod(event.target.value) })),
            h('label', { className: 'rs-task-field' }, h('span', null, L('状态', 'Status')), h('select', { className: 'rs-task-input', value: ideaEditStatus, onChange: event => setIdeaEditStatus(event.target.value) }, ...ideaStatusOptions.map(item => h('option', { key: item[0], value: item[0] }, item[1])))),
            h('label', { className: 'rs-task-field', style: { gridColumn: '1 / -1' } }, h('span', null, L('标签（逗号或换行分隔）', 'Tags (comma or newline separated)')), h('input', { type: 'text', className: 'rs-task-input', value: ideaEditTags, maxLength: 1000, placeholder: L('例如：可复现性, 因果推断, 方法学', 'e.g. reproducibility, causal inference, methodology'), onChange: event => setIdeaEditTags(event.target.value) })),
            h('label', { className: 'rs-task-field', style: { gridColumn: '1 / -1' } }, h('span', null, L('关联科研项目', 'Research project')), h('select', { className: 'rs-task-input', value: ideaProjectId, title: L('绑定项目后，从该 Idea 创建的任务与实验会自动继承项目', 'Tasks and experiments created from this idea will inherit its project'), onChange: event => setIdeaProjectId(event.target.value) }, h('option', { value: '' }, L('不绑定项目', 'No project')), ...rawProjectList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
            ideaAdvancedEditor,
            h('div', { className: 'rs-idea-composer-actions' }, editingIdeaId ? h('button', { type: 'button', className: 'rs-btn', disabled: ideaBusy, onClick: cancelEditingIdea }, L('取消编辑', 'Cancel edit')) : null, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: ideaBusy || !ideaTitle.trim(), onClick: addWorkspaceIdea }, ideaBusy ? L('保存中…', 'Saving…') : editingIdeaId ? L('保存修改', 'Save changes') : L('＋ 添加 Idea', '＋ Add idea')))),
          ideaError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, ideaError) : null,
        ideaNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status', 'aria-live': 'polite' }, ideaNotice) : null),
        ideaList.length ? h('div', { className: 'rs-idea-composer rs-idea-score-panel' },
          h('div', { className: 'rs-idea-composer-title' }, L('为 Idea 评分（1–5）', 'Score an idea (1–5)')),
          h('div', { className: 'rs-idea-score-grid' },
            h('label', { className: 'rs-task-field' }, h('span', null, L('选择 Idea', 'Choose idea')), h('select', { className: 'rs-task-input', value: ideaScoreId, onChange: event => setIdeaScoreId(event.target.value) }, h('option', { value: '' }, L('请选择…', 'Choose…')), ...ideaList.map(idea => h('option', { key: idea.id, value: idea.id }, idea.title)))),
            ...[['新颖性', 'Novelty', ideaNovelty, setIdeaNovelty], ['影响力', 'Impact', ideaImpact, setIdeaImpact], ['可行性', 'Feasibility', ideaFeasibility, setIdeaFeasibility], ['数据就绪', 'Data readiness', ideaDataReadiness, setIdeaDataReadiness], ['风险', 'Risk', ideaRisk, setIdeaRisk]].map(item => h('label', { className: 'rs-task-field', key: item[0] }, h('span', null, L(item[0], item[1])), h('select', { className: 'rs-task-input', value: item[2], onChange: event => item[3](Number(event.target.value)) }, ...[1, 2, 3, 4, 5].map(value => h('option', { key: value, value }, String(value)))))),
            h('label', { className: 'rs-task-field rs-idea-rationale-field' }, h('span', null, L('评分理由（可选）', 'Rationale (optional)')), h('input', { type: 'text', className: 'rs-task-input', value: ideaRationale, maxLength: 5000, placeholder: L('为什么这样评分？', 'Why these scores?'), onChange: event => setIdeaRationale(event.target.value) })),
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary rs-task-add-btn', disabled: ideaScoreBusy || !ideaScoreId, onClick: scoreWorkspaceIdea }, ideaScoreBusy ? L('评分中…', 'Scoring…') : L('保存评分', 'Save scores'))),
          h('div', { className: 'rs-module-hint' }, L('评分为研究者自评，仅用于排序；风险越低越好，不代表新颖性已被证明。', 'Self-entered scores only rank ideas; lower risk is better and scores do not prove novelty.')),
          ideaScoreError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, ideaScoreError) : null,
        ideaScoreNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status', 'aria-live': 'polite' }, ideaScoreNotice) : null) : null,
        visibleIdeaList.length ? h('div', { className: 'rs-idea-grid' }, ...visibleIdeaList.map(idea => { const score = typeof idea.score === 'number' ? Math.round(idea.score) : null; const metrics = idea.metrics || {}; const project = idea.projectId ? rawProjectList.find(item => item.id === idea.projectId) : null; return h('article', { className: `rs-idea-card rs-idea-card-${String(idea.status || 'seed').replace(/[^a-z_]/gi, '').toLowerCase() || 'seed'}`, key: idea.id },
          h('div', { className: 'rs-idea-top' }, h('button', { type: 'button', className: `rs-idea-status rs-idea-status-${String(idea.status || 'seed').replace(/[^a-z_]/gi, '').toLowerCase() || 'seed'}${ideaStatusFilter === (idea.status || 'seed') ? ' is-active' : ''}`, 'aria-pressed': ideaStatusFilter === (idea.status || 'seed'), 'aria-label': L(`按状态筛选 Idea：${ideaStatusLabel(idea.status)}`, `Filter ideas by status: ${ideaStatusLabel(idea.status)}`), title: L(`按状态筛选 Idea：${ideaStatusLabel(idea.status)}`, `Filter ideas by status: ${ideaStatusLabel(idea.status)}`), onClick: () => { if (ideaStatusFilter === (idea.status || 'seed')) setIdeaStatusFilter(''); else { setIdeaStatusFilter(idea.status || 'seed'); setIdeaTagFilter(''); setIdeaProjectFilter(''); setIdeaQuery(''); } } }, ideaStatusLabel(idea.status)), h('div', { className: 'rs-idea-top-actions' }, h('span', { className: `rs-idea-score${score === null ? '' : score >= 70 ? ' rs-idea-score-high' : score >= 45 ? ' rs-idea-score-mid' : ' rs-idea-score-low'}` }, score === null ? L('未评分', 'Unscored') : `${score}/100`), h('button', { type: 'button', className: 'rs-idea-score-link', 'aria-label': `${L('复制', 'Copy')}: ${idea.title}`, title: L('复制 Idea 候选卡片为 Markdown', 'Copy this idea candidate as Markdown'), onClick: async () => { const metricsText = ideaMetricDefs.map(item => metrics[item[0]] !== undefined && metrics[item[0]] !== null ? `${item[1]}: ${metrics[item[0]]}/5` : '').filter(Boolean).join(' · '); const lines = [`# ${idea.title || L('未命名 Idea', 'Untitled idea')}`, `${L('状态', 'Status')}: ${ideaStatusLabel(idea.status)}`, idea.projectId ? `${L('项目', 'Project')}: ${project?.title || idea.projectId}` : '', score === null ? '' : `${L('评分', 'Score')}: ${score}/100`, idea.question ? `${L('问题', 'Question')}: ${idea.question}` : '', idea.hypothesis ? `${L('假设', 'Hypothesis')}: ${idea.hypothesis}` : '', idea.method ? `${L('方法', 'Method')}: ${idea.method}` : '', metricsText ? `${L('指标', 'Metrics')}: ${metricsText}` : '', idea.recommendation && idea.recommendation !== 'unscored' ? `${L('建议', 'Recommendation')}: ${recommendationLabel[idea.recommendation] || idea.recommendation}` : '', (idea.tags || []).length ? `${L('标签', 'Tags')}: ${(idea.tags || []).map(tag => `#${tag}`).join(' ')}` : ''].filter(Boolean); const text = lines.join('\n'); try { const copied = await copyTextOrDownload(text, 'idea-candidate.md', 'text/markdown;charset=utf-8'); showToast(copied ? L('已复制 Idea 候选卡片。', 'Idea candidate copied.') : L('已下载 idea-candidate.md。', 'Downloaded idea-candidate.md.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制', 'Copy')), h('button', { type: 'button', className: 'rs-idea-score-link', 'aria-label': `${L('编辑', 'Edit')}: ${idea.title}`, title: L('在快速记录表单中编辑 Idea 的标题、问题、假设与方法', 'Edit this idea in the capture form'), disabled: ideaBusy, onClick: () => startEditingIdea(idea) }, L('编辑', 'Edit')), h('button', { type: 'button', className: 'rs-idea-score-link', 'aria-label': `${L('评分', 'Score')}: ${idea.title}`, title: L('打开该 Idea 的评分面板', 'Open the scoring panel for this idea'), onClick: () => { setIdeaScoreId(idea.id); setTimeout(() => { const panel = rootRef.current && rootRef.current.querySelector('.rs-idea-score-panel'); if (panel) { if (panel.scrollIntoView) panel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' }); const ideaSelect = panel.querySelector('select'); if (ideaSelect) ideaSelect.focus({ preventScroll: true }); } }, 0); } }, L('评分', 'Score')), h('button', { type: 'button', className: 'rs-idea-score-link', disabled: taskBusy || Boolean(ideaTaskBusyId), 'aria-label': `${L('转为任务', 'Convert to task')}: ${idea.title}`, title: L('将 Idea 转为待办任务，并将问题、假设与方法写入任务说明', 'Create a todo task and copy the question, hypothesis and method into its notes'), onClick: () => convertIdeaToTask(idea) }, ideaTaskBusyId === idea.id ? L('创建中…', 'Creating…') : L('转为任务', 'To task')), h('button', { type: 'button', className: 'rs-idea-score-link', disabled: Boolean(ideaExperimentBusyId) || dataFormBusy, 'aria-label': `${L('转为实验计划', 'Convert to experiment plan')}: ${idea.title}`, title: L('基于 Idea 创建 planned 实验，并将问题、假设、方法与来源 Idea 写入设计说明', 'Create a planned experiment from this idea with the question, hypothesis, method and source idea in its design notes'), onClick: () => createExperimentFromIdea(idea) }, ideaExperimentBusyId === idea.id ? L('创建中…', 'Creating…') : L('转为实验计划', 'To experiment')), h('button', { type: 'button', className: 'rs-idea-score-link', disabled: knowledgeBusy || !idea.id, 'aria-label': `${L('保存为知识卡', 'Save as knowledge card')}: ${idea.title}`, title: L('把 Idea 的研究问题、假设、方法和上下文保存为知识卡', 'Save this idea’s question, hypothesis, method and context as a knowledge card'), onClick: () => createKnowledgeCardFromIdea(idea) }, knowledgeBusy ? L('保存中…', 'Saving…') : L('保存为知识卡', 'Knowledge card')))),
          h('h3', null, idea.title), idea.projectId ? h('button', { type: 'button', className: `rs-idea-project${ideaProjectFilter === idea.projectId ? ' is-active' : ''}`, 'aria-pressed': ideaProjectFilter === idea.projectId, 'aria-label': L(`按项目筛选：${project?.title || idea.projectId}`, `Filter by project: ${project?.title || idea.projectId}`), title: L(`按项目筛选：${project?.title || idea.projectId}`, `Filter by project: ${project?.title || idea.projectId}`), onClick: () => { if (ideaProjectFilter === idea.projectId) setIdeaProjectFilter(''); else { setIdeaProjectFilter(idea.projectId); setIdeaQuery(''); setIdeaStatusFilter(''); setIdeaTagFilter(''); } } }, `${L('项目', 'Project')}：${project?.title || idea.projectId}`) : null, h('p', { className: 'rs-idea-question' }, clip(idea.question || idea.hypothesis || L('尚未填写研究问题', 'No research question yet'), 280)),
          score !== null ? h('div', { className: 'rs-idea-score-track' }, h('div', { className: 'rs-idea-score-fill', style: { width: `${Math.max(2, score)}%` } })) : null,
          h('div', { className: 'rs-idea-metrics' }, ...ideaMetricDefs.map(item => metrics[item[0]] !== undefined && metrics[item[0]] !== null ? h('div', { className: 'rs-idea-metric', key: item[0] }, h('span', null, item[1]), h('div', { className: 'rs-idea-metric-track' }, h('div', { className: 'rs-idea-metric-fill', style: { width: `${Number(metrics[item[0]]) / 5 * 100}%` } })), h('b', null, String(metrics[item[0]]))) : null)),
          idea.recommendation && idea.recommendation !== 'unscored' ? h('div', { className: `rs-idea-recommend rs-idea-recommend-${String(idea.recommendation).replace(/[^a-z-]/gi, '').toLowerCase()}` }, `${L('建议', 'Recommendation')}: ${recommendationLabel[idea.recommendation] || idea.recommendation}`) : null,
          (idea.tags || []).length ? h('div', { className: 'rs-idea-tags' }, ...(idea.tags || []).slice(0, 6).map(tag => h('button', { type: 'button', key: tag, className: `rs-idea-tag${ideaTagFilter === tag ? ' is-active' : ''}`, 'aria-pressed': ideaTagFilter === tag, title: L(`按标签筛选：${tag}`, `Filter by tag: ${tag}`), 'aria-label': L(`按标签筛选：${tag}`, `Filter by tag: ${tag}`), onClick: () => { if (ideaTagFilter === tag) { setIdeaTagFilter(''); } else { setIdeaTagFilter(tag); setIdeaQuery(''); setIdeaStatusFilter(''); setIdeaProjectFilter(''); } } }, `#${tag}`))) : null); })) : h('div', { className: 'rs-entity-empty' }, ideaList.length ? L('没有匹配的 Idea。', 'No matching ideas.') : L('还没有 Idea。用上方的快速记录表单直接创建，或在对话里用 research_idea create 保存更多字段。', 'No ideas yet. Create one with the quick capture form above, or use research_idea create in the conversation for more fields.')));
      const logKindOptions = ['note', 'decision', 'experiment', 'reading', 'meeting', 'idea', 'todo', 'result', 'error'];
      const claimStatusOptions = ['hypothesis', 'supported', 'contested', 'refuted'];
      const evidenceRelationOptions = ['supports', 'contradicts', 'neutral', 'unclear'];
      const evidenceStrengthOptions = ['low', 'moderate', 'high'];
      const projectPicker = (value, onChange) => h('select', { value, onChange: event => onChange(event.target.value) }, h('option', { value: '' }, L('不绑定项目', 'No project')), ...projectList.map(project => h('option', { key: project.id, value: project.id }, project.title)));
      const knowledgeTypeOptions = ['concept', 'method', 'dataset', 'metric', 'question', 'finding', 'term', 'note'];
      const visibleKnowledgeList = !knowledgeCards ? knowledgeCards : [...knowledgeCards].sort((a, b) => {
        if (knowledgeSortMode === 'title') return String(a.title || '').localeCompare(String(b.title || ''), undefined, { sensitivity: 'base' });
        if (knowledgeSortMode === 'type') return knowledgeTypeLabel(a.type || 'concept').localeCompare(knowledgeTypeLabel(b.type || 'concept')) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      const knowledgeWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('知识卡片与概念图', 'Knowledge cards & concept graph'), 'aria-busy': knowledgeBusy || knowledgeListLoading },
        h('h2', null, L('知识卡片与概念图', 'Knowledge cards & concept graph')),
        h('p', null, L('把方法、概念、数据集、指标、问题、发现等沉淀为知识卡；可关联论文、标签，生成概念图并导出 Markdown/JSON/Mermaid，问题卡可进入复习队列。', 'Capture concepts, methods, datasets, metrics, questions, findings and terms as cards; link papers/tags, build a concept graph, export Markdown/JSON/Mermaid and review question cards.')),
        h('div', { className: 'rs-writing-actions', role: 'search', 'aria-label': L('搜索与筛选知识卡片', 'Search and filter knowledge cards') },
          h('input', { type: 'text', className: 'rs-task-input', style: { flex: '1 1 180px', minWidth: 0 }, value: knowledgeQuery, placeholder: L('搜索知识卡片…', 'Search knowledge cards…'), 'aria-label': L('搜索知识卡片', 'Search knowledge cards'), onChange: event => setKnowledgeQuery(event.target.value), onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Escape') setKnowledgeQuery(''); } }),
          knowledgeQuery ? h('button', { type: 'button', className: 'rs-task-search-clear', 'aria-label': L('清除知识卡片搜索', 'Clear knowledge card search'), title: L('清除知识卡片搜索', 'Clear knowledge card search'), onClick: () => setKnowledgeQuery('') }, '×') : null,
          h('select', { className: `rs-task-input${knowledgeTypeFilter ? ' is-active' : ''}`, value: knowledgeTypeFilter, 'aria-label': L('按类型筛选知识卡', 'Filter card type'), onChange: event => setKnowledgeTypeFilter(event.target.value) }, h('option', { value: '' }, L('全部类型', 'All types')), ...knowledgeTypeOptions.map(type => h('option', { key: type, value: type }, knowledgeTypeLabel(type)))),
          h('select', { className: `rs-task-input${knowledgeSortMode !== 'default' ? ' is-active' : ''}`, value: knowledgeSortMode, 'aria-label': L('知识卡排序方式', 'Sort knowledge cards'), onChange: event => setKnowledgeSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近更新', 'Recently updated')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')), h('option', { value: 'type' }, L('按类型', 'By type'))),
          h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: knowledgeBusy, onClick: loadKnowledge }, L('加载知识卡片', 'Load knowledge cards')),
          (knowledgeQuery || knowledgeTypeFilter || knowledgeSortMode !== 'default') ? h('button', { type: 'button', className: 'rs-btn', onClick: () => { setKnowledgeQuery(''); setKnowledgeTypeFilter(''); setKnowledgeSortMode('default'); } }, L('重置知识卡筛选', 'Reset card filters')) : null,
          h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeListLoading || !visibleKnowledgeList || !visibleKnowledgeList.length, title: L('复制当前搜索、类型筛选与排序下的知识卡 Markdown 摘要', 'Copy a Markdown summary of knowledge cards under the current query, type filter and sort'), onClick: copyVisibleKnowledgeCards }, L('复制当前视图', 'Copy current view'))),
        knowledgeError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, knowledgeError) : null,
        knowledgeNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, knowledgeNotice) : null,
        h('div', { className: 'rs-writing-section-list' }, h('span', { className: 'rs-pane-kicker' }, knowledgeListLoading ? L('正在加载知识卡片…', 'Loading knowledge cards…') : visibleKnowledgeList ? `${visibleKnowledgeList.length} ${L('张卡片', 'cards')}` : L('尚未加载', 'not loaded'))),
        h('details', { className: 'rs-writing-checks' },
          h('summary', null, knowledgeEditingId ? L('编辑知识卡片', 'Edit knowledge card') : L('新增知识卡片', 'Add knowledge card')),
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addKnowledgeCard(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('卡片标题 *', 'Card title *')), h('input', { type: 'text', value: knowledgeForm.title, maxLength: 500, onChange: event => setKnowledgeField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('卡片类型', 'Card type')), h('select', { value: knowledgeForm.type, onChange: event => setKnowledgeField('type', event.target.value) }, ...knowledgeTypeOptions.map(type => h('option', { key: type, value: type }, knowledgeTypeLabel(type))))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('摘要', 'Summary')), h('textarea', { rows: 2, value: knowledgeForm.summary, maxLength: 5000, onChange: event => setKnowledgeField('summary', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('正文/说明', 'Body')), h('textarea', { rows: 3, value: knowledgeForm.body, maxLength: 30000, onChange: event => setKnowledgeField('body', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('问题（问题卡用）', 'Question (for question cards)')), h('textarea', { rows: 2, value: knowledgeForm.question, maxLength: 5000, onChange: event => setKnowledgeField('question', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('答案（问题卡用）', 'Answer (for question cards)')), h('textarea', { rows: 2, value: knowledgeForm.answer, maxLength: 20000, onChange: event => setKnowledgeField('answer', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('原文引句（可选）', 'Source quote (optional)')), h('textarea', { rows: 2, value: knowledgeForm.sourceQuote, maxLength: 10000, onChange: event => setKnowledgeField('sourceQuote', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联论文', 'Linked paper')), h('select', { value: knowledgeForm.paperId, onChange: event => setKnowledgeField('paperId', event.target.value) }, h('option', { value: '' }, L('不关联论文', 'No linked paper')), ...paperList.map(paper => h('option', { key: paper.id, value: paper.id }, paper.title)))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('标签（逗号或换行分隔）', 'Tags (comma/newline separated)')), h('input', { type: 'text', value: knowledgeForm.tags, maxLength: 2000, onChange: event => setKnowledgeField('tags', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: knowledgeBusy || !knowledgeForm.title.trim(), onClick: addKnowledgeCard }, knowledgeEditingId ? L('保存修改', 'Save changes') : L('保存知识卡片', 'Save knowledge card')), knowledgeEditingId ? h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => { setKnowledgeEditingId(''); setKnowledgeForm({ title: '', type: 'concept', summary: '', body: '', question: '', answer: '', sourceQuote: '', paperId: '', tags: '' }); setKnowledgeError(''); setKnowledgeNotice(''); } }, L('取消编辑', 'Cancel edit')) : null)),
        knowledgeCards ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => exportKnowledgeNow('markdown') }, 'Markdown'),
            h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => exportKnowledgeNow('json') }, 'JSON'),
            h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => exportKnowledgeNow('mermaid') }, 'Mermaid'),
            h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: loadKnowledgeReviewQueue }, L('加载问题卡复习队列', 'Load question review queue'))),
          knowledgeReviewQueue.length ? h('div', { className: 'rs-writing-checks' },
            h('strong', null, L('问题卡复习队列', 'Question card review queue')),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: markAllKnowledgeReviewed }, L('全部标记已复习', 'Mark all reviewed'))),
            ...knowledgeReviewQueue.map(card => h('div', { className: 'rs-writing-check', key: `review-${card.id}` },
              h('div', null, `Q: ${card.title || card.question || ''}`),
              h('div', null, `A: ${clip(card.answer || card.question || '', 280)}`),
              h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => markKnowledgeReviewed(card.id) }, L('标记已复习', 'Mark reviewed')))))) : null,
          visibleKnowledgeList.length ? h('div', { className: 'rs-record-grid' }, ...visibleKnowledgeList.map(card => h('article', { className: `rs-record-card rs-knowledge-card rs-knowledge-${String(card.type || 'concept').replace(/[^a-z]/gi, '').toLowerCase() || 'concept'}`, key: card.id },
          h('h3', null, `${card.title || L('未命名卡片', 'Untitled card')} · ${knowledgeTypeLabel(card.type || 'concept')}`),
            h('p', null, `${(card.tags || []).map(tag => `#${tag}`).join(' ')}${card.reviewCount ? ` · ${L('已复习', 'reviewed')} ${card.reviewCount}` : ''}`),
            card.summary ? h('p', null, clip(card.summary, 200)) : null,
            card.question ? h('p', null, `Q: ${clip(card.question, 180)}`) : null,
            card.answer ? h('p', null, `A: ${clip(card.answer, 180)}`) : null,
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', onClick: () => copyKnowledgeCard(card) }, L('复制卡片', 'Copy card')), h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => editKnowledgeCard(card) }, L('编辑卡片', 'Edit card')), h('button', { type: 'button', className: 'rs-btn', disabled: knowledgeBusy, onClick: () => removeKnowledgeCard(card.id) }, L('删除卡片', 'Delete card')))))) : h('p', { className: 'rs-module-hint' }, L('没有匹配的知识卡片。', 'No matching knowledge cards.')),
          knowledgeGraph ? h('div', { className: 'rs-writing-checks rs-knowledge-graph' },
            h('strong', null, L('概念图概览', 'Concept graph summary')),
            h('div', { className: 'rs-writing-check' }, `${knowledgeGraph.nodes?.length ?? 0} ${L('节点', 'nodes')} · ${knowledgeGraph.edges?.length ?? 0} ${L('边', 'edges')}`),
            ...(knowledgeGraph.edges || []).slice(0, 40).map((edge, index) => h('div', { className: 'rs-writing-check', key: `edge-${index}` }, `${edge.kind ? knowledgeEdgeLabel(edge.kind) : L('链接', 'Link')}: ${edge.from} → ${edge.to}`))) : null) : h('div', { className: 'rs-module-hint' }, L('点击“加载知识卡片”查看已有卡片/概念图，或展开新增卡片。', 'Load knowledge cards to view existing cards/graph, or expand Add knowledge card.')));
      const projectStatusOptions = ['planning', 'active', 'paused', 'completed', 'archived'];
      const linkedProjectGroups = projectEditId ? [
        { key: 'logs', label: L('日志', 'Logs'), items: rawLogList.filter(item => item.projectId === projectEditId) },
        { key: 'claims', label: L('主张', 'Claims'), items: rawClaimList.filter(item => item.projectId === projectEditId) },
        { key: 'tasks', label: L('任务', 'Tasks'), items: taskList.filter(item => item.projectId === projectEditId), open: item => { setView('projects'); startEditingTask(item); focusQuickWorkbench(L('任务看板', 'Task board')); } },
        { key: 'experiments', label: L('实验', 'Experiments'), items: rawExperimentList.filter(item => item.projectId === projectEditId), open: item => { openExperimentEditor(item); setView('data'); focusQuickWorkbench(L('实验记录编辑器', 'Experiment editor')); } },
        { key: 'protocols', label: L('协议', 'Protocols'), items: rawProtocolList.filter(item => item.projectId === projectEditId), open: item => { openProtocolEditor(item); setView('data'); focusQuickWorkbench(L('协议编辑器', 'Protocol editor')); } },
        { key: 'designs', label: L('研究设计', 'Study designs'), items: rawDesignList.filter(item => item.projectId === projectEditId), open: item => { openDesignEditor(item.id); setView('data'); focusQuickWorkbench(L('研究设计与预注册', 'Study design & preregistration')); } },
        { key: 'proposals', label: L('申报书', 'Proposals'), items: rawProposalList.filter(item => item.projectId === projectEditId), open: item => { openProposalDetail(item.id); setView('communication'); focusQuickWorkbench(L('申报书编辑器', 'Proposal editor')); } },
        { key: 'reproductions', label: L('复现', 'Reproductions'), items: rawReproList.filter(item => item.projectId === projectEditId), open: item => { openReproductionEditor(item); setView('data'); focusQuickWorkbench(L('复现实验项目', 'Reproduction projects')); } },
        { key: 'reports', label: L('报告', 'Reports'), items: rawReportList.filter(item => item.projectId === projectEditId), open: item => { openReportDetail(item.id); setView('communication'); focusQuickWorkbench(L('报告内容', 'Report content')); } },
        { key: 'decisions', label: L('决策', 'Decisions'), items: labDecisions.filter(item => item.projectId === projectEditId), open: item => { setView('projects'); focusQuickWorkbench(L('科研决策与失败教训', 'Research decisions & failure lessons')); } },
        { key: 'failures', label: L('失败教训', 'Failure lessons'), items: labFailures.filter(item => item.projectId === projectEditId), open: item => { setView('projects'); focusQuickWorkbench(L('科研决策与失败教训', 'Research decisions & failure lessons')); } },
        { key: 'contributions', label: L('贡献矩阵', 'Contribution matrices'), items: contributionList.filter(item => item.projectId === projectEditId), open: item => { setView('projects'); focusQuickWorkbench(L('CRediT 贡献矩阵', 'CRediT contribution matrix')); } },
      ] : [];
      const linkedProjectTotal = linkedProjectGroups.reduce((sum, group) => sum + group.items.length, 0);
      const projectQualityChecks = [
        { label: L('项目标题', 'Project title'), ok: Boolean(projectEdit.title.trim()) },
        { label: L('研究问题', 'Research question'), ok: Boolean(projectEdit.question.trim()) },
        { label: L('项目描述', 'Description'), ok: Boolean(projectEdit.description.trim()) },
        { label: L('学科领域', 'Field'), ok: Boolean(projectEdit.field.trim()) },
        { label: L('目标期刊/会议', 'Target venue'), ok: Boolean(projectEdit.targetVenue.trim()) },
        { label: L('截止日期', 'Deadline'), ok: Boolean(projectEdit.deadline) },
        { label: L('关联记录', 'Linked records'), ok: linkedProjectTotal > 0 },
        { label: L('任务计划', 'Task plan'), ok: ((linkedProjectGroups.find(group => group.key === 'tasks') || {}).items || []).length > 0 },
      ];
      const projectQualityDone = projectQualityChecks.filter(check => check.ok).length;
      const projectQualityPercent = Math.round(projectQualityDone / projectQualityChecks.length * 100);
      const projectQualityMissing = projectQualityChecks.filter(check => !check.ok).map(check => check.label);
      const linkedProjectSummary = projectEditId ? h('div', { className: 'rs-writing-checks' },
        h('strong', null, L('项目关联记录', 'Linked project records')),
        h('div', { className: 'rs-writing-check' }, `${L('项目完整度', 'Project completeness')}: ${projectQualityPercent}% · ${projectQualityDone}/${projectQualityChecks.length}`),
        h('div', { className: 'rs-writing-actions' }, projectQualityChecks.length ? h('button', { type: 'button', className: 'rs-chip-btn', onClick: async () => { const text = projectQualityChecks.map(check => `${check.ok ? '✓' : '○'} ${check.label}`).join('\n'); try { const copied = await copyTextOrDownload(text, 'project-quality-checks.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制项目质量检查摘要。', 'Project quality summary copied.') : L('已下载 project-quality-checks.txt。', 'Downloaded project-quality-checks.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制质量摘要', 'Copy quality summary')) : null, ...projectQualityChecks.map(check => h('span', { key: `project-quality-${check.label}`, className: `rs-task-due ${check.ok ? 'rs-task-due-ok' : 'rs-task-due-overdue'}` }, `${check.ok ? '✓' : '○'} ${check.label}`))),
        projectQualityMissing.length ? h('div', { className: 'rs-writing-check' }, `${L('待补齐', 'To complete')}: ${projectQualityMissing.join('、')}`) : h('div', { className: 'rs-writing-check' }, L('项目核心信息与计划已齐全。', 'Core project information and planning are complete.')),
        h('div', { className: 'rs-writing-check' }, linkedProjectTotal ? linkedProjectGroups.map(group => `${group.label}: ${group.items.length}`).join(' · ') : L('还没有关联记录。可以从当前项目直接创建并预填：', 'No linked records yet. Create and prefill directly from this project:')),
        projectBundleInfo && projectBundleInfo.projectId === projectEditId ? h('div', { className: 'rs-writing-check' }, `${L('最近导出', 'Last export')}: ${projectBundleInfo.filename} · ${projectBundleInfo.format === 'markdown' ? 'Markdown' : 'JSON'} · ${projectBundleInfo.total} ${L('条关联记录', 'linked records')} · ${shortDate(projectBundleInfo.exportedAt)}${projectBundleInfo.summary ? ` · ${projectBundleInfo.summary}` : ''}`) : null,
        ...linkedProjectGroups.flatMap(group => group.items.slice(0, 2).map(item => group.open ? h('button', { type: 'button', className: 'rs-writing-check rs-linked-record-btn', key: `project-link-${group.key}-${item.id}`, onClick: () => group.open(item) }, `${group.label}: ${clip(item.title || item.text || item.source || item.id, 160)} →`) : h('div', { className: 'rs-writing-check', key: `project-link-${group.key}-${item.id}` }, `${group.label}: ${clip(item.title || item.text || item.source || item.id, 160)}`))),
        linkedProjectTotal ? null : h('div', { className: 'rs-writing-actions' },
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareReportFromProject }, L('周报', 'Weekly report')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareProposalFromProject }, L('申报书', 'Proposal')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareManuscriptFromProject }, L('手稿', 'Manuscript')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareExperimentFromProject }, L('实验', 'Experiment')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareProtocolFromProject }, L('协议', 'Protocol')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareReproductionFromProject }, L('复现', 'Reproduction')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: prepareDesignFromProject }, L('研究设计', 'Study design')),
          h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: () => showTasksForProject(projectEditId) }, L('任务看板', 'Task board')))) : null;
      const exportProjectBundle = () => {
        if (!projectEditId) return;
        const stamp = new Date().toISOString().slice(0, 10);
        const linked = Object.fromEntries(linkedProjectGroups.map(group => [group.key, group.items]));
        const counts = Object.fromEntries(linkedProjectGroups.map(group => [group.key, group.items.length]));
        const bundle = { format: 'research-project-bundle-v1', exportedAt: new Date().toISOString(), project: { id: projectEditId, ...projectEdit }, counts, linked };
        const filename = `research-project-${projectEditId}-bundle-${stamp}.json`; const total = linkedProjectGroups.reduce((sum, group) => sum + group.items.length, 0);
        triggerDownload(filename, JSON.stringify(bundle, null, 2) + '\n', 'application/json');
        setProjectBundleInfo({ projectId: projectEditId, filename, total, counts, summary: linkedProjectGroups.map(group => `${group.label}: ${group.items.length}`).join(' · '), exportedAt: bundle.exportedAt, format: 'json' });
        setRecordNotice(L(`已导出项目资料包：${total} 条关联记录。`, `Project bundle exported: ${total} linked records.`));
        showToast(L('已导出项目资料包 JSON。', 'Project bundle JSON exported.'));
      };
      const setDecisionField = (key, value) => setDecisionForm(previous => ({ ...previous, [key]: value }));
      const setFailureField = (key, value) => setFailureForm(previous => ({ ...previous, [key]: value }));
      const refreshLabCollaboration = async () => {
        try {
          const scope = projectEditId ? { projectId: projectEditId } : {};
          const [decisionsResponse, failuresResponse] = await Promise.all([callBridge('lab.decisions', scope), callBridge('lab.failures', scope)]);
          setLabDecisions(Array.isArray(decisionsResponse.decisions) ? decisionsResponse.decisions : []);
          setLabFailures(Array.isArray(failuresResponse.failures) ? failuresResponse.failures : []); setLabCollabStatus('ready');
        } catch (error) { setLabCollabStatus('error'); setLabCollabError(error.message || String(error)); }
      };
      const saveDecisionNow = async () => {
        if (labCollabBusy) return;
        const title = decisionForm.title.trim(); const rationale = decisionForm.rationale.trim();
        if (!title || !rationale) { setLabCollabError(L('决策标题和理由不能为空。', 'Decision title and rationale are required.')); return; }
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const result = await callBridge('lab.decisionAdd', { ...(decisionForm.projectId || projectEditId ? { projectId: decisionForm.projectId || projectEditId } : {}), title, rationale, alternatives: decisionForm.alternativesText.split(/\r?\n/).map(value => value.trim()).filter(Boolean), impact: decisionForm.impact.trim(), decidedBy: decisionForm.decidedBy.trim(), ...(decisionForm.date ? { date: decisionForm.date } : {}) });
          setDecisionForm(previous => ({ ...previous, title: '', rationale: '', alternativesText: '', impact: '', decidedBy: '', date: '' }));
          const message = L(`已记录科研决策：${result.decision?.title || title}`, `Research decision saved: ${result.decision?.title || title}`);
          setLabCollabNotice(message); showToast(message); await refreshLabCollaboration();
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const saveFailureNow = async () => {
        if (labCollabBusy) return;
        const title = failureForm.title.trim();
        if (!title) { setLabCollabError(L('失败教训标题不能为空。', 'Failure lesson title is required.')); return; }
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const result = await callBridge('lab.failureAdd', { ...(failureForm.projectId || projectEditId ? { projectId: failureForm.projectId || projectEditId } : {}), title, whatTried: failureForm.whatTried.trim(), symptom: failureForm.symptom.trim(), cause: failureForm.cause.trim(), resolution: failureForm.resolution.trim(), lesson: failureForm.lesson.trim(), tags: failureForm.tagsText.split(/[,，]/).map(value => value.trim()).filter(Boolean) });
          setFailureForm(previous => ({ ...previous, title: '', whatTried: '', symptom: '', cause: '', resolution: '', lesson: '', tagsText: '' }));
          const message = L(`已记录失败教训：${result.failure?.title || title}`, `Failure lesson saved: ${result.failure?.title || title}`);
          setLabCollabNotice(message); showToast(message); await refreshLabCollaboration();
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const generateHandoffNow = async () => {
        if (labCollabBusy) return;
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const result = await callBridge('lab.handoff', { ...(projectEditId ? { projectId: projectEditId } : {}), ...(handoffTitle.trim() ? { title: handoffTitle.trim() } : {}) });
          setHandoffResult(result);
          const message = L(`科研交接文档已生成：${result.tasks ?? 0} 个任务、${result.decisions ?? 0} 条决策、${result.failures ?? 0} 条失败教训、${result.logs ?? 0} 条日志。`, `Research handoff generated: ${result.tasks ?? 0} tasks, ${result.decisions ?? 0} decisions, ${result.failures ?? 0} failure lessons, ${result.logs ?? 0} logs.`);
          setLabCollabNotice(message); showToast(message);
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const downloadHandoffNow = async () => {
        if (!handoffResult?.handoffFile || labCollabBusy) return;
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const result = await callBridge('lab.exportFile', { path: handoffResult.handoffFile });
          const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const filename = String(handoffResult.handoffFile).split('/').pop() || 'handoff.md';
          triggerDownload(filename, bytes, result.mime || 'text/markdown;charset=utf-8');
          const message = L(`已下载交接文档：${filename}`, `Handoff document downloaded: ${filename}`);
          setLabCollabNotice(message); showToast(message);
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const creditRoleHints = 'conceptualization, data_curation, formal_analysis, funding_acquisition, investigation, methodology, project_administration, resources, software, supervision, validation, visualization, writing_original_draft, writing_review_editing';
      const setContributionField = (key, value) => setContributionForm(previous => ({ ...previous, [key]: value }));
      const refreshContributions = async () => {
        try { const response = await callBridge('lab.contributions', projectEditId ? { projectId: projectEditId } : {}); setContributionList(Array.isArray(response.contributions) ? response.contributions : []); setContributionStatus('ready'); }
        catch (error) { setContributionStatus('error'); setLabCollabError(error.message || String(error)); }
      };
      const loadContributionIntoForm = (record) => {
        setContributionForm({ projectId: record.projectId || '', manuscriptId: record.manuscriptId || '', title: record.title || '', contributorsText: (record.contributors || []).map(person => [person.name || '', (person.roles || []).join(', '), person.affiliation || '', person.notes || ''].join(' | ')).join('\n') });
        setContributionExportResult(null); setLabCollabError(''); setLabCollabNotice(L('已加载贡献矩阵，可修改后保存或导出。', 'Contribution matrix loaded; edit, save or export it.'));
      };
      const saveContributionsNow = async () => {
        if (labCollabBusy) return;
        const projectId = contributionForm.projectId || projectEditId || ''; const manuscriptId = contributionForm.manuscriptId || '';
        if (!projectId && !manuscriptId) { setLabCollabError(L('请选择关联项目或手稿。', 'Choose a linked project or manuscript.')); return; }
        const lines = contributionForm.contributorsText.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        if (!lines.length) { setLabCollabError(L('请至少填写一位贡献者，每行：姓名 | 角色（逗号分隔） | 单位 | 备注。', 'Enter at least one contributor as: name | roles (comma-separated) | affiliation | notes.')); return; }
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const contributors = lines.map((line, index) => {
            const parts = line.split('|').map(value => value.trim());
            if (!parts[0]) throw new Error(L(`第 ${index + 1} 行缺少贡献者姓名。`, `Contributor line ${index + 1} is missing a name.`));
            return { name: parts[0], roles: (parts[1] || '').split(/[,，]/).map(role => role.trim().toLowerCase().replace(/[-\s]+/g, '_')).filter(Boolean), ...(parts[2] ? { affiliation: parts[2] } : {}), ...(parts.slice(3).join(' | ').trim() ? { notes: parts.slice(3).join(' | ').trim() } : {}) };
          });
          const result = await callBridge('lab.contributionsSave', { ...(projectId ? { projectId } : {}), ...(manuscriptId ? { manuscriptId } : {}), title: contributionForm.title.trim(), contributors });
          const message = L(`贡献矩阵已保存：${result.contribution?.title || contributionForm.title || ''}（${contributors.length} 位贡献者）。`, `Contribution matrix saved: ${result.contribution?.title || contributionForm.title || ''} (${contributors.length} contributors).`);
          setContributionForm(previous => ({ ...previous, title: '', contributorsText: '' })); setLabCollabNotice(message); showToast(message); await refreshContributions();
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const exportContributionsNow = async (record) => {
        if (!record || labCollabBusy) return;
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const result = await callBridge('lab.contributionsExport', { ...(record.projectId ? { projectId: record.projectId } : {}), ...(record.manuscriptId ? { manuscriptId: record.manuscriptId } : {}) });
          setContributionExportResult({ ...result, recordTitle: record.title || '' });
          const message = L(`贡献声明已导出：${(result.files || []).length} 个文件。`, `Contribution statement exported: ${(result.files || []).length} file(s).`);
          setLabCollabNotice(message); showToast(message);
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const downloadContributionExportFile = async (file) => {
        if (!file || labCollabBusy) return;
        setLabCollabBusy(true); setLabCollabError(''); setLabCollabNotice('');
        try {
          const result = await callBridge('lab.exportFile', { path: file.path });
          const binary = window.atob(result.base64); const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          const filename = String(file.path || 'contribution-export').split('/').pop();
          triggerDownload(filename, bytes, result.mime || 'text/markdown;charset=utf-8');
          const message = L(`已下载贡献导出文件：${filename}`, `Contribution export downloaded: ${filename}`);
          setLabCollabNotice(message); showToast(message);
        } catch (error) { setLabCollabError(error.message || String(error)); }
        finally { setLabCollabBusy(false); }
      };
      const fillReferenceCheckFromBibliography = () => {
        if (!bibEntries.length) { setReferenceCheckError(L('书目库为空，无法载入参考文献。可先在文献页添加或导入书目。', 'The bibliography is empty; add or import entries on the literature page first.')); return; }
        const lines = bibEntries.slice(0, 20).map(entry => {
          const fields = entry.fields || {};
          const doi = fields.doi ? `doi:${fields.doi}` : '';
          return [fields.author || fields.editor || '', fields.title || entry.key || '', fields.year || fields.date || '', fields.journal || fields.booktitle || fields.publisher || '', doi].filter(Boolean).join('. ');
        }).filter(Boolean);
        setReferenceCheckText(lines.join('\n')); setReferenceCheckError(''); setReferenceCheckNotice(L(`已从书目库载入 ${lines.length} 条参考文献（最多 20 条）。`, `Loaded ${lines.length} references from the bibliography (up to 20).`));
      };
      const runReferenceVerificationNow = async () => {
        if (referenceCheckBusy) return;
        const references = referenceCheckText.split(/\r?\n/).map(value => value.trim()).filter(Boolean);
        if (!references.length) { setReferenceCheckError(L('请输入至少一条参考文献（每行一条）。', 'Enter at least one reference (one per line).')); return; }
        if (references.length > 20) { setReferenceCheckError(L('一次最多核验 20 条参考文献，请拆分后再试。', 'At most 20 references can be verified at once; split the list and retry.')); return; }
        setReferenceCheckBusy(true); setReferenceCheckError(''); setReferenceCheckNotice('');
        try {
          const result = await callBridge('reference.verify', { references });
          setReferenceCheckResult(result);
          const counts = result.counts || {};
          const message = L(`参考文献核验完成：verified ${counts.verified || 0} · needs_review ${counts.needs_review || 0} · not_found ${counts.not_found || 0} · unavailable ${counts.unavailable || 0} · retracted ${counts.retracted || 0}`, `Reference verification finished: verified ${counts.verified || 0} · needs_review ${counts.needs_review || 0} · not_found ${counts.not_found || 0} · unavailable ${counts.unavailable || 0} · retracted ${counts.retracted || 0}`);
          setReferenceCheckNotice(message); showToast(message);
        } catch (error) { setReferenceCheckError(error.message || String(error)); }
        finally { setReferenceCheckBusy(false); }
      };
      const parseSimilaritySources = () => {
        const sources = []; let current = null;
        for (const line of similaritySourcesText.split(/\r?\n/)) {
          const trimmed = line.trim();
          const header = trimmed.match(/^\[(.+)\]$/) || trimmed.match(/^#{1,6}\s+(.+)$/);
          if (header) { current = { label: header[1].trim(), lines: [] }; sources.push(current); continue; }
          if (!current) { current = { label: L('来源', 'Source') + ' 1', lines: [] }; sources.push(current); }
          current.lines.push(line);
        }
        return sources.map((source, index) => ({ id: `source-${index + 1}`, label: source.label || `Source ${index + 1}`, text: source.lines.join('\n').trim() })).filter(source => source.text);
      };
      const runSimilarityCheckNow = async () => {
        if (similarityBusy) return;
        const text = similarityTargetText.trim();
        if (text.length < 20) { setSimilarityError(L('待检查文本至少需要 20 个字符。', 'The text to check needs at least 20 characters.')); return; }
        const sources = parseSimilaritySources();
        if (!sources.length) { setSimilarityError(L('请至少提供一个来源文本块。来源标题格式：[来源名称] 或 # 来源名称。', 'Provide at least one source block. Header format: [Source name] or # Source name.')); return; }
        setSimilarityBusy(true); setSimilarityError(''); setSimilarityNotice('');
        try {
          const report = await callBridge('similarity.check', { text, sources, n: Number(similarityShingleSize) || 6, top: Number(similarityTop) || 10 });
          setSimilarityResult(report);
          const message = L(`本地相似度自查完成：总词面重叠 ${(report.overallOverlap * 100).toFixed(1)}%。`, `Local similarity check finished: ${(report.overallOverlap * 100).toFixed(1)}% overall lexical overlap.`);
          setSimilarityNotice(message); showToast(message);
        } catch (error) { setSimilarityError(error.message || String(error)); }
        finally { setSimilarityBusy(false); }
      };
      const runVenueSearchNow = async () => {
        if (venueSearchBusy) return;
        const query = venueSearchQuery.trim();
        if (query.length < 2) { setVenueSearchError(L('期刊/会议检索词至少需要 2 个字符。', 'Enter a venue query of at least 2 characters.')); return; }
        setVenueSearchBusy(true); setVenueSearchError(''); setVenueSearchNotice('');
        try {
          const result = await callBridge('venue.search', { query, type: venueSearchType, limit: Math.min(20, Math.max(1, Math.round(Number(venueSearchLimit) || 10))) });
          setVenueSearchResult(result);
          const message = L(`期刊/会议检索完成：返回 ${result.count ?? 0} 个候选场所。`, `Venue search finished: ${result.count ?? 0} candidate venues returned.`);
          setVenueSearchNotice(message); showToast(message);
        } catch (error) { setVenueSearchError(error.message || String(error)); }
        finally { setVenueSearchBusy(false); }
      };
      const runSourceReaderNow = async (startOverride) => {
        if (sourceReaderBusy) return;
        const target = sourceReaderTarget.trim();
        if (!target) { setSourceReaderError(L('请输入 DOI、arXiv ID、公共 URL 或本地文档路径。', 'Enter a DOI, arXiv ID, public URL or local document path.')); return; }
        const start = typeof startOverride === 'number' ? Math.max(0, Math.round(startOverride)) : Math.max(0, Math.round(Number(sourceReaderStart) || 0));
        const maxChars = Math.min(50000, Math.max(500, Math.round(Number(sourceReaderMaxChars) || 12000)));
        setSourceReaderBusy(true); setSourceReaderError(''); setSourceReaderNotice('');
        try {
          const result = await callBridge('reading.source', { target, mode: sourceReaderMode, start, maxChars, summary: true });
          setSourceReaderResult(result); setSourceReaderStart(String(result.start ?? start));
          const message = L(`来源已读取：${result.kind || ''}${result.title ? ` · ${result.title}` : ''} · 窗口 ${result.start ?? start}–${result.end ?? ''} / ${result.totalChars ?? '—'}${result.isTruncated ? '（可继续阅读）' : ''}`, `Source read: ${result.kind || ''}${result.title ? ` · ${result.title}` : ''} · window ${result.start ?? start}–${result.end ?? ''} / ${result.totalChars ?? '—'}${result.isTruncated ? ' (more available)' : ''}`);
          setSourceReaderNotice(message); showToast(message);
        } catch (error) { setSourceReaderError(error.message || String(error)); }
        finally { setSourceReaderBusy(false); }
      };
      const exportProjectBundleMarkdown = () => {
        if (!projectEditId) return;
        const stamp = new Date().toISOString().slice(0, 10);
        const lines = [`# ${L('项目资料包', 'Project dossier')} · ${projectEdit.title || projectEditId}`, '', `${L('导出时间', 'Exported')}: ${new Date().toISOString()}`, ''];
        lines.push('## ' + L('项目概览', 'Project overview'), '', `- ${L('状态', 'Status')}: ${projectEdit.status || ''}`, `- ${L('研究问题', 'Research question')}: ${projectEdit.question || '—'}`, `- ${L('描述', 'Description')}: ${projectEdit.description || '—'}`, `- ${L('学科领域', 'Field')}: ${projectEdit.field || '—'}`, `- ${L('目标期刊/会议', 'Target venue')}: ${projectEdit.targetVenue || '—'}`, `- ${L('截止日期', 'Deadline')}: ${projectEdit.deadline || '—'}`, '');
        const summarize = (group, item) => {
          const base = String(item.title || item.text || item.source || item.id || '').replace(/\s+/g, ' ').slice(0, 500);
          if (group.key === 'logs') return `${shortDate(item.createdAt || item.at)} · ${logKindLabel(item.kind || 'note')} · ${base}${item.content ? ` — ${clip(String(item.content).replace(/\s+/g, ' '), 500)}` : ''}`;
          if (group.key === 'claims') return `${claimStatusLabel(item.status || 'open')}${item.confidence !== undefined ? ` · ${item.confidence}/5` : ''} · ${base}${item.notes ? ` — ${clip(String(item.notes), 300)}` : ''}`;
          if (group.key === 'tasks') return `${item.status || 'todo'} · ${base}${item.owner ? ` · ${item.owner}` : ''}${item.due ? ` · ${L('截止', 'due')} ${item.due}` : ''}${item.priority ? ` · ${item.priority}` : ''}`;
          if (group.key === 'experiments') return `${item.status || 'planned'} · ${base}${item.hypothesis ? ` — ${clip(String(item.hypothesis), 300)}` : ''}`;
          if (group.key === 'protocols') return `${progressStatusLabel(item.status || 'draft')} · v${item.version ?? 1} · ${base}${item.objective ? ` — ${clip(String(item.objective), 300)}` : ''}`;
          if (group.key === 'designs') return `${progressStatusLabel(item.status || 'draft')} · ${item.percentComplete ?? 0}% · ${base}${item.designType ? ` · ${item.designType}` : ''}`;
          if (group.key === 'proposals') return `${proposalStatusLabel(item.status || 'draft')} · ${base}${item.funder ? ` · ${item.funder}` : ''}${item.summary ? ` — ${clip(String(item.summary), 300)}` : ''}`;
          if (group.key === 'reproductions') return `${item.status || 'planning'} · ${base}${item.codeUrl ? ` · ${item.codeUrl}` : ''}`;
          if (group.key === 'reports') return `${reportKindLabel(item.kind || 'report')} · ${base}${item.periodLabel ? ` · ${item.periodLabel}` : ''}`;
          if (group.key === 'decisions') return `${item.date || ''}${item.decidedBy ? ` · ${item.decidedBy}` : ''} · ${base}${item.rationale ? ` — ${clip(String(item.rationale).replace(/\s+/g, ' '), 500)}` : ''}`;
          if (group.key === 'failures') return `${base}${item.tags?.length ? ` · ${item.tags.join(', ')}` : ''}${item.lesson ? ` — ${clip(String(item.lesson).replace(/\s+/g, ' '), 500)}` : ''}`;
          if (group.key === 'contributions') return `${base} · ${(item.contributors || []).map(person => `${person.name} [${(person.roles || []).join(', ')}]`).join('; ')}`;
          return base;
        };
        for (const group of linkedProjectGroups) {
          lines.push(`## ${group.label} (${group.items.length})`, '');
          if (!group.items.length) lines.push(`- ${L('无关联记录', 'No linked records')}`);
          else for (const item of group.items) lines.push(`- ${summarize(group, item)}`);
          lines.push('');
        }
        const filename = `research-project-${projectEditId}-dossier-${stamp}.md`;
        triggerDownload(filename, `${lines.join('\n')}\n`, 'text/markdown;charset=utf-8');
        const total = linkedProjectGroups.reduce((sum, group) => sum + group.items.length, 0);
        setProjectBundleInfo({ projectId: projectEditId, filename, total, counts: Object.fromEntries(linkedProjectGroups.map(group => [group.key, group.items.length])), summary: linkedProjectGroups.map(group => `${group.label}: ${group.items.length}`).join(' · '), exportedAt: new Date().toISOString(), format: 'markdown' });
        setRecordNotice(L(`已导出项目资料包 Markdown：${total} 条关联记录。`, `Project dossier Markdown exported: ${total} linked records.`));
        showToast(L('已导出项目资料包 Markdown。', 'Project dossier Markdown exported.'));
      };
      const projectWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('科研项目管理', 'Research project management'), 'aria-busy': recordBusy },
        h('h2', null, L('科研项目管理', 'Research project management')),
        h('p', null, L('新建科研项目并在页面内编辑状态、研究问题、描述、领域、目标期刊/会议与截止日期；项目可被日志、主张、任务、实验、协议、研究设计、申报书、复现项目与报告绑定。', 'Create projects and edit status, question, description, field, target venue and deadline; projects can be linked from logs, claims, tasks, experiments, protocols, study designs, proposals, reproductions and reports.')),
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addProjectFromForm(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('项目标题 *', 'Project title *')), h('input', { type: 'text', value: projectForm.title, maxLength: 300, placeholder: L('例如：科研 Agent 校准验证', 'e.g. Research agent calibration study'), onChange: event => setProjectField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('研究问题', 'Research question')), h('input', { type: 'text', value: projectForm.question, maxLength: 2000, onChange: event => setProjectField('question', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: projectForm.status, onChange: event => setProjectField('status', event.target.value) }, ...projectStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('学科领域', 'Field')), h('input', { type: 'text', value: projectForm.field, maxLength: 200, onChange: event => setProjectField('field', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('目标期刊/会议', 'Target venue')), h('input', { type: 'text', value: projectForm.targetVenue, maxLength: 300, onChange: event => setProjectField('targetVenue', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('截止日期', 'Deadline')), h('input', { type: 'date', value: projectForm.deadline, onChange: event => setProjectField('deadline', event.target.value) })),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('项目描述', 'Description')), h('textarea', { rows: 3, value: projectForm.description, maxLength: 10000, onChange: event => setProjectField('description', event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: recordBusy || projectForm.title.trim().length < 2, onClick: addProjectFromForm }, L('新建项目', 'Create project'))),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('项目排序', 'Sort projects')), h('select', { className: `rs-task-input${projectSortMode !== 'default' ? ' is-active' : ''}`, value: projectSortMode, 'aria-label': L('项目排序', 'Sort projects'), onChange: event => setProjectSortMode(event.target.value) }, h('option', { value: 'default' }, L('默认顺序', 'Default order')), h('option', { value: 'deadline' }, L('截止日期近到远', 'Due soonest')), h('option', { value: 'status' }, L('按项目状态', 'By project status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !visibleProjectList.length, title: L('复制当前排序下的科研项目 Markdown 摘要', 'Copy a Markdown summary of research projects in the current sort order'), onClick: copyProjectList }, L('复制当前列表', 'Copy current list'))),
        visibleProjectList.length ? h('div', { className: 'rs-writing-section-list' }, ...visibleProjectList.map(project => { const deadline = projectDeadlineBadge(project); return h('button', { type: 'button', key: project.id, className: `rs-chip-btn${deadline ? ` rs-deadline-${deadline.tone}` : ''}`, disabled: recordBusy, onClick: () => openProjectEditor(project) }, `${project.title} · ${progressStatusLabel(project.status || 'planning')}${deadline ? ` · ${deadline.label}` : ''}`); })) : null,
        projectEditId ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); saveProjectEdit(); } } },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('项目标题 *', 'Project title *')), h('input', { type: 'text', value: projectEdit.title, maxLength: 300, onChange: event => setProjectEditField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: projectEdit.status, onChange: event => setProjectEditField('status', event.target.value) }, ...projectStatusOptions.map(status => h('option', { key: status, value: status }, progressStatusLabel(status))))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('截止日期', 'Deadline')), h('input', { type: 'date', value: projectEdit.deadline, onChange: event => setProjectEditField('deadline', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('目标期刊/会议', 'Target venue')), h('input', { type: 'text', value: projectEdit.targetVenue, maxLength: 300, onChange: event => setProjectEditField('targetVenue', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('研究问题', 'Research question')), h('textarea', { rows: 2, value: projectEdit.question, maxLength: 2000, onChange: event => setProjectEditField('question', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('项目描述', 'Description')), h('textarea', { rows: 4, value: projectEdit.description, maxLength: 10000, onChange: event => setProjectEditField('description', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: recordBusy, onClick: saveProjectEdit }, L('保存项目修改', 'Save project changes')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: () => { const stamp = new Date().toISOString().slice(0, 10); triggerDownload(`research-project-${projectEditId}-${stamp}.json`, JSON.stringify({ id: projectEditId, exportedAt: new Date().toISOString(), ...projectEdit }, null, 2) + '\n', 'application/json'); showToast(L('已导出科研项目 JSON。', 'Research project JSON exported.')); } }, L('导出项目 JSON', 'Export project JSON')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareReportFromProject }, L('基于项目生成周报', 'Create weekly report from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareProposalFromProject }, L('基于项目创建申报书', 'Create proposal from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareManuscriptFromProject }, L('基于项目创建手稿', 'Create manuscript from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareExperimentFromProject }, L('基于项目创建实验', 'Create experiment from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareProtocolFromProject }, L('基于项目创建协议', 'Create protocol from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareReproductionFromProject }, L('基于项目创建复现', 'Create reproduction from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: prepareDesignFromProject }, L('基于项目创建研究设计', 'Create study design from project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: () => showTasksForProject(projectEditId) }, L('查看该项目任务', 'View tasks for this project')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: exportProjectBundle }, L('导出项目资料包', 'Export project bundle')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !projectEditId, onClick: exportProjectBundleMarkdown }, L('导出资料包 MD', 'Export dossier MD'))),
          linkedProjectSummary) : null);
      const recordQuickWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('科研记录快速录入', 'Quick research records'), 'aria-busy': recordBusy },
        h('h2', null, L('科研记录快速录入', 'Quick research records')),
        h('p', null, L('把日志、主张与证据直接写入当前工作区；这些是后续写作、汇报与证据追溯的真实来源。', 'Write logs, claims and evidence directly to this workspace; they feed later writing, reports and evidence traceability.')),
        recordError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, recordError) : null,
        recordNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, recordNotice) : null,
        h('div', { className: 'rs-record-grid' },
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('新增项目日志', 'New project log')),
            h('p', null, L('记录阅读、决策、实验、会议、失败与结果。', 'Record readings, decisions, experiments, meetings, errors and results.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addProjectLog(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('日志标题 *', 'Log title *')), h('input', { type: 'text', value: logForm.title, maxLength: 300, placeholder: L('今天决定了什么？', 'What was decided today?'), onChange: event => setLogField('title', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('日志类型', 'Log kind')), h('select', { value: logForm.kind, onChange: event => setLogField('kind', event.target.value) }, ...logKindOptions.map(kind => h('option', { key: kind, value: kind }, logKindLabel(kind))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), projectPicker(logForm.projectId, value => setLogField('projectId', value))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('详细内容（可选）', 'Details (optional)')), h('textarea', { rows: 4, value: logForm.content, maxLength: 50000, placeholder: L('背景、依据、下一步…', 'Context, rationale, next step…'), onChange: event => setLogField('content', event.target.value) }))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: recordBusy || !logForm.title.trim(), onClick: addProjectLog }, L('保存日志', 'Save log')))),
          h('article', { className: 'rs-record-card' },
            h('h3', null, editingClaimId ? L('编辑主张与假设', 'Edit claim or hypothesis') : L('新增主张与假设', 'New claim or hypothesis')),
            h('p', null, L('把可检验的陈述写下来，标注支持/争议/反驳与置信度。', 'Write a testable statement with supported/contested/refuted status and confidence.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addProjectClaim(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('主张内容 *', 'Claim text *')), h('textarea', { rows: 4, value: claimForm.text, maxLength: 5000, placeholder: L('例如：增加校准样本会降低预测偏差。', 'e.g. More calibration samples reduce prediction bias.'), onChange: event => setClaimField('text', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: claimForm.status, onChange: event => setClaimField('status', event.target.value) }, ...claimStatusOptions.map(status => h('option', { key: status, value: status }, claimStatusLabel(status))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('置信度 1–5', 'Confidence 1–5')), h('select', { value: String(claimForm.confidence), onChange: event => setClaimField('confidence', Number(event.target.value)) }, ...[1, 2, 3, 4, 5].map(level => h('option', { key: level, value: String(level) }, String(level))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), projectPicker(claimForm.projectId, value => setClaimField('projectId', value))))),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: recordBusy || claimForm.text.trim().length < 4, onClick: addProjectClaim }, editingClaimId ? L('保存主张修改', 'Save claim changes') : L('保存主张', 'Save claim')), editingClaimId ? h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: () => { setEditingClaimId(''); setClaimForm({ text: '', status: 'hypothesis', confidence: 3, projectId: '' }); setRecordError(''); setRecordNotice(''); } }, L('取消编辑', 'Cancel edit')) : null)),
          h('article', { className: 'rs-record-card' },
            h('h3', null, L('新增证据台账', 'New evidence record')),
            h('p', null, L('摘录原文引句、关联本地论文；可勾选本地全文核验并记录支持/矛盾与限制。', 'Quote the source, link a local paper, optionally verify against local text and mark support/contradiction/limitations.')),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addEvidenceRecord(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联本地论文（可选）', 'Linked local paper (optional)')), h('select', { value: evidenceForm.paperId, onChange: event => setEvidenceField('paperId', event.target.value) }, h('option', { value: '' }, L('不关联本地论文', 'No linked local paper')), ...paperList.map(paper => h('option', { key: paper.id, value: paper.id }, paper.title)))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目（可选）', 'Linked project (optional)')), projectPicker(evidenceForm.projectId, value => setEvidenceField('projectId', value))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('关联主张/假设（可选）', 'Linked claim/hypothesis (optional)')), h('select', { value: evidenceForm.claimId, onChange: event => setEvidenceField('claimId', event.target.value) }, h('option', { value: '' }, L('不关联主张', 'No linked claim')), ...claimList.map(claim => h('option', { key: claim.id, value: claim.id }, clip(claim.text || claim.statement || claim.claim || claim.title || claim.id, 160))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('来源（未选论文时必填）', 'Source (required without paper)')), h('input', { type: 'text', value: evidenceForm.source, maxLength: 2000, placeholder: L('论文/数据集/访谈来源', 'Paper, dataset or interview source'), onChange: event => setEvidenceField('source', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('原文引句 *', 'Quote *')), h('textarea', { rows: 4, value: evidenceForm.quote, maxLength: 10000, placeholder: L('粘贴可追溯的原文片段…', 'Paste a traceable quote…'), onChange: event => setEvidenceField('quote', event.target.value) })),
        h('label', { className: 'rs-writing-field' }, h('span', null, L('关系', 'Relation')), h('select', { value: evidenceForm.relation, onChange: event => setEvidenceField('relation', event.target.value) }, ...evidenceRelationOptions.map(relation => h('option', { key: relation, value: relation }, evidenceRelationLabel(relation))))),
        h('label', { className: 'rs-writing-field' }, h('span', null, L('强度', 'Strength')), h('select', { value: evidenceForm.strength, onChange: event => setEvidenceField('strength', event.target.value) }, ...evidenceStrengthOptions.map(strength => h('option', { key: strength, value: strength }, evidenceStrengthLabel(strength))))),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('限制（可选）', 'Limitations (optional)')), h('textarea', { rows: 3, value: evidenceForm.limitations, maxLength: 5000, placeholder: L('样本、外推性、偏倚…', 'Sample, transferability, bias…'), onChange: event => setEvidenceField('limitations', event.target.value) }))),
            h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); addEvidenceRecord(); } } },
              h('label', { className: 'rs-writing-field' }, h('span', null, L('定位（可选）', 'Locator (optional)')), h('input', { type: 'text', value: evidenceForm.locator, maxLength: 500, placeholder: L('章节、段落、表 1 等', 'Section, paragraph, Table 1, etc.'), onChange: event => setEvidenceField('locator', event.target.value) })),
              h('label', { className: 'rs-writing-field' }, h('span', null, L('页码（可选）', 'Page (optional)')), h('input', { type: 'number', min: 0, step: 1, value: evidenceForm.page, onChange: event => setEvidenceField('page', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('标签（逗号分隔）', 'Tags (comma separated)')), h('input', { type: 'text', value: evidenceForm.tags, maxLength: 3000, onChange: event => setEvidenceField('tags', event.target.value) })),
              h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('textarea', { rows: 2, value: evidenceForm.notes, maxLength: 10000, onChange: event => setEvidenceField('notes', event.target.value) }))),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: evidenceForm.aiDistilled, onChange: event => setEvidenceField('aiDistilled', event.target.checked) }), L('这是 AI 蒸馏/转述引句（保存前请核对原文）', 'This is an AI-distilled/paraphrased quote (check the source before saving)')),
            h('label', { className: 'rs-discover-option' }, h('input', { type: 'checkbox', checked: evidenceForm.verify, onChange: event => setEvidenceField('verify', event.target.checked) }), L('保存后与本地论文全文核验（需有全文索引）', 'Verify against local paper full text on save (needs full-text index)')),
            h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: recordBusy || !evidenceForm.quote.trim() || (!evidenceForm.source.trim() && !evidenceForm.paperId), onClick: addEvidenceRecord }, editingEvidenceId ? L('保存证据修改', 'Save evidence changes') : L('保存证据', 'Save evidence')), editingEvidenceId ? h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy, onClick: () => { setEditingEvidenceId(''); setEvidenceForm({ paperId: '', source: '', quote: '', relation: 'supports', strength: 'moderate', limitations: '', verify: true, claimId: '', projectId: '', locator: '', page: '', aiDistilled: false, tags: '', notes: '' }); setRecordError(''); setRecordNotice(''); } }, L('取消编辑', 'Cancel edit')) : null)));
      const labCollaborationWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('科研决策与失败教训', 'Research decisions & failure lessons'), 'aria-busy': labCollabBusy },
        h('h2', null, L('科研决策与失败教训', 'Research decisions & failure lessons')),
        h('p', null, L('记录科研过程中的关键决策与失败教训：保留备选方案、影响、症状、原因、解决方式和经验教训，供交接、复盘与再分析使用。', 'Record key research decisions and failure lessons: alternatives, impact, symptoms, causes, resolution and lessons for handoffs, retrospectives and re-analysis.')),
        labCollabStatus === 'loading' ? h('div', { className: 'rs-module-hint' }, L('正在读取科研决策与失败教训…', 'Loading research decisions and failure lessons…')) : null,
        labCollabError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, labCollabError) : null,
        labCollabNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, labCollabNotice) : null,
        h('div', { className: 'rs-writing-check' }, `${L('当前范围', 'Current scope')}: ${projectEditId ? (projectEdit.title || projectEditId) : L('全部项目', 'All projects')} · ${L('决策', 'Decisions')} ${labDecisions.length} · ${L('失败教训', 'Failure lessons')} ${labFailures.length}`),
        h('div', { className: 'rs-writing-checks' },
          h('strong', null, L('科研决策记录', 'Research decision records')),
          h('div', { className: 'rs-writing-form-grid' },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目（默认当前项目）', 'Linked project (defaults to current)')), projectPicker(decisionForm.projectId || projectEditId || '', value => setDecisionField('projectId', value))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('决策标题 *', 'Decision title *')), h('input', { type: 'text', value: decisionForm.title, maxLength: 500, onChange: event => setDecisionField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('决策日期', 'Decision date')), h('input', { type: 'date', value: decisionForm.date, onChange: event => setDecisionField('date', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('决策人/角色', 'Decided by')), h('input', { type: 'text', value: decisionForm.decidedBy, maxLength: 500, onChange: event => setDecisionField('decidedBy', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('决策理由 *', 'Rationale *')), h('textarea', { rows: 2, value: decisionForm.rationale, maxLength: 20000, onChange: event => setDecisionField('rationale', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('备选方案（每行一个）', 'Alternatives (one per line)')), h('textarea', { rows: 2, value: decisionForm.alternativesText, onChange: event => setDecisionField('alternativesText', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('决策影响', 'Impact')), h('textarea', { rows: 2, value: decisionForm.impact, maxLength: 10000, onChange: event => setDecisionField('impact', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: labCollabBusy || !decisionForm.title.trim() || !decisionForm.rationale.trim(), onClick: saveDecisionNow }, L('保存科研决策', 'Save research decision'))),
          labDecisions.length ? h('div', { className: 'rs-lab-decisions-list' }, ...labDecisions.map(item => h('div', { key: `lab-decision-${item.id}`, className: 'rs-writing-check' }, `${item.title} · ${item.date || ''}${item.decidedBy ? ` · ${item.decidedBy}` : ''}${item.rationale ? ` — ${clip(item.rationale, 300)}` : ''}${item.alternatives?.length ? ` · ${L('备选', 'alternatives')}: ${item.alternatives.join('; ')}` : ''}${item.impact ? ` · ${L('影响', 'impact')}: ${clip(item.impact, 200)}` : ''}`))) : h('div', { className: 'rs-module-hint' }, L('当前范围没有决策记录。', 'No decision records in this scope.'))),
        h('div', { className: 'rs-writing-checks' },
          h('strong', null, L('失败教训记录', 'Failure lesson records')),
          h('div', { className: 'rs-writing-form-grid' },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目（默认当前项目）', 'Linked project (defaults to current)')), projectPicker(failureForm.projectId || projectEditId || '', value => setFailureField('projectId', value))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('失败教训标题 *', 'Failure lesson title *')), h('input', { type: 'text', value: failureForm.title, maxLength: 500, onChange: event => setFailureField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('标签（逗号分隔）', 'Tags (comma-separated)')), h('input', { type: 'text', value: failureForm.tagsText, onChange: event => setFailureField('tagsText', event.target.value) })),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('尝试了什么', 'What was tried')), h('textarea', { rows: 2, value: failureForm.whatTried, maxLength: 20000, onChange: event => setFailureField('whatTried', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('症状/现象', 'Symptom')), h('textarea', { rows: 2, value: failureForm.symptom, maxLength: 10000, onChange: event => setFailureField('symptom', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('原因', 'Cause')), h('textarea', { rows: 2, value: failureForm.cause, maxLength: 10000, onChange: event => setFailureField('cause', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('解决方式', 'Resolution')), h('textarea', { rows: 2, value: failureForm.resolution, maxLength: 10000, onChange: event => setFailureField('resolution', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('经验教训', 'Lesson')), h('textarea', { rows: 2, value: failureForm.lesson, maxLength: 10000, onChange: event => setFailureField('lesson', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: labCollabBusy || !failureForm.title.trim(), onClick: saveFailureNow }, L('保存失败教训', 'Save failure lesson'))),
          labFailures.length ? h('div', { className: 'rs-lab-failures-list' }, ...labFailures.map(item => h('div', { key: `lab-failure-${item.id}`, className: 'rs-writing-check' }, `${item.title}${item.tags?.length ? ` · ${item.tags.join(', ')}` : ''}${item.whatTried ? ` — ${L('尝试', 'tried')}: ${clip(item.whatTried, 200)}` : ''}${item.symptom ? ` · ${L('症状', 'symptom')}: ${clip(item.symptom, 150)}` : ''}${item.cause ? ` · ${L('原因', 'cause')}: ${clip(item.cause, 150)}` : ''}${item.resolution ? ` · ${L('解决', 'resolution')}: ${clip(item.resolution, 150)}` : ''}${item.lesson ? ` · ${L('教训', 'lesson')}: ${clip(item.lesson, 200)}` : ''}`))) : h('div', { className: 'rs-module-hint' }, L('当前范围没有失败教训记录。', 'No failure lesson records in this scope.'))));
      const researchHandoffWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('科研交接文档', 'Research handoff document'), 'aria-busy': labCollabBusy },
        h('h2', null, L('科研交接文档', 'Research handoff document')),
        h('p', null, L('按当前项目（未选项目时为全工作区）生成 Markdown 交接文档，汇总项目背景、未完成/完成/阻塞任务、决策、失败教训与最近日志，并提醒接手前核对未记录的上下文。', 'Generate a Markdown handoff for the current project (or whole workspace when none selected) with project context, open/completed/blocked tasks, decisions, failure lessons and recent logs; verify context that was never recorded before continuing.')),
        h('div', { className: 'rs-writing-check' }, `${L('生成范围', 'Scope')}: ${projectEditId ? (projectEdit.title || projectEditId) : L('全部项目', 'All projects')}`),
        h('div', { className: 'rs-writing-form-grid' }, h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('交接文档标题（可选）', 'Handoff title (optional)')), h('input', { type: 'text', value: handoffTitle, maxLength: 500, onChange: event => setHandoffTitle(event.target.value), placeholder: L('例如：项目交接与下一步', 'e.g. Project handoff and next steps') }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: labCollabBusy, onClick: generateHandoffNow }, labCollabBusy ? L('生成中…', 'Generating…') : (projectEditId ? L('生成当前项目交接', 'Generate project handoff') : L('生成全工作区交接', 'Generate workspace handoff')))),
        handoffResult ? h('div', { className: 'rs-writing-checks' },
          h('strong', null, L('交接文档已生成', 'Handoff generated')),
          h('div', { className: 'rs-writing-check' }, `${L('任务', 'Tasks')}: ${handoffResult.tasks ?? 0} · ${L('未完成', 'open')}: ${handoffResult.openTasks ?? 0} · ${L('决策', 'decisions')}: ${handoffResult.decisions ?? 0} · ${L('失败教训', 'failure lessons')}: ${handoffResult.failures ?? 0} · ${L('日志', 'logs')}: ${handoffResult.logs ?? 0}`),
          handoffResult.handoffFile ? h('div', { className: 'rs-writing-check' }, `${L('文件', 'File')}: ${handoffResult.handoffFile}`) : null,
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: labCollabBusy || !handoffResult.handoffFile, onClick: downloadHandoffNow }, L('下载交接文档', 'Download handoff')))) : h('div', { className: 'rs-module-hint' }, L('尚未生成交接文档。可选择项目后生成。', 'No handoff generated yet. Select a scope and generate one.')));
      const contributionsWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('CRediT 贡献矩阵', 'CRediT contribution matrix'), 'aria-busy': labCollabBusy },
        h('h2', null, L('CRediT 贡献矩阵', 'CRediT contribution matrix')),
        h('p', null, L('按项目或手稿维护作者贡献角色（CRediT），每位贡献者一行：姓名 | 角色（逗号分隔） | 单位 | 备注。可保存、加载已有矩阵并导出作者贡献声明。', 'Maintain author contribution roles (CRediT) by project or manuscript. One contributor per line: name | roles (comma-separated) | affiliation | notes. Save, load existing matrices and export author contribution statements.')),
        contributionStatus === 'loading' ? h('div', { className: 'rs-module-hint' }, L('正在读取贡献矩阵…', 'Loading contribution matrices…')) : null,
        labCollabError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, labCollabError) : null,
        labCollabNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, labCollabNotice) : null,
        h('div', { className: 'rs-writing-form-grid' },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('矩阵标题（可选）', 'Matrix title (optional)')), h('input', { type: 'text', value: contributionForm.title, maxLength: 700, onChange: event => setContributionField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目（可选）', 'Linked project (optional)')), projectPicker(contributionForm.projectId || projectEditId || '', value => setContributionField('projectId', value))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联手稿（可选）', 'Linked manuscript (optional)')), h('select', { value: contributionForm.manuscriptId, onChange: event => setContributionField('manuscriptId', event.target.value) }, h('option', { value: '' }, L('不关联手稿', 'No manuscript')), ...rawManuscriptList.map(item => h('option', { key: item.id, value: item.id }, item.title || item.id)))),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('贡献者（每行：姓名 | 角色 | 单位 | 备注）', 'Contributors (one per line: name | roles | affiliation | notes)')), h('textarea', { rows: 5, value: contributionForm.contributorsText, onChange: event => setContributionField('contributorsText', event.target.value), placeholder: '张三 | conceptualization, writing_original_draft | 某大学 | 主要设计\n李四 | formal_analysis, data_curation | 某研究所' })),
          h('div', { className: 'rs-module-hint rs-writing-field-wide' }, `${L('可用 CRediT 角色', 'Available CRediT roles')}: ${creditRoleHints}`)),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: labCollabBusy || !contributionForm.contributorsText.trim(), onClick: saveContributionsNow }, L('保存贡献矩阵', 'Save contribution matrix'))),
        h('div', { className: 'rs-writing-checks' },
          h('strong', null, `${L('当前范围贡献矩阵', 'Contribution matrices in scope')}: ${contributionList.length}`),
          contributionList.length ? h('div', { className: 'rs-contribution-list' }, ...contributionList.map(record => h('div', { key: `contribution-${record.id}`, className: 'rs-writing-check' },
            h('span', null, `${record.title || L('未命名贡献矩阵', 'Untitled contribution matrix')} · ${record.projectId ? `${L('项目', 'project')}: ${record.projectId}` : ''}${record.projectId && record.manuscriptId ? ' · ' : ''}${record.manuscriptId ? `${L('手稿', 'manuscript')}: ${record.manuscriptId}` : ''} · ${(record.contributors || []).map(person => `${person.name} [${(person.roles || []).join(', ')}]`).join('; ')}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: labCollabBusy, onClick: () => loadContributionIntoForm(record) }, L('加载', 'Load')),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: labCollabBusy, onClick: () => exportContributionsNow(record) }, L('导出贡献声明', 'Export statement'))))) : (contributionStatus === 'ready' ? h('div', { className: 'rs-module-hint' }, L('当前范围还没有贡献矩阵。填写贡献者后保存。', 'No contribution matrices in this scope yet. Add contributors and save.')) : null)),
        contributionExportResult ? h('div', { className: 'rs-writing-checks' },
          h('strong', null, `${L('贡献声明已导出', 'Contribution statement exported')}${contributionExportResult.recordTitle ? `: ${contributionExportResult.recordTitle}` : ''}`),
          (contributionExportResult.files || []).map(file => h('div', { key: `contribution-export-${file.path}`, className: 'rs-writing-check' },
            h('span', null, `${file.path}${file.format ? ` · ${file.format}` : ''}`),
            h('button', { type: 'button', className: 'rs-chip-btn', disabled: labCollabBusy, onClick: () => downloadContributionExportFile(file) }, L('下载', 'Download'))))) : null);
      const projectsView = areaPage(L('项目与证据', 'Projects & evidence'), L('项目、日志、主张、证据、实验和协作任务——这是科研的长期记忆，不是另一个文献列表。', 'Projects, logs, claims, evidence, experiments and lab tasks — the long-term memory of the work, not another paper list.'),
        [[L('项目', 'Projects'), projectList.length], [L('日志', 'Logs'), logList.length], [L('主张', 'Claims'), claimList.length], [L('证据', 'Evidence'), evidenceList.length], [L('Idea', 'Ideas'), ideaList.length], [L('任务', 'Tasks'), taskList.length]],
        [projectModule, logModule, claimModule, evidenceModule], null, h(React.Fragment, null, projectWorkbench, recordQuickWorkbench, knowledgeWorkbench, ideaBoard, taskBoard, bulkStatusPanel(['project']), labCollaborationWorkbench, researchHandoffWorkbench, contributionsWorkbench));
      const communicationProposalModule = proposalModule;
      const reportModule = moduleCard('reports', L('报告与提纲', 'Reports & outlines'), visibleReportList.length, entityList(visibleReportList, (item, index) => entity(`report-${item.id || index}`, item.title, `${reportKindLabel(item.kind || 'report')} · ${shortDate(item.createdAt)} · ${item.markdownFile || ''}`, null, h('div', { className: 'rs-entity-actions' }, h('button', { type: 'button', className: 'rs-chip-btn', disabled: writingAuxBusy || !item.id, onClick: () => openReportDetail(item.id) }, L('查看内容', 'View content'))), `rs-report-card rs-report-${String(item.kind || 'report').replace(/[^a-z_]/gi, '').toLowerCase() || 'report'}`), L('还没有报告。可使用本页“从本地记录生成报告”表单生成周报、组会、海报、幻灯片或答辩提纲，或在对话里用 research_report generate。', 'No reports yet. Use the “Generate report from local records” form on this page for weekly, group_meeting, poster, slides or defense outlines, or use research_report generate in the conversation.')));
      const proposalTypeOptions = ['grant', 'project', 'thesis', 'other'];
      const proposalStatusOptions = ['idea', 'draft', 'internal_review', 'submitted', 'funded', 'rejected', 'archived'];
      const reportKindOptions = ['weekly', 'group_meeting', 'poster', 'slides', 'defense'];
      const proposalQuickWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('申报书快速创建', 'Quick proposal entry'), 'aria-busy': writingAuxBusy },
        h('h2', null, L('新建申报书草稿', 'New proposal draft')),
        h('p', null, L('按申报模板建立草稿与默认章节，后续在工具/草稿中补全内容与预检。', 'Create a proposal draft with default sections; fill sections and run preflight later.')),
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); createProposalFromForm(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('申报书标题 *', 'Proposal title *')), h('input', { type: 'text', value: proposalForm.title, maxLength: 500, placeholder: L('例如：可校准科研 Agent 的验证研究', 'e.g. Validating a calibratable research agent'), onChange: event => setProposalField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('申报类型', 'Proposal type')), h('select', { value: proposalForm.type, onChange: event => setProposalField('type', event.target.value) }, ...proposalTypeOptions.map(type => h('option', { key: type, value: type }, proposalTypeLabel(type))))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: proposalForm.status, onChange: event => setProposalField('status', event.target.value) }, ...proposalStatusOptions.map(status => h('option', { key: status, value: status }, proposalStatusLabel(status))))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('资助方（可选）', 'Funder (optional)')), h('input', { type: 'text', value: proposalForm.funder, maxLength: 500, onChange: event => setProposalField('funder', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('截止日期', 'Deadline')), h('input', { type: 'date', value: proposalForm.deadline, onChange: event => setProposalField('deadline', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联科研项目（可选）', 'Linked research project (optional)')), projectPicker(proposalForm.projectId, value => setProposalField('projectId', value))),
          h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('摘要（可选）', 'Summary (optional)')), h('textarea', { rows: 3, value: proposalForm.summary, maxLength: 20000, onChange: event => setProposalField('summary', event.target.value) }))),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy || !proposalForm.title.trim(), onClick: createProposalFromForm }, L('创建申报书', 'Create proposal'))));
      const proposalEditorWorkbench = visibleProposalList.length ? h('section', { className: 'rs-writing-workbench', 'aria-label': L('申报书编辑器', 'Proposal editor'), 'aria-busy': writingAuxBusy },
        h('h2', null, L('申报书编辑器', 'Proposal editor')),
        h('p', null, L('选择申报书后编辑元数据、逐章写作、运行预检并导出 Markdown/DOCX；所有修改写回本地工作区。', 'Choose a proposal to edit metadata, write sections, preflight and export Markdown/DOCX; all changes persist locally.')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('申报书排序', 'Sort proposals')), h('select', { className: `rs-task-input${proposalSortMode !== 'default' ? ' is-active' : ''}`, value: proposalSortMode, 'aria-label': L('申报书排序', 'Sort proposals'), onChange: event => setProposalSortMode(event.target.value) }, h('option', { value: 'default' }, L('默认顺序', 'Default order')), h('option', { value: 'deadline' }, L('截止日期近到远', 'Due soonest')), h('option', { value: 'status' }, L('按申报状态', 'By status')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')))), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !visibleProposalList.length, title: L('复制当前排序下的申报书列表 Markdown 摘要', 'Copy a Markdown summary of proposals in the current sort order'), onClick: copyProposalList }, L('复制当前列表', 'Copy current list'))),
        h('div', { className: 'rs-writing-section-list' }, ...visibleProposalList.map(item => h('button', { type: 'button', key: item.id, className: 'rs-chip-btn', disabled: writingAuxBusy, onClick: () => openProposalDetail(item.id) }, `${item.title} · ${proposalStatusLabel(item.status || 'draft')}`))),
        proposalDetail ? h(React.Fragment, null,
          h('div', { className: 'rs-writing-form-grid' },
            h('label', { className: 'rs-writing-field' }, h('span', null, L('申报书标题 *', 'Proposal title *')), h('input', { type: 'text', value: proposalMeta.title, maxLength: 500, onChange: event => setProposalMetaField('title', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('资助方', 'Funder')), h('input', { type: 'text', value: proposalMeta.funder, maxLength: 500, onChange: event => setProposalMetaField('funder', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('关联科研项目', 'Linked research project')), projectPicker(proposalMeta.projectId, value => setProposalMetaField('projectId', value))),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('截止日期', 'Deadline')), h('input', { type: 'date', value: proposalMeta.deadline, onChange: event => setProposalMetaField('deadline', event.target.value) })),
            h('label', { className: 'rs-writing-field' }, h('span', null, L('状态', 'Status')), h('select', { value: proposalMeta.status, onChange: event => setProposalMetaField('status', event.target.value) }, ...proposalStatusOptions.map(status => h('option', { key: status, value: status }, proposalStatusLabel(status))))),
            h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('摘要', 'Summary')), h('textarea', { rows: 3, value: proposalMeta.summary, maxLength: 50000, onChange: event => setProposalMetaField('summary', event.target.value) }))),
          h('div', { className: 'rs-writing-actions' },
            h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy, onClick: saveProposalMeta }, L('保存申报书元数据', 'Save proposal metadata')),
            h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: checkProposal }, L('预检申报书', 'Preflight proposal')),
            h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !proposalPreflight, onClick: async () => { if (!proposalPreflight) return; const header = `${L('预检', 'Preflight')}: ${proposalPreflight.ready ? L('通过', 'passed') : L('有错误', 'errors')} · ${proposalPreflight.issueCount} ${L('条', 'issues')} · ${proposalPreflight.wordCount ?? 0} ${L('词', 'words')}`; const details = (proposalPreflight.checks || []).map(check => `${check.severity === 'error' ? '✖' : '⚠'} ${check.message}`); const text = [header, ...details].join('\n'); try { const copied = await copyTextOrDownload(text, 'proposal-preflight.txt', 'text/plain;charset=utf-8'); const message = copied ? L('已复制申报书预检摘要。', 'Proposal preflight summary copied.') : L('已下载 proposal-preflight.txt。', 'Downloaded proposal-preflight.txt.'); setWritingAuxNotice(message); showToast(message); } catch (error) { setWritingAuxError(error?.message || String(error)); } } }, L('复制预检摘要', 'Copy preflight')),
            h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => exportProposalFromEditor('markdown') }, L('导出 Markdown', 'Export Markdown')),
            h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => exportProposalFromEditor('docx') }, L('导出 DOCX', 'Export DOCX'))),
          proposalExportFiles.length ? h('div', { className: 'rs-writing-actions' }, h('span', { className: 'rs-pane-kicker' }, L('最近导出文件', 'Recent export files')), ...proposalExportFiles.map((file, index) => h('span', { key: `proposal-export-file-${index}`, className: 'rs-writing-check' }, `${String(file.path || '').split('/').pop()} `, h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => downloadProposalExportFile(file) }, L('下载', 'Download'))))) : null,
        proposalPreflight ? h('div', { className: `rs-writing-checks rs-preflight-result ${proposalPreflight.ready ? 'is-ready' : 'is-blocked'}`, role: 'status' },
            h('div', { className: 'rs-writing-check' }, `${L('预检', 'Preflight')}: ${proposalPreflight.ready ? L('通过', 'passed') : L('有错误', 'errors')} · ${proposalPreflight.issueCount} ${L('条', 'issues')} · ${proposalPreflight.wordCount ?? 0} ${L('词', 'words')}`),
            ...((proposalPreflight.checks || []).length ? proposalPreflight.checks.slice(0, 30).map((check, index) => h('div', { className: `rs-writing-check${check.severity === 'error' ? ' is-error' : ''}`, key: `prop-check-${index}` }, `${check.severity === 'error' ? '✖' : '⚠'} ${check.message}`)) : [h('div', { className: 'rs-writing-check', key: 'prop-check-empty' }, L('预检未发现问题。', 'No preflight issues.'))])) : null,
          h('div', { className: 'rs-writing-editor-grid' },
            h('div', null,
              h('div', { className: 'rs-writing-actions' }, h('strong', null, L('章节编辑器', 'Section editor')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: startNewProposalSection }, L('＋ 新建章节', '＋ New section'))),
              h('div', { className: 'rs-writing-form-grid' },
                h('label', { className: 'rs-writing-field' }, h('span', null, L('章节标题 *', 'Section title *')), h('input', { type: 'text', value: proposalSectionTitle, maxLength: 500, onChange: event => setProposalSectionTitle(event.target.value) })),
                h('label', { className: 'rs-writing-field rs-writing-field-wide' }, h('span', null, L('章节内容', 'Section content')), h('textarea', { className: 'rs-writing-content', rows: 12, value: proposalSectionContent, maxLength: 100000, onChange: event => setProposalSectionContent(event.target.value) }))),
              h('div', { className: 'rs-writing-actions' },
                h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy, onClick: saveProposalSection }, L('保存章节', 'Save section')),
                h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !proposalSectionContent.trim(), onClick: async () => { const title = proposalSectionTitle.trim(); const text = `${title ? `## ${title}\n\n` : ''}${proposalSectionContent}`; try { const copied = await copyTextOrDownload(text, 'proposal-section.md', 'text/markdown;charset=utf-8'); const message = copied ? L('已复制申报书章节 Markdown。', 'Proposal section Markdown copied.') : L('已下载 proposal-section.md。', 'Downloaded proposal-section.md.'); setWritingAuxNotice(message); showToast(message); } catch (error) { setWritingAuxError(error?.message || String(error)); } } }, L('复制章节', 'Copy section')),
                proposalSectionId ? h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: deleteProposalSectionNow }, L('删除当前章节', 'Delete current section')) : null)),
            h('div', { className: 'rs-writing-outline' },
              h('strong', null, L('章节大纲', 'Sections')),
              ...(proposalDetail.sections || []).map(section => h('button', { type: 'button', className: 'rs-chip-btn', key: section.id, disabled: writingAuxBusy, onClick: () => editProposalSection(section) }, section.title))))) : h('div', { className: 'rs-module-hint' }, L('选择上方申报书开始编辑。', 'Choose a proposal above to start editing.'))) : null;
      const reportQuickWorkbench = h('section', { className: 'rs-writing-workbench', 'aria-label': L('报告快速生成', 'Quick report generation'), 'aria-busy': writingAuxBusy },
        h('h2', null, L('从本地记录生成报告', 'Generate report from local records')),
        h('p', null, L('周报/组会/海报/幻灯片/答辩提纲从当前工作区真实项目、日志、实验、复现、手稿汇总生成 Markdown；可填写 highlights、下一步和备注。', 'Weekly/group/poster/slides/defense Markdown is generated from real workspace projects, logs, experiments, reproductions and manuscripts; add highlights, next steps and notes.')),
        h('div', { className: 'rs-writing-actions' }, h('label', { className: 'rs-writing-field' }, h('span', null, L('报告排序', 'Sort reports')), h('select', { className: `rs-task-input${reportSortMode !== 'default' ? ' is-active' : ''}`, value: reportSortMode, 'aria-label': L('报告排序', 'Sort reports'), onChange: event => setReportSortMode(event.target.value) }, h('option', { value: 'default' }, L('最近创建', 'Recently created')), h('option', { value: 'title' }, L('标题 A–Z', 'Title A–Z')), h('option', { value: 'kind' }, L('按报告类型', 'By report kind')))), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy || !visibleReportList.length, title: L('复制当前排序下的报告列表 Markdown 摘要', 'Copy a Markdown summary of reports in the current sort order'), onClick: copyReportList }, L('复制当前列表', 'Copy current list'))),
        h('div', { className: 'rs-writing-form-grid', onKeyDown: event => { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); generateReportFromForm(); } } },
          h('label', { className: 'rs-writing-field' }, h('span', null, L('报告类型', 'Report kind')), h('select', { value: reportForm.kind, onChange: event => setReportField('kind', event.target.value) }, ...reportKindOptions.map(kind => h('option', { key: kind, value: kind }, reportKindLabel(kind))))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('标题（可选）', 'Title (optional)')), h('input', { type: 'text', value: reportForm.title, maxLength: 500, placeholder: L('自定义标题或留空自动生成', 'Custom title or leave empty'), onChange: event => setReportField('title', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('关联项目', 'Linked project')), dataProjectPicker(reportForm.projectId, value => setReportField('projectId', value))),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('周期（天）', 'Period (days)')), h('input', { type: 'number', min: 1, max: 3650, value: reportForm.days, onChange: event => setReportField('days', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('亮点（每行一条）', 'Highlights (one per line)')), h('textarea', { rows: 3, value: reportForm.highlights, maxLength: 20000, onChange: event => setReportField('highlights', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('下一步（每行一条）', 'Next steps (one per line)')), h('textarea', { rows: 3, value: reportForm.nextSteps, maxLength: 20000, onChange: event => setReportField('nextSteps', event.target.value) })),
          h('label', { className: 'rs-writing-field' }, h('span', null, L('备注（可选）', 'Notes (optional)')), h('textarea', { rows: 3, value: reportForm.notes, maxLength: 20000, onChange: event => setReportField('notes', event.target.value) }))),
        h('div', { className: 'rs-writing-actions rs-report-actions' }, h('span', { className: 'rs-pane-kicker' }, L('模板', 'Templates')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => applyReportTemplate('weekly') }, L('周报', 'Weekly')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => applyReportTemplate('group_meeting') }, L('组会', 'Group meeting')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => applyReportTemplate('poster') }, L('海报', 'Poster')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => applyReportTemplate('slides') }, L('幻灯片', 'Slides')), h('button', { type: 'button', className: 'rs-btn', disabled: writingAuxBusy, onClick: () => applyReportTemplate('defense') }, L('答辩', 'Defense')), h('button', { type: 'button', className: 'rs-btn rs-btn-primary', disabled: writingAuxBusy, onClick: generateReportFromForm }, L('生成报告 Markdown', 'Generate report Markdown'))));
      const reportDetailWorkbench = reportDetail ? h('section', { className: `rs-writing-workbench rs-report-detail rs-report-${String(reportDetail.report?.kind || 'weekly').replace(/[^a-z_]/gi, '').toLowerCase() || 'weekly'}`, 'aria-label': L('报告内容', 'Report content') },
        h('h2', null, reportDetail.report?.title || L('报告内容', 'Report content')),
        h('p', null, `${reportKindLabel(reportDetail.report?.kind || 'report')} · ${reportDetail.report?.markdownFile || ''}`),
        h('pre', { className: 'rs-writing-report-content' }, reportDetail.content || L('无法读取报告内容。', 'Could not read report content.')),
        h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: !reportDetail.content, onClick: async () => { const text = reportDetail.content || ''; if (!text) return; try { const filename = String(reportDetail.report?.markdownFile || 'report.md').split('/').pop(); const copied = await copyTextOrDownload(text, filename, 'text/markdown;charset=utf-8'); const message = copied ? L('已复制报告 Markdown。', 'Report Markdown copied.') : L(`已下载 ${filename}。`, `Downloaded ${filename}.`); setWritingAuxNotice(message); showToast(message); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制 Markdown', 'Copy Markdown')), h('button', { type: 'button', className: 'rs-btn', disabled: !reportDetail.content, onClick: () => { const filename = String(reportDetail.report?.markdownFile || 'report.md').split('/').pop(); triggerDownload(filename, reportDetail.content, 'text/markdown;charset=utf-8'); showToast(L('已下载报告 Markdown。', 'Report Markdown downloaded.')); } }, L('下载 Markdown', 'Download Markdown')))) : null;
      const communicationWorkbenchBundle = h(React.Fragment, null,
        writingAuxError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, writingAuxError) : null,
        writingAuxNotice ? h('div', { className: 'rs-task-message rs-task-success', role: 'status' }, writingAuxNotice) : null,
        proposalQuickWorkbench, proposalEditorWorkbench, reportQuickWorkbench, reportDetailWorkbench);
      const communicationView = areaPage(L('汇报与申报', 'Talks & proposals'), L('周报、组会、幻灯片、答辩提纲与申报书草稿都在这里；从本地项目、实验和手稿生成，再人工核对。', 'Weekly reports, group meeting, slides, defense outlines and proposal drafts — generated from local records, then checked by a human.'),
        [[L('申报书', 'Proposals'), proposalList.length], [L('报告/提纲', 'Reports/outlines'), reportList.length], [L('手稿', 'Manuscripts'), manuscriptList.length]],
        [communicationProposalModule, reportModule, manuscriptModule], null, communicationWorkbenchBundle);
      const evidenceExportActions = h('div', { className: 'rs-writing-actions' }, h('span', { className: 'rs-pane-kicker' }, L('证据审计导出', 'Evidence audit export')), h('button', { type: 'button', className: 'rs-btn', disabled: recordBusy || !evidenceList.some(item => !item.verified && item.paperId), onClick: verifyUnverifiedEvidence }, L('批量核验未核验证据', 'Verify unverified evidence')), ...['markdown', 'json', 'csv'].map(format => h('button', { type: 'button', key: `evidence-export-${format}`, className: 'rs-btn', disabled: bridgeBusy || !evidenceList.length, onClick: () => exportEvidenceLedger(format) }, format === 'markdown' ? 'Markdown' : format.toUpperCase())));
      const integrityView = areaPage(L('科研规范', 'Research integrity'), L('证据要能回到原文：这里显示每条证据的引句、来源、支持/矛盾关系、强度、本地核验与 AI 蒸馏标记及限制。', 'Evidence must lead back to the source: inspect each record’s quote, source, relation, strength, local verification, AI-distilled flag and limitations.'),
        [[L('证据', 'Evidence'), evidenceList.length], [L('本地核验', 'Locally verified'), evidenceList.filter(item => item.verified).length], [L('AI 蒸馏', 'AI-distilled'), evidenceList.filter(item => item.aiDistilled).length]],
        [evidenceModule, paperLinksModule, areaCopy.integrity ? moduleCard('integrity-reference', L('规范工具参考', 'Integrity tool reference'), areaCopy.integrity.tools.length, h('div', { className: 'rs-module-hint' }, areaCopy.integrity.summary), h('div', { className: 'rs-area-tools' }, ...areaCopy.integrity.tools.map(tool => h('code', { key: tool }, tool)))) : null].filter(Boolean), evidenceExportActions);
      const assetItems = [[L('文献', 'Papers'), 'papers'], [L('知识卡', 'Knowledge cards'), 'knowledgeCards'], [L('证据', 'Evidence'), 'evidence'], [L('协议', 'Protocols'), 'protocols'], [L('手稿', 'Manuscripts'), 'manuscripts'], [L('图表', 'Figures'), 'figures'], [L('数据集', 'Datasets'), 'datasets'], [L('项目', 'Projects'), 'projects']];
      const assetValues = assetItems.map(item => [item[0], Number(workspaceOverview?.[item[1]] || 0)]);
      const assetMax = Math.max(1, ...assetValues.map(item => item[1]));
      const assetTotal = assetValues.reduce((sum, item) => sum + item[1], 0);
      const assetPalette = ['#6db8ff', '#7fd3c2', '#b69cff', '#f0b35e', '#f58ca8', '#6fc69d', '#8bc7ff', '#d6a6ff'];
      const taskStatusColor = { todo: '#6fb6ff', doing: '#f0b35e', blocked: '#e37272', done: '#6fc69d' };
      const taskStatusCounts = taskStatusOptions.map(option => ({ ...option, count: taskList.filter(task => (task.status || 'todo') === option.id).length }));
      const taskTotal = taskList.length;
      const taskDone = taskList.filter(task => task.status === 'done').length;
      const openTasksPreview = taskList.filter(task => (task.status || 'todo') !== 'done').slice(0, 3);
      const ringParts = []; let ringCursor = 0;
      for (const item of taskStatusCounts) { if (!item.count || !taskTotal) continue; const from = ringCursor / taskTotal * 100; ringCursor += item.count; const to = ringCursor / taskTotal * 100; ringParts.push(`${taskStatusColor[item.id]} ${from.toFixed(1)}% ${to.toFixed(1)}%`); }
      const ringBackground = taskTotal ? `conic-gradient(${ringParts.join(', ')})` : 'conic-gradient(rgba(127,127,127,.22) 0 100%)';
      const suggestionSource = records || {};
      const suggestionItems = [];
      const addSuggestion = (key, count, label, detail, view, accent) => { if (count > 0) suggestionItems.push({ key, count, label, detail, view, accent }); };
      const overdueTaskItems = (suggestionSource.tasks || []).filter(task => (task.status || 'todo') !== 'done' && /^\d{4}-\d{2}-\d{2}/.test(String(task.due || '')) && String(task.due).slice(0, 10) < localTodayKey);
      addSuggestion('overdue', overdueTaskItems.length, L('处理逾期任务', 'Handle overdue tasks'), overdueTaskItems[0]?.title || L('查看逾期任务并重新安排', 'Review overdue tasks and reschedule'), 'projects', '#e37272');
      const urgentProjectItems = (suggestionSource.projects || []).filter(item => ['overdue', 'today', 'soon'].includes(projectDeadlineBadge(item)?.tone));
      addSuggestion('project-deadlines', urgentProjectItems.length, L('关注项目截止日期', 'Watch project deadlines'), urgentProjectItems[0] ? `${urgentProjectItems[0].title || ''} · ${projectDeadlineBadge(urgentProjectItems[0])?.label || ''}` : L('查看临近截止的项目', 'Review projects approaching their deadline'), 'projects', '#f0b35e');
      const incompleteProjectItems = (suggestionSource.projects || []).filter(project => {
        const coreFilled = [project.title, project.question, project.description, project.field, project.targetVenue, project.deadline].filter(value => String(value || '').trim() !== '').length;
        const hasLinkedRecord = ['logs', 'claims', 'tasks', 'experiments', 'protocols', 'designs', 'proposals', 'reproductions', 'reports'].some(key => (suggestionSource[key] || []).some(item => item.projectId === project.id));
        return coreFilled < 6 || !hasLinkedRecord;
      });
      addSuggestion('project-completeness', incompleteProjectItems.length, L('补全项目信息', 'Complete project information'), incompleteProjectItems[0] ? incompleteProjectItems[0].title || L('查看待完善项目', 'Review incomplete projects') : L('查看待完善项目', 'Review incomplete projects'), 'projects', '#8bc7ff');
      const urgentProposalItems = (suggestionSource.proposals || []).filter(item => ['overdue', 'today', 'soon'].includes(projectDeadlineBadge(item)?.tone));
      addSuggestion('proposal-deadlines', urgentProposalItems.length, L('关注申报截止日期', 'Watch proposal deadlines'), urgentProposalItems[0] ? `${urgentProposalItems[0].title || ''} · ${projectDeadlineBadge(urgentProposalItems[0])?.label || ''}` : L('查看临近截止的申报书', 'Review proposals approaching their deadline'), 'communication', '#f58ca8');
      const urgentSubmissionItems = (suggestionSource.submissions || []).filter(item => ['overdue', 'today', 'soon'].includes(projectDeadlineBadge(item)?.tone));
      addSuggestion('submission-deadlines', urgentSubmissionItems.length, L('关注投稿截止日期', 'Watch submission deadlines'), urgentSubmissionItems[0] ? `${urgentSubmissionItems[0].title || ''} · ${projectDeadlineBadge(urgentSubmissionItems[0])?.label || ''}` : L('查看临近截止的投稿', 'Review submissions approaching their deadline'), 'writing', '#f58ca8');
      addSuggestion('tasks', (suggestionSource.tasks || []).filter(task => (task.status || 'todo') !== 'done').length, L('处理待办任务', 'Work on open tasks'), openTasksPreview[0]?.title || L('查看任务看板中的下一步', 'Review the next step on the task board'), 'projects', '#6db8ff');
      addSuggestion('evidence', (suggestionSource.evidence || []).filter(item => !item.verified).length, L('核验证据原文', 'Verify evidence quotes'), L('把引句与本地全文逐条核对', 'Check quotes against the local full text'), 'integrity', '#f0b35e');
      addSuggestion('experiments', (suggestionSource.experiments || []).filter(item => (item.status || 'planned') === 'planned').length, L('推进计划中实验', 'Advance planned experiments'), L('填写设计、结果与结论，让实验继续向前', 'Fill in design, results and conclusion to keep experiments moving'), 'data', '#7fd3c2');
      addSuggestion('manuscripts', (suggestionSource.manuscripts || []).filter(item => ['draft', 'revising'].includes(item.status || 'draft')).length, L('继续手稿草稿', 'Continue manuscript drafts'), L('完善章节、作者与引用后做一次预检', 'Polish sections, authors and citations, then run preflight'), 'writing', '#b69cff');
      addSuggestion('submissions', (suggestionSource.submissions || []).filter(item => ['preparing', 'ready', 'revise'].includes(item.status || 'preparing')).length, L('检查投稿准备', 'Check submission readiness'), L('核对待办清单与审稿回复，构建投稿包', 'Review checklists and reviewer replies, then build the package'), 'writing', '#f58ca8');
      addSuggestion('protocols', (suggestionSource.protocols || []).filter(item => (item.status || 'draft') === 'draft').length, L('完善协议草稿', 'Refine protocol drafts'), L('补全步骤与操作细节，必要时记录协议偏离', 'Complete steps and details, and record deviations when needed'), 'data', '#6fc69d');
      addSuggestion('designs', (suggestionSource.designs || []).filter(item => Number(item.percentComplete ?? 0) < 100).length, L('补全研究设计', 'Complete study designs'), L('从结局、样本量到伦理字段逐项补齐', 'Fill in outcomes, sample size and ethics fields'), 'data', '#8bc7ff');
      addSuggestion('reproductions', (suggestionSource.reproductions || []).filter(item => ['planning', 'in_progress'].includes(item.status || 'planning')).length, L('推进复现项目', 'Move reproductions forward'), L('补充环境与种子，运行并比较报告指标', 'Add environment and seeds, then run and compare reported metrics'), 'data', '#d6a6ff');
      const exportNextActionsMarkdown = () => {
        const lines = [`# ${L('科研下一步建议', 'Research next actions')}`, '', `${L('导出时间', 'Exported')}: ${new Date().toISOString()}`, ''];
        if (!suggestionItems.length) lines.push(`- ${L('当前没有需要主动推进的事项。', 'No proactive actions right now.')}`);
        else for (const item of suggestionItems) lines.push(`- [ ] **${item.label}** (${item.count}) — ${item.detail}`);
        triggerDownload(`research-next-actions-${new Date().toISOString().slice(0, 10)}.md`, `${lines.join('\n')}\n`, 'text/markdown;charset=utf-8');
        showToast(L('已导出下一步建议 Markdown 清单。', 'Next-action checklist exported as Markdown.'));
      };
      const openTaskFromDashboard = (task) => {
        setView('projects');
        setTaskProjectFilter(task.projectId || '');
        setTaskProjectId(task.projectId || '');
        setTaskPriorityFilter('');
        setTaskQuery(String(task.title || '').trim().slice(0, 120));
        focusQuickWorkbench(L('任务看板', 'Task board'));
        window.setTimeout(() => {
          const shell = rootRef.current && rootRef.current.querySelector('.rs-task-board-shell');
          const input = shell && shell.querySelector('.rs-task-search');
          if (input) input.focus({ preventScroll: true });
        }, 420);
      };
      const openableActivityKinds = ['view', 'task', 'task-edit', 'task-status', 'idea-task', 'idea-experiment', 'idea-knowledge', 'paper-task', 'idea', 'idea-edit', 'idea-score', 'paper-idea'];
      const openActivityTarget = (item) => {
        if (!item) return;
        const rawDetail = String(item.detail || '').trim();
        if (item.kind === 'view') { setView(item.detail); return; }
        if (!rawDetail) return;
        let detail = rawDetail;
        if (item.kind === 'idea-score') {
          const idea = ideaList.find(candidate => candidate.id === rawDetail.split(/\s+/)[0]);
          if (!idea) return;
          detail = String(idea.title || idea.question || '').trim();
        }
        if (item.kind === 'task-status') {
          const task = taskList.find(candidate => candidate.id === rawDetail.split(/\s+/)[0]);
          if (!task) return;
          detail = String(task.title || '').trim();
        }
        if (!detail) return;
        if (item.kind === 'idea-experiment') {
          setView('data'); setRecordFilterQuery(detail.slice(0, 120));
          window.setTimeout(() => {
            const root = rootRef.current;
            const input = root && root.querySelector('.rs-record-filter');
            if (input) input.focus({ preventScroll: true });
          }, 180);
          return;
        }
        if (item.kind === 'idea-knowledge') {
          setView('projects'); setKnowledgeTypeFilter(''); setKnowledgeQuery(detail.slice(0, 120));
          focusQuickWorkbench(L('知识卡片与概念图', 'Knowledge cards & concept graph'));
          return;
        }
        if (item.kind === 'idea' || item.kind === 'idea-edit' || item.kind === 'idea-score' || item.kind === 'paper-idea') {
          setView('projects'); setIdeaStatusFilter(''); setIdeaTagFilter(''); setIdeaProjectFilter(''); setIdeaQuery(detail.slice(0, 120));
          focusQuickWorkbench(L('Idea 候选看板', 'Idea candidates'));
          window.setTimeout(() => {
            const shell = rootRef.current && rootRef.current.querySelector('.rs-idea-board-shell');
            const input = shell && shell.querySelector('.rs-task-search');
            if (input) input.focus({ preventScroll: true });
          }, 420);
          return;
        }
        if (['task', 'task-edit', 'task-status', 'idea-task', 'paper-task'].includes(item.kind)) {
          setView('projects'); setTaskProjectFilter(''); setTaskProjectId(''); setTaskPriorityFilter(''); setTaskQuery(detail.slice(0, 120));
          focusQuickWorkbench(L('任务看板', 'Task board'));
          window.setTimeout(() => {
            const shell = rootRef.current && rootRef.current.querySelector('.rs-task-board-shell');
            const input = shell && shell.querySelector('.rs-task-search');
            if (input) input.focus({ preventScroll: true });
          }, 420);
        }
      };
      const dashboardView = h('section', { className: 'rs-dashboard', 'aria-label': L('科研仪表盘', 'Research dashboard'), 'aria-busy': recordsStatus === 'loading' },
        h('div', { className: 'rs-dashboard-card rs-dashboard-bars' },
        h('div', { className: 'rs-dashboard-head' }, h('div', null, h('h2', null, L('科研资产总览', 'Research assets')), h('p', null, L('来自当前工作区的真实计数 · 实时更新', 'Live counts from this workspace'))), h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: recordsStatus === 'loading' || !records, onClick: exportWorkspaceSnapshot }, L('导出全工作区快照', 'Export workspace snapshot')), h('label', { className: 'rs-btn rs-file-btn' }, L('预览快照', 'Preview snapshot'), h('input', { type: 'file', className: 'rs-file-input', accept: '.json,application/json', onChange: previewWorkspaceSnapshotFile })), h('button', { type: 'button', className: 'rs-btn', disabled: recordsStatus === 'loading' || !records, onClick: async () => { const lines = [`${L('科研资产总览', 'Research assets')}: ${assetTotal} ${L('项', 'items')}`, ...assetValues.map(item => `- ${item[0]}: ${item[1]}`), '', `${L('任务完成度', 'Task completion')}: ${taskDone}/${taskTotal} · ${taskTotal ? Math.round(taskDone / taskTotal * 100) : 0}%`, ...taskStatusCounts.map(item => `- ${item.label}: ${item.count}`), '', `${L('下一步建议', 'Next actions')}: ${suggestionItems.length}`, ...suggestionItems.slice(0, 8).map(item => `- ${item.label}: ${item.detail}`)]; const text = lines.join('\n'); try { const copied = await copyTextOrDownload(text, 'research-overview.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制科研总览摘要。', 'Research overview copied.') : L('已下载 research-overview.txt。', 'Downloaded research-overview.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制总览', 'Copy overview')), h('span', { className: 'rs-dashboard-total' }, `${assetTotal} ${L('项', 'items')}`))),
          h('div', { className: 'rs-asset-bars', role: 'img', 'aria-label': `${L('科研资产条形图', 'Research assets bar chart')} · ${assetValues.map(item => `${item[0]} ${item[1]}`).join(' · ')}` }, ...assetValues.map((item, index) => h('div', { className: 'rs-asset-row', key: item[0] },
            h('span', { className: 'rs-asset-label' }, item[0]),
            h('div', { className: 'rs-asset-track' }, h('div', { className: 'rs-asset-fill', style: { width: `${item[1] ? Math.max(4, item[1] / assetMax * 100) : 0}%`, background: assetPalette[index % assetPalette.length] } })),
            h('b', { className: 'rs-asset-value' }, String(item[1]))))),
          h('div', { className: 'rs-dashboard-links' }, h('button', { type: 'button', onClick: () => setView('data') }, L('打开数据与实验 →', 'Open data & experiments →')), h('button', { type: 'button', onClick: () => setView('projects') }, L('打开项目与证据 →', 'Open projects & evidence →')))),
        h('div', { className: 'rs-dashboard-card rs-dashboard-next' },
          h('div', { className: 'rs-dashboard-head' }, h('div', null, h('h2', null, L('下一步建议', 'Next actions')), h('p', null, L('根据当前工作区的真实进展动态生成 · 点击直接前往处理', 'Dynamically generated from real progress in this workspace · click to go there'))), h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', onClick: exportNextActionsMarkdown }, L('导出建议 MD', 'Export actions MD')), h('button', { type: 'button', className: 'rs-btn', onClick: async () => { const lines = [`# ${L('科研下一步建议', 'Research next actions')}`, '']; if (!suggestionItems.length) lines.push(`- ${L('当前没有需要主动推进的事项。', 'No proactive actions right now.')}`); else for (const item of suggestionItems) lines.push(`- [ ] **${item.label}** (${item.count}) — ${item.detail}`); const text = `${lines.join('\n')}\n`; try { const copied = await copyTextOrDownload(text, 'research-next-actions.md', 'text/markdown;charset=utf-8'); showToast(copied ? L('已复制下一步建议清单。', 'Next-action checklist copied.') : L('已下载 research-next-actions.md。', 'Downloaded research-next-actions.md.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制建议', 'Copy actions')), h('span', { className: 'rs-dashboard-total' }, `${suggestionItems.length} ${L('项建议', 'suggestions')}`))),
          suggestionItems.length ? h('div', { className: 'rs-dashboard-suggestions' }, ...suggestionItems.slice(0, 8).map(item => h('button', { type: 'button', className: 'rs-dashboard-suggestion', key: `suggestion-${item.key}`, style: { borderLeftColor: item.accent }, onClick: () => setView(item.view) }, h('span', { className: 'rs-dashboard-suggestion-count' }, String(item.count)), h('span', { className: 'rs-dashboard-suggestion-copy' }, h('strong', null, item.label), h('span', null, item.detail)), h('span', { className: 'rs-dashboard-suggestion-go', 'aria-hidden': 'true' }, '→')))) : h('div', { className: 'rs-dashboard-empty' }, L('目前没有需要主动推进的事项。可以到文献与阅读或数据与实验开始新的科研记录。', 'No proactive actions right now. Start a new record in literature or data & experiments.'), h('button', { type: 'button', onClick: () => setView('library') }, L('去文献与阅读 →', 'Go to literature & reading →')))),
        h('div', { className: 'rs-dashboard-card rs-dashboard-recent' },
          h('div', { className: 'rs-dashboard-head' }, h('div', null, h('h2', null, L('近期动态', 'Recent activity')), h('p', null, L('点击视图事件回到页面，点击任务或 Idea 事件定位到对应看板', 'Click a view event to go back, or a task/idea event to locate it on the relevant board'))), h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', disabled: !activityLog.length, onClick: async () => { const lines = activityLog.slice(0, 30).map(item => { const label = activityResolvedDetail(item); const time = String(item.at || '').replace('T', ' ').slice(5, 16); return `${time} [${activityKindText(item.kind)}] ${label}`; }); const text = lines.join('\n'); try { const copied = await copyTextOrDownload(text, 'research-activity.txt', 'text/plain;charset=utf-8'); showToast(copied ? L('已复制近期科研动态。', 'Recent research activity copied.') : L('已下载 research-activity.txt。', 'Downloaded research-activity.txt.')); } catch (error) { showToast(error?.message || String(error), 'error'); } } }, L('复制动态', 'Copy activity')), h('span', { className: 'rs-dashboard-total' }, `${activityLog.length} ${L('条记录', 'events')}`))),
          activityLog.length ? h('div', { className: 'rs-dashboard-recent-list' }, ...activityLog.slice(0, 10).map((item, index) => {
            const label = activityResolvedDetail(item);
            const time = String(item.at || '').replace('T', ' ').slice(5, 16);
            const parts = [h('span', { key: 'time', className: 'rs-dashboard-recent-time' }, time), h('span', { key: 'kind', className: 'rs-dashboard-recent-kind' }, activityKindText(item.kind)), h('span', { key: 'detail', className: 'rs-dashboard-recent-detail' }, label)];
            const canOpen = openableActivityKinds.includes(item.kind) && Boolean(String(item.detail || '').trim());
            return canOpen ? h('button', { type: 'button', className: 'rs-dashboard-recent-item', key: `recent-${index}`, title: item.kind === 'view' ? L('回到该页面', 'Go back to this view') : L('打开对应看板并定位此记录', 'Open the relevant board and locate this entry'), onClick: () => openActivityTarget(item) }, ...parts) : h('div', { className: 'rs-dashboard-recent-item', key: `recent-${index}` }, ...parts);
          })) : h('div', { className: 'rs-dashboard-empty' }, L('还没有动态记录。切换页面或推进任务后，这里会出现最近动态。', 'No activity yet. Switch views or advance tasks to see recent activity here.'))),
        h('div', { className: 'rs-dashboard-card rs-dashboard-tasks' },
          h('div', { className: 'rs-dashboard-head' }, h('div', null, h('h2', null, L('任务进度', 'Task progress')), h('p', null, L('按状态展示任务看板进度', 'Tasks by status from the local board'))), h('span', { className: 'rs-dashboard-total' }, `${taskDone}/${taskTotal} ${L('完成', 'done')}`)),
          h('div', { className: 'rs-task-donut-wrap' }, h('div', { className: 'rs-task-donut', style: { background: ringBackground }, role: 'img', 'aria-label': `${L('任务状态环形图', 'Task status donut chart')} · ${taskStatusCounts.map(item => `${item.label} ${item.count}`).join(' · ')}` }, h('div', { className: 'rs-task-donut-hole' }, h('b', null, String(taskTotal)), h('span', null, L('任务', 'tasks')))),
            h('div', { className: 'rs-task-legend' }, ...taskStatusCounts.map(item => h('div', { className: 'rs-task-legend-row', key: item.id }, h('span', { className: 'rs-task-dot', style: { background: taskStatusColor[item.id] } }), h('span', null, item.label), h('b', null, String(item.count)))))),
          openTasksPreview.length ? h('div', { className: 'rs-dashboard-open-tasks' }, ...openTasksPreview.map(task => h('button', { type: 'button', className: 'rs-dashboard-task-row', key: task.id, 'aria-label': `${(taskStatusOptions.find(option => option.id === (task.status || 'todo')) || taskStatusOptions[0]).label} · ${task.title || L('未命名任务', 'Untitled task')} · ${task.owner || L('未指派', 'Unassigned')}${task.due ? ` · ${L('截止', 'Due')} ${task.due}` : ''}`, onClick: () => openTaskFromDashboard(task) }, h('span', { className: 'rs-dashboard-task-dot', style: { background: taskStatusColor[task.status || 'todo'] } }), h('span', { className: 'rs-dashboard-task-title' }, task.title || L('未命名任务', 'Untitled task')), h('span', { className: 'rs-dashboard-task-meta' }, task.owner || L('未指派', 'Unassigned'))))) : h('div', { className: 'rs-dashboard-empty' }, L('还没有未完成任务。到「项目与证据」的任务看板添加下一步。', 'No open tasks yet. Add the next step in the Projects & evidence task board.'), h('button', { type: 'button', onClick: () => setView('projects') }, L('安排任务 →', 'Plan a task →')))));
      const viewTabs = [
        ['home', L('总览', 'Overview')], ['library', L('文献与阅读', 'Literature & reading')], ['data', L('数据与实验', 'Data & experiments')], ['writing', L('写作与投稿', 'Writing & submission')],
        ['projects', L('项目与证据', 'Projects & evidence')], ['communication', L('汇报与申报', 'Talks & proposals')], ['integrity', L('科研规范', 'Integrity')],
      ];
      const snapshotPreviewPanel = snapshotPreview ? h('section', { className: 'rs-writing-workbench rs-snapshot-preview', 'aria-label': L('快照预览', 'Snapshot preview') },
        h('h2', null, `${L('快照预览', 'Snapshot preview')}：${snapshotPreview.name}`),
        h('p', null, `${L('导出时间', 'Exported')}: ${snapshotPreview.exportedAt || '—'} · ${L('格式', 'Format')}: ${snapshotPreview.format || '—'} · ${L('记录总数', 'Total records')}: ${snapshotPreview.total}。${L('仅预览，不会修改当前工作区。', 'Preview only; the current workspace is not modified.')}`),
        h('div', { className: 'rs-writing-checks rs-snapshot-counts' },
          ...Object.entries(snapshotPreview.counts).filter(([, count]) => count > 0).map(([key, count]) => { const currentCount = Array.isArray(records?.[key]) ? records[key].length : 0; const delta = count - currentCount; return h('div', { className: `rs-writing-check rs-snapshot-delta ${delta > 0 ? 'is-positive' : delta < 0 ? 'is-negative' : 'is-equal'}`, key: `snapshot-count-${key}` }, `${key}: ${count} ${L('快照', 'snapshot')} / ${currentCount} ${L('当前', 'current')}${delta ? ` (${delta > 0 ? '+' : ''}${delta})` : ''}`); }),
          h('div', { className: 'rs-writing-check' }, L('仅比较数量，不会修改当前工作区。', 'Counts are compared only; the current workspace is not modified.')),
          h('div', { className: 'rs-writing-actions' }, h('button', { type: 'button', className: 'rs-btn', onClick: () => setSnapshotPreview(null) }, L('清除预览', 'Clear preview'))))) : snapshotError ? h('div', { className: 'rs-task-message rs-web-error', role: 'alert' }, snapshotError) : null;
      const homeView = h(React.Fragment, null, hero, dashboardView, snapshotPreviewPanel, layout);
      const contentView = view === 'home' ? homeView : view === 'library' ? libraryView : view === 'data' ? dataView : view === 'writing' ? writingView : view === 'projects' ? projectsView : view === 'communication' ? communicationView : integrityView;
      const focusViewTab = (index) => {
        const next = ((index % viewTabs.length) + viewTabs.length) % viewTabs.length;
        setView(viewTabs[next][0]);
        setTimeout(() => { const tabs = rootRef.current && rootRef.current.querySelectorAll('.rs-viewtab'); if (tabs && tabs[next]) tabs[next].focus(); }, 0);
      };
      const onViewTabKeyDown = (event) => {
        let next = -1;
        if (event.key === 'ArrowRight') next = viewTabs.findIndex(item => item[0] === view) + 1;
        else if (event.key === 'ArrowLeft') next = viewTabs.findIndex(item => item[0] === view) - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = viewTabs.length - 1;
        else return;
        event.preventDefault();
        focusViewTab(next);
      };
      const nav = h('nav', { className: 'rs-viewtabs', role: 'tablist', 'aria-label': L('科研工作区视图', 'Research workspace views'), 'aria-orientation': 'horizontal', onKeyDown: onViewTabKeyDown },
        ...viewTabs.map(item => h('button', { key: item[0], id: `rs-viewtab-${item[0]}`, type: 'button', role: 'tab', className: 'rs-viewtab', 'aria-selected': view === item[0], 'aria-controls': 'rs-main-content', tabIndex: view === item[0] ? 0 : -1, onClick: () => setView(item[0]) }, item[1])));
      const toastView = toast ? h('div', { className: 'rs-toast', role: 'status', 'aria-live': 'polite', 'data-tone': toast.tone, title: L('点击关闭通知', 'Click to dismiss'), onClick: () => setToast(null) }, toast.message) : null;
      return h('div', { className: `${compactMode ? 'rs-overlay rs-compact' : 'rs-overlay'}${showScrollTop ? ' is-scrolled' : ''}`, style: rootStyle, role: 'dialog', 'aria-modal': 'true', 'aria-label': t('brand'), lang: lang === 'en' ? 'en' : 'zh-CN', tabIndex: -1, ref: rootRef, onMouseUp: captureSelection, onMouseMove: event => { if (prefersReducedMotion()) return; const root = rootRef.current; if (!root) return; root.style.setProperty('--rs-pointer-x', `${event.clientX}px`); root.style.setProperty('--rs-pointer-y', `${event.clientY}px`); }, onMouseLeave: () => { const root = rootRef.current; if (!root) return; root.style.removeProperty('--rs-pointer-x'); root.style.removeProperty('--rs-pointer-y'); }, onScroll: event => { const root = event.currentTarget; const next = root.scrollTop > 500; setShowScrollTop(previous => previous === next ? previous : next); const scrollable = root.scrollHeight - root.clientHeight; root.style.setProperty('--rs-scroll-progress', String(scrollable > 0 ? Math.min(1, root.scrollTop / scrollable) : 0)); } },
        h('style', null, STYLE, COCKPIT_STYLE),
        h('div', { className: 'rs-scroll-progress', 'aria-hidden': 'true' }),
        batchProgress ? h('div', { className: 'rs-batch-progress', role: 'progressbar', 'aria-label': batchProgress.label, 'aria-valuemin': 0, 'aria-valuemax': batchProgress.total, 'aria-valuenow': batchProgress.done, 'aria-valuetext': `${batchProgress.done}/${batchProgress.total}` }, h('div', { className: 'rs-batch-progress-label' }, `${batchProgress.label} · ${batchProgress.done}/${batchProgress.total}`), h('div', { className: 'rs-batch-progress-track' }, h('div', { className: 'rs-batch-progress-fill', style: { width: `${batchProgress.total ? Math.min(100, batchProgress.done / batchProgress.total * 100) : 0}%` } }))) : null,
        h('div', { className: 'rs-shell' }, h('a', { className: 'rs-skip-link', href: '#rs-main-content', onClick: event => { event.preventDefault(); const main = rootRef.current && rootRef.current.querySelector && rootRef.current.querySelector('main'); if (main && typeof main.focus === 'function') main.focus(); } }, L('跳到科研内容', 'Skip to research content')), header, nav, h('main', { id: 'rs-main-content', role: 'tabpanel', 'aria-labelledby': `rs-viewtab-${view}`, tabIndex: -1, 'aria-label': L('科研工作区内容', 'Research workspace content') }, contentView), footer, toastView, showScrollTop ? h('button', { type: 'button', className: 'rs-backtop', onClick: () => { if (rootRef.current && rootRef.current.scrollTo) rootRef.current.scrollTo({ top: 0, behavior: 'smooth' }); setShowScrollTop(false); }, 'aria-label': L('回到顶部', 'Back to top'), title: L('回到顶部', 'Back to top') }, '↑') : null));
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

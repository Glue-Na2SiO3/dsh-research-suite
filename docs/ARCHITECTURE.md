# 架构

## 设计目标

`dsh-research-suite` 是一个 Host + Web Client bundle。用户只安装、只启用一个科研包：套件自有的 `research_*` / `research-*` 工具与工作流，以及通过内部依赖并入的 Zotero 文献面板、PDF 阅读器、批注、scholarly 工具与 zotero SOP 一起加载。

```text
用户 ↔ Agent（多轮会话）
           │
           ├─ 技能提示词（lib/skills.js → ctx.skills.register）
           │      规定科研工作流、质量门禁和工具选择
           │
           └─ 工具（lib/tools.js → ctx.tools.register）
                   ├─ literature.js  ── HTTP 学术数据源 → 去重/统一 Paper
                   ├─ reading.js     ── DOI/arXiv/URL/本地文件 → 分段文本
                   ├─ extract.js     ── Python pdfplumber/python-docx → parsed JSON
                   ├─ citations.js   ── BibTeX/RIS/APA/IEEE/GBT/MLA/Chicago/CSL
                   ├─ bibliography.js── .research-suite/library.json
                   ├─ verification.js── Crossref + OpenAlex
                   ├─ venues.js      ── OpenAlex sources
                   ├─ similarity.js  ── 本地 word/char shingles
                   └─ workspace.js   ── state.json / logs.jsonl
```

## 关键边界

- **工具执行在 Host 进程**：读取当前会话工作区的本地资料，调用公开网络 API，写入 `.research-suite/`。不是在浏览器或远程执行主机内运行。
- **不带任何模型密钥**：不直接调用 LLM；科研推理由 DSH 当前 Agent 完成。需要用户自己模型的场景由 DSH 负责。
- **无强制外部账户**：文献检索不要求 API key；礼貌池 `contactEmail` 可选。
- **非权威工具**：相似度不是正式查重；引文核验依赖 Crossref/OpenAlex 覆盖且有局限；venue 元数据不替代官方 CFP。
- **Zotero UI 已并入**：`package.json` 声明内部依赖 `dsh-zotero@1.6.1`；`cordis.patch.yml` 以 `zotero`、`library`、`reader`、`scholarly`、`enrichment`（默认禁用）行挂载其实现在同一套件 bundle 内。客户端模块加载器会按这些行的包名解析内部 `node_modules/dsh-zotero` 并加载其 `client.js` 及 chunks，因此文献面板、PDF 阅读器、批注、学术工具和旧 SOP 可用。旧 `dsh-zotero` 不再在 profile 的 bundle 列表中独立启用；内部依赖包本身仍存在于 `node_modules`。写 Zotero 仍默认关闭。
- **套件科研模式的视觉状态**：主题、强调色、批注/高亮存在浏览器 localStorage（keys 见 RESEARCH-MODE.md），不写工作区也不写 Zotero；`shell.overlay` 根节点通过 `--rs-*` CSS 变量注入主题。

## 数据模型

### Paper（规范化文献记录）

`id, title, authors[], year, venue, abstract, url, doi, arxivId, openAccessUrl, citations, sources[], isRetracted`

合并策略：按 DOI → arXiv ID → 规范化标题链接记录；合并来源、保留非空字段、最长摘要、最大被引数与任何撤稿标记。来源失败保留在 `sources[]`，不会被静默丢弃。

### 持久化

| 文件 | 形式 | 并发策略 |
| --- | --- | --- |
| `.research-suite/state.json` | projects / claims / experiments | 进程内 promise 锁 + 临时文件 rename |
| `.research-suite/logs.jsonl` | 追加 JSONL | 进程内文件锁 |
| `.research-suite/library.json` | BibTeX entries + metadata | 进程内文件锁 |
| `.research-suite/parsed/*.json` | 每文档一份完整解析记录 | 内容 hash 文件名 |

说明：锁为单进程内生效；不要同一工作区同时由多个 DSH Host 进程写同一文件（需要多进程并发时应改用数据库/外部锁）。

## 工具执行流程

1. `exec` 来自 DSH 工具调用，带 `agent` 与取消 `signal`。
2. `resolveRoot(exec)` 优先使用 `ctx.get('workingDirectory').get(session)`，无 session 时用 `config.workspaceRoot`、`defaultDirectory` 或 `process.cwd()`。
3. 工具里所有输入先做显式边界校验；非法值抛 `ResearchSuiteError(code, message)`。
4. 输出用 JSON 清理后返回；DSH 注册时声明宽松对象输出 schema，`render` 生成适合模型阅读的文本。
5. 网络调用透传 DSH 的取消 signal；每个源/请求有超时。失败成为可读的 typed error，批量任务按文件报告错误并继续。

## PDF/DOCX 解析

`scripts/extract_documents.py` 通过 stdin/stdout JSON 通信，支持一次多路径。`lib/extract.js` 用 `spawn` 运行 Python，避免在 shell 拼接路径。可选 Python 包缺失会报 `PYTHON_DEPENDENCY_MISSING`，不会尝试安装依赖。`pythonPath` 可显式配置，或从 DSH 运行时目录自动查找。

## 客户端界面与迁移组件

- `dsh-research-suite/client.js` 注册 `shell.overlay`（科研模式）与 `sidebar.footer.action`（左下角入口），提供主题调色、色标高亮与批注。
- 内部依赖 `dsh-zotero` 的 `client.js` 由同一 suite bundle 的 `cordis.patch.yml` 激活，并注册原有文献面板/阅读器/文献轨迹等 slots；加载器从 `dsh-research-suite/node_modules/dsh-zotero` 读取其 chunks 与资源。
- 不要在 profile 同时启用旧的顶层 `dsh-zotero` bundle，否则 client module loader 会报同一包来自多个 active Loader sources。
- 安装/克隆后执行 `npm install --legacy-peer-deps --ignore-scripts`，以确保内部 Zotero UI 依赖完整。

## 扩展点

- 新工具：在 `lib/tools.js` 中定义 schema、`execution`、`render`，并补纯函数测试和集成测试。
- 新工作流：在 `lib/skills.js` 增加 `{id,title,description,whenToUse,steps,deliverables,checks}`，运行 `node scripts/export-prompts.mjs`。
- 新文献源：在 `lib/literature.js` 添加适配器，输出统一 Paper 后交给 `mergePapers`。
- 新数据源：保持 `fetchImpl` 可注入，离线测试不访问真实网络。

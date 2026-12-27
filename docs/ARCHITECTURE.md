# 架构（v0.10.0 自包含）

## 设计目标

`dsh-research-suite` 是一个 Host + Web Client bundle，用户只安装/启用一个科研包。v0.10.0 **没有运行时 npm 依赖、没有 Zotero、没有 `dsh-zotero`**。所有文献、笔记、批注、下载、知识卡、证据、协议、申报书、引文 trace、lab 记录、综述、数据字典、投稿与报告数据都在当前工作区的 `.research-suite/`。

```text
用户 ↔ DSH Agent（多轮会话）
          │
          ├─ 25 个 research-* 技能（lib/skills.js → ctx.skills.register）
          │
          ├─ 32 个 research_* 工具（lib/tools.js → ctx.tools.register）
          │      ├─ literature.js      多源检索/引文读取
          │      ├─ reading.js         DOI/arXiv/URL/本地文件分段阅读
          │      ├─ extract.js         pdfplumber/python-docx（UTF-8 子进程）
          │      ├─ download.js        OA PDF 下载、`%PDF-` 校验、哈希归档、文本索引
          │      ├─ paper-library.js   自包含本地文献库/合集/笔记/批注/全文搜索
          │      ├─ citations.js       8 种引文格式/BibTeX 解析
          │      ├─ bibliography.js    research_bib 的 BibTeX 库
          │      ├─ verification.js    Crossref/OpenAlex 核验
          │      ├─ venues.js, similarity.js, workspace.js
          │      └─ … 计划中的 idea/repro/data/plot/manuscript 模块
          │
          └─ 客户端 client.js → shell.overlay「科研模式」+ sidebar.footer.action
                 主题调色台、五色批注/高亮（localStorage）；后续升级为本地库阅读驾驶舱
```

## 存储布局

| 文件 | 用途 |
| --- | --- |
| `.research-suite/state.json` | 项目、claims、experiments（既有） |
| `.research-suite/logs.jsonl` | 科研日志 |
| `.research-suite/library.json` | BibTeX 条目库（`research_bib`） |
| `.research-suite/papers/library.json` | 自包含 Paper 记录、合集、笔记、批注、附件元数据、`textFile` |
| `.research-suite/papers/files/pdf-<sha-prefix>.pdf` | 下载的合法 OA PDF |
| `.research-suite/papers/text/pdf-<sha-prefix>.txt` | 抽取全文缓存 |
| `.research-suite/ideas/ideas.json` | Idea 工作台、指标与 novelty 辅助报告 |
| `.research-suite/reproductions/reproductions.json` | 复现项目、运行记录摘要、对照历史 |
| `.research-suite/reproductions/<id>/` | README、config、environment、src/data/runs/artifacts、run logs、report.md |
| `.research-suite/figures/` | PNG/SVG、每图 `<name>.json` 可复现 spec、`manifest.json` 绘图记录 |
| `.research-suite/manuscripts/manuscripts.json` | 手稿元数据、有序章节、快照/导出索引 |
| `.research-suite/manuscripts/<id>/versions/` | 不可变版本 JSON |
| `.research-suite/manuscripts/<id>/exports/` | Markdown/LaTeX/DOCX 导出 |
| `.research-suite/reviews/reviews.json` | 系统综述项目、筛选、证据矩阵、偏倚评估 |
| `.research-suite/designs/designs.json` | 研究方案、完整性、本地预注册快照索引 |
| `.research-suite/designs/<id>/` | 预注册 JSON/Markdown 快照 |
| `.research-suite/datasets/datasets.json` | 数据登记、SHA-256、数据字典、provenance 事件 |
| `.research-suite/knowledge/cards.json` | 知识卡片、论文/标签/关联链接 |
| `.research-suite/citations/` | 引文 trace（JSON）与领域图谱报告（JSON+Markdown） |
| `.research-suite/lab/lab.json` | 任务、决策、失败记录、CRediT 贡献矩阵 |
| `.research-suite/queries/queries.json` | 结构化检索式与保存搜索 |
| `.research-suite/evidence/evidence.json` | 结构化证据台账（引句、定位、关系、强度、限制、核验） |
| `.research-suite/protocols/protocols.json` | 版本化协议、修订快照、偏离记录 |
| `.research-suite/proposals/proposals.json` | 基金/项目/学位论文申报书草稿与章节 |
| `.research-suite/submissions/submissions.json` | 投稿状态、清单、审稿回复、投稿包记录 |
| `.research-suite/reports/` | 周报/组会/海报 Markdown 与报告索引 |

原子写 + 进程内文件锁由 `lib/store.js` 提供。

## 本地文献库数据模型

```text
Paper {
  id: "doi:..." | "arxiv:..." | "paper:<slug>-<hash>",
  title, authors[], year, venue, abstract, doi, arxivId, url, openAccessUrl,
  tags[], collections[], status: "unread|reading|read|archived", favorite, rating 0..5,
  notes: [{id, kind, text, tags[], createdAt, updatedAt}],
  annotations: [{id, quote, comment, color #rrggbb, page?, startOffset?, endOffset?, tags[], createdAt}],
  attachments: [{id, kind:"pdf", path, filename, mime, bytes, sha256, sourceUrl, downloadedAt}],
  textFile?, pageCount?, textChars?, addedAt, updatedAt
}
```

- 去重：DOI → arXivId → 归一化标题。
- 搜索：标题/作者/venue/摘要/DOI/tags/notes/annotations + 缓存全文（最多读取 1.5MB）。
- 删除：目前不提供物理删除论文 API（避免误删）；状态 `archived` 可隐藏。笔记/批注支持删除。

## 下载与文本索引

1. 解析输入：已有 `paperId`、提供 `paper` 元数据、`doi`（OpenAlex/Crossref）、`arxivId`（arXiv）。
2. 候选开放获取 PDF：显式 `pdfUrl` → arXiv `/pdf/<id>` → `openAccessUrl` → 其他 `.pdf` url。
3. 只访问公共 HTTP(S)；超时/最大字节数；非 PDF（无 `%PDF-` magic）拒绝并记录各候选失败。
4. 保存到 `papers/files/pdf-<sha256前20>.pdf`；写入附件元数据（来源 URL、sha256、bytes）。
5. 若 `indexText=true`（默认），以 pdfplumber 抽取全文并写入 `papers/text/pdf-....txt`；`pageCount/textChars` 入索引。提取失败不会抹掉 PDF，只标记 `indexError`。
6. Python 自动发现：`pythonPath` → `DSH_PYTHON`/`RESEARCH_SUITE_PYTHON` → `DSH_HOME`/`~/.dsh` 的 `dsh-runtimes/*/dependencies/python` → PATH `python3`。子进程强制 `PYTHONIOENCODING=utf-8` + `PYTHONUTF8=1`，避免中文 Windows 的 GBK 编码错误。

## 安全与隔离

- 无 API key、无云账户、无 Zotero 本地 API、无 MinerU 上传。
- 下载不绕过付费墙、验证码或登录；仅保存合法 OA/用户明确提供且有权限的 PDF URL；`NO_OPEN_ACCESS`/`NOT_PDF` 等明确报错。
- `.research-suite/papers` 文件名为 sha256 摘要，不采用用户输入作路径，避免路径穿越。
- 数据与绘图由 `scripts/data_analysis.py`（pandas/SciPy/statsmodels/matplotlib，内置 whitegrid 样式）在按 Python 路径复用的常驻 worker 中执行；Host 工具 `lib/data.js` 负责参数校验、串行队列、超时/取消后的 worker 恢复，以及文件/清单管理。
- 论文 DOCX 由 `scripts/export_manuscript.py`（python-docx）在本地生成；Markdown/LaTeX 由 `lib/manuscripts.js` 生成，引用解析只读本地 bibliography。
- 统计功效由 `scripts/data_analysis.py` 中 statsmodels 的 TTestIndPower/FTestAnovaPower/NormalIndPower 与 Fisher-z 近似完成；最终功效结果以字段和假设提示返回。
- 投稿包 zip 由 `scripts/build_package.py`（Python zipfile）本地生成，不访问网络；手稿正文需先导出。
- 网络文献检索由 `lib/scholar-web.js` 封装：SerpAPI JSON、Scholar/Scholar 镜像 HTML 解析、CNKI 公共搜索 POST 与 HTML 片段解析、RIS/RefWorks/BibTeX 解析、本地 PDF 字节入库；对反爬/验证码/付费墙只报明确错误，不做绕过。
- PDF 高亮由 `scripts/highlight_pdf.py` + `lib/pdf-highlight.js` 负责：批注引文经 pdfplumber 词框定位，reportlab 生成半透明覆盖层，pypdf 合并到派生副本 `.research-suite/papers/annotated/`；原件不修改，未匹配项返回 skipped。驾驶舱通过 `pdf.highlighted` 读取派生 PDF base64。
- v0.6.0 新增 `lib/search-queries.js`、`lib/evidence.js`、`lib/protocol.js`、`lib/proposals.js`、`lib/run-compare.js`、`lib/repro-package.js` 与 `lib/library-export.js`；驾驶舱通过 `app.status`/`workspace.overview` RPC 读取版本和六区统计。
- v0.7.0 新增 `lib/pdf-viewer.js` + `scripts/pdf_view.py`（pypdfium2 页图、pdfplumber 词框、批注高亮框；透明文字层可选择并保存批注）与 `lib/chart-workbench.js`（`chart.sources/inspect/generate`，列画像 → 图表数据 → `research_plot`）。两者仅经 owner-only RPC 或驾驶舱使用，不增加 MCP 工具面；工具数保持 32。
- v0.8.0 的 `workspace.records` RPC 将各本地 registry 汇总为七个研究工作区的只读记录；`client.js` 顶栏视图从 2 个（总览/文献库）扩为 7 个，首页能力卡映射到对应区域。工具面仍为 32 个 MCP 工具，新增记录页不伪装成新工具。
- v0.9.0 在 `lib/ui-bridge.js` 为既有 `lib/lab.js` 的 `addTask/updateTask` 增加 owner-only RPC；`workspace.records` 汇总 ideas 与最小论文题录。`client.js` 增加真实计数 SVG/HTML 风格仪表盘（条形与 conic-gradient 环形）、任务看板、Idea 评分看板、内联图库与外部链接；全部仍在客户端视图/独立 RPC 层，不新增 MCP 工具。
- v0.10.0 新增 `scripts/campaign-1500.mjs` 确定性场景回归脚本（1500 轮/10,121 探测，临时工作区，报告写入 reports/）；`lib/chart-workbench.js` 为列画像增加按绝对路径 + `mtimeMs`/`size` 校验、50 条上限的进程内缓存，文件变化自动失效。
- MCP/CLI 适配器仅导出 32 个原生工具+25 prompts；浏览器 UI 不入 MCP。

## 已移除

v0.2.0 的 `dsh-zotero@1.6.1` 内部依赖、`cordis.patch.yml` 的 zotero/scholarly/reader 行、`lib/zotero.js`、`research_zotero` 工具、Zotero 测试均已删除。历史文档 `docs/RELEASE-v0.2.0.md` 只作记录。

## 扩展点

- 新工具：定义 schema/execute/render，放进 `createResearchTools` 返回数组；加纯函数 + 集成测试；运行 `scripts/export-tools.mjs` 更新 `dist/`。
- 新技能：`lib/skills.js` 的 `{id,title,description,whenToUse,steps,deliverables,checks}`；`node scripts/export-prompts.mjs`。
- 新数据模块沿用 `withFileLock` + `readJsonFile/writeJsonFile`，数据都放 `.research-suite/` 下。
- 新客户端 UI：只使用 DSH slots；pixel view 要遵循 [RESEARCH-MODE.md](RESEARCH-MODE.md) 的视觉/可访问性原则。

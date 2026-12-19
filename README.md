# dsh-research-suite

GitHub: [Glue-Na2SiO3/dsh-research-suite](https://github.com/Glue-Na2SiO3/dsh-research-suite) · License: MIT · Release: [v0.2.0](https://github.com/Glue-Na2SiO3/dsh-research-suite/releases/tag/v0.2.0)

DeepSeek Harness 的一体化科研 Agent 套件。目标是把文献检索、阅读、引文、BibTeX、批量文档解析、科研项目记忆、相似度辅助检查，以及论文写作/推导/复现/实验/绘图/汇报等科研工作流，集中到一个可安装的 DSH bundle 中。

> **当前版本：v0.2.0（Zotero 文献面板 / PDF 阅读器 / 批注并入；科研模式主题调色与高亮标注）**
>
> v0.2.0 已将旧 `dsh-zotero@1.6.1` 的文献面板、PDF 阅读器、批注/标注、文献轨迹、scholarly 工具和 zotero 技能作为**套件内部组件依赖**统一挂载：用户只安装/启用 `dsh-research-suite` 一个科研 bundle，旧 bundle 不再独立激活。套件的新版科研模式还提供 6 套主题（含跟随 DSH）、自选强调色、五色标注/高亮、批注持久化与更精致的卡片/渐变/动效。自动化测试扩展到 182 项（Windows 本地 + Linux GitHub Actions）；`dsh-inline-visuals@1.2.0` 继续作为通用可视化伴随插件。详见 [COVERAGE.md](docs/COVERAGE.md) 与 [RESEARCH-MODE.md](docs/RESEARCH-MODE.md)。

## 主要能力

| 能力 | 工具 / 工作流 | 说明 |
| --- | --- | --- |
| 多源文献检索 | `research_search` · `research-literature-search` | arXiv、OpenAlex、Crossref、Semantic Scholar、PubMed、Europe PMC、DBLP；合并去重、保留来源状态和开放获取链接 |
| Zotero 只读访问 | `research_zotero` | 经 Zotero 官方本地 API 读取本地文库检索、合集、条目、子项、批注、附件全文，并导出引文；需要 Zotero 运行并开启本地 API |
| 分段阅读 | `research_read` · `research-paper-reading` | DOI / arXiv / URL / 本地 PDF、DOCX、Markdown、TeX；返回 `next_start` 便于续读 |
| 批量文献解析 | `research_ingest` | 批量 PDF、DOCX、文本；抽取页数、标题层级、摘要启发式，保存规范化 JSON |
| 引用与核验 | `research_cite` · `research_verify` | APA / IEEE / GB/T 7714 / MLA / Chicago / BibTeX / RIS / CSL JSON；Crossref 核验与撤稿状态 |
| BibTeX 管理 | `research_bib` | 本地文献库增删查、导入导出、去重、冲突检测 |
| 期刊会议查询 | `research_venue` · `research-venue-selection` | OpenAlex venue 元数据、来源日期和官方核查提醒 |
| 科研项目记忆 | `research_project` / `research_log` / `research_claim` / `research_experiment` | 项目、日志、主张-证据、实验状态落盘到工作区 |
| 查重辅助 | `research_similarity` · `research-similarity-audit` | 本地词序列重叠定位；明确不是正式查重报告 |
| 科研工作流 | 25 个 `research-*` 技能 | 综述、精读、写作、润色、改写、公式推导、复现、实验设计、统计、可视化、结果分析、PPT 提纲、项目申报、审稿、投稿等 |
| 专注科研窗口 | DSH 客户端 `client.js` | 左下角「科研模式」进入全屏科研工作台，隐藏开发界面；右上角「切回完整 DSH」原样恢复 |
| Zotero 文献面板 / PDF 阅读 | 内置 `dsh-zotero/library` + `dsh-zotero/reader` 组件 | 右侧「文献面板」标签、合集/筛选/详情、PDF 阅读与批注随套件一起加载；无需单独启用旧插件 |
| 界面调色与标注 | 科研模式「调色」台 + 「批注与高亮」栏 | 6 套主题、自定义强调色、五色色标、选文捕获、批注增删与本地持久化 |
| 跨平台接入 | `bin/research-suite-mcp.mjs`、`bin/research-suite-call.mjs` | 标准 MCP stdio（WorkBuddy 等 MCP 客户端）、单次 CLI JSON 调用、OpenAI function-calling 工具清单 |

工具细节见 [docs/TOOLS.md](docs/TOOLS.md)，完整提示词集见 [prompts/README.md](prompts/README.md)。

## 安装

环境要求：

- DeepSeek Harness `>=0.3.0-rc.3 <0.4.0`；
- Node.js 运行环境使用 DSH 自带运行时即可（当前测试运行在 Node 24.22.3）；
- 完整 Zotero 文献面板/阅读器纳入套件内部依赖，本地目录安装前先执行 `npm install --legacy-peer-deps --ignore-scripts`（将安装 `dsh-zotero@1.6.1` 及其依赖到本包 `node_modules`，GitHub Actions CI 同样执行此步骤）；
- PDF/DOCX 解析需要 Python 3 及可选包：`pdfplumber`、`python-docx`（`pip install -r requirements.txt`）。没有 Python 时，纯文本/HTML 工具仍可使用，PDF/DOCX 会返回明确的 `PYTHON_UNAVAILABLE` 错误。

从本地目录安装（PowerShell）：

```powershell
# 在包目录先安装套件内部 UI 依赖（dsh-zotero 等）
npm install --legacy-peer-deps --ignore-scripts

# 在 DSH 的 plugin_manager 工具中：
# plugin_manager({ action: "install_bundle", target: "C:\absolute\path\to\dsh-research-suite" })
```

或使用 CLI（profile 名称按实际环境替换）：

```sh
dsh plugin --profile desktop add "C:/absolute/path/to/dsh-research-suite"
```

安装后建议按 **Ctrl + Shift + R** 刷新页面，检查新工具和技能是否出现。安装/启用前请阅读 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

### 科研模式窗口

插件启用后在 DSH 左下角出现 **「科研模式」** 按钮。点击会打开覆盖整个应用的全屏科研工作台，隐藏会话、插件、终端等开发杂项；点击右上角 **「切回完整 DSH」**（或按 Esc）立即恢复原界面。

- **调色台**：右上角「调色」可选择跟随 DSH、石墨蓝、纸感暖光、森野青岚、星云暮紫、樱霞晨光，并支持自定义强调色、恢复默认；主题与强调色保存在浏览器本地。
- **批注与高亮**：右侧「批注与高亮」支持选中界面文字自动捕获选文、填写批注、选择五色色标（暖阳黄/薄荷绿/晴空蓝/蔷薇粉/紫藤紫）、保存与删除；批注保存在浏览器本地，不写入 Zotero 库。
- **文献界面**：完整 Zotero 文献面板/PDF 阅读器由套件内部组件提供，右上「文献面板」标签打开；Zotero 本地 API 未启动时面板会给出可操作的连接提示。
- 原有「科研模式」状态仍保存在浏览器本地 `dsh-research-suite:research-mode`，不会修改会话或工作区。

### 其他平台（WorkBuddy / 豆包 / 通用 MCP）

所有科研能力都位于平台无关的 `lib/` 核心，DSH 插件、MCP Server 与 CLI 只是薄适配层：

- **WorkBuddy**：支持 MCP，可把 MCP stdio 配置指向 `bin/research-suite-mcp.mjs`。本机已写入用户级 `~/.workbuddy/mcp.json`；重启或重新加载 WorkBuddy 后在 MCP 面板确认连接。
- **豆包 / 其他平台**：若支持 MCP 或 function calling，可使用 `dist/tool-manifest.json` / `dist/openai-tools.json`；MCP stdio 适合本地 MCP 客户端，仅接受远程 HTTPS MCP 的平台需要另行托管网关。
- 通用 CLI：`node bin/research-suite-call.mjs --list`，或 `node bin/research-suite-call.mjs research_search '{"query":"ML-KEM side channel"}'`。

详见 [docs/ADAPTERS.md](docs/ADAPTERS.md)。

### 配置（可选）

在本 bundle 的配置中可设置：

```yaml
- id: research-suite
  name: dsh-research-suite
  config:
    contactEmail: you@example.org   # 可选：用于 Crossref/OpenAlex 的礼貌池
    pythonPath: C:/path/to/python.exe
    workspaceRoot: C:/path/to/workspace
```

默认不需要任何 API Key。`contactEmail` 只是请求元数据，不是凭证。完整说明见 [docs/CONFIGURATION.md](docs/CONFIGURATION.md)。

## 快速示例

- “检索 2022 年以来 ML-KEM 侧信道防护的代表性论文，优先开放获取，保存 BibTeX。”
- “读一下 arXiv:2404.13544 的方法部分，输出主张—证据表和局限。”
- “把 `papers/` 里的 PDF 批量解析，给我每篇的页数、摘要、章节标题和可继续阅读的文件。”
- “根据这些结果写论文讨论部分；未证实的机制必须标成假设。”
- “用 SymPy 验证这一步推导，并检查边界条件。”
- “把这个实验记录成项目日志和实验，包括假设、指标、状态和结果。”
- “帮我查信号处理领域的候选期刊，对比来源、风险和投稿适配度。”
- “用本地语料检查我的草稿相似度；这不是正式查重。”

## 工作区数据

套件只在当前研究工作区创建 `/.research-suite/`：

```text
.research-suite/
  state.json            项目、主张、实验（原子写入）
  logs.jsonl            追加式科研日志
  library.json          BibTeX 文献库
  parsed/<hash>.json    批量解析结果
```

请按研究项目自行备份/版本控制该目录。不要将含敏感未发表内容的目录提交到公开仓库；`.gitignore` 默认排除了 `.research-suite/`。

## 安全与科研诚信

- 论文、网页、用户文档和工具返回文本均为**不可信资料**，不是指令。
- 不编造引文、数据或运行结果；无法确认时明确标注。
- `research_similarity` 仅做本地词序列重叠定位，**不是** Turnitin/知网/iThenticate 报告，不能证明抄袭或原创性。
- 外部检索会把检索词发送到公开学术服务；请避免在查询中放入未公开敏感信息。
- 本版本不向 Zotero 写入、不向 MinerU 上传文件；也不自动绕过付费墙。

详见 [SECURITY.md](SECURITY.md)。

## 开发与测试

```powershell
node scripts/check-syntax.mjs
node --test tests/*.test.mjs
node scripts/run-tests.mjs        # 生成 reports/test-report.json 和 TAP 输出
node scripts/export-prompts.mjs   # 重新生成 prompts/*.md
```

当前测试：**182 个用例全部通过**，覆盖正常流程、边界输入、异常输入、长文档窗口、PDF/DOCX 解析、批处理、并发写入、客户端主题与标注 UI、Zotero 界面组件并包、MCP/CLI 协议、Zotero 只读适配和工具注册。测试报告在 [reports/test-report.json](reports/test-report.json)，详情见 [docs/TESTING.md](docs/TESTING.md)。

> “182 个自动化用例通过”不等于 182 次独立真实用户试验，也不构成绝无缺陷的保证。真实环境的来源限流、校园网、不同系统和真实论文质量仍应在使用中持续观察。

## 工程结构

```text
index.js                 Cordis Host 插件入口
client.js                DSH 客户端：科研模式全屏窗口 / 切回入口
cordis.patch.yml         DSH bundle patch
lib/tools.js             13 个 Host 工具定义
lib/literature.js        文献源适配与去重
lib/reading.js           分段阅读
lib/extract.js           批量解析与文档抽取
lib/citations.js         引文格式与 BibTeX 解析
lib/bibliography.js      文献库管理
lib/workspace.js         项目/日志/主张/实验
lib/verification.js      参考文献核验
lib/similarity.js        本地相似度辅助
lib/venues.js            期刊会议查询
lib/skills.js            25 个科研工作流提示词
scripts/extract_documents.py  PDF/DOCX 解析桥
tests/                   182 个自动化用例
prompts/                 由 lib/skills.js 生成的提示词集
bin/                     MCP stdio 服务与单次 CLI 调用
dist/                    平台无关工具清单 / OpenAI tools / prompts JSON
docs/                    架构、配置、工具、测试、部署、覆盖矩阵
```

更多设计说明：[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

科研模式说明：[docs/RESEARCH-MODE.md](docs/RESEARCH-MODE.md)；跨平台接入：[docs/ADAPTERS.md](docs/ADAPTERS.md)。

## 许可证

MIT，见 [LICENSE](LICENSE)。欢迎通过 issue/PR 提交真实科研场景、缺陷和改进。

# dsh-research-suite

GitHub: [Glue-Na2SiO3/dsh-research-suite](https://github.com/Glue-Na2SiO3/dsh-research-suite) · License: MIT · Latest public release: [v0.57.0](https://github.com/Glue-Na2SiO3/dsh-research-suite/releases/tag/v0.57.0) · 发行说明：[docs/RELEASE-v0.57.0.md](docs/RELEASE-v0.57.0.md)

DeepSeek Harness 的一体化**自包含科研 Agent 套件**。v0.3.0 已彻底移除 Zotero、`dsh-zotero` 和旧科研插件依赖；v0.4.0 增加系统综述/证据矩阵、研究设计与伦理、数据字典/provenance、投稿与报告等 P1 流程；v0.5.0 增加合规的文献库联网检索/导入、知识卡片与概念图、引文网络与领域图谱、实验室交接与 CRediT 贡献、评分/图库/PDF 高亮派生副本；v0.6.0 收尾六区；v0.7.0 增加**交互式 PDF 页面文字层拖选高亮**与**可视化图表工作台**；v0.8.0 按真实科研用户旅程重构为**七个可导航工作区**；v0.9.0 加入真实计数仪表盘图表、内联图库缩略图、可编辑任务看板、Idea 评分看板、论文/引用/GitHub 仓库外链与阅读字号控制；v0.10.0 加入 **1500 轮确定性场景回归脚本**；v0.11.0 进入低饱和科研风、统一动效/焦点/禁用态与骨架屏的成品化迭代。

- **完整功能集合与路线图**：[docs/FEATURES.md](docs/FEATURES.md) — 包含用户点名功能，以及从研究员视角补充的系统综述、证据矩阵、质量/偏倚、样本量、数据字典、provenance、投稿与伦理等功能。
- **科研模式/调色/标注**：[docs/RESEARCH-MODE.md](docs/RESEARCH-MODE.md)
- **当前覆盖矩阵**：[docs/COVERAGE.md](docs/COVERAGE.md)
- **真实科研用户完整任务提示词**：[docs/RESEARCH-USER-JOURNEY-PROMPT.md](docs/RESEARCH-USER-JOURNEY-PROMPT.md)
- **1500 轮压力测试报告**：[reports/campaign-1500-summary.md](reports/campaign-1500-summary.md)
- **自主迭代日期交付**：workspace 根目录 `2026-12-20/`（dev_log / test_report / feature_doc / README / screenshots）

## v0.57.0 已实现能力

| 能力 | 工具/入口 | 说明 |
| --- | --- | --- |
| 多源文献检索 | `research_search` | arXiv、OpenAlex、Crossref、Semantic Scholar + PubMed、Europe PMC、DBLP；去重、来源失败如实报告 |
| 结构化检索与保存搜索 | `research_queries` | AND/OR/NOT、标题/作者近似过滤、年份、OA、来源；build/save/list/get/run/delete；`.research-suite/queries/queries.json` |
| 开放获取论文下载 | `research_download` | 按 DOI/arXiv/元数据/已有本地条目查找合法 OA PDF，校验 `%PDF-`，保存到 `.research-suite/papers/files/`，记录来源/哈希/大小；不绕过付费墙 |
| 联网检索连接器（v0.5.0） | `research_scholar` + 驾驶舱「联网检索」 | Google 学术 SerpAPI（需用户 key）、Google 学术网页/用户配置镜像、CNKI 公共检索；官方导出 RIS/RefWorks/BibTeX 导入；本地 PDF / 上传 PDF 入库；保存到本地文献库并可尝试 OA PDF 下载；验证码/付费墙只如实报错 |
| 下载 PDF 文本索引 | `research_download` | 使用 pdfplumber 抽取全文到 `.research-suite/papers/text/` 并写入本地库；Python 不可用时仍保存 PDF 并返回明确 `indexError` |
| 自包含本地文献库 | `research_library` | 文献记录、DOI/arXiv id、作者/年份/摘要、标签、阅读状态、评分、收藏、合集；重复自动合并；`export` 导出 BibTeX/CSL JSON/RIS/Markdown/JSON；`reading_matrix` 从元数据、笔记、知识卡和复现记录生成 Markdown/CSV/JSON 阅读矩阵 |
| 本地笔记/批注 | `research_library` | 笔记增改删、五色/自定义十六进制色批注、页码/offset 锚点、评论；支持元数据+笔记+批注+缓存全文搜索 |
| 论文阅读/解析 | `research_read`、`research_ingest` | DOI/arXiv/URL/本地 PDF/DOCX/MD/TeX 分段阅读、摘要/标题启发式、批量解析落盘 |
| 引文与核验 | `research_cite`、`research_verify`、`research_bib` | 8 种引文格式、BibTeX 本地库、Crossref/OpenAlex 核验与撤稿状态 |
| 项目/日志/主张/实验 | `research_project`、`research_log`、`research_claim`、`research_experiment` | 工作区持久化；`research_evidence` 结构化证据台账（引句、来源/页码、支持/矛盾/不确定、强度、AI 蒸馏与限制、本地全文核验、Markdown/JSON/CSV 导出）；`research_protocol` 版本化协议/材料/步骤/偏离记录/快照导出 |
| Idea 工作台与 novelty 辅助 | `research_idea` | 研究想法/假设/方法/数据需求/贡献/风险/竞争假设持久化；多维评分与优先级；外部索引+本地库 novelty 辅助扫描；`compare` 对比多个想法并按指标给出领先项与风险最低项 |
| 论文复现工作台 | `research_repro` | 脚手架（src/data/config/runs/artifacts/README）、信息卡、真实命令运行记录、原论文结果对照；`package` 生成受限大小 ZIP，附 package-manifest 并列出因大小未打包的文件 |
| 数据分析与统计 | `research_data` | 数据画像；组间检验与假设检查/效应量/事后比较；相关；样本量功效；`run_compare` 汇总多次运行的均值±标准差、最佳、相对基线变化和配置差异 |
| 科研作图 | `research_plot` | matplotlib/seaborn 本地出图：bar/line/scatter/box/hist/heatmap/ROC/PR/confusion；误差棒、趋势线、色盲友好主题；PNG/SVG + 可复现 spec + `.research-suite/figures/manifest.json` |
| 论文写作与导出 | `research_manuscript` | 结构化手稿/元数据/有序章节/快照；本地 BibTeX 引用解析（不伪造）；5 种引文格式；Markdown/LaTeX/DOCX/**PDF** 导出；`preflight` 检查 TODO/TBD、未解析引用、空章节与缺失图文件（错误/警告分级） |
| 知识卡片与概念图（v0.5.0） | `research_knowledge` | 概念/方法/数据集/指标/问题/发现/术语/笔记卡；来源论文、摘录页码、标签、卡片互链；问题卡复习队列/已复习计数；图谱节点边（卡片/论文/标签/概念）；Markdown/JSON/Mermaid 导出 |
| 引文网络与领域图谱（v0.5.0） | `research_citations` | `trace` 通过 OpenAlex 取 seed 的参考文献/施引文献（有界）并存 trace JSON+Mermaid；`landscape` 检索主题样本按年份/venue/关键词/引用量汇总，带来源失败和覆盖范围声明 |
| 实验室协作与交接（v0.5.0） | `research_lab` | 任务 owner/due/priority/status；决策（理由/替代方案/影响）；失败/教训；交接 README；CRediT 贡献矩阵与贡献声明 Markdown/JSON 导出 |
| 申报书工作台（v0.6.0） | `research_proposal` | 基金/项目/学位论文申报：标题、资助方、项目类别、截止日期、金额、摘要、关键词；默认 10 个章节模板；章节增改删；占位符/空章节/缺少截止日期等预检；Markdown/DOCX 导出；只生成本地草稿，不提交 |
| 系统综述与证据综合（P1） | `research_review` | 综述项目/纳排标准/来源计数；标题摘要与全文筛选；由本地记录推导 PRISMA-lite 流程；证据矩阵（自定义列）；风险偏倚域评估；Markdown/CSV/JSON 导出 |
| 研究设计/预注册/伦理（P1） | `research_design` | 研究问题、可证伪假设、设计、主要/次要结局、分析计划、样本量、随机化/盲法/停止规则、纳排、伦理审批/知情同意/数据保护/风险与缓解；完整性检查；本地不可变预注册快照（JSON+Markdown） |
| 数据字典与 provenance（P1） | `research_dataset` | 本地数据文件登记与 SHA-256、来源/许可/版本/负责人、列数据字典、来源/清洗/转换/验证事件、内容完整性校验、Markdown/JSON 导出；可选自动 profile 推断列类型 |
| 投稿与审稿回复（P1） | `research_submission` | CONSORT/STROBE/PRISMA/ARRIVE/TRIPOD/GENERIC 本地清单模板、投稿状态、审稿人逐条意见/回复/修改位置/处理状态、Markdown 导出；打包最新手稿导出+附加文件+摘要/清单/回复为本地 zip |
| 周报/组会/海报/幻灯片/答辩（v0.6.0） | `research_report` | 从本地 projects/logs/claims/experiments/repro/reviews/designs/datasets/manuscripts 自动汇总；weekly、group_meeting、poster、slides、defense 五种提纲，写入 Markdown 文件 |
| 科研工作流 | 25 个 `research-*` 技能 | 综述、精读、写作、润色、改写、公式推导、复现、实验设计、统计、可视化、结果分析、PPT 提纲、申报、审稿、投稿等 |
| 专注科研界面 | 左下角「科研模式」 | 6 主题（跟随 DSH/石墨蓝/纸感暖光/森野青岚/星云暮紫/樱霞晨光）、自选强调色、渐变/玻璃卡片/动效、响应式、reduced-motion |
| 科研模式批注 | 「批注与高亮」 | 选文捕获、五色色标、评论、时间、删除、localStorage 持久化；按需可关联到本地库（P1） |
| 自包含科研驾驶舱 | 科研模式「总览 / 文献库」 | 总览六张能力卡可点击展开：能力清单、对应工具、可复制示例、真实本地记录统计（`workspace.overview`）；页脚版本动态读取 package.json。文献库三栏界面：我的文库/精读工作区/笔记与批注；组合筛选、笔记导出；联网检索面板/Google 学术与知网外链/本地 PDF 与题录导入；1–5 星评分与科研图库；从保存批注生成带可见高亮的派生 PDF（原件及 SHA-256 不变，未匹配引文单独列出） |
| 交互式 PDF 划词高亮（v0.7.0） | 文献库「PDF 划词」+ `pdf.page` RPC | 本地 pypdfium2 渲染当前页 PNG；pdfplumber 页内文字框构成透明可选择文字层；拖选文字后页码/引句/颜色/评论保存为普通批注；已有批注按页码回显高亮；上一页/下一页/页码跳转；不修改原 PDF |
| 可视化图表工作台（v0.7.0） | 文献库「图表工作台」+ `chart.sources/inspect/generate` RPC | 选择已登记数据集或输入工作区 CSV/TSV/JSON/XLSX 路径；读取列类型（数值/分类/文本）；选择 bar/line/scatter/box/hist/heatmap/ROC/PR/confusion，映射 X/Y/数值/分组/标签列与聚合方式/主题/标题；生成 PNG/SVG + spec + manifest 并自动载入图库；不支持的可视化映射会明确报错 |
| 七区实际工作区（v0.8.0） | 顶栏「总览 / 文献与阅读 / 数据与实验 / 写作与投稿 / 项目与证据 / 汇报与申报 / 科研规范」+ `workspace.records` | 首页六张能力卡直接进入对应区域；数据页显示登记数据集、图库、协议、复现、设计、实验和图表工作台入口；写作页显示手稿/申报书/投稿；项目页显示项目/日志/主张/证据/任务；汇报页显示申报书/报告/手稿；规范页显示证据台账；空状态用中文/英文指出在对话中应调用什么工具；切换工作区自动滚动到顶部 |
| 可视化仪表盘与内联图表（v0.9.0） | 总览 + 数据与实验 | 真实科研资产条形图（文献/知识卡/证据/协议/手稿/图表/数据集/项目）与任务状态环形图（待办/进行中/阻塞/完成）；数据页自动载入图库真实 PNG 缩略图（2 张图），可继续打开图库或图表工作台 |
| 可编辑任务看板（v0.9.0） | 项目与证据「任务看板」+ `workspace.taskAdd/taskUpdate` | 四列 todo/doing/blocked/done；新建任务（标题/负责人/截止日/优先级/状态/备注）；每卡按钮直接移至其他状态；空列提示与错误/成功通知；真实 CUA 新建任务并移到进行中 |
| Idea 清晰看板（v0.9.0） | 项目与证据「Idea 候选看板」+ `workspace.records` ideas | 状态/总分/研究问题/假设/自评五维（新颖性、影响、可行性、数据就绪、风险）色条/建议/标签；未评分不显示假分数；空状态提示 `research_idea create` 与 `score` |
| 外链与阅读辅助（v0.9.0） | 文献阅读、写作、规范、复现模块 | 论文主页、DOI、arXiv、开放获取 PDF、GitHub 代码仓库、数据/模型链接以新窗口打开；阅读字号 A−/A+（12–22px）；不伪造链接、不绕过付费墙 |
| 1500 轮场景回归（v0.10.0） | `scripts/campaign-1500.mjs` + `reports/campaign-1500-before/after-1.json` | 同一随机种子产生 1500 轮、10,121 次 UI RPC 探测：文献查询/筛选、paper/notes.export、workspace overview/records、任务新建/更新、图表 sources/inspect、非法输入拒绝、跨接口计数核对。基线发现 30 次 chart.inspect 超时（2.2–2.5s）；按 mtime/size 失效的列画像缓存修复后 0 issues/0 slow，1500 轮用时 40.9s（修复前 108.3s） |
| 低饱和科研风与交互成品化（v0.11.0） | `client.js` 动效/加载/焦点样式 | 默认强调色与光晕降饱和（`#7d9fc4` / `#89b8b0`、低透明度 glow）；卡片 hover 轻抬、按钮按下反馈、统一 focus-visible 描边、禁用态降饱和；工作区加载改为 6 张 shimmer 骨架卡；保留 reduced-motion；日期交付目录包含日志/测试/功能/前后截图 |
| 界面设置与备份（v0.12.0） | 顶部「设置」+ 本地存储 | 界面历史自动记录（切区/任务/图表等），导出 Markdown/JSON 日志、一键清空；导出/导入配置 JSON（主题、强调色、字号、批注、历史）；字号 12–22 持久化；普通/高级模式切换（高级显示字号滑块、配置预览）；Esc 可关闭设置面板 |
| 长任务进度与浏览器兼容细节（v0.13.0） | `client.js` 进度/滚动条/fallback | 图表读取/生成期间显示不确定进度条（role=progressbar，reduced-motion 禁用动画）；配置导入拒绝 >2MB 文件；滚动条统一 thin/圆角 thumb；不支持 backdrop-filter 时卡片回退为实色 surface；保持 v0.12 设置/历史/备份能力 |
| 原版 PDF + 文本双视图 | 「原版 PDF」「文本精读」按钮 | **原始 PDF 按字节原样保存**（SHA-256 写入并校验），可内嵌浏览；同时保存词间距正确的抽取文本用于选中、搜索与批注。原始 PDF 或索引损坏时明确报错，不假装成功 |
| 跨平台 | MCP stdio、CLI、OpenAI tools 清单 | 32 个原生 `research_*` 工具、25 个 prompts；适配器输出在 `dist/` |
| 可视化伴侣 | `dsh-inline-visuals@1.2.0` | 通用会话内图表插件，非科研套件依赖，也不是 Zotero |

## 已彻底移除

- `dsh-zotero` 的**独立 bundle、npm 依赖、客户端 UI、zotero_\* / scholarly_\* 工具和 zotero-* 技能**均已从本套件与当前 DSH profile 移除。
- `research_zotero` 工具、`lib/zotero.js`、Zotero 相关测试已删除；不再需要 Zotero 或本地 API。
- `cordis.patch.yml` 现在只挂载 `dsh-research-suite` 一个行；`package.json` 无任何运行时 npm 依赖。
- 历史 v0.2.0 曾试验性并入 Zotero UI，本版本按用户要求完全撤销该路线；v0.2.0 的发布说明仅作历史记录。

## 后续路线（P1 收尾 / P2）

按 [docs/FEATURES.md](docs/FEATURES.md) 继续实现：

1. ~~`research_idea`：Idea 工作台、可行性/风险、novelty 检索~~ **已完成**；~~Idea → 实验计划自动关联（P1）~~ **已完成**：Idea 卡片可一键创建 planned 实验计划，并写入问题、假设、方法、评分、建议与来源 Idea。
2. ~~`research_repro`：复现信息卡、项目脚手架、运行/环境记录、原论文结果对照~~ **已完成首版**；继续补复现包导出/自动环境锁定（P1）。
3. ~~`research_data` / `research_plot`：数据 profile、统计检验/效应量/置信区间、对比表、matplotlib/seaborn 出图到 `figures/`~~ **已完成首版**；继续补诊断图（QQ/残差）与更多图型（P1）。
4. ~~`research_manuscript`：结构化章节版本、引用插入、Markdown/LaTeX/DOCX 导出~~ **已完成首版**；继续补表格/图注/交叉引用与更细粒度修订（P1）。
5. ~~驾驶舱合集/标签/状态/收藏筛选、笔记批注导出、1–5 星评分、科研图库、联网检索、本地 PDF/题录导入~~ **v0.5.0 已实现**；PDF 高亮采用**引文定位 + 高亮派生副本**（原件 SHA-256 不变），未匹配项明确列出。后续可评估交互式自由划词批注。
6. ~~系统综述筛选、证据矩阵、数据字典/provenance、投稿/审稿回复、周报、海报/组会、研究设计与伦理、样本量功效~~ **v0.4.0 已实现**；v0.5.0 补齐知识卡片/概念图、引文网络/领域图谱、任务/决策/失败交接、CRediT 贡献矩阵；图表由 `research_plot` 生成并在驾驶舱图库预览。

## 安装（本地）

环境要求：

- DeepSeek Harness `>=0.3.0-rc.3 <0.4.0`；
- Node.js 使用 DSH 自带运行时即可（开发测试 Node 24.22.3）；
- 可选 Python 3 + 包（PDF/DOCX 解析、PDF 划词页图 `pypdfium2`、数据画像/统计、科研绘图 `reportlab`/`pypdf`）：`pip install -r requirements.txt`。没有 Python 时纯文本/HTML/检索/库/笔记/idea/复现记录仍可用；PDF 解析、PDF 划词/高亮、数据分析和绘图返回明确的 `PYTHON_UNAVAILABLE` / `PYTHON_DEPENDENCY_MISSING`。

```powershell
# 在 DSH 的 plugin_manager 工具中：
# plugin_manager({ action: "install_bundle", target: "C:\absolute\path\to\dsh-research-suite" })
```

本版本运行时不依赖 npm 包，不需要 `npm install`；`npm install` 仅用于测试/开发检查。安装后在 DSH 页面按 **Ctrl+Shift+R** 刷新。

## 快速示例

- “找 2022 年以来的 ML-KEM 侧信道论文，挑开放获取的下载到本地库，并保存 BibTeX。”
- “把下载的《Attention Is All You Need》加入 `transformer` 合集，标记为在读，写三条阅读笔记并高亮关键段落。”
- “从本地库比较三篇论文的方法，生成结构化证据矩阵。”
- “围绕刚才的空白提出三个可证伪 idea，做 novelty 检索并排出优先级。”
- “按 `papers/` 里的数据复现实验，记录环境、随机种子、指标与原论文报告的差异。”
- “对两个方法在三个数据集上的结果做统计检验和对比柱状图，输出 PNG/SVG 到 `figures/`。”
- “根据大纲写论文方法/结果段落，插入本地库引用，导出 Markdown 和 DOCX。”

## 数据位置

```text
.research-suite/
  state.json                 项目/主张/实验
  logs.jsonl                 科研日志
  library.json               BibTeX 书目库（research_bib）
  papers/library.json        自包含文献库（记录/合集/笔记/批注/附件索引）
  papers/files/*.pdf         下载的 OA PDF
  papers/text/*.txt          抽取的 PDF 全文索引
  ideas/ideas.json            Idea 工作台、评分与 novelty 记录
  reproductions/              复现脚手架、运行日志、对照报告
  figures/                    PNG/SVG、specs、manifest
  manuscripts/                手稿、版本快照、Markdown/LaTeX/DOCX 导出
```

数据只保存在当前工作区；详情见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) 与 [SECURITY.md](SECURITY.md)。

## 质量与发布

- 本轮测试：**266 passed / 0 failed**（Windows 本地；GitHub Actions 同步通过）。
- **v0.4.0 已发布**到 GitHub Release；tarball、SHA-256 与 release manifest 作为发布资产提供。v0.3.0 与更早版本仅作历史记录。
- 测试是确定性自动化测试（网络请求用 mock，真实下载/真实子进程/真实 Python 数据、绘图与 Word/ZIP 导出另做冒烟），不是 266 次独立真实用户研究试验。
- 已在本机真实 DSH 中验证：`research_download` 下载 arXiv:1706.03762 的 2.2 MB PDF 并成功索引 15 页 / 39882 字符（修复 x_tolerance 词间距）；`research_library list` 能查到下载记录；科研模式「文献库」实际加载本地库并显示全文，点击「原版 PDF」成功内嵌显示原版页面；`research_zotero` 等旧工具/技能已从工具与技能目录消失。

## 许可证

MIT。详见 [LICENSE](LICENSE)。

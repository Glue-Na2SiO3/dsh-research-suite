# 覆盖矩阵（v0.10.0）

完整的 P0/P1/P2 功能集合、研究员补充能力、界面设计原则和实施顺序见 **[FEATURES.md](FEATURES.md)**。本页只记录当前已经实现并经测试/实测的部分，避免把“列入计划”误写成“已经完成”。

## 已实现

| 领域 | 已实现 | 证据 |
| --- | --- | --- |
| 去 Zotero 化 | `package.json` 无 `dsh-zotero`/dependencies；`cordis.patch.yml` 只挂 `research-suite`；`research_zotero`、`lib/zotero.js`、zotero/scholarly 技能/工具已删除；DSH profile 中 dsh-zotero bundle 与 package 目录已移除 | 工具/技能目录只剩 25 个 research-* 技能；profile 检查 `profileZoteroDir=False`；`composition.test.mjs` 断言无 Zotero；265 tests pass |
| 多源检索 | `research_search`：arXiv、OpenAlex、Crossref、Semantic Scholar、PubMed、Europe PMC、DBLP；可注入 fetch，来源失败分开报告 | `tests/literature.test.mjs`；真实 PubMed/Europe PMC 成功，DBLP 反爬时如实报失败 |
| OA 论文下载 | `research_download`：按 DOI/arXiv/paperId/元数据解析；候选 PDF URL；HTTP 超时/大小限制；校验 `%PDF-`；SHA-256；保存 `.research-suite/papers/files/pdf-*.pdf`；对无 OA/非 PDF 明确报错；不绕过付费墙 | `tests/download.test.mjs`（mock PDF、重复、无 OA、非 PDF、真实文本索引）；实机下载 arXiv:1706.03762（2,215,244 bytes，15 页，39,882 字符索引，词间距修复） |
| PDF 文本索引 | 下载后使用 pdfplumber 抽取文本到 `.research-suite/papers/text/`，写入 `textFile/pageCount/textChars`；Python 缺失只影响索引并报告 `indexError`；自动发现 DSH 自带 Python；强制 UTF-8 子进程编码 | `download.test.mjs` 真实 reportlab PDF 索引；实机 arXiv 索引成功 |
| 自包含本地文献库 | `research_library`：add/list/get/update/stats/collections/collection_create/collection_add/remove/note_add|update|delete/annotation_add|delete；本地 `.research-suite/papers/library.json`；DOI/arXiv/标题去重合并；tags/collections/status/favorite/rating | `tests/paper-library.test.mjs` 8 项覆盖增删改查、过滤、合集、笔记、批注、全文搜索、汇总 |
| 本地笔记与批注 | 每条论文多条笔记（note/summary/question/reading/todo/idea）；彩色批注 quote/comment/#rrggbb/page/offset/tags；全部可搜索 | 同上；批注颜色、页码、offset 持久化 |
| 全文搜索 | `research_library list query` 搜标题/作者/摘要/标签/笔记/批注 + 缓存全文；支持 tag/collection/status/favorite 过滤与分页 | `paper-library.test.mjs` 全文索引搜索 |
| 阅读/解析 | `research_read`、`research_ingest`：DOI/arXiv/URL/本地 PDF/DOCX/MD/TeX 分段阅读；批量解析 | 既有 `extract.test.mjs` 等；本轮修复了真实中文 Windows 环境 Python UTF-8 输出 |
| 引文/核验/书目 | `research_cite`、`research_verify`、`research_bib`：8 种格式、Crossref/OpenAlex、本地 BibTeX 库 | 既有测试 |
| 科研工作流技能 | 25 个 `research-*` 工作流提示词（综述/精读/写作/润色/改写/推导/复现/实验/统计/绘图/结果/PPT/申报/审稿/投稿等） | `lib/skills.js`、`prompts/`、测试 |
| 项目管理 | `research_project`/`log`/`claim`/`experiment` 落盘工作区 | 既有测试 |
| 科研模式美化 | 6 主题 + 自定义强调色 + 重置；五色色标/选文捕获/批注/删除/localStorage；渐变标题、柔光网格、毛玻璃卡片、悬浮动效、响应式、reduced-motion | 既有 `client.test.mjs`；上一轮实机截图验证（进入/返回/主题切换/标注创建删除） |
| 自包含科研驾驶舱 | 科研模式「文献库」：左侧本地库列表/搜索、中间精读文本、右侧笔记/批注；调色台保留；通过自定义 Connection RPC 读当前会话工作区 | **实际 DSH 验证**：切换「文献库」后看到「我的本地文献库」、统计卡、2 篇本地文献、Attention Is All You Need 全文（词间距已修复），右栏笔记/批注区显示；截图确认 |
| 原版 PDF 查看 + 完整性 | 保留原始下载 PDF；`paper.pdf` 通过 RPC 返回 base64 → Blob → iframe；附件 SHA-256 校验；重复使用前/写入后/读取时校验；损坏报 `PDF_CORRUPT` | **实际 DSH 验证**：点击「原版 PDF」内嵌 Chromium PDF 阅读器显示 15 页原文与工具栏；`tests/download.test.mjs` 校验篡改后拒绝并强制修复；`tests/ui-bridge.test.mjs` 校验 base64 字节一致 |
| 驾驶舱筛选与导出增强（P1） | 左栏合集/标签/阅读状态/仅收藏组合过滤 + 清除筛选，空结果状态；阅读栏「导出笔记 MD / 导出 JSON」将当前论文的笔记+批注写入 `.research-suite/papers/exports/` | `tests/ui-bridge.test.mjs` 新增 2 项组合过滤与导出；真实 DSH 收藏筛选 2→1 篇并显示清除，导出临时笔记 Markdown 成功；测试后已还原并清理测试笔记/合集 |
| 阅读/笔记/批注 RPC | `lib/ui-bridge.js`：library/paper/pdf/note.add/note.delete/annotation.add/annotation.delete/update/notes.export；owner-only；只读取当前 session 工作区 | `tests/ui-bridge.test.mjs` 8 项；真实界面读库、筛选、导出与 PDF 成功 |
| Idea 工作台 | `research_idea`：create/list/get/update/score/novelty；`.research-suite/ideas/ideas.json`；结构化字段（问题/假设/方法/所需数据/贡献/风险/竞争假设）；加权评分+风险建议；novelty 辅助检索本地库+外部索引，记录来源失败和非正式提示 | `tests/ideas.test.mjs` 5 项；真实 DSH 工具目录出现 `research_idea`，`research_idea list` 可运行 |
| 论文复现工作台 | `research_repro`：脚手架（src/data/config/runs/artifacts/README/信息卡）；真实命令执行与 stdout/stderr/退出码/耗时/日志/指标记录；原论文 vs 本地对照报告，verdict 覆盖已给指标与容差 | `tests/reproduction.test.mjs` 5 项含真实 Node 子进程；真实 DSH 工具目录出现 `research_repro`，`list` 可运行 |
| 数据分析与统计 | `research_data`：真实 pandas/SciPy 本机执行；profile、Welch/Student/Mann-Whitney/ANOVA/Kruskal、Shapiro/Levene、效应量、Holm 事后比较、相关与线性拟合 | `tests/data.test.mjs` 前 4 项；真实 DSH `profile`/`compare` 成功 |
| 科研作图 | `research_plot`：matplotlib/seaborn；bar/line/scatter/box/hist/heatmap；PNG/SVG + spec + manifest；色盲友好主题 | `tests/data.test.mjs` 3 项绘图；真实 DSH `research_plot bar` 生成 46KB PNG + 38KB SVG，实际查看图面清晰；可复现检查 |
| 论文写作与导出 | `research_manuscript`：手稿元数据/有序章节增改删；版本快照 JSON；本地 BibTeX 引用占位符解析；APA/IEEE/GBT/MLA/Chicago；Markdown/LaTeX/DOCX 导出 | `tests/manuscripts.test.mjs` 6 项，含真实 python-docx 生成并回读；真实 DSH 创建示例手稿、快照、三格式导出，DOCX 18 段可读，引用与参考文献解析成功；顺手修复 GB/T 作者双句点与页码范围归一化 |
| 系统综述（P1） | `research_review`：综述项目/纳排/来源计数；筛选记录与 paperId 关联；PRISMA-lite；证据矩阵自定义列；偏倚域评估；Markdown/JSON/4 CSV 导出 | `tests/review.test.mjs` 6 项；223 tests |
| 研究设计与伦理（P1） | `research_design`：方案元数据/分析计划/随机化盲法/纳排/伦理字段；完整性检查；本地不可变预注册 JSON+Markdown 快照 | `tests/design-dataset.test.mjs` 前 2 项 |
| 数据字典与 provenance（P1） | `research_dataset`：SHA-256 登记、字典列、provenance 事件、完整性核验、Markdown/JSON 导出、可选 profile 自动字典 | `tests/design-dataset.test.mjs` 后 2 项；篡改检测返回 HASH_OR_SIZE_MISMATCH |
| 样本量/功效（P1） | `research_data action=power`：two-sample t / one-way ANOVA / two proportions / correlation；样本量与已实现功效、假设提示 | `tests/data.test.mjs` 新增 power 测试；真实本地 statsmodels 计算 |
| 投稿与审稿回复（P1） | `research_submission`：投稿清单模板/状态、审稿人逐条回复、Markdown 导出、最新手稿+附件的 zip 投稿包 | `tests/submission-report.test.mjs` 前 2 项；真实 DSH 创建投稿、更新回复并打包 `smoke-package.zip`（7 entries，含 MD/TEX/DOCX/PNG/摘要/清单/回复） |
| 周报/组会/海报（P1） | `research_report`：按日期/项目自动汇总本地项目/日志/主张/实验/复现/综述/设计/数据/手稿，结合手动 highlights/nextSteps 生成 Markdown | `tests/submission-report.test.mjs` 第 3 项；真实 DSH 生成 weekly + poster，读取周报内容 |
| 网络文献检索（v0.5.0） | `research_scholar`：SerpAPI Google Scholar、Google Scholar 网页/用户配置镜像、CNKI 公共搜索（验证码/403 如实报错）；`links/status`；`import` 入库+可尝试 OA PDF；RIS/RefWorks/BibTeX 导入；本地/上传 PDF 入库与索引 | `tests/scholar-web.test.mjs` 6 项（mock SerpAPI/HTML/CNKI）；真实 DSH status/links 与驾驶舱联网面板、Google 学术/知网链接、导入按钮；未绕过验证码或付费墙 |
| 知识卡片与概念图（v0.5.0） | `research_knowledge`：8 类卡片、论文来源/标签/卡片互链、问题卡复习队列、图谱、Markdown/JSON/Mermaid 导出 | `tests/knowledge-citations.test.mjs` 前 2 项 |
| 引文网络/领域图谱（v0.5.0） | `research_citations`：OpenAlex 引用 trace（references/citations，有界）JSON+Mermaid；主题 landscape（年份/venue/关键词/引用量/来源失败） | `tests/knowledge-citations.test.mjs` 后 2 项，mock OpenAlex |
| 实验室协作/贡献（v0.5.0） | `research_lab`：任务/决策/失败、交接 README、CRediT 贡献矩阵与声明 | `tests/lab.test.mjs` 3 项 |
| 驾驶舱评分/图库（v0.5.0） | 1–5 星评分写入本地库；图库从 `.research-suite/figures/manifest.json` 读取并通过受限 RPC 显示 PNG/SVG 预览 | `tests/ui-bridge.test.mjs` 图库安全预览/路径逃逸测试；client 静态断言 |
| PDF 内高亮（v0.5.0） | `scripts/highlight_pdf.py` + `pdf.highlighted` RPC + 驾驶舱「带高亮 PDF」：保存批注引文→pdfplumber 词框定位→reportlab 半透明覆盖层→pypdf 合并派生副本；原件及 SHA-256 不变；未匹配/旋转页/越界明确 skipped | `tests/pdf-highlight.test.mjs` 2 项；真实 Attention PDF 派生文件可见黄色高亮；原 SHA 未变 |
| 文献检索式与本地库导出（v0.6.0） | `research_queries`：结构化 AND/OR/NOT、年份/OA/来源、保存/更新/列表/运行后过滤；`research_library export`（BibTeX/CSL JSON/RIS/Markdown/JSON）；`reading_matrix`（知识卡/笔记/复现→Markdown/CSV/JSON） | `tests/queries-library-export.test.mjs` 4 项；真实 DSH 保存“Calibration under shift”检索式 |
| 证据台账与协议（v0.6.0） | `research_evidence`：引句/来源/定位/支持-矛盾-不确定/强度/AI 蒸馏/限制/本地全文核验/审计导出；`research_protocol`：版本快照、材料步骤、偏离记录、Markdown/JSON | `tests/evidence-protocol.test.mjs` 2 项；真实 Attention 引句本地核验成功 |
| 实验输出收尾（v0.6.0） | `research_repro package` 受限 ZIP+omit manifest；`research_plot` ROC/PR/confusion；`research_data run_compare`；`research_manuscript preflight` + PDF 导出 | `tests/analysis-exports.test.mjs` 4 项（真实 matplotlib/pypdf/reportlab）；真实已有手稿 preflight 0 问题 |
| 申报与汇报收尾（v0.6.0） | `research_proposal` 模板/章节/预检/Markdown+DOCX；`research_report` slides/defense；`research_idea compare` | `tests/proposal-report-ideas.test.mjs` 3 项 |
| 驾驶舱六区导航（v0.6.0） | 六张能力卡可点击；`workspace.overview` 真实本地计数；`app.status` 动态版本；面板列工具、已接通能力和示例 | `tests/client.test.mjs` + `tests/ui-bridge.test.mjs`；真实 CUA 点击实验与分析卡并看到 0 实验/0 复现/1 图/1 数据集与 v0.5.1 动态页脚（发版前） |
| 交互式 PDF 划词（v0.7.0） | `pdf.page` RPC + `lib/pdf-viewer.js` + `scripts/pdf_view.py`：pypdfium2 渲染页图、pdfplumber 词框透明文字层、已有批注高亮框；「PDF 划词」拖选后由词框重建空格、保存 page/quote/comment/color 批注；批注刷新后回显 | `tests/pdf-viewer.test.mjs` 2 项；真实 CUA 在 Attention 第 1 页拖选标题，捕获带空格引句，保存后显示 2 处高亮/批注 2 |
| 可视化图表工作台（v0.7.0） | `chart.sources/inspect/generate` RPC + `lib/chart-workbench.js` + Python `chart_inspect/chart_data`；登记数据集或工作区路径 → 列画像 → 9 类图型映射/聚合/主题 → PNG/SVG/spec/manifest → 图库自动刷新 | `tests/chart-workbench.test.mjs` 2 项（真实 matplotlib）；真实 CUA 用 demo scores.csv 读取 6 行/2 列并生成 bar 图，图库出现新图 |
| 真实科研用户旅程与七区工作区（v0.8.0） | `docs/RESEARCH-USER-JOURNEY-PROMPT.md`；顶栏 总览/文献与阅读/数据与实验/写作与投稿/项目与证据/汇报与申报/科研规范；`workspace.records` RPC；数据/写作/项目/汇报/规范页展示真实记录或可执行空状态；能力卡直达；切页滚顶与字体优化 | `tests/ui-bridge.test.mjs` 项目/日志 records；`tests/client.test.mjs` 七区 tab 与 area page；真实 CUA 逐页检查数据/写作/项目/汇报/规范与记录显示 |
| 视觉仪表盘/任务看板/Idea/外链（v0.9.0） | 总览真实资产条形图 + 任务环形图；数据页内联真实图缩略图；项目页四列任务板可新建任务并更新状态（`workspace.taskAdd/taskUpdate`）；Idea 候选看板显示自评五维条与建议；阅读/写作/规范/复现提供论文主页、DOI、arXiv、OA PDF、GitHub 仓库、数据链接；阅读字号控制 | `workspace.taskAdd/taskUpdate` RPC 测试；`workspace.records` ideas/papers；client 静态断言 dashboard/gallery/task/idea/chip-link；真实 CUA 新建任务→进行中、2 张缩略图、外链与字号 15→16 |
| 1500 轮场景回归与列画像缓存（v0.10.0） | `scripts/campaign-1500.mjs`：1500 轮固定种子、10,121 次 RPC 探测（library/paper/notes.export/overview/records/taskAdd/taskUpdate/scholar.links/chart.sources/chart.inspect/非法输入/交叉计数）；基线 30 个 `chart.inspect` 慢调用，mtime/size 缓存后 0 issues/0 slow，1500 轮 40.9s（基线 108.3s） | `reports/campaign-1500-before.json` / `after-1.json` / `campaign-1500-summary.md`；`tests/chart-workbench.test.mjs` 缓存失效测试；266 tests |
| 跨平台适配 | MCP stdio（32 原生工具+25 prompts）、CLI、OpenAI tools 清单 | `tests/adapters.test.mjs`；266 tests |
| GitHub 发布 | 公开仓库、v0.10.0 Release、CI Windows/Linux | 发布链接与资产见 README / GitHub Releases |

## 已移除/不再提供

- 任何 Zotero 运行依赖、本地 API、文献面板、PDF 阅读器（旧 Zotero 复刻）和 Zotero 专用工具/技能。
- 旧 `dsh-zotero` 的 34 个 SOP / 学术检索扩展工具也随之消失；后续由自包含功能逐个补齐，而不是隐藏依赖旧插件。
- v0.2.0 的“通过内部依赖复用 Zotero UI”方案已撤销；Git 历史与 `docs/RELEASE-v0.2.0.md` 仅作历史记录。

## 当前未实现（下一步主线）

见 [FEATURES.md](FEATURES.md) 的 ⬜/🟡 项，优先：

1. 扫描版 PDF 的 OCR 文字层，以及拖拽矩形/画笔/自由线条批注（当前拖选依赖 PDF 文本层，保存整词引句；无 OCR）。
2. 非文献区页面的直接编辑/新建表单：手稿编辑器已在 v0.56.0 接入页面（新建手稿、章节保存/删除、元数据、预检、Markdown/DOCX 导出）；数据/协议/证据/项目记录/汇报等仍为只读记录视图，新建、修改、删除与导出仍通过对话调用 `research_*` 工具。
3. 更深入的报告/投稿/伦理工作流等增强，详见 FEATURES.md。

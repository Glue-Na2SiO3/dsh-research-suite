# 工具参考

所有工具属于 Host，统一使用 `research_*` 名称。数值上限超出时抛 `INVALID_INPUT`，不会静默截断（列出的服务端上限除外）。

| 工具 | 作用 | 关键参数 / 限制 |
| --- | --- | --- |
| `research_search` | 多源学术检索 | `query`（2–500 字符）、`limit` 1–20、`year_from/to`、`open_access_only`、`sources`；默认 arXiv/OpenAlex/Crossref/Semantic Scholar，另有 PubMed/Europe PMC/DBLP，失败来源在 `sources[]` 报告 |
| `research_read` | 读全文/摘要，支持续读 | `target`（DOI、arXiv、公共 URL、本地 PDF/DOCX/文本）、`start`、`max_chars` 200–50000、`mode` auto/abstract；权限/无 OA 时退回摘要并说明 |
| `research_cite` | 引文格式化 | `paper` 或 `identifier` + `format`：apa/ieee/gbt7714/mla/chicago/bibtex/ris/csljson；可指定 BibTeX `key` |
| `research_verify` | 参考文献核验 | `references` 1–20 条；每条状态 verified / needs_review / not_found / unavailable / retracted |
| `research_bib` | 本地 BibTeX 文献库 | `action`: list/search/add/import/export/remove/dedupe；`content` 可为 BibTeX 或 JSON；可选 `output_file` 将导出写入工作区 |
| `research_ingest` | 批量解析文献 | `paths`（≤100）或 `directory`、`recursive`、`limit` 1–100；PDF、DOCX、txt、md、tex、csv、json、html 等；按文件报告成功/失败；完整结果写 `.research-suite/parsed/` |
| `research_venue` | 期刊/会议元数据 | `query`、`type` all/journal/conference/repository、`limit` 1–20；OpenAlex sources |
| `research_library` | 自包含本地文献库/笔记/批注 | `action`：add/list/get/update/stats/collections/collection_create/collection_add/remove/note_add/update/delete/annotation_add/delete；数据在 `.research-suite/papers/library.json`；搜索含元数据+笔记+批注+缓存全文；无 Zotero |
| `research_download` | 开放获取 PDF 下载+索引 | 用 `paperId`/`paper`/`doi`/`arxivId`、可选 `pdfUrl`；保存 `.research-suite/papers/files/`；校验 `%PDF-`、sha256；默认抽全文到 `papers/text/`；无 OA 报 `NO_OPEN_ACCESS`，非 PDF 报 `NOT_PDF`，绝不绕过付费墙 |
| `research_scholar` | Google Scholar / CNKI / 网络文献入库 | `search` provider=`google_scholar`（SerpAPI key）或 `google_scholar_web`（直接/用户配置镜像）或 `cnki`；`import` 将规范化结果存入本地库，可 `acquire:true` 尝试 OA PDF；`import_records` 支持 RIS/RefWorks/BibTeX（知网官方导出）；`import_pdf` 支持工作区 path 或 base64，校验 SHA-256 并抽全文；`links`/`status`。验证码/登录/付费墙不绕过，失败诚实报 `PROVIDER_NOT_CONFIGURED`/`PROVIDER_BLOCKED`/`PROVIDER_UNAVAILABLE` |
| `research_knowledge` | 知识卡片与概念图 | `card_add/get/update/delete/list`；卡片字段：类型/摘要/正文/问答/摘录/页码/标签/本地论文 ID/链接；`review` 问题卡队列、`mark_reviewed`；`graph` 返回卡片/论文/标签/概念节点及边；`export` Markdown/JSON/Mermaid |
| `research_citations` | 引文网络与领域图谱 | `trace` 通过本地 paperId/DOI/title 解析 seed，OpenAlex 取有界 referenced_works + citing works，保存 JSON 和 Mermaid；`landscape` 查询主题样本，返回年份、venue、标题关键词、最高引用论文、来源失败与覆盖声明 |
| `research_lab` | 实验室协作/交接/贡献 | 任务（owner/due/priority/status/links）；决策（rationale/alternatives/impact）；失败（what tried/symptom/cause/resolution/lesson）；`handoff` 生成交接 README；`contribution_set/list/export` CRediT 角色矩阵与自动声明 |
| `research_idea` | Idea 工作台/评分/novelty | `action`：create/list/get/update/score/novelty；字段：标题、问题、假设、动机、方法、替代方案、所需数据/资源、贡献、风险、竞争假设、关键词、标签、projectId；metrics 1–5 分；价值加权得到 0–100 分与风险提示；novelty 同时查外部源与本地库并记录失败源/非正式提示 |
| `research_repro` | 论文复现工作台 | `action`：create/list/get/update/run/compare；脚手架含 src/data/config/runs/artifacts/README/config card；`run` 接受 command/args/env/timeoutMs/label/metrics 并真实执行，保存 stdout/stderr/run.json；`compare` 按 tolerancePct 对照 reportedMetrics 与 run/observed，生成 verdict + Markdown/JSON 报告。verdict 仅覆盖已给指标，不等同完整复现认证 |
| `research_data` | 数据分析与统计 | `profile`（CSV/TSV/JSON/XLSX 行列/缺失/唯一值/数值描述/示例/预览）；`compare`（内联 groups 或 path+valueColumn/groupColumn；auto/Welch/Student/Mann-Whitney/ANOVA/Kruskal；Shapiro/Levene、均值 CI95、效应量、显著时 Holm 校正 pairwise）；`correlate`（x/y 数组或列；Pearson/Spearman/Kendall、p、线性拟合）。声明相关/显著不等于因果 |
| `research_plot` | 可复现科研作图 | `type` bar/line/scatter/box/hist/heatmap；内联 data；可选 title/xLabel/yLabel/width/height/dpi/theme（colorblind/ocean/warm/forest）/cmap/trendline/formats/output；输出 PNG/SVG、`.json` spec 与 `.research-suite/figures/manifest.json` |
| `research_manuscript` | 结构化论文写作/版本/导出 | `action` create/list/get/update/upsert_section/delete_section/snapshot/export；元数据（标题/副标题/作者/摘要/关键词/venue/语言/状态/引用样式）；章节按有序 id/text 存储；快照写入 versions；导出 `formats: markdown/latex/docx`（DOCX 为 python-docx 样式化）；引用占位符 `{{cite:key1,key2}}`/`[@key]` 仅解析本地 bibliography；缺失 key 报 `UNRESOLVED_CITATION`，不伪造参考文献 |
| `research_review` | 系统综述/证据综合 | 综述项目与纳排标准/来源记录数；`screen` 标题摘要/全文筛选（可 link 本地 paperId）；从本地筛选记录推导 PRISMA-lite 计数；`matrix_upsert` 证据矩阵（默认/自定义列）；`bias_upsert` 风险偏倚工具/域 judgement（low/some_concerns/high/unclear）/理由；`export` Markdown/JSON + 4 张 CSV 表 |
| `research_design` | 研究设计与预注册 | 研究问题/设计/假设/结局/分析计划/样本量/随机化/盲法/停止规则/纳排/伦理字段（审批、同意、数据保护、风险、缓解）；完整性检查；`preregister` 本地不可变 JSON+Markdown 快照（明确非外部注册提交） |
| `research_dataset` | 数据字典与 provenance | `register` 登记本地路径并算 SHA-256/字节数，可选 `profile=true` 推断列类型；`dictionary_set` 列字典（名称/类型/描述/单位/角色/缺失策略）；`provenance_add` 事件；`verify` 校验文件哈希；`export` Markdown/JSON |
| `research_submission` | 投稿与审稿回复 | 清单模板（CONSORT/STROBE/PRISMA/ARRIVE/TRIPOD/GENERIC）、状态/venue/deadline；`checklist_set` 条目状态/证据/负责人；`reviewer_add/update` 逐条意见/回复/修改/位置/状态；`export` 清单/回复/摘要 Markdown；`package` 用 Python zipfile 打包最新手稿导出、附加文件和生成的摘要/清单/回复 |
| `research_report` | 周报/组会/海报 | `generate` kind=weekly/group_meeting/poster；从工作区项目、日志、主张、实验、复现、综述、设计、数据集、手稿（按 days/since/projectId）自动汇总，可加 highlights/nextSteps；`list/get` |
| `research_project` | 项目管理 | `action`: create/list/get/update；状态 planning/active/paused/completed/archived |
| `research_log` | 科研日志 | `action`: add/list/search；kind：note/decision/experiment/reading/meeting/idea/todo/result/error；JSONL 追加 |
| `research_claim` | 主张—证据台账 | `action`: add/list；status hypothesis/supported/contested/refuted；confidence 1–5；evidence 数组 |
| `research_experiment` | 实验记录 | `action`: add/update/list；status planned/running/completed/failed/abandoned；变量/指标数组，结果与结论 |
| `research_similarity` | 本地相似度辅助 | 草稿 `text` 或 `path`；对照 `sources`（id/label/text）或 `source_paths`；`shingle_size` 3–12，`top` 1–50；不是正式查重 |

## v0.10.0 新增 / 优化

- 无新增 MCP 工具或 RPC 端点。新增 `scripts/campaign-1500.mjs` 1500 轮场景回归脚本与报告。
- `chart.inspect` 后端列画像新增 mtime/size 缓存（同工作区同一文件未变化时复用 pandas 结果，文件追加/修改后失效；保留 50 条），修复基线 1500 轮中 30 次约 2.2–2.5s 的重复慢调用。

## v0.9.0 新增 / 扩展（界面 RPC，不是额外 MCP 工具）

- `workspace.taskAdd`：`{title, owner, due, priority, status, notes}` → 创建本地任务（复用 `addTask`），最多 500 字标题等边界由 lab 校验。
- `workspace.taskUpdate`：`{taskId, patch:{title|owner|due|priority|status|notes}}` → 修改本地任务状态/字段（复用 `updateTask`）。
- `workspace.records` 额外返回 `ideas`（含 `score`、`recommendation`、`metrics`）与 `papers` 最小题录（`title/year/venue/doi/arxivId/url/openAccessUrl`），供 Idea 看板和论文/引用链接使用；复现记录补充 `paperUrl/codeUrl/dataUrl`。
- 总览：`workspace.overview` 真实计数驱动 `.rs-asset-bars` 条形图与任务环形图；数据页用 `figures.list` + `figures.image` 内联真实 PNG 缩略图。
- 外链：文献阅读区论文主页/DOI/arXiv/OA PDF；写作与规范页 `论文与引用链接`；复现模块代码仓库/数据/论文；全部 `target=_blank rel=noreferrer noopener`，不虚构 URL。
- 阅读辅助：正文字号 12–22px 的 A−/A+ 控件；不再只提供固定字号。

## v0.8.0 新增 / 扩展（界面 RPC，不是额外 MCP 工具）

- `workspace.records`：按当前工作区返回 datasets / figures / protocols / reproductions / designs / experiments / projects / logs / claims / evidence / tasks / manuscripts / proposals / submissions / reports，供七个驾驶舱区域渲染真实记录或空状态。
- 驾驶舱顶栏：总览、文献与阅读、数据与实验、写作与投稿、项目与证据、汇报与申报、科研规范；首页六张能力卡直接进入对应区域。
- 数据与实验页：登记数据集、图库、协议、复现、设计、实验模块；可从真实数据集直接打开图表工作台；图表工作台与图库也在此内嵌。
- 写作/项目/汇报/规范页：真实只读记录卡片 + 空状态工具提示（如 research_dataset register、research_protocol create、research_evidence add）；记录的新建/修改仍在对话中由对应 `research_*` 工具完成。
- 切换视图时 overlay 滚动回顶；新页面文字层级提高（模块标题 14px、实体标题 12px、元数据 10px）。

## v0.7.0 新增 / 扩展（界面 RPC，不是额外 MCP 工具）

- `pdf.page`：`{paperId,page,scale?}` → 当前页 PNG base64、页数、PDF 点宽高、`words`（pdfplumber 词框）与 `highlights`（已保存批注引文匹配的框）；先核验原 PDF SHA-256。驾驶舱「PDF 划词」用这些词框渲染透明可拖选文字层，拖选后把选中的词重建成带空格的引句，并通过既有 `annotation.add` 保存 `page/quote/comment/color`。
- `chart.sources`：列出已登记数据集（来自 `.research-suite/datasets/`）。
- `chart.inspect`：对工作区 CSV/TSV/JSON/XLSX 返回行数与每列 profile（kind、缺失、唯一值、示例/数值统计）。
- `chart.generate`：根据 `type`（bar/line/scatter/box/hist/heatmap/roc/pr/confusion）与列映射/聚合/主题/标题生成图表，复用 `research_plot`，写入 PNG/SVG + spec + manifest。
- Python 依赖新增 `pypdfium2>=4`；`pdf_view.py` 用 pypdfium2 渲染、复用 `highlight_pdf.find_rects` 处理已有批注框。

## v0.6.0 新增 / 扩展

- `research_queries` — `build/save/list/get/run/delete`：结构化 AND/OR/NOT、标题/作者近似过滤、年份、OA、来源；保存到 `.research-suite/queries/queries.json`；检索结果仍是候选，必须检查来源失败。
- `research_library` 新动作 `export`（BibTeX/CSL JSON/RIS/Markdown/JSON）与 `reading_matrix`（从元数据、笔记、知识卡片、复现记录推导 Markdown/CSV/JSON 阅读矩阵）。
- `research_evidence` — 结构化证据台账：必须提供 `quote` 与 `source`（或本地 `paperId`）；记录 `page/locator`、`relation`、`strength`、`aiDistilled`、`limitations`、`claimId/projectId`；`verify` 对本地全文索引核验引句（不是判断真实性）；`export` Markdown/JSON/CSV。
- `research_protocol` — `create/list/get/update/deviation/export`：版本快照、材料、步骤、参数、偏离记录；Markdown/JSON 导出。
- `research_proposal` — `create/list/get/update/section_upsert/section_delete/preflight/export`：基金/项目/学位论文申报书；默认 10 章节模板；Markdown/DOCX 导出；不向外部提交。
- `research_idea action=compare` — 多 Idea 对比，按 score、各维度和 risk（越低越好）给出领先项；标记未评分或未做 novelty 检查的想法。
- `research_repro action=package` — 将复现目录打包为 ZIP，受 `maxFileBytes/maxTotalBytes` 限制；超限文件列入 `package-manifest.json` 的 omitted，不偷偷丢弃。
- `research_data action=run_compare` — 多次运行 `{name, metrics, config}` 的汇总表：均值±标准差、最佳、相对基线变化、配置差异与方向提示；不推断统计显著性。
- `research_plot` 新图型 `roc/pr/confusion`：ROC/PR 用 `{y_true,scores}`（0/1 标签且两类都要有）；混淆矩阵用 `{y_true,y_pred,labels?}`；写入同一 manifest。
- `research_manuscript` 新动作 `preflight`（TODO/TBD/XXX/占位符、未解析引用、空章节、缺失图文件，error/warning），`export` 新增 `pdf`（本地 reportlab）。
- `research_report` 新 kind `slides`、`defense`：从本地项目和记录生成幻灯片/答辩提纲，包含讲稿提示、限制和预期问答。
- 驾驶舱总览：六张能力卡可点击展开能力清单、对应工具、示例指令与 `workspace.overview` 实时本地统计；页脚版本由 `app.status` 读取 package.json。

## 返回风格

- 文献搜索输出供阅读的论文表和结构化 results；失败来源单独列出。
- 阅读结果含本次窗口文本、`totalChars`、`isTruncated`、`nextStart`。继续读时把 `nextStart` 作为下一次 `start`。
- 批量解析只返回摘要信息与 parsed 文件路径，避免把全量长文直接塞入上下文。
- 写入型工具使用 `ResearchSuiteError.code` 指示原因；不会通过写假成功来掩盖失败。

## 限制与边界

- 原生 `research_search` 共七个外部文献源适配器；默认启用四个核心源，其余可按 `sources` 选择。
- `research_verify` 只核验 Crossref/OpenAlex 能提供的元数据；无法证明某文献“不存在”。
- `research_similarity` 只与用户提供的本地语料比对；不连接查重数据库。
- 驾驶舱「带高亮 PDF」通过 `pdf.highlighted` RPC 调用 `scripts/highlight_pdf.py`：只对已保存的引文批注生成**派生 PDF 副本**，不修改原件/SHA；引文定位不到、旋转页或越界批注会列入 skipped。不是原生 PDF 自由划词编辑器。
- **v0.7.0 已发布**：v0.6.0 累计新增 `research_scholar`、`research_knowledge`、`research_citations`、`research_lab`、`research_queries`、`research_evidence`、`research_protocol`、`research_proposal`（共 32 个）并为 library/repro/data/plot/manuscript/report/idea 扩展动作；v0.7.0 新增交互式 PDF 与图表工作台界面 RPC，不改变 MCP 工具数。完全移除 Zotero 与旧 `dsh-zotero` 工具/技能保持不变。通用 `dsh-inline-visuals@1.2.0` 仍作为伴随插件提供 `show_visual`/`edit_visual`。

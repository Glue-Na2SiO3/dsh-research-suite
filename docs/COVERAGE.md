# 需求覆盖矩阵（v0.2.0）

| 用户需求 | v0.2.0 实现 | 状态 |
| --- | --- | --- |
| 文献检索 | 套件原生 `research_search`、`research-literature-search`（arXiv/OpenAlex/Crossref/Semantic Scholar + 可选 PubMed/Europe PMC/DBLP）；内部并入的 `scholarly_*` 工具和七源融合检索、引文网络、开放获取全文 | 已实现；原生源与 scholarly 工具均在套件中注册 |
| 文献批量解析 | `research_ingest`、`lib/extract.js`、`scripts/extract_documents.py`；可复用并入组件的解析能力 | 已实现，真实 PDF/DOCX 已测 |
| 论文要点提取 | `research_read` + `research-paper-reading`；并入的文献轨迹/证据读取工具 | 已实现（质量由模型阅读与用户核验） |
| 文献管理 | `research_bib` 本地文献库 + `research_zotero` + **并入的 Zotero 文献面板**（右侧「文献面板」：合集、筛选、详情、子项/笔记/批注） | UI 已在 DSH 窗口实际打开；Zotero 本地 API 未运行时给出连接提示；Agent 级读写覆盖旧工具面 |
| Zotero 文献面板/阅读器 UI | 套件依赖 `dsh-zotero@1.6.1`，`cordis.patch.yml` 统一挂载 core / library / **reader** / scholarly / enrichment（按需）；客户端 bundle、chunks 与 locales 随依赖加载 | **已迁移成功**：不是重画简化版，而是把旧插件完整 UI 作为套件内部组件挂载；旧 bundle 不再独立激活 |
| PDF 阅读与批注/标注 | 并入的 reader UI 保留原批注、笔记、选区翻译/截图/证据定位、颜色与阅读设置；科研模式新增五色高亮标注面板 | DSH 中已确认文献面板打开；科研模式调色与五色批注已实际创建/删除验证；Zotero PDF 阅读需本机 Zotero 运行后使用 |
| 引文格式自动生成 | 原生 `research_cite` + 并入的 `zotero_export` / `scholarly_cite`：APA/IEEE/GB/T 7714/MLA/Chicago/BibTeX/RIS/CSL JSON 及 CSL 样式 | 已实现并测试 |
| BibTeX 管理 | 原生 `research_bib`：增删查、导入导出、去重、冲突保护 | 已实现并测试 |
| 论文大纲辅助 | `research-paper-outline` + 并入的 zotero 研究 SOP | 提示词工作流 |
| 论文润色、学术改写 | `research-academic-polishing`、`research-academic-rewriting` | 提示词工作流（含学术诚信边界） |
| 公式推导 | `research-formula-derivation`（SymPy/数值验证） | 提示词工作流；不内置自动证明器 |
| 代码复现 | `research-code-reproduction` | 提示词工作流 + DSH shell/文件工具 |
| 实验方案设计 | `research-experiment-design` + `research_experiment` | 已实现（模板/台账） |
| 数据处理脚本 | `research-data-analysis` | 提示词工作流，依赖 DSH 的 Python/shell 执行 |
| 绘图代码/行内图表 | `research-visualization` 生成可复现代码；`dsh-inline-visuals@1.2.0` 继续提供 21 种会话内图表（show_visual/edit_visual） | 绘图代码原生；行内渲染保留通用伴随插件（不属被替代的科研流程） |
| 结果分析 | `research-result-analysis` + `research_log` + `research_experiment` | 已实现 |
| 科研汇报 PPT 提纲 | `research-presentation-outline` | 提示词工作流（提纲/讲稿，不直接生成 PPTX） |
| 申报书/申请书 | `research-grant-proposal` | 提示词工作流 |
| 科研日志/轨迹 | 原生 `research_log`、`research-research-log`；并入的「文献轨迹」「zotero_research」记录 | 已实现并测试 |
| 参考文献校验 | 原生 `research_verify` + 并入的 `scholarly_verify` / `zotero_match_references` | 已实现，区分失败/未找到/不匹配 |
| 查重辅助 | `research_similarity`、`research-similarity-audit` | 本地词序列辅助，不冒充正式查重 |
| 会议期刊查询 | `research_venue`、`research-venue-selection`；并入的 library 期刊指标能力（需用户配置 EasyScholar） | 已实现（OpenAlex sources；指标需自备密钥，尚未配置） |
| 投稿建议 | `research-submission-advice` | 提示词工作流 |
| 科研问题调研 | `research-question-scouting`、`research-literature-review` + 并入的 zotero 34 个专业 SOP/复合流程 | 提示词工作流 + 检索工具 |
| 项目方案梳理 | `research-project-planning` + `research_project` | 已实现 |
| 长上下文 / 多轮 | 工作区持久化、`next_start` 分段、文献轨迹、JSON 中间产物 | 设计支持；真实长文/多轮质量仍需使用中评估 |
| 批量任务 | 批量 ingest（≤100 路径）、每文件状态、失败不拖垮批次 | 已实现并测混合成功/失败 |
| 专注科研窗口 | `client.js` 全屏 overlay、左下角入口、切回按钮/Esc、本地状态持久化 | 已在真实 DSH 窗口验证进入与返回 |
| 科研界面调色/美化 | 6 套主题（跟随 DSH、石墨蓝、纸感暖光、森野青岚、星云暮紫、樱霞晨光）、自选强调色、渐变/玻璃卡片/悬浮动效/响应式/reduced-motion | **已实现并实测**：打开调色台、切换「纸感暖光」并截图确认，最后恢复默认 |
| 科研模式标注 | 「批注与高亮」面板：选中文字捕获、5 色色标、批注文字、时间、删除、localStorage 持久化 | **已实现并实测**：创建「重点关注：单迹恢复与跨设备泛化。」并按需删除恢复 |
| 跨平台 | MCP stdio（13 原生工具+25 prompts）、CLI、OpenAI tools 清单 | 已实现并测试；豆包远程托管未做，WorkBuddy 配置已写入待重载确认 |

## 旧插件迁移结论（v0.2.0）

| 来源 | 处理方式 |
| --- | --- |
| `dsh-zotero@1.6.1` core / library / reader / scholarly / enrichment / 客户端 chunks / locale | 成为 `dsh-research-suite` 的 npm 内部依赖，并由套件 `cordis.patch.yml` 挂载。用户只启用套件；旧 bundle 不在 profile 的 bundles 列表中。完整 UI 保真复用，不是功能缩水重写。 |
| `dsh-zotero` 的 34 个科研 SOP / 文献轨迹 / 解析缓存 / 写入与学术检索工具面 | 随并入组件保留（写入默认关闭，按既有安全配置）。套件原生 25 个工作流继续用 `research-*` 命名。 |
| `dsh-inline-visuals@1.2.0` | 继续作为通用可视化伴随插件；不在科研套件的替代/移除范围。 |

**最终结论：** v0.2.0 已完成“把旧 Zotero 文献面板/阅读器 UI 真正并入套件”的迁移，旧独立 bundle 不再启用；科研模式新增主题调色、色标与批注高亮。`dsh-zotero` 仍作为 suite 的内部依赖包存在于 `node_modules`（类似 SDK 依赖），但不再是用户单独安装或启用的科研插件。历史回退备份仍在 `releases/before-cutover/`。

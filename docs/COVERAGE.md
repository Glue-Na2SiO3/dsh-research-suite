# 需求覆盖矩阵（v0.1.0）

| 用户需求 | v0.1.0 实现 | 状态 |
| --- | --- | --- |
| 文献检索 | `research_search`、`research-literature-search`；arXiv/OpenAlex/Crossref/Semantic Scholar | 已实现并 mock/单元测试 |
| 文献批量解析 | `research_ingest`、`lib/extract.js`、`scripts/extract_documents.py` | 已实现，真实 PDF/DOCX 已测 |
| 论文要点提取 | `research_read` + `research-paper-reading` 提示词；页数/标题/摘要启发式 | 已实现（质量由模型阅读与用户核验） |
| 文献管理 | `research_bib` 本地文献库（`.research-suite/library.json`） + `research_zotero` 本地 Zotero 只读 | 已实现并 mock 测试；Zotero 写入/云端 API 和 UI 尚未并入 |
| 引文格式自动生成 | `research_cite`：APA/IEEE/GB/T 7714/MLA/Chicago/BibTeX/RIS/CSL JSON | 已实现并测试 |
| BibTeX 管理 | `research_bib`：增、删、查、导入导出、去重、冲突保护 | 已实现并测试 |
| 论文大纲辅助 | `research-paper-outline` | 提示词工作流 |
| 论文润色、学术改写 | `research-academic-polishing`、`research-academic-rewriting` | 提示词工作流（含学术诚信边界） |
| 公式推导 | `research-formula-derivation`（示意使用 SymPy/数值验证） | 提示词工作流；不内置自动证明器 |
| 代码复现 | `research-code-reproduction` | 提示词工作流 + 通用 shell/文件工具 |
| 实验方案设计 | `research-experiment-design` + `research_experiment` | 已实现（模板/台账） |
| 数据处理脚本 | `research-data-analysis` | 提示词工作流，依赖 DSH 的 Python/shell 执行 |
| 绘图代码 | `research-visualization` | 提示词工作流；行内渲染在旧 inline-visuals 插件，未迁入 |
| 结果分析 | `research-result-analysis` + `research_log` + `research_experiment` | 已实现 |
| 科研汇报 PPT 提纲 | `research-presentation-outline` | 提示词工作流（输出提纲/讲稿，不直接生成 PPTX） |
| 申报书/申请书 | `research-grant-proposal` | 提示词工作流 |
| 科研日志 | `research_log`、`research-research-log` | 已实现并测试（JSONL） |
| 参考文献校验 | `research_verify`、`research-reference-audit` | 已实现，Crossref + OpenAlex，区分失败/未找到 |
| 查重辅助 | `research_similarity`、`research-similarity-audit` | 已实现（本地词序列辅助，不冒充正式查重） |
| 会议期刊查询 | `research_venue`、`research-venue-selection` | 已实现（OpenAlex sources，需官方核查） |
| 投稿建议 | `research-submission-advice` | 提示词工作流 |
| 科研问题调研 | `research-question-scouting`、`research-literature-review` | 提示词工作流 + 检索工具 |
| 项目方案梳理 | `research-project-planning` + `research_project` | 已实现 |
| 长上下文 / 多轮 | 工作区持久化、`next_start` 分段、技能提示词、JSON 文件中间产物 | 设计支持；仍需真实长文/多轮用户评估 |
| 批量任务 | 批量 ingest（≤100 路径）、每文件状态、失败不拖垮批次 | 已实现并测混合成功/失败 |
| 专注科研窗口 | `client.js` 全屏 overlay、左下角入口、切回按钮/Esc、本地状态持久化 | 已在真实 DSH 窗口验证进入与返回 |
| 跨平台 | MCP stdio、CLI、OpenAI tools 清单、prompts JSON | 已实现并测试；豆包远程托管未做，WorkBuddy 配置已写入待重载确认 |

## 旧插件能力缺口（因此尚未卸载旧插件）

| 旧插件 | 能力 | 本套件状态 |
| --- | --- | --- |
| `dsh-zotero` | 本地 Zotero API 读：search/browse/get/annotations/fulltext/export | `research_zotero` 已提供 search/collections/item+children/annotations/read（附件全文分段）/export（8 种引文格式）；仍缺文献面板/阅读器 UI 与所有探索性展示语义 |
| `dsh-zotero` | `scholarly_*`：arXiv、OpenAlex、Crossref、Semantic Scholar、PubMed、Europe PMC、DBLP、保存 Zotero | 七个源均已接入（前四个默认），含引文/核验；保存到 Zotero 未实现（只读原则） |
| `dsh-zotero` | 科研 SOP 34 个工作流、研究轨迹、解析缓存 | 套件有 25 个工作流，但非一一映射 |
| `dsh-inline-visuals` | 21 种会话内图表、`show_visual`/`edit_visual` 与客户端渲染 | 未迁移；仍保留旧插件 |

**结论：v0.1.0 已发布到 GitHub，是可运行的统一核心和可测试基线；但 UI/阅读器及 inline visuals 仍未全部对齐，不是“全部旧能力替代完成”的最终版。** 在达到完整对齐之前不会执行旧插件卸载。

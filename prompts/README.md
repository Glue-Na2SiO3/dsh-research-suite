# 提示词集（自动生成）

本目录由 `node scripts/export-prompts.mjs` 从 `lib/skills.js` 生成；请修改源文件后重新生成。

| 名称 | 技能 | 用途 |
| --- | --- | --- |
| [research-suite](./research-suite.md) | 科研工作总控 | 一体化科研 Agent 总入口：识别科研意图，组合文献、阅读、写作、推导、复现、实验、统计、图表、汇报与项目管理工具。 |
| [research-literature-search](./research-literature-search.md) | 科研文献检索 | 把研究问题转化为检索策略，多源检索、筛选、去重、引文追溯并保存候选文献。 |
| [research-paper-reading](./research-paper-reading.md) | 论文精读与要点提取 | 对单篇论文做结构化阅读，提取研究问题、方法、数据、结果、贡献、局限与可复现信息。 |
| [research-literature-review](./research-literature-review.md) | 文献综述与证据整合 | 面向主题或问题的文献综述：检索、筛选、证据矩阵、主题综合、研究空白与参考文献。 |
| [research-paper-outline](./research-paper-outline.md) | 论文大纲与论证结构 | 从研究问题、贡献和证据构建论文/报告大纲，规划每节论证、图表与引用。 |
| [research-manuscript-writing](./research-manuscript-writing.md) | 论文与科研文档写作 | 按已确认大纲撰写论文、报告、综述或申请书片段，保持证据对齐与学术规范。 |
| [research-academic-polishing](./research-academic-polishing.md) | 论文润色与学术翻译 | 在不改变事实、论证和引用的前提下做语言润色、学术表达优化与中英互译。 |
| [research-academic-rewriting](./research-academic-rewriting.md) | 学术改写与结构重组 | 围绕表达清晰度、逻辑顺序和原创表述进行改写，不用于规避查重或伪造原创性。 |
| [research-formula-derivation](./research-formula-derivation.md) | 公式推导与符号检查 | 从假设与定义出发进行数学/算法公式推导，并用 SymPy 做可验证的符号或数值检查。 |
| [research-code-reproduction](./research-code-reproduction.md) | 论文代码复现 | 把论文方法拆成可运行工程，管理环境、数据、超参数、种子和指标对照，并记录复现差异。 |
| [research-experiment-design](./research-experiment-design.md) | 实验方案设计 | 把研究假设转成可证伪、可复现的实验：变量、对照、样本、指标、统计计划与风险。 |
| [research-data-analysis](./research-data-analysis.md) | 数据处理与统计分析 | 编写可复现的数据清洗与分析脚本，检查假设、报告效应量和不确定性，并保存结果。 |
| [research-visualization](./research-visualization.md) | 科研绘图代码与图表 | 为论文/报告选择合适图形并生成可复现的 matplotlib/seaborn 代码，强调准确性、可读性与可访问性。 |
| [research-result-analysis](./research-result-analysis.md) | 实验结果与数据结果分析 | 从运行结果、统计输出或图表提炼结论，比较预期，量化不确定性，识别异常并提出下一步。 |
| [research-presentation-outline](./research-presentation-outline.md) | 科研汇报与答辩 PPT 提纲 | 把论文、课题或项目进展变成故事线清楚的汇报/答辩 PPT 逐页提纲与讲稿要点。 |
| [research-grant-proposal](./research-grant-proposal.md) | 科研项目申报书与申请书 | 围绕资助方指南撰写项目申报书/基金申请/开题报告：意义、目标、方案、创新、计划与风险。 |
| [research-research-log](./research-research-log.md) | 科研日志与决策记录 | 持续记录研究问题、阅读、假设、实验运行、决策和失败，形成可回溯的项目记忆。 |
| [research-reference-audit](./research-reference-audit.md) | 参考文献核验与 BibTeX 整理 | 核验参考文献真实性、元数据一致性、撤稿状态并整理 BibTeX/引文格式。 |
| [research-similarity-audit](./research-similarity-audit.md) | 查重辅助与文本相似度检查 | 用本地词序列重叠定位可能与给定语料雷同的段落，帮助作者自我检查与规范引用。 |
| [research-venue-selection](./research-venue-selection.md) | 会议期刊查询与投稿选择 | 查询期刊/会议元数据，结合主题匹配、周期、开放获取和风险给出投稿候选与核验清单。 |
| [research-submission-advice](./research-submission-advice.md) | 投稿准备与审稿回复 | 准备投稿材料、格式检查、cover letter、response to reviewers 与返修计划。 |
| [research-question-scouting](./research-question-scouting.md) | 科研问题调研与创新点探索 | 从领域文献与证据缺口出发提出有价值、可检验、可执行的研究问题与假设。 |
| [research-project-planning](./research-project-planning.md) | 科研项目方案梳理与进度管理 | 把课题/项目拆成问题、目标、工作包、里程碑、资源、风险和交付物，形成可执行计划。 |
| [research-peer-review](./research-peer-review.md) | 模拟审稿与论文评审 | 从审稿人角度评估稿件的贡献、有效性、清晰度、可复现性和伦理，并给出可操作建议。 |
| [research-research-notes](./research-research-notes.md) | 研究笔记、概念梳理与知识内化 | 将资料转化为结构化概念图、问答卡、主题笔记与可复习的科研知识。 |

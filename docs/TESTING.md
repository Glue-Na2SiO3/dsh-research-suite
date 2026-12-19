# 测试

## 运行

```powershell
node --test tests/*.test.mjs
node scripts/run-tests.mjs
```

`run-tests.mjs` 生成：

- `reports/test-report.json`：结构化摘要与每个用例名称、ok 状态；
- `reports/test-report.tap.txt`：原始 TAP 输出。

PDF/DOCX 测试需要 Python 包：

```powershell
python -m pip install -r requirements-test.txt
```

报告生成环境：Node v24.22.3，Windows，Python 3.12.14。

## 当前结果

- **266 个自动化测试用例**
- **266 passed / 0 failed**
- 最近一次运行结果与逐用例清单：`reports/test-report.json`

## 覆盖范围

| 文件 | 主要场景 |
| --- | --- |
| `literature.test.mjs` | 标识符标准化、XML/JSON 归一化、七个来源模拟（含 PubMed/Europe PMC/DBLP）、合并去重、来源部分/全部失败、过滤、边界/异常 |
| `citations.test.mjs` | 8 种引文格式、BibTeX 转义、嵌套 braces、引号、注释、非法 BibTeX、round-trip |
| `workspace.test.mjs` | 项目/日志/证据/实验 CRUD、过滤、非法参数、损坏存储、并发写入、长文本边界 |
| `bibliography.test.mjs` | BibTeX/JSON 导入、重复跳过、覆盖更新、导出、去重、移除、损坏库、并发 |
| `extract.test.mjs` | PDF/DOCX 真实解析、页码、章节标题、摘要提取、长文档窗口、批量成功/失败混合、路径逃逸 |
| `verification.test.mjs` | DOI 验证、年份/作者差异、撤稿、404/网络失败区分、无 DOI 搜索、汇总计数 |
| `similarity.test.mjs` | 中英文分词、shingles、相同/无关/部分重叠、高重叠段落、边界校验 |
| `integration.test.mjs` | `apply` 注册 32 个工具和 25 个技能、工具 schema、工具端到端示例、工作区回退、JSON 化输出 |
| `ideas.test.mjs` | Idea 创建/持久化、筛选、结构化字段、加权评分/风险提示、novelty 报告与来源失败/声明 |
| `reproduction.test.mjs` | 复现脚手架与信息卡、更新校验、真实子进程 stdout/stderr/退出码/耗时/日志、reproduced/partial/not_reproduced/insufficient_data verdict、Markdown/JSON 报告 |
| `data.test.mjs` | 真实 Python/pandas/SciPy/matplotlib/statsmodels：CSV profile、Welch/Mann-Whitney/ANOVA 效应量与 Holm 事后检验、Pearson 相关、样本量/功效（t/ANOVA/两比例/相关）、bar/scatter/line/box/hist/heatmap 输出 PNG/SVG、spec/manifest、路径逃逸拒绝 |
| `manuscripts.test.mjs` | 手稿结构与章节增改删、版本快照、本地引用解析（author-year/numeric）、unknown key 拒绝、Markdown/LaTeX 内容、真实 python-docx 生成并读取 DOCX 段落/样式 |
| `review.test.mjs` | 综述项目/纳排/来源、本地 paperId 筛选、PRISMA-lite 计数、证据矩阵合并自定义列、偏倚域校验、Markdown/JSON/4 CSV 导出 |
| `design-dataset.test.mjs` | 方案完整性/伦理、本地预注册快照不可变、数据文件 SHA-256/自动字典、provenance、篡改检测、字典导出 |
| `submission-report.test.mjs` | 投稿清单/审稿回复更新/状态/Markdown 导出、真实 zip 包内容读取、周报/组会/海报从工作区记录生成 |
| `paper-library.test.mjs` | 本地文献库：稳定 ID/去重合并、搜索/过滤、合集、笔记、彩色批注、状态/标签/评分、缓存全文搜索、汇总统计 |
| `download.test.mjs` | OA 下载与复用、arXiv PDF URL、无 OA 明确失败、非 PDF 拒绝、真实 PDF 抽取文本并索引 |
| `client.test.mjs` | 客户端模块加载、`shell.overlay`/`sidebar.footer.action` 注册、主题与标注、科研驾驶舱 RPC、本地库视图、原版 PDF 查看入口 |
| `composition.test.mjs` | `cordis.patch.yml` 只挂载 suite、没有 Zotero 行或依赖；自包含安装断言 |
| `ui-bridge.test.mjs` | 驾驶舱 RPC：当前会话工作区解析、本地库列表、分页文本窗口、笔记/批注/状态写入、非 owner 拒绝、原版 PDF base64 字节一致、合集/标签/状态/收藏组合过滤、笔记+批注 Markdown/JSON 导出、scholar 链接/SerpAPI/题录/local PDF 导入 |
| `adapters.test.mjs` | MCP initialize/tools/list/prompts/list/tools/call/错误、CLI --list 与一次性 JSON 调用 |
| `scholar-web.test.mjs` | SerpAPI 响应规范化、Scholar HTML 解析与镜像 failover/CAPTCHA 诚实报错、CNKI 表单/HTML 解析与 403/验证拦截、RIS/RefWorks/BibTeX 导入、Scholar 结果入库+OA 下载、base64 本地 PDF 入库与真实文本索引 |
| `knowledge-citations.test.mjs` | 知识卡片/来源论文/标签/链接/复习队列；图谱节点边与 Markdown/JSON/Mermaid 导出；OpenAlex 引文 trace 模拟；主题 landscape 统计与文件 |
| `lab.test.mjs` | 任务 owner/due/priority/status、blocked 更新；handoff README 聚合项目/任务/决策/失败/日志；CRediT 角色校验、矩阵与声明导出 |
| `pdf-highlight.test.mjs` | 真实 reportlab PDF → 保存批注 → Python/pdfplumber/reportlab/pypdf 生成带可见高亮的派生副本；原附件 SHA-256 不变、页数保持；未匹配引文明确跳过；缺少批注/附件拒绝 |
| `queries-library-export.test.mjs` | 结构化 AND/OR/NOT、保存搜索与更新/列表/运行后过滤；本地库 BibTeX/CSL JSON/RIS/Markdown/JSON 导出；阅读矩阵从知识卡/笔记生成 CSV/Markdown/JSON |
| `evidence-protocol.test.mjs` | 证据台账强制引文来源、AI 蒸馏/限制、本地全文核验、审计导出；协议版本快照、偏离记录、Markdown/JSON 导出 |
| `analysis-exports.test.mjs` | 复现包 ZIP（限制/omit manifest）、ROC/PR/confusion 真实出图、run compare、稿件 preflight 与真实 PDF 导出 |
| `proposal-report-ideas.test.mjs` | 申报书模板/元数据/章节/preflight/DOCX+Markdown；slides/defense 提纲；Idea compare 排名与维度领先项 |
| `pdf-viewer.test.mjs` | 真实 PDF 页图渲染、词框坐标、两页批注高亮框、页码越界、缺附件/缺文件拒绝 |
| `chart-workbench.test.mjs` | 本地 CSV 列画像；9 种图型从数据集经工作台生成并进入 manifest；非法列/路径拒绝；登记数据集来源列表 |

## 诚实声明

这些是确定性自动化测试（网络/HTTP 使用 mock；复现运行与数据/绘图/DOCX/ZIP 测试使用真实子进程和本地 Python），不是 266 次独立真实用户临床试验，也不代替真实学术数据库限流、校园网、不同操作系统和真实论文的端到端质量评估。v0.3.0 真实冒烟：`research_download` 下载 arXiv:1706.03762 的 2.2MB PDF，成功索引 15 页 / 39882 字符（修复 x_tolerance 词间距）；`research_library list` 可查到；科研模式「文献库」实际加载本地库并显示全文，「原版 PDF」内嵌显示原版页面；`research_data profile` 与 `compare`、`research_plot bar` 经 DSH 实机运行并生成 PNG/SVG；真实 `research_manuscript` 创建、快照、导出 Markdown/LaTeX/DOCX 并读取 DOCX 段落确认。v0.4.0 P1 在真实 DSH 验证 review/design/dataset/power、submission 审稿回复与 zip 投稿包、周报/组会/海报生成；驾驶舱实测仅收藏筛选将 2 篇缩为 1 篇并显示清除筛选，临时笔记导出 Markdown 成功（测试后已还原笔记/状态/收藏/合集）。v0.5.0 已实测 `research_scholar status/links` 和驾驶舱「联网检索」面板、Google 学术/知网链接、导入按钮；Google Scholar 直连/CNKI 自动检索受网络与验证码限制时如实报错，不绕过。科研图库真实加载 smoke PNG；星评分控件可见；在真实 Attention PDF 上生成带可见黄色高亮的派生 PDF（1 条匹配批注），派生文件 2,259,785 字节，原件 SHA-256 保持 `bdfaa68d…8df697`。v0.6.0 真实 DSH：保存结构化检索式；证据台账对本地 Attention 文本核验引句成功；run_compare 返回 accuracy/loss 最佳与配置差异；已有手稿 preflight 报告 3 章节/170 词/2 引用/0 问题；驾驶舱六张能力卡可点击，实验与分析面板展示真实统计（0 实验/0 复现/1 图/1 数据集）和工具，页脚动态显示 `dsh-research-suite · v0.5.1`（发版前版本）。v0.7.0 真实 DSH CUA：Attention PDF 第 1 页页图与 396 个词框渲染成功（1 处高亮）；拖选标题后捕获 “Attention Is All You Need”（空格正确），保存后页面显示 2 处高亮且批注库为 2；已登记 demo 数据集经图表工作台读取（6 行/2 列），生成 bar 图并刷新图库。v0.8.0 真实 DSH CUA：顶栏出现 总览/文献与阅读/数据与实验/写作与投稿/项目与证据/汇报与申报/科研规范 七个 tab；数据页显示真实 demo 数据集与两张图并可打开图表工作台；写作页显示已有手稿/投稿；项目与规范页显示 Attention 真实证据；空页显示下一步提示；页面切换滚动回落顶部与字体层级已优化。v0.9.0 真实 DSH CUA：总览真实资产条形图（9 项/8 条）与任务环形图（0/1 完成）；数据页内联 2 张真实 PNG 缩略图；项目页任务板新增任务“检查论文外链并规划下一步阅读”并移到进行中；Idea 看板空状态；科研规范显示 arXiv/DOI/OA PDF 外链；阅读区显示论文主页/OA PDF 链接与字号 15→16。v0.10.0 确定性场景脚本 `scripts/campaign-1500.mjs`：基线 1500 轮 / 10,121 探测收集到 30 次 chart.inspect 慢调用（约 2.2–2.5s）；加 mtime/size 缓存后同一批 1500 轮 0 issues/0 slow，40.9s（基线 108.3s），详见 `reports/campaign-1500-summary.md`。v0.2.0 的主题、标注与 Zotero UI 验证已属历史；Zotero 在 v0.3.0 已完全移除。上线后仍应保留 canary/回滚和用户反馈。

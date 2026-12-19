# 部署与发布（v0.10.0 自包含版）

## 本机 DSH 部署

1. 确认 DSH 版本与 `package.json` 的 `engines.dsh` 相容（v0.10.0 面向 `^0.3.0-rc.3`）。
2. 安装可选 Python 解析依赖：`python -m pip install -r requirements.txt`。DSH 自带运行时的 Python 会被自动探测；`pythonPath`/`DSH_PYTHON`/`RESEARCH_SUITE_PYTHON` 可显式覆盖。
3. **无需 npm install**：v0.10.0 没有运行时 npm 依赖，已完全移除 `dsh-zotero`、Zotero UI chunks 与其依赖。`node_modules` 可为空；测试/开发仅用 Node 内置能力。
4. 在 DSH 中调用：

```json
{"action":"install_bundle","target":"C:/absolute/path/to/dsh-research-suite"}
```

`plugin_manager` 将包加入 profile；结果应为 `application: "applied"`。确认技能目录只有 25 个 `research-*` 技能，不再出现 `zotero-*` 或 `scholarly_*` 旧工具/技能；工具列表含 `research_library`、`research_download`。

5. 在 DSH 页面按 **Ctrl+Shift+R** 刷新。左下角「科研模式」按钮打开主题/标注工作台。

## 验证清单

- `plugin_manager` 中出现 `dsh-research-suite`，版本 `0.10.0`；旧 `dsh-zotero` bundle 不在 bundles 列表，profile `node_modules/dsh-zotero` 不存在。
- `research_library add/list/stats` 可用；数据写入 `<workspace>/.research-suite/papers/library.json`。
- `research_download` 可下载合法 OA PDF 到 `.research-suite/papers/files/` 并索引文本到 `.research-suite/papers/text/`。
- 科研模式「调色」「批注与高亮」可用。
- `node scripts/run-tests.mjs` 退出码 0，当前为 **266** 项（v0.10.0；v0.4.0 发布时为 228）。
- 对真实 arXiv:1706.03762 的冒烟：下载 2.2 MB PDF、15 页、39,882 字符索引（词间距已修复）；`research_library list` 可查到；科研模式「文献库」实际加载本地库并显示全文；「原版 PDF」按钮内嵌显示原版页面。

## GitHub 与发布

- 仓库：https://github.com/Glue-Na2SiO3/dsh-research-suite （public, MIT）。
- v0.2.0/v0.3.0/v0.4.0 为历史发布；**v0.10.0 已发布**（1500 轮场景回归 + 列画像缓存），发行说明见 `docs/RELEASE-v0.10.0.md`，v0.9.0 见历史说明，附件见 GitHub Releases。
- 推送使用本机 Git credential store；`gh` CLI 本身未登录并不影响 git push/API。

## 回滚

- v0.10.0 不依赖 Zotero；若确需旧版 v0.2.0，可从 Git 标签 `v0.2.0` 检出并重新安装（该版本依赖 dsh-zotero 1.6.1）。v0.3.0/v0.4.0/v0.5.x/v0.6.0/v0.7.0/v0.8.0/v0.9.0 仍可从各自标签获取。
- `.research-suite/` 的 JSON/JSONL 是普通文件，可备份/恢复；`papers/files`、`papers/text` 可与 `library.json` 一起迁移。
- 不要将包含未发表数据/笔记/标注的 `.research-suite/` 提交到公开仓库。

## 当前发布门禁

- [x] Zotero 依赖、工具、技能、UI 从套件与 profile 完全移除
- [x] 自包含本地文献库 `research_library`
- [x] 开放获取 PDF 下载与文本索引 `research_download`
- [x] 真实下载 + 索引冒烟
- [x] 212 项本地测试通过
- [x] `research_idea`：Idea 工作台、评分、novelty 辅助
- [x] `research_repro`：脚手架、信息卡、真实命令运行记录、指标对照报告
- [x] `research_data` / `research_plot`：profile、统计检验、相关、PNG/SVG 出图与 manifest
- [x] `research_manuscript`：章节/版本、本地引用解析、Markdown/LaTeX/DOCX 导出
- [x] 最终 v0.3.0 Release（tarball、SHA-256、release manifest）
- [x] 自包含科研驾驶舱：本地库列表/文本精读/笔记批注/原版 PDF 嵌入/组合筛选/笔记导出/联网检索与导入/评分/图库；PDF 内高亮以引文定位 + 派生副本方式完成（原件不变，未匹配明确列出）
- [x] P1 首段：`research_review`（综述/PRISMA-lite/证据矩阵/偏倚）、`research_design`（方案/预注册/伦理）、`research_dataset`（字典/provenance）、`research_data power`
- [x] P1 投稿/审稿回复/周报组会/海报/投稿包：`research_submission`、`research_report`
- [x] 驾驶舱合集/标签/状态/收藏筛选、当前论文笔记/批注 Markdown+JSON 导出
- [x] 最终 v0.4.0 Release（版本、发布说明、tarball/SHA、GitHub Release）
- [x] v0.4.0 GitHub Actions 与 CI（228 tests）
- [x] v0.5.0 `research_scholar`：SerpAPI Scholar、配置式 Scholar 网页/镜像、CNKI 公共检索、RIS/RefWorks/BibTeX、本地/上传 PDF 入库；验证码/付费墙如实报错
- [x] v0.5.0 `research_knowledge`（知识卡/概念图/复习）、`research_citations`（OpenAlex trace/landscape）、`research_lab`（任务/决策/失败/交接/CRediT）
- [x] v0.5.0 驾驶舱：联网检索与外部链接、本地 PDF/题录导入、1–5 星评分、图库预览、引文定位高亮派生 PDF（原件 SHA 不变）
- [x] v0.5.0 245 项本地测试；真实 OpenAlex trace、真实 PDF 高亮、真实图库预览与联网面板 CUA 冒烟
- [x] 最终 v0.5.0 Release（版本、发布说明、tarball/SHA、GitHub Release）
- [x] v0.5.0 GitHub Actions 与 CI（245 tests）
- [x] v0.5.1 元数据修复：测试报告版本改为从 package.json 读取；重跑 245 tests、解包验证、tag/release 与资产校验
- [x] v0.6.0 六区收尾：`research_queries`、`research_evidence`、`research_protocol`、`research_proposal`；library export/reading_matrix、repro package、data run_compare、plot ROC/PR/confusion、manuscript preflight/PDF、report slides/defense、idea compare
- [x] v0.6.0 驾驶舱六张能力卡可点击 + workspace.overview 真实计数 + app.status 动态版本
- [x] v0.6.0 259 项本地测试；真实 CUA 验证可点击能力面板、真实证据全文核验、run_compare 与手稿 preflight
- [x] 最终 v0.6.0 Release（版本、发布说明、tarball/SHA、GitHub Release）
- [x] v0.6.0 GitHub Actions 与 CI（259 tests）
- [x] v0.7.0 `pdf.page` + `pdf_view.py`：页图渲染、pdfplumber 词框文字层、已有批注高亮框；`PDF 划词` 拖选可保存并回显
- [x] v0.7.0 `chart.sources/inspect/generate` + 图表工作台：登记数据集/工作区数据 → 列画像 → 9 种图型 → PNG/SVG/spec/manifest → 图库
- [x] v0.7.0 263 项本地测试；真实 CUA 验证 Attention 第 1 页词层拖选保存（2 处高亮）与 demo 数据集 bar 图生成/图库刷新
- [x] 最终 v0.7.0 Release（版本、发布说明、tarball/SHA、GitHub Release）
- [x] v0.7.0 GitHub Actions 与 CI（263 tests）
- [x] v0.8.0 真实科研用户完整任务提示词 `docs/RESEARCH-USER-JOURNEY-PROMPT.md`
- [x] v0.8.0 七区顶栏导航 + 六张总览卡直达对应工作区；`workspace.records` RPC 返回数据/实验/写作/项目/证据/汇报真实记录
- [x] v0.8.0 数据页显示登记数据集/图/协议/复现/设计/实验；写作/项目/规范/汇报页实际记录与空状态指引；切换页滚动回顶与可读性优化
- [x] v0.8.0 264 项本地测试；真实 CUA 验证七个 tab、数据页真实记录、空状态与真实证据
- [x] 最终 v0.8.0 Release（版本、发布说明、tarball/SHA、GitHub Release）
- [x] v0.8.0 GitHub Actions 与 CI（264 tests）
- [x] v0.9.0 总览真实资产条形图 + 任务状态环形图；修复 overview 只在点卡片后才加载与 hooks/TDZ 渲染错误
- [x] v0.9.0 数据页内联真实图库 PNG 缩略图；项目页四列可编辑任务看板（新建/状态更新）；Idea 评分看板
- [x] v0.9.0 文献阅读/写作/规范/复现外链：论文主页、DOI、arXiv、OA PDF、GitHub 仓库、数据链接；阅读字号 A−/A+
- [x] v0.9.0 265 项本地测试；真实 CUA 验证资产图 9 项、任务新建并移到进行中、2 张缩略图、外链与字号 15→16
- [x] 最终 v0.9.0 Release（版本、发布说明、tarball/SHA、GitHub Release）
- [x] v0.9.0 GitHub Actions 与 CI（265 tests）
- [x] v0.10.0 `scripts/campaign-1500.mjs`：1500 轮 / 10,121 探测；基线收集 30 个 chart.inspect 慢调用
- [x] v0.10.0 统一修复：列画像 mtime/size 缓存（50 条上限）；新增失效回归测试
- [x] 修复后同一批 1500 轮：0 issues / 0 slow / 0 throws，40.9s（基线 108.3s）；报告 `reports/campaign-1500-summary.md`
- [x] v0.10.0 266 项本地测试；解包 tarball 回归、CI、tarball/SHA、tag 和 GitHub Release

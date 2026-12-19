# 科研模式窗口（v0.10.0 自包含）

科研模式是 `dsh-research-suite` 的客户端视图层功能，目标是在进入科研任务时提供一个干净、专注且有美感的 DSH 内部工作台；它通过 DSH 的 `shell.overlay` 根级浮层渲染全屏视图，因此会话、文件、工作区与设置完全保留。

## 使用

1. 启用 `dsh-research-suite` 并刷新 DSH 页面（首次加载或更新客户端后按 Ctrl+Shift+R）。
2. 左下角出现 **「科研模式」** 按钮。点击进入全屏科研工作台。
3. 科研工作台包含：
   - 顶部品牌区、**「调色」** 按钮与 **「切回完整 DSH」** 按钮；
   - 渐变主标题、柔光网格背景与三组科研快捷入口；
   - 六张带强调色顶栏和悬浮反馈的能力卡片：文献工作台、写作与投稿、实验与分析、项目与积累、汇报与申报、科研规范；
   - 右侧 **「批注与高亮」** 面板和三条科研任务示例。
   - **「总览 / 文献库」**标签；文献库支持合集、标签、阅读状态、仅收藏组合筛选和当前论文笔记/批注导出（v0.4.0）。
4. 点击 **「切回完整 DSH」**、点击「返回当前对话」或按 **Esc** 立即恢复进入前的完整 DSH 界面。没有卸载任何插件或改变布局。
5. v0.3.0 已移除旧 Zotero 文献面板/阅读器；套件自带「科研驾驶舱」，在科研模式顶部 **「文献库」** 标签中打开（见下文）。

## 自包含科研驾驶舱（v0.3.0 首版，v0.4.0 增强）

- 科研模式顶部有 **总览 / 文献库** 两个标签。文献库为三栏玻璃质感界面：左「我的文库」（搜索、列表、阅读状态/笔记/批注/PDF 计数、合集/标签/阅读状态/仅收藏筛选、清除全部筛选）、中「精读工作区」（元数据、状态/收藏、文本续读、原版 PDF、导出笔记 MD/JSON）、右「笔记 / 批注」。
- **原版 PDF + 文本双视图**：
  - `research_download` 将原始 PDF **按字节原样保存**到 `.research-suite/papers/files/pdf-<sha256前缀>.pdf`，写入后立即重新读取校验长度与 SHA-256；复用已有附件前也校验，损坏会报 `PDF_CORRUPT` 并提示 `force=true` 重新下载。
  - 「原版 PDF」通过套件自有 owner-only RPC 返回 base64 → 浏览器 Blob → 内嵌 Chromium PDF 查看器（已实测显示 arXiv:1706.03762 的 15 页原文与工具栏）。
  - 「文本精读」读取从 PDF 抽取并缓存的纯文本，支持选中文字、续读窗口、与笔记/批注流程。抽取使用 `x_tolerance=1, y_tolerance=2`，避免真实论文词间距被合并。
- 界面通过 `connection.rpc.call('/research-suite', endpoint, payload, signal)` 调用套件 Host 注册的 `/research-suite` RPC；只允许 owner Peer，解析当前 `sessions` 服务中 `retainedBy.mainView > 0` 的 session，再经 `workingDirectory.get(session)` 定位当前工作区。不会读取其他工作区。
- 驾驶舱端点：`library`（搜索/列表/统计 + 合集/标签/状态/收藏过滤）、`paper`（完整记录 + 文本窗口）、`pdf`（原版字节 base64 + 元数据）、`note.add/delete`、`annotation.add/delete`、`update`（状态/收藏/标签等）、`notes.export`（当前论文笔记+批注导出 Markdown/JSON 到 `.research-suite/papers/exports/`）。写操作与 Agent 工具共用 `lib/paper-library.js` 同一套本地库。
- UI 首版只读/写本地库，不会向 Zotero 或任何外部服务写入；PDF 需自行下载到本地库或在库中已有。没有原始 PDF 的旧条目仍可读文本/写笔记。

## 界面调色台

点击右上角 **「调色」** 打开 `界面调色台`：

- 主题预设：**跟随 DSH**、**石墨蓝**、**纸感暖光**、**森野青岚**、**星云暮紫**、**樱霞晨光**；每项带双色示意点。
- **自选强调色**：原生颜色选择器；覆盖主题的主强调色，并同步作用于标题渐变、按钮、卡片顶栏、图标与焦点描边。
- **恢复默认**：回到跟随 DSH，并清除自定义强调色。
- 选择立即生效；主题与强调色分别保存在 `localStorage["dsh-research-suite:research-theme"]`、`localStorage["dsh-research-suite:research-accent"]`。
- 样式实现为 `--rs-*` CSS 变量 + 组件内 `<style>` 前缀 `rs-`；支持系统 Reduced Motion（关闭入场与悬浮过渡）及窄屏单列布局。

## 批注与高亮

右侧 **「批注与高亮」** 面板支持：

- 通过在任意卡片/文字上选中文本（`onMouseUp` 捕获选区）自动保存选文，最多 500 字；选文显示为带色条的引用块。
- 如未选文，也可直接在文本框中写下独立标注。
- 五色色标：**暖阳黄 #f4d35e**、**薄荷绿 #65d8ae**、**晴空蓝 #73c4ff**、**蔷薇粉 #ff8eaa**、**紫藤紫 #c0a2ff**。
- 可选批注文字（选文存在时为正文字段）、时间戳显示、颜色色条/淡色背景与删除按钮。
- 最多保留 80 条，保存在 `localStorage["dsh-research-suite:annotations"]`；只存在浏览器本地、不改 workspace、不发送网络。

> 首页右侧的批注是科研模式覆层内的轻量 UI 批注；「文献库」标签右栏的笔记/批注才是与论文记录关联的本地库笔记/批注（写入 `.research-suite/papers/library.json`）。两者当前仍是独立入口，导出按钮针对本地库记录。

## 已移除的 Zotero UI

v0.2.0 曾将 `dsh-zotero@1.6.1` 的文献面板/阅读器作为内部依赖并入。v0.3.0 按用户“完全脱离 Zotero”的要求已全部删除：`package.json`/`cordis.patch.yml` 无 Zotero 依赖/行，客户端不再加载这个包；Zotero 的工具/技能也消失。旧 Zotero 面板/阅读器不再可用，相关必要能力由自包含本地文献库、下载、笔记/批注与套件内科研驾驶舱/原版 PDF 视图提供。

## 状态与持久化

- 模式：`localStorage["dsh-research-suite:research-mode"]`（`1` 开启，`0` 关闭或不存在）。
- 主题：`dsh-research-suite:research-theme`；强调色：`dsh-research-suite:research-accent`；标注：`dsh-research-suite:annotations`。
- 总览视图与主题/轻量批注仅改变本地 UI 状态；文献库标签通过明确 RPC 写本地文献库（状态/收藏/笔记/批注/导出文件），不写会话日志、不修改系统设置。
- 首次启用默认关闭，不会强制切走当前界面。

## 实现细节

- 入口：`sidebar.footer.action` 插槽（id `research-suite-mode`，order 20）渲染 `ResearchModeButton`。
- 全屏视图：`shell.overlay` 插槽（id `research-suite-mode`，order 900）渲染 `ResearchModeOverlay`。
- 文案由 `ctx.locale` 命名空间 `researchSuiteUi` 提供 `zh`/`en` 字典；缺失时降级中文。
- 依赖客户端 `slots` 与 `locale` 服务，不读取或修改其他插件 DOM。
- 模块格式：`window.__ModuleLoader__.load({ id: 'dsh-research-suite', factory(require) { ... } })`，使用宿主 React，不打包第二份 React。

## 验证记录

- `tests/client.test.mjs`：模块加载、两个插槽注册、切回字符串、状态键、主题/自定义色键、五色标注和删除/持久化、驾驶舱筛选与导出入口。
- `tests/ui-bridge.test.mjs`：RPC owner 校验/工作区解析/筛选/导出等。
- `tests/composition.test.mjs`：断言没有 Zotero 依赖、没有旧插件行，只挂载 suite。
- 实际 DSH Desktop 窗口（2026-12-19）：
  - 刷新后左下角出现「科研模式」；点击后渲染新版全屏窗口和「批注与高亮」面板；
  - 「调色」弹出 `界面调色台`，显示 6 个主题按钮与自选强调色；点击「纸感暖光」后背景/文字/强调色整体切换，截图确认；
- 在批注栏输入「重点关注：单迹恢复与跨设备泛化。」保存后出现「1 条标注」及带色条标注；点击删除后数量恢复，再恢复「跟随 DSH」并退出；
  - v0.4.0：文献库可见状态/合集/标签/仅收藏筛选；仅收藏筛选把 `2 / 2` 变为 `1 / 2` 并显示清除按钮；临时笔记可从阅读栏导出 Markdown。测试后已还原论文状态/收藏/标签并清理临时笔记与测试合集。
  - v0.5.0：文献库显示「联网检索 / Google 学术 ↗ / 知网 ↗ / 导入 PDF / 导入题录」；展开联网面板可见来源、检索框与边界说明；显示 1–5 星评分控件；点击「图库」加载实际 smoke PNG；点击「带高亮 PDF」后在嵌入的 PDF 查看器看到黄色高亮覆盖层，提醒「已生成带高亮 PDF：1 条批注。原 PDF 保持不变。」；原件 SHA-256 仍为 `bdfaa68d…8df697`。
  - v0.6.0：总览六张能力卡成为可点击按钮；点击「实验与分析」展开面板，显示本地实际统计（0 实验 / 0 复现 / 1 图 / 1 数据集）、已接通能力、对应工具与示例；页脚不再硬编码，由 `app.status` 显示实际包版本（验证时为 v0.5.1，发布后为 v0.6.0）。
  - v0.7.0：文献库出现「PDF 划词」与「图表工作台」。PDF 划词实测加载 Attention 第 1 页页图（1/15 页、396 词、1 处高亮），拖选标题得到带空格引句 "Attention Is All You Need"，保存后页面显示 2 处高亮、侧栏批注 2；原 PDF SHA 不变。图表工作台以已登记 demo scores.csv 读取 6 行/2 列（group 分类、value 数值），生成 bar 图并自动在图库出现新预览。
- 自动化检查截图由 CUA 获取；验证后已清理测试标注、恢复默认主题/关闭面板。

## 限制

- 此视图是覆盖层，不改变 Agent 的系统提示词/工具集；要限制工具集需在会话级配置 research preset。
- 科研模式没有实时项目文件浏览器；总览主要是导航/调色/批注层，文献库标签提供本地库、阅读与笔记工作区。
- 阅读器已实现文本精读、原版 PDF 内嵌、PDF 划词交互、笔记/批注、评分与图库。PDF 划词通过 pypdfium2 页图 + pdfplumber 词框透明文字层工作：拖选依赖 PDF 文本层（扫描版无 OCR 无法划词），保存的是跨过的整词引句与页码；已有批注以高亮框回显。派生「带高亮 PDF」仍可用；旋转页的定位和部分词划线仍未细化。图表工作台可从登记数据集/工作区路径选列并生成 9 类图型；它是受限的可视化映射器，不替代统计检验或完整绘图软件。图库仍是预览，不再只是由 Agent 才能生成。
- 若其他客户端 UI 插件也使用更高 z-index 的浮层，可能覆盖本视图；先关闭其他面板即可。

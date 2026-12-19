# 科研模式窗口（v0.2.0）

科研模式是 `dsh-research-suite` 的客户端视图层功能，目标是在进入科研任务时提供一个干净、专注且有美感的 DSH 内部工作台；它通过 DSH 的 `shell.overlay` 根级浮层渲染全屏视图，因此会话、文件、工作区与设置完全保留。

## 使用

1. 启用 `dsh-research-suite` 并刷新 DSH 页面（首次加载或更新客户端后按 Ctrl+Shift+R）。
2. 左下角出现 **「科研模式」** 按钮。点击进入全屏科研工作台。
3. 科研工作台包含：
   - 顶部品牌区、**「调色」** 按钮与 **「切回完整 DSH」** 按钮；
   - 渐变主标题、柔光网格背景与三组科研快捷入口；
   - 六张带强调色顶栏和悬浮反馈的能力卡片：文献工作台、写作与投稿、实验与分析、项目与积累、汇报与申报、科研规范；
   - 右侧 **「批注与高亮」** 面板和三条科研任务示例。
4. 点击 **「切回完整 DSH」**、点击「返回当前对话」或按 **Esc** 立即恢复进入前的完整 DSH 界面。没有卸载任何插件或改变布局。
5. 旧的 Zotero 客户端 UI 也已由套件内部组件提供：在完整 DSH 右上角打开 **「文献面板」** 标签，可浏览合集、检索条目、打开 PDF 阅读器并使用原有批注能力（需要本机 Zotero 与本地 API）。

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
- 最多保留 80 条，保存在 `localStorage["dsh-research-suite:annotations"]`；只存在浏览器本地，不写 Zotero、不改 workspace、不发送网络。

> 这里的批注是科研模式覆层内的轻量笔记；Zotero PDF 阅读器内部的原生标注仍由并入的 `dsh-zotero/reader` 提供，并按旧组件的配置保存/写入。

## 迁移的 Zotero 界面组件

- `package.json` 依赖 `dsh-zotero@1.6.1`，其 `client.js` 会在套件 bundle 激活时由 DSH client module loader 解析并加载。
- `cordis.patch.yml` 统一挂载 `dsh-zotero`（core）、`dsh-zotero/library`（`rightSidebarEnabled: true`）、`dsh-zotero/reader`（启用）、`dsh-zotero/scholarly`（启用）、`dsh-zotero/enrichment`（默认禁用）。
- 原 `dsh-zotero` bundle 不再作为独立启用的插件；用户只需安装/启用 `dsh-research-suite`。内部依赖包仍留在套件 `node_modules` 中（类似 SDK 依赖）。
- 实测：刷新 DSH 后出现「文献面板」按钮；打开后在右侧显示搜索/排序/刷新与 Zotero 连接提示（本机 Zotero 未运行时为 `ZOTERO_NOT_RUNNING`，不会伪装成功）。

## 状态与持久化

- 模式：`localStorage["dsh-research-suite:research-mode"]`（`1` 开启，`0` 关闭或不存在）。
- 主题：`dsh-research-suite:research-theme`；强调色：`dsh-research-suite:research-accent`；标注：`dsh-research-suite:annotations`。
- 仅改变视图与本地 UI 状态；不写会话日志、不改工作区、不改 Zotero 库、不修改系统设置。
- 首次启用默认关闭，不会强制切走当前界面。

## 实现细节

- 入口：`sidebar.footer.action` 插槽（id `research-suite-mode`，order 20）渲染 `ResearchModeButton`。
- 全屏视图：`shell.overlay` 插槽（id `research-suite-mode`，order 900）渲染 `ResearchModeOverlay`。
- 文案由 `ctx.locale` 命名空间 `researchSuiteUi` 提供 `zh`/`en` 字典；缺失时降级中文。
- 依赖客户端 `slots` 与 `locale` 服务，不读取或修改其他插件 DOM。
- 模块格式：`window.__ModuleLoader__.load({ id: 'dsh-research-suite', factory(require) { ... } })`，使用宿主 React，不打包第二份 React。

## 验证记录

- `tests/client.test.mjs`：模块加载、两个插槽注册、切回字符串、状态键、主题/自定义色键、五色标注和删除/持久化代码路径。
- `tests/composition.test.mjs`：Zotero 内部依赖与 `cordis.patch.yml` 行。
- 实际 DSH Desktop 窗口（2026-12-19）：
  - 刷新后左下角出现「科研模式」；点击后渲染新版全屏窗口和「批注与高亮」面板；
  - 「调色」弹出 `界面调色台`，显示 6 个主题按钮与自选强调色；点击「纸感暖光」后背景/文字/强调色整体切换，截图确认；
  - 在批注栏输入「重点关注：单迹恢复与跨设备泛化。」保存后出现「1 条标注」及带色条标注；点击删除后数量恢复，再恢复「跟随 DSH」并退出；
  - 点击「文献面板」可打开右侧面板，显示搜索/排序控件与 `ZOTERO_NOT_RUNNING` 连接提示。
- 自动化检查截图由 CUA 获取；验证后已清理测试标注、恢复默认主题/关闭面板。

## 限制

- 此视图是覆盖层，不改变 Agent 的系统提示词/工具集；要限制工具集需在会话级配置 research preset。
- 科研模式没有实时项目文件浏览器；它主要是导航/调色/批注层。
- Zotero 原生标注/PDF 阅读的写入语义由并入的 `dsh-zotero` 组件保留；本机 Zotero 未启动或本地 API 未开启时，UI 会显示不可用提示。
- 若其他客户端 UI 插件也使用更高 z-index 的浮层，可能覆盖本视图；先关闭其他面板即可。

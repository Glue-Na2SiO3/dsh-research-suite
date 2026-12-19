# 科研模式窗口

科研模式是 `dsh-research-suite` 的客户端视图层功能，目标是在进入科研任务时提供一个干净、专注的 DSH 内部工作台；它不是独立 Electron 进程，而是通过 DSH 的 `shell.overlay` 根级浮层渲染的全屏视图，因此会话、文件、工作区与设置完全保留。

## 使用

1. 启用 `dsh-research-suite` 并刷新 DSH 页面（首次加载或更新客户端后按 Ctrl+Shift+R）。
2. 左下角（设置旁）出现 **「科研模式」** 按钮。点击后进入全屏科研窗口。
3. 科研窗口包括：
   - 顶部品牌区与明确的 **「切回完整 DSH」** 按钮；
   - 研究导向的 hero 区与「返回当前对话」按钮；
   - 六类科研能力入口：文献工作台、写作与投稿、实验与分析、项目与积累、汇报与申报、科研规范；
   - 三条可直接复制到对话的科研任务示例。
4. 点击 **「切回完整 DSH」**、点击「返回当前对话」或按 **Esc**，立即恢复进入前的完整 DSH 界面。没有卸载任何插件或改变布局。

## 状态与持久化

- 状态键：`localStorage["dsh-research-suite:research-mode"]`（`1` 为开启，`0` 为关闭）。
- 仅改变视图可见性；不写会话日志、不改 workspace、不改 zotero 库、不修改系统设置。
- 刷新后保持上次模式；首次启用默认关闭，不会强制切走用户当前界面。

## 实现细节

- 入口：`sidebar.footer.action` 插槽（id `research-suite-mode`，order 20）渲染 `ResearchModeButton`。
- 全屏视图：`shell.overlay` 插槽（id `research-suite-mode`，order 900）渲染 `ResearchModeOverlay`。
- 样式全部放在覆盖层组件内的 `<style>`（前缀 `rs-`），随卸载自动移除；只使用 `--dsw-alias-*` 主题变量和 fallback 颜色，适配明暗主题。
- 文案由 `ctx.locale` 命名空间 `researchSuiteUi` 提供 `zh`/`en` 字典；缺失时降级为中文。
- 依赖仅客户端 `slots` 与 `locale` 服务，不读取或修改其他插件 DOM。
- 客户端模块格式：`window.__ModuleLoader__.load({ id: 'dsh-research-suite', factory(require) { ... } })`，使用宿主 React，不打包第二份 React。

## 验证记录

- `tests/client.test.mjs`：模块加载、注册两个插槽、明暗主题文案、退出字符串与 localStorage 键检查。
- 实际 DSH Desktop 窗口（2026-12-19）：
  - 刷新后左下角出现「科研模式」；
  - 点击后全屏科研窗口渲染正常（六张能力卡片、三条示例、右上角「切回完整 DSH」）；
  - 点击「切回完整 DSH」后恢复原会话/侧栏界面。
- 自动化检查截图由 CUA 获取；未在此文档内嵌大图，验证时使用本地窗口。

## 限制

- 此视图是覆盖层，不改变 Agent 的系统提示词/工具集；要限制工具集，需要在会话级配置 research preset（后续可补）。
- 目前没有独立的“科研任务列表/项目文件浏览器”实时数据区，只是欢迎/导航层。后续可在该 overlay 中加入来自 Host 的工具/项目状态。
- 若其他客户端 UI 插件也使用高 z-index 浮层，可能覆盖本视图；先关闭其他面板即可。

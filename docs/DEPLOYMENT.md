# 部署与发布

## 本机 DSH 部署

DSH 插件通过 profile 的 `plugin_manager` 安装本地 bundle。该步骤会执行第三方代码，只应安装你信任的目录/版本。

1. 确认 DSH 版本与 `package.json` 的 `engines.dsh` 相容（v0.1.0 面向 `^0.3.0-rc.3`）。
2. 安装可选 Python 解析依赖：`python -m pip install -r requirements.txt`。
3. 在 DSH 中调用：

```json
{"action":"install_bundle","target":"C:/absolute/path/to/dsh-research-suite"}
```

`plugin_manager` 将包加入 profile。安装结果必须是 `application: "applied"`，随后用 `list_plugins` 确认 13 个 `research_*` 工具可用且技能目录出现 `research-*`。

4. 在浏览器按 Ctrl+Shift+R 刷新页面。Host 工具与 runtime skills 不依赖前端组件。

### 验证清单

- `plugin_manager` 列表出现 `dsh-research-suite`，版本 `0.1.0`；
- 新会话中 Agent 可看到 `research_search`、`research_read` 等工具；
- 在测试工作区调用 `research_project create` 后在 `<workspace>/.research-suite/state.json` 看到项目；
- 输入文本路径 `research_read` 返回文本窗口；
- 以含 DOI 的文献运行 `research_cite` 得到格式；
- 用临时目录运行 `node scripts/run-tests.mjs`，退出码 0 且 178 通过。

## 从 GitHub 安装 / 同步

发布仓库：**https://github.com/Glue-Na2SiO3/dsh-research-suite**（公开，MIT）。`main` 与 `v0.1.0` 标签已推送；`gh` CLI 本身仍未登录，但本机 Git credential store 中的 GitHub 凭据可用于推送/API。克隆后按上文安装：

```powershell
git clone https://github.com/Glue-Na2SiO3/dsh-research-suite.git
cd dsh-research-suite
# 按上文本地安装步骤将路径加入 DSH profile
```

已有本地仓库的远端：

```powershell
git remote -v
# origin https://github.com/Glue-Na2SiO3/dsh-research-suite.git
```

DSH 没有从本机直接“上传到中央平台”的公开 API；官方/社区的插件发现通过 GitHub 仓库、市场索引和本机 `plugin_manager` 安装。市场收录需要在 awesome 列表提 PR，不能伪称已经上架。

## 回滚

1. 关闭/禁用 `dsh-research-suite`；
2. 旧 `dsh-zotero@1.6.1` 已在 2026-12-19 的最终切换中从 desktop profile 移除；切换前的 profile `package.json` 和 `pnpm-lock.yaml` 备份在本工作区 `releases/before-cutover/`。如需回滚可恢复备份后重新安装该 bundle，但请注意会同时恢复旧科研工具和旧 UI；
3. `dsh-inline-visuals@1.2.0` 继续保留为通用可视化伴随插件，不属于被本套件替代的科研流程插件；
4. `.research-suite/` 数据是普通 JSON/JSONL，可备份/恢复，不需要数据库迁移；
5. 卸载不会删除你的工作区数据目录（需手动清理）。

## 切换门禁（2026-12-19 已完成）

- [x] 一体化套件本地代码与 178 测试通过
- [x] 本地预部署与工具注册验证（见实际部署记录）
- [x] 科研模式客户端：实际 DSH 窗口进入、显示与「切回完整 DSH」验证
- [x] 真实网络冒烟：`research_search` 与 `research_read` 返回真实结果（OpenAlex/Semantic Scholar 当时返回 429，已按来源失败报告）
- [x] 跨平台适配层：MCP stdio / CLI 自动化测试通过；WorkBuddy 用户级 mcp.json 已写入
- [x] 旧 `dsh-zotero@1.6.1` 已禁用并从 profile 移除；其 Agent 级读取/全文/批注/导出由 `research_zotero` 承接。旧专用面板/阅读器 UI 不逐控件迁移，属已记录的展示层退役范围
- [x] 通用 inline visuals 保留为伴随插件（不迁移到套件，也不卸载；旧 `show_visual`/`edit_visual` 仍由该通用插件提供）
- [ ] WorkBuddy 重载后的连接状态 / 豆包远程 MCP 网关
- [x] GitHub 目标仓库 + 远端推送/标签（https://github.com/Glue-Na2SiO3/dsh-research-suite）
- [x] 新套件作为统一科研入口启用；被替代的旧 `dsh-zotero` 已移除

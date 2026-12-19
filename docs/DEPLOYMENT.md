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

当前环境 `gh auth status` 报“未登录任何 GitHub 主机”，用户也尚未给出目标仓库 URL。因此本机不能代为远端推送或创建仓库。拿到以下任一信息后即可完成：

1. 目标 GitHub 仓库 HTTPS/SSH URL 及访问方式；
2. 或在此机执行 `gh auth login` / 提供已授权的 Git 凭据。

推送前本地仓库应包含完整源码、配置、docs、prompts、tests、reports、LICENSE、requirements 文件。建议发布：

```sh
git remote add origin <REPO_URL>
git push -u origin main
git tag -a v0.1.0 -m "dsh-research-suite v0.1.0"
git push origin v0.1.0
```

DSH 没有从本机直接“上传到中央平台”的公开 API；官方/社区的插件发现通过 GitHub 仓库、市场索引和本机 `plugin_manager` 安装。市场收录需要在 awesome 列表提 PR，不能伪称已经上架。

## 回滚

1. 关闭/禁用 `dsh-research-suite`；
2. 旧科研插件保持启用直到迁移完成，可直接继续使用；
3. `.research-suite/` 数据是普通 JSON/JSONL，可备份/恢复，不需要数据库迁移；
4. 卸载不会删除你的工作区数据目录（需手动清理）。

## 切换门禁（尚未满足）

- [x] 一体化套件本地代码与 178 测试通过
- [x] 本地预部署与工具注册验证（见实际部署记录）
- [x] 科研模式客户端：实际 DSH 窗口进入、显示与「切回完整 DSH」验证
- [x] 真实网络冒烟：`research_search` 与 `research_read` 返回真实结果（OpenAlex/Semantic Scholar 当时返回 429，已按来源失败报告）
- [x] 跨平台适配层：MCP stdio / CLI 自动化测试通过；WorkBuddy 用户级 mcp.json 已写入
- [ ] 旧 Zotero 插件 UI/本地文库/PubMed 等能力迁移对齐
- [ ] 旧 inline visuals 的客户端视觉渲染对齐
- [ ] WorkBuddy 重载后的连接状态 / 豆包远程 MCP 网关
- [ ] GitHub 目标仓库 + 远端推送/标签
- [ ] 之后才启用新套件为主入口并移除被替代的旧科研插件

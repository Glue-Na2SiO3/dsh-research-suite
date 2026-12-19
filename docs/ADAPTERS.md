# 跨平台接入：MCP、CLI 与 OpenAI tools

核心能力不依赖 DSH：`lib/tools.js` 的 32 个工具与 `lib/skills.js` 的 25 个 prompt 均可在其他 Agent 运行时中复用。DSH 的 Host 适配层只是 `index.js`，客户端科研窗口是 `client.js`。

> v0.9.0 的 MCP/CLI 适配器仍导出 32 个原生 `research_*` 工具（v0.6.0 新增 `research_queries`、`research_evidence`、`research_protocol`、`research_proposal`；扩展 library/repro/data/plot/manuscript/report/idea 动作）与 25 个 research 提示词；浏览器科研模式七区 UI 与 `workspace.records` RPC 不会导出到 MCP。v0.7.0 的 PDF 划词与图表工作台通过驾驶舱 owner-only RPC 提供；v0.8.0 新增七区工作区只读记录页；v0.9.0 的仪表盘、任务看板、Idea 看板和外链均为客户端/owner-only RPC，不导出到 MCP。v0.3.0 已完全移除 Zotero。

## 1. WorkBuddy（MCP stdio）

WorkBuddy 支持用户/项目级 `mcp.json`。本机已在 **`C:\Users\31005\.workbuddy\mcp.json`** 写入：

```json
{
  "mcpServers": {
    "research-suite": {
      "command": "C:\\Users\\31005\\.dsh\\dsh-runtimes\\dsh-primary-runtime\\dependencies\\node\\bin\\node.exe",
      "args": [
        "C:\\Users\\31005\\Documents\\deepseek-harness\\default-workspace\\dsh-research-suite\\bin\\research-suite-mcp.mjs"
      ]
    }
  }
}
```

重启 / 重新加载 WorkBuddy 后，在插件 → MCP 服务器面板确认 `research-suite` 为绿色。若需固定工作区，在 `env` 里设置 `RESEARCH_SUITE_WORKSPACE` 或给 args 加 `--workspace <dir>`；否则 MCP 服务使用其当前工作目录。

官方参考：[WorkBuddy MCP 指南](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/MCP-Guide)。

## 2. 豆包及其他 MCP / Function-calling 平台

- **支持本地 MCP stdio 的客户端**：使用与 WorkBuddy 相同的 `mcpServers` 结构，command 为 Node 绝对路径，args 指向 `bin/research-suite-mcp.mjs`。
- **支持远程 MCP 的平台**（如部分豆包插件/开放平台）：豆包当前公开文档限定插件接入使用远程 MCP；本仓库提供的是本地 stdio 服务，因此需要一个经鉴权的 HTTPS 网关/隧道托管后，再按平台的远程 MCP 要求登记。不要把本地 stdio 服务伪称为已上线远程服务。
- **支持通用 function calling 的平台**：导入 `dist/openai-tools.json`（`type:"function", function:{name,description,parameters}` 数组），自行把工具执行请求转发给 `bin/research-suite-call.mjs <name> '<json args>'` 或进程中调用 `createResearchTools()`。
- **支持 Prompt 模板的平台**：导入 `dist/prompts.json`，或使用 MCP `prompts/list` / `prompts/get`。

## 3. MCP 协议范围

`bin/research-suite-mcp.mjs` 实现：

- transport：newline-delimited JSON over stdio；
- `initialize`（协议 2024-11-05 / 2025-03-26 / 2025-06-18）、`ping`；
- `tools/list`、`tools/call`（MCP content blocks + `structuredContent`，错误以 `isError:true` 返回）；
- `prompts/list`、`prompts/get`（25 个科研提示词，支持可选 `task` 参数）；
- 所有错误走 JSON-RPC `error` 或工具结果 `isError`，标准输出不混入日志；启动日志写到 stderr。

不支持 resources、sampling、roots、elicitation、HTTP/SSE 远程传输（当前版本）。若目标平台需要远程传输，请使用独立网关包装，不要直接暴露本地进程。

## 4. CLI

```powershell
node bin/research-suite-call.mjs --list
node bin/research-suite-call.mjs research_search '{"query":"ML-KEM side channel","limit":3}'
node bin/research-suite-call.mjs research_project '{"action":"create","title":"My research"}' --workspace C:/my/project
```

CLI 成功时 stdout 只输出 JSON 结果；失败时 stderr 输出 `CODE: message` 并退出非零。

## 5. 安全边界

- MCP/CLI 与 DSH 共用同一套校验；网络工具只访问公开学术 API / 公共 http(s) 目标。
- 不要把含未公开论文/数据的工作区通过公网 MCP 服务暴露。远程托管必须自行加鉴权、TLS、速率限制与审计。
- 当前已写 WorkBuddy 的用户级配置，但 **尚未在 WorkBuddy GUI 里完成 OAuth/登录或重新加载后的绿色状态确认**；DSH 内与 MCP/CLI 自动化测试已通过。

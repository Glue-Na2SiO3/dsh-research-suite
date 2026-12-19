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

- **182 个自动化测试用例**
- **182 passed / 0 failed**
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
| `integration.test.mjs` | `apply` 注册 13 个工具和 25 个技能、工具 schema、工具端到端示例、工作区回退、JSON 化输出 |
| `zotero.test.mjs` | Zotero 本地 API 适配：字段归一化、search 参数、collections、item children、annotations、附件全文/窗口续读、引文导出、不可用/403/非法参数 |
| `client.test.mjs` | 客户端模块加载、`shell.overlay` 与 `sidebar.footer.action` 注册、返回完整 DSH 字符串、状态持久化键、主题预设与自定义强调色、五色标注/删除/持久化 |
| `composition.test.mjs` | `cordis.patch.yml` 挂载 Zotero core/library/reader/scholarly 行、内部依赖版本、右侧文献面板配置 |
| `adapters.test.mjs` | MCP initialize/tools/list/prompts/list/tools/call/错误、CLI --list 与一次性 JSON 调用 |

## 诚实声明

这些是确定性自动化测试（网络/HTTP 使用 mock），不是 182 次独立真实用户临床试验，也不代替真实学术数据库限流、校园网、不同操作系统和真实论文的端到端质量评估。v0.2.0 还做了 DSH 实景 UI 验证：打开套件挂载的「文献面板」（Zotero 未运行则显示提示）、科研模式调色台六主题、切换纸感暖光、创建/删除标注、恢复默认主题并退出。上线后仍应保留 canary/回滚和用户反馈。

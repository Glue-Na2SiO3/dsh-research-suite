# 1500 轮科研插件压力测试报告

## 测试方式

这不是手工点击 1500 次，而是 `scripts/campaign-1500.mjs` 在真实临时工作区上运行的
**1500 个确定性场景轮次**。同一随机种子、同一批数据文件、同一批探针在修复前后各跑一次。
每轮包含 `app.status`、`library`（随机查询/状态/标签/limit）、`workspace.overview`、
`workspace.records` 等基础探针，并按固定周期执行：

- `paper` / `notes.export`（Markdown、JSON）读取与导出；
- `scholar.links`、`chart.sources`、`chart.inspect`；
- `workspace.taskAdd` 新建任务、`workspace.taskUpdate` 改状态并回读 records 验证；
- 非法查询、非法数据集路径、缺失任务、未知 endpoint、空任务标题等拒绝路径；
- overview/records 交叉计数核对、任务数量核对、导出 JSON 可序列化核对。

所有耗时超过 2000ms 的调用记为 `SLOW`，响应异常、非 JSON、预期成功却失败或跨接口
不变量破坏记为 critical issue。

## 基线：修复前

文件：`reports/campaign-1500-before.json`

- 1500 轮
- 10,121 次接口探测
- 0 次 throw
- 0 个功能/不变量错误
- 441 次符合预期的拒绝（非法输入错误路径）
- 150 次任务新建/状态更新变更验证
- **30 个问题：全部为 `chart.inspect` 超过 2 秒**
  - 每次约 2.2–2.5 秒
  - 全部发生在每 50 轮一次的 Python pandas 列画像冷启动
- 总耗时 108,337ms

## 统一修复

`lib/chart-workbench.js` 为 `inspectChartDataset` 增加安全的进程内缓存：

- key：工作区绝对路径 + 数据文件绝对路径
- 仅当 `stat` 的 `mtimeMs` 与 `size` 都未变时命中缓存
- 文件变化后自动失效，重新调用 Python 画像
- 最多保留 50 个条目，返回列数组浅拷贝
- 新增回归：`tests/chart-workbench.test.mjs` 写入两行后画像 2 行，追加一行后画像 3 行

## 修复后复测

文件：`reports/campaign-1500-after-1.json`

- **1500 轮**
- **10,121 次探测**
- **0 issues**
- **0 slow**
- **0 throws**
- 441 次预期拒绝
- 150 次任务变更验证
- 总耗时 **40,914ms**（相对 108,337ms 减少约 62%）
- 冷启动 `chart.inspect` 仍约 2,188ms（在计时轮次前预热，单独记录）

修复后的 1500 轮退出码为 0，所有被测轮次通过。结果文件保留在 `reports/`。

## 已知边界

- 本轮是 UI owner RPC + 本地工作区的自动化场景测试，不是 1500 次真人手工操作或
  真实学术数据库请求；网络检索/真实下载没有在本次压力循环中重复调用。
- 第一次列画像仍有约 2 秒的 Python 冷启动；缓存只消除同一文件未变化时的重复成本。
- 浏览器 DOM 点击、滚动和视觉动效由之前的真实 CUA 验证覆盖；本脚本不启动浏览器。

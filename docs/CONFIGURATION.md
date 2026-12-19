# 配置

插件通过 `cordis.patch.yml` 或 profile 的插件配置层传入普通 JSON 配置；这是纯数据配置，不需要把任何 API key 写入代码。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `contactEmail` | string | 可选。随 OpenAlex/Crossref 请求作为 `mailto`，用于礼貌池，不是凭证。不要填写不准确的邮箱。 |
| `pythonPath` | string | 可选。PDF/DOCX 解析的 Python 解释器。未设置时尝试环境变量 `DSH_PYTHON`/`RESEARCH_SUITE_PYTHON`、DSH 自带运行时、再尝试 `python.exe`/`python3`。 |
| `workspaceRoot` | string | 可选。没有活动 Session/workingDirectory 时的默认落盘与相对路径根目录；正常会话优先使用当前会话工作区。 |
| `zoteroBaseUrl` | string | 可选。`research_zotero` 使用的 Zotero 官方本地 API 基地址，默认 `http://127.0.0.1:23119/api`，只允许 loopback；不要填远程地址。 |

测试或自定义宿主可以在 `createResearchTools` 的编程接口里传入 `fetchImpl` 覆盖 HTTP；普通 YAML 配置不使用它。

## 环境变量

- `DSH_PYTHON` 或 `RESEARCH_SUITE_PYTHON`：显式 Python 路径（`pythonPath` 优先）。
- DSH 自身的 `DSH_HOME` 用于定位自带 Python。

## 配置示例

```yaml
- id: research-suite
  name: dsh-research-suite
  config:
    contactEmail: researcher@example.org
    pythonPath: C:/Users/me/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe
    workspaceRoot: C:/Users/me/research
```

## 数据目录

配置中不要指向共享/公开同步的 `.research-suite` 目录。数据默认跟随会话工作区；多用户共享同一工作区时请自行评估保密与并发写入（当前锁仅进程内）。

## 网络出口

- `export.arxiv.org` / `arxiv.org`
- `api.openalex.org`
- `api.crossref.org`
- `api.semanticscholar.org`
- `www.ebi.ac.uk`（Europe PMC）
- `eutils.ncbi.nlm.nih.gov`（PubMed E-utilities）
- `dblp.org`（DBLP；可能被反爬挑战拦截，工具会报告来源失败）
- `doi.org` 仅作为输出链接
- `127.0.0.1:23119` 本机 Zotero 本地 API（不发送到外部网络）

查询词和 DOI 会发送给这些公开服务。不要在查询中写未公开敏感数据。`research_read` 的 URL 只允许公共 HTTP(S) 地址，拒绝 localhost/内网 IP。并入的 Zotero UI 与 scholarly 组件还有各自配置（在旧插件设置或在套件对应行下），默认不开启 Zotero 写入或 MinerU 上传。

## 错误码

`INVALID_INPUT`、`INVALID_RESPONSE`、`HTTP_STATUS`、`NETWORK`、`TIMEOUT`、`ABORTED`、`TOO_LARGE`、`UNSAFE_URL`、`NOT_FOUND`、`NOT_FOUND_OR_UNAVAILABLE`、`STORE_CORRUPT`、`STORE_READ_FAILED`、`STORE_WRITE_FAILED`、`INVALID_BIBTEX`、`PYTHON_UNAVAILABLE`、`EXTRACTION_FAILED`、`PATH_ESCAPE` 等。

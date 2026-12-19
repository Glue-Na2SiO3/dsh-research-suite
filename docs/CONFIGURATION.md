# 配置

插件通过 `cordis.patch.yml` 或 profile 的插件配置层传入普通 JSON 配置；这是纯数据配置，不需要把任何 API key 写入代码。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `contactEmail` | string | 可选。随 OpenAlex/Crossref 请求作为 `mailto`，用于礼貌池，不是凭证。不要填写不准确的邮箱。 |
| `pythonPath` | string | 可选。PDF/DOCX 解析的 Python 解释器。未设置时尝试环境变量 `DSH_PYTHON`/`RESEARCH_SUITE_PYTHON`、DSH 自带运行时、再尝试 `python.exe`/`python3`。 |
| `workspaceRoot` | string | 可选。没有活动 Session/workingDirectory 时的默认落盘与相对路径根目录；正常会话优先使用当前会话工作区。 |
| `serpApiKey` | string | 可选。用户自己的 SerpAPI key，用于 Google Scholar 自动检索；也可通过环境变量 `SERPAPI_API_KEY`/`SERP_API_KEY` 提供。不要提交到仓库。 |
| `scholarBaseUrls` | string[] | 可选。Google Scholar 网页/镜像的公共 HTTPS 根地址列表（如 `https://scholar.google.com`）；也可用 `RESEARCH_SCHOLAR_BASE_URLS`（逗号/分号分隔）。默认尝试官方 `.com`/`.com.hk`；第三方镜像可能不稳定或不可信，请自行确认。 |
| `cnkiBaseUrl` | string | 可选。兼容 CNKI 公共检索接口的基础地址，默认 `https://kns.cnki.net`；也可用 `RESEARCH_CNKI_BASE_URL`。 |

测试或自定义宿主可以在 `createResearchTools` 的编程接口里传入 `fetchImpl` 覆盖 HTTP；普通 YAML 配置不使用它。

## 环境变量

- `DSH_PYTHON` 或 `RESEARCH_SUITE_PYTHON`：显式 Python 路径（`pythonPath` 优先）。
- DSH 自身的 `DSH_HOME` 用于定位自带 Python。
- `SERPAPI_API_KEY` 或 `SERP_API_KEY`：SerpAPI key（`serpApiKey` 优先）。
- `RESEARCH_SCHOLAR_BASE_URLS`：额外/自定义 Scholar 网页根地址列表。
- `RESEARCH_CNKI_BASE_URL`：可选 CNKI 基础地址。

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
- `serpapi.com`（仅在用户配置 key 后调用 Google Scholar）
- `scholar.google.com` / `scholar.google.com.hk` / 用户配置的 Scholar 镜像
- `kns.cnki.net` / 用户配置的 CNKI 兼容基础地址
- `doi.org` 仅作为输出链接

查询词和 DOI 会发送给这些公开服务。不要在查询中写未公开敏感数据。`research_read` 与 `research_download` 的 URL 只允许公共 HTTP(S) 地址，拒绝 localhost/内网 IP。v0.10.0 没有 Zotero、MinerU 或任何外部文献软件配置。

### Google Scholar / CNKI 边界

- Google Scholar 没有官方免费 API；本套件支持用户自备 SerpAPI key（推荐、结构稳定），也支持对公共 Google Scholar/用户配置镜像页面的 HTML 解析。遇到 CAPTCHA/反爬只返回 `PROVIDER_BLOCKED`/`PROVIDER_UNAVAILABLE`，**不求解验证码、不模拟登录**。
- CNKI 公共搜索接口可能要求安全验证或返回 403；本套件直接查询并解析公开结果片段，遇到验证码/403 时诚实报错。合规路径是：用驾驶舱链接在浏览器检索 → 官方导出 RIS/RefWorks → `research_scholar import_records`；或将你有权访问的 PDF 下载后用 `research_scholar import_pdf`/驾驶舱「导入 PDF」入库。
- 不绕过知网/期刊付费墙、机构登录、验证码或 robots。服务条款和机构许可由用户自行遵守；查询词会发送到上述站点。

## 错误码

`INVALID_INPUT`、`INVALID_RESPONSE`、`HTTP_STATUS`、`NETWORK`、`TIMEOUT`、`ABORTED`、`TOO_LARGE`、`UNSAFE_URL`、`NOT_FOUND`、`NOT_FOUND_OR_UNAVAILABLE`、`STORE_CORRUPT`、`STORE_READ_FAILED`、`STORE_WRITE_FAILED`、`INVALID_BIBTEX`、`PYTHON_UNAVAILABLE`、`EXTRACTION_FAILED`、`PATH_ESCAPE` 等。

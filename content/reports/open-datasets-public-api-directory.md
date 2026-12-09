---
slug: open-datasets-public-api-directory
codeId: RPT-WLD-06
title: 开放数据集与公共API资源目录
section: 开放互联网
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 开放互联网研究组
status: published
noindex: false
summary: 系统整理地理空间（OpenStreetMap）、百科知识（Wikidata）、学术文献（OpenAlex/Crossref）、机器学习基准与政府统计等核心开放数据集及公共 API 的协议、限流规则与合规调用规范。
researchQuestion: 开发者与研究人员如何合法、稳定地获取全球高质量开放数据集与公共 API？在遵守开源数据协议（ODbL/CC0）和防限流（429）方面有哪些硬性工程规范？
sampleScope: 涵盖 OpenStreetMap (Overpass API)、Wikidata Query Service、OpenAlex、Crossref、Hugging Face Hub、Kaggle Datasets 及全球主要官方开放统计门户（World Bank/UN Data）。
environment: 基于各项目官方公开 API 文档、数据许可协议文本（CC0 / ODbL / CC-BY）与标准 HTTP礼貌调用（Polite Pool）规范整理。
limitations: 公共 API 由非营利组织或学术基础设施免费维持，其单分钟并发限制（Rate Limit）与缓存策略会随服务器负载动态收紧，禁止将其用于无节制商业爬虫或高频并发压测。
sources:
  - label: 开放互联网站点与数据集目录
    url: /world/sites/
  - label: OpenStreetMap 开放数据库许可说明
    url: https://opendatacommons.org/licenses/odbl/
  - label: OpenAlex API 官方技术文档
    url: https://docs.openalex.org/
relatedRoutes:
  - label: 返回开放互联网站点目录
    to: /world/sites/
  - label: 国际学术搜索平台检索比较
    to: /market/reports/academic-search-platforms-comparison/
  - label: 开发者文档离线阅读资源
    to: /market/reports/developer-docs-offline-reading/
---

## 一、开放数据与公共 API 的基础设施价值

在人工智能微调、城市计算、气候建模与知识图谱工程中，数据获取的合规性与结构规范度直接决定项目可行性。相比版权模糊的网页暴力抓取，全球开放互联网已沉淀出一批**结构规范、拥有清晰开源许可（Open Data Licenses）、并提供免费公共 API 与全量快照**的公益基础设施。

但开发者常因混淆 `CC0` 与 `ODbL` 的协议传染边界、忽视请求头礼貌标识（User-Agent / Polite Pool）或无节制并发轮询，导致出口 IP 被永久封禁，或衍生数据面临开源合规风险。

## 二、全球核心开放数据集与公共 API 资源对照表

下表梳理六大领域代表性开放基础设施的许可协议、在线接口与全量离线导出方案：

| 资源名称 | 所属领域与核心内容 | 数据许可协议 | 在线公共 API 接口 | 大批量离线导出方案 | 关键限流与接入礼仪 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenStreetMap (OSM)** | 全球众包矢量地图、路网拓扑、POI 兴趣点、建筑轮廓与行政边界 | **ODbL 1.0**（署名且衍生数据库须以相同协议开源共享） | Overpass API（空间查询）、Nominatim（地理编码） | Planet OSM 全量快照（`.osm.pbf`）与 Geofabrik 分国/分省切片 | 严禁商业应用高频直连免费瓦片或 Nominatim 批量反查，超限须本地部署或用商业托管 |
| **Wikidata** | 结构化多语言实体知识图谱（人物、机构、概念与外部 ID 映射） | **CC0 1.0**（公共领域奉献，无商用或强制署名限制） | SPARQL Endpoint (`query.wikidata.org`)、MediaWiki API | 官方全量 JSON / RDF Dump 压缩归档 | SPARQL 复杂联表受单次执行超时严格约束，必须携带规范自定义 `User-Agent` |
| **OpenAlex** | 全球开放学术文献元数据库（论文、作者、机构、引文与概念树） | **CC0 1.0**（元数据完全开放，支持商业与科研自由重构） | RESTful API (`api.openalex.org`)，支持复杂过滤与分组统计 | AWS S3 开放存储桶免费全量 JSONL 快照 | 在参数中加入 `mailto=你的邮箱` 即可进入 **Polite Pool（礼貌池）**，获得更稳响应与更高限额 |
| **Crossref** | 全球学术出版商 DOI 注册中心（引文、基金资助与出版元数据） | 公共元数据（无版权壁垒，全文访问受出版商条款约束） | REST API (`api.crossref.org/works`) | 年度公开元数据快照种子（Public Data File） | 同 OpenAlex，务必附带 `mailto` 标识联系邮箱，避开公共匿名低优先级速率池 |
| **World Bank / UN Data** | 全球宏观经济、人口、教育、能源消耗与可持续发展指标 | **CC BY 4.0**（允许商用与分发，须按规定保留机构署名） | World Bank Indicators REST API（支持 JSON / XML） | 官网内置 CSV / Excel 批量打包下载 | 批量分页拉取需控制并发间隔，注意部分指标存在统计口径修订与年份滞后 |
| **Hugging Face Hub / Kaggle** | 开源大模型权重、多模态微调语料、基准评测集与竞赛数据集 | 视具体子仓库而定（含 `MIT`、`Apache-2.0`、`CC-BY`、`CC-BY-NC` 等） | Hub REST API、`datasets` Python SDK（支持流式加载） | Git LFS 拉取或 CLI 断点续传分片下载 | **切勿默认“可下载即商用”**：商业落地前必须单独核查仓库是否含 `CC-BY-NC`（禁商用） |

## 三、数据许可协议（Open Licenses）合规避坑指南

“免费公开”绝不等于“零法律约束”，商业项目必须严守三大核心协议边界：

1. **CC0 1.0（公共领域奉献）**：如 Wikidata、OpenAlex 元数据。发布者放弃数据库权与版权限制，可自由商用与闭源集成。
2. **CC BY 4.0 vs CC BY-NC 4.0（商业分水岭）**：`CC BY 4.0` 允许商用，唯一核心义务是清晰署名与注明修改；而 **`CC BY-NC 4.0`（非商业性使用）** 严禁任何直接或间接商业盈利及商用模型训练。研发团队在拉取 Hugging Face 语料前，应通过自动化脚本扫描屏蔽所有含 `-NC` 或 `-ND` 的数据集。
3. **ODbL 1.0（相同方式共享传染规则）**：代表为 OpenStreetMap。若你在 OSM 地图上叠加自家门店坐标仅生成前端图层或可视化成果，属于 **Produced Work**，保留 `© OpenStreetMap contributors` 署名即可；但若将 OSM 路网拓扑与第三方数据融合成新的混合地理数据库对外分发或提供 API，则衍生融合库必须同样以 **ODbL** 开源释放。

## 四、公共 API 礼貌调用与防封禁五项工程规范

公益级公共 API 依靠非营利基金与科研预算运行，遵循以下规范可兼顾调用稳定性与生态友好：

1. **配置可联系的规范 `User-Agent`**：禁用 `python-requests` 默认头或伪装浏览器头部，应采用 `ProjectName/1.0 (https://domain.org; mailto:dev@domain.org)` 格式，便于异常时运维联系而非直接封段。
2. **接入官方“礼貌池（Polite Pool）”**：调用 OpenAlex、Crossref 等接口时，在 Query 或 Header 附带有效 `mailto` 邮箱，进入高稳定性专用通道。
3. **实施 `Retry-After` 与指数退避**：收到 `HTTP 429` 或 `503` 时禁止立即循环重试，优先读取响应头 `Retry-After` 休眠，或采用带随机抖动（Jitter）的指数退避（`2s -> 4s -> 8s`）并设最大重试次数。
4. **用“离线全量快照”替代“在线翻页爬取”**：分析十万级以上文献或全球地理要素时，停止循环调用在线 API，直接下载 Geofabrik `.pbf`、OpenAlex S3 Snapshot 或 Wikidata Dump，在本地 DuckDB / PostgreSQL 处理，速度快千倍且零封禁风险。
5. **启用本地磁盘缓存与条件请求**：开发调试阶段务必加装本地持久化缓存（如 SQLite / `requests-cache`）并利用 `ETag` / `If-Modified-Since` 协商缓存，消除重复调试请求。

## 五、跨境拉取大型开放数据集的链路与校验提醒

1. **带宽与分流审计**：部分数 GB 级开放数据集（如模型权重分片或完整地球快照）托管于支持全球多点 CDN 或高校合法开源镜像的节点。拉取前应核实目标源是否允许合规直连或走官方高速镜像，避免几十 GB 流量误走按量计费的高倍率代理通道。
2. **断点续传与校验和核对**：长连接下载大文件易受网络抖动中断，务必启用 `curl -C -` 或分片断点续传工具，并在落盘后比对官方 SHA-256 哈希值，防止传输截断导致静默损坏。

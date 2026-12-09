---
slug: jilianyun-public-index
codeId: RPT-BRD-01
title: 极连云机场公开资料索引与版本记录
section: 品牌研究
publishedAt: 2026-12-09
reviewedAt: 2026-12-09
author: ROUTE LAB 品牌审计组
status: published
noindex: false
summary: 汇总极连云在公开参考源、providers.json 及 2026-12-09 静态 URL 安全门禁中可核查的全部事实字段、套餐版本快照、口径冲突与待官方核实清单。
researchQuestion: 极连云（JilianCloud）目前有哪些可复核的公开参数与版本差异？哪些关键技术与商务字段仍处于暂缺或待官方复核状态？
sampleScope: data/providers.json（RL-MKT-001 / displayOrder 1）、clash-jichang.com 参考目录快照、2026-12-09 静态 URL 安全门禁日志及 RDAP 核查结果。
environment: 静态文本审计 + HTTPS HEAD / TLS 证书只读探测（未登录官方后台，未购买套餐，未执行节点测速）。
limitations: RDAP 域名注册时间查询返回 HTTP 403，域名注册历史暂缺；参考价目表与优惠码 JLY888 均源自参考站点快照，需在官方结算页核验。
sources:
  - label: clash-jichang.com 参考目录
    url: https://clash-jichang.com/airport/
  - label: 极连云品牌档案与证据账本
    url: /market/brand/jilianyun/
  - label: ROUTE LAB 数据冲突与口径差异审计报告
    url: /corrections/
relatedRoutes:
  - label: 极连云品牌全貌页
    to: /market/brand/jilianyun/
  - label: 极连云产品名称与功能对应关系
    to: /market/reports/jilianyun-name-mapping/
  - label: 极连云与光年梯同预算对照
    to: /market/reports/jilianyun-vs-guangnianti/
---

## 一、公开资料与技术探测时间轴（Ledger）

为避免把渠道转述与已核实工程状态混为一谈，ROUTE LAB 为**极连云**（品牌编号 `RL-MKT-001`，英文标识 `JilianCloud`）建立了独立证据账本。所有记录均标明核查日期、手段与状态，不以未实测结果填充空白字段。

| 核查日期 | 核验类型 | 核查内容与实测记录 | 证据状态 |
| :--- | :--- | :--- | :--- |
| `2026-12-09` | 原始入口登记 | 登记入口 `https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW`，序列 `displayOrder: 1`（`sponsored`），邀请码 `6aTAi9bW` | 已锁定登记 |
| `2026-12-09` | HTTPS / TLS 只读探针 | `haozevpn02.jlyvipaff.com`（端口 `443`）`HEAD` 返回 HTTP `200`；证书机构 `Let's Encrypt`，CN `*.jlyvipaff.com`，`authorized: true`，有效期至 `Feb 13 05:41:41 2027 GMT` | 探针只读通过 |
| `2026-12-09` | 参考报价提取 | 自 `clash-jichang.com/airport/` 提取 6 档参考套餐、优惠码 `JLY888`、协议（Trojan/SS）与解锁声明 | `source_record_only` |
| `2026-12-09` | 外部网页交叉检索 | 核对“极连云机场 / 极连云加速VPN / 极连云加速器”均指向同一服务实体 | 实体消歧完成 |
| `2026-12-09` | RDAP 存续查询 | 对 `jlyvipaff.com` 发起查询返回 HTTP `403`（`ok: false`），无法读取域名注册与到期日 | 域龄暂缺 |

上述 `HTTPS / TLS` 只读探针仅证明极连云注册入口域名在核查时刻具备网络可达性与合法证书链，**不等同于**对代理节点可用性、晚高峰吞吐速率或后台 SLA 的实测背书。

## 二、结构化档案字段全景索引

在 `data/providers.json` 中，极连云核心参数严格保留原始参考口径，未经官方结算页或面板二次确认的条款均不作主观补全。

### 1. 基础标识与安全属性

- **品牌实体与别名**：主名`极连云`，归并别名`极连云机场`、`极连云加速VPN`、`极连云加速器`、`JilianCloud`。中文检索中的“极连云IP”同样指向同一服务实体（入口域 `jlyvipaff.com`），无独立硬件产品线。
- **合作披露与安全校验**：`placement: "sponsored"`，`publishLink: true`；`safetyFlags` 为空数组 `[]`，未触发 HTTP 明文、裸 IP 或异常端口标记。
- **架构与协议声明**：架构标注为 `IEPL / IPLC`，传输协议为 `Trojan` 与 `Shadowsocks`，默认倍率 `1`，并发限制为“不限并发设备（参考资料声明）”。
- **解锁声明原始列表**：`unlockClaimsRaw` 含 `Netflix`、`YouTube`、`ChatGPT`、`Gemini` 四项，均待实际测试核验。

### 2. 六档参考套餐版本快照（2026-12-09）

以下明细对应 `jilianyun-plan-1` 至 `jilianyun-plan-6`，每条记录 `evidenceStatus` 均为 `reference_unverified`：

| 套餐 ID | 套餐名称 | 周期 | 标价 / 月均折算 | 流量额度与重置 | 声明线路与协议 | 参考备注原文 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `jilianyun-plan-1` | 轻量体验(年付) | 年付 | ¥96/年（折合 ¥8/月） | 60 GB/月（月重置） | IEPL / IPLC · Trojan, SS | 适合轻度用户，晚高峰不限速 |
| `jilianyun-plan-2` | 基础套餐 | 月付 | ¥15.5/月 | 100 GB/月（月重置） | IPLC · Trojan, SS | 全IPLC专线，原生IP，不限设备 |
| `jilianyun-plan-3` | 进阶套餐 | 月付 | ¥30.5/月 | 200 GB/月（月重置） | IEPL / IPLC · Trojan, SS | 优化带宽调度，AI服务全解锁 |
| `jilianyun-plan-4` | 旗舰套餐 | 月付 | ¥65.5/月 | 500 GB/月（月重置） | IEPL / IPLC · Trojan, SS | 高速专线，低延迟极速体验 |
| `jilianyun-plan-5` | 尊享套餐 | 月付 | ¥120.5/月 | 1000 GB/月（月重置） | IEPL / IPLC · Trojan, SS | 顶级旗舰，最高2.5Gbps带宽 |
| `jilianyun-plan-6` | 不限时套餐 | 一次性 | ¥399 永久 | 600 GB 永久有效 | IEPL / IPLC · Trojan, SS | 一次性流量，永久有效，不限时间 |

极连云不提供免费试用（`hasTrial: false`），但保留一次性流量包（`hasOneTimePack: true`）。档案将月付最低档（¥15.5/月）与年付月均折算（¥8/月）拆分为独立字段，避免将 12 个月预付款折算价误读为月付门槛。

## 三、已知口径冲突与跨源差异拆解

依据 `data-conflicts.md` 审计台账，极连云公开资料存在四项需保留标注的差异与盲区：

1. **IEPL 与 IPLC 术语混用**：总览及第 1、3、4、5、6 档写为 `IEPL / IPLC`，第 2 档基础套餐却备注“全IPLC专线”。工程上 IPLC 偏点对点电路而 IEPL 基于以太网交换，实际部署可能是混合采购或营销泛指，在未获官方路由拓扑前不作单边归类。
2. **跨源价格区间微幅差异**：参考目录锚定基础月付为 ¥15.5/月，部分外部历史网页摘要曾见 ¥15.5–¥18/月区间，属不同期缓存差异，本站固定以 `2026-12-09` 快照为准。
3. **优惠码 `JLY888` 边界未明**：参考标注 `JLY888（长期8折）`，但未写明是否适用于年付 ¥96 档及一次性 ¥399 档，亦未明确续费是否同价，待官方结算页核对。
4. **RDAP 域龄受阻**：`jlyvipaff.com` 的 RDAP 请求返回 `403`，域名存续时长暂缺（`null`）；同时入口主机名 `haozevpn02` 带有序号特征，提示可能存在多前端域名备灾切换机制。

## 四、版本演进跟踪规则与待官方核实清单

由于尚未完成官方后台登录复核，用户在注册或付款前应按以下六项清单逐一核对面板最新状态：

1. **结算页折扣校验**：输入 `JLY888` 验证实付金额，确认年付特惠包、不限时包及续费订单的适用范围。
2. **重置日历基准确认**：参考字段仅记为 `monthly_reset`，具体是“每月 1 日固定清零”还是“按购买日每 30 天滚动重置”属于**暂缺 / 待官方页面核对**项。
3. **节点倍率复核**：主库默认倍率记为 `1`，实际订阅下发后应逐节点检查特殊区域或流媒体专享节点是否存在动态倍率。
4. **协议与客户端下发确认**：确认订阅内是否同时包含 `Trojan` 与 `Shadowsocks` 节点，以及不同客户端的兼容情况。
5. **售后与退款条文**：参考摘要提及 7×24 小时售后，但具体工单 SLA、退款条件与周期规则均属**暂缺 / 待官方页面核对**字段，付款前须先阅读面板内《服务条款》。
6. **端口速率边界**：尊享套餐提及“最高 2.5Gbps 带宽”，其余档位 `speedLimitMbps` 为 `null`；最高带宽不等于单人保底独享速率，实际吞吐仍受本地宽带与晚高峰拥塞影响。

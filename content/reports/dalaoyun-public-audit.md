---
slug: dalaoyun-public-audit
codeId: RPT-BRD-05
title: 大佬云公开服务信息核查记录
section: 品牌研究
publishedAt: 2026-12-09
reviewedAt: 2026-12-09
author: ROUTE LAB 品牌审计组
status: published
noindex: false
summary: 记录大佬云（DaLaoYun / RL-MKT-004）在参考总览表缺失后的详情补全过程、多列表排序冲突处理、2026-12-09 静态 URL 安全门禁记录、4 档参考报价以及协议等空白字段的保留原则。
researchQuestion: 大佬云目前的公开服务信息有哪些可核查的证据来源？为什么不同清单中的排名序号与协议描述存在差异，哪些字段仍待官方核对？
sampleScope: data/providers.json（RL-MKT-004）、research/audits/data-conflicts.md、provider-verification-log.json、rdap-check.json 及 47 家详情整理清单。
environment: 跨源静态资料审计 + HTTPS HEAD / TLS 证书只读探测（未下单、未登录官方后台、未执行测速）。
limitations: 大佬云在初始读取参考总览表时缺失，后自详情列表补全 4 档报价；参考资料未注明传输协议（如 SS/VLESS/Trojan）的明确字段，因此主库协议字段严格保留为空数组 []。
sources:
  - label: clash-jichang.com 参考目录
    url: https://clash-jichang.com/airport/
  - label: 大佬云品牌档案与证据账本
    url: /market/brand/dalaoyun/
  - label: ROUTE LAB 数据冲突与口径差异审计报告
    url: /corrections/
relatedRoutes:
  - label: 大佬云品牌全貌页
    to: /market/brand/dalaoyun/
  - label: 数据冲突与纠错台账
    to: /corrections/
  - label: 机场排行榜的样本偏差审计
    to: /market/reports/sample-bias-audit/
---

## 一、审计背景与跨源信息补全时间轴

在构建 57 家正式入库服务商档案时，**大佬云**（英文常用拼写 `DaLaoYun`，`RL-MKT-004`）是一个典型的“初始总览表缺失、经由详情清单补全并触发序列冲突修正”的审计样本。其完整核查时间轴如下：

1. **初始总览表缺失异常**：在 `SOURCE-NOTES.md` 初读 `clash-jichang.com/airport/` 总览表时未定位到大佬云记录。若仅抓取总览表格，该品牌将被遗漏或误归为无报价条目。
2. **详细列表补全 4 档报价**：随后在对“47 家详细套餐列表（第 6 项）”的核对中，审计组提取到大佬云完整的 4 档套餐明细，以及合作注册入口与邀请码。
3. **序列冲突与版本留痕**：早期的参考顺序草稿曾将大佬云列在第 4 位，后依 V3 规范第 5 条将其合作席位固定在第 3 位。这一演变体现在仓库的不同审计文件里：`provider-verification-log.json` 中其 `displayOrder` 为 `3`，而 `data/providers.json` 中其 `codeId` 为 `RL-MKT-004`、`displayOrder` 保留为 `4`（紧接 `kuaili` 之后）。本站按照公开透明原则保留并解释这一历史字段差异。
4. **外部公开网页交叉检索**：`2026-12-09` 通过公开网页检索结果核对了“大佬云 / 大佬云机场 / DaLaoYun”的品牌定位，未采信第三方未经实测的跑分与延迟数据。

## 二、HTTPS / TLS 只读探针与域龄核查明细

在允许发布可点击外链（`publishLink: true`）之前，大佬云经过了静态安全规则校验及实时只读探针测试：

| 核验项目 | 实测记录与原始参数 (`2026-12-09`) | 核验结论与边界说明 |
| :--- | :--- | :--- |
| **登记注册 URL** | `https://haozevpn01.dalaoyunaff.com/#/?code=xA9jCleY` | 协议 `https:`，端口 `443`，绑定邀请码 `xA9jCleY` |
| **静态安全规则扫描** | `staticFlags: []`（无预警标记） | 未命中明文 HTTP、裸 IP、非常规端口或同域重复托管 |
| **HTTPS HEAD 探针** | `reachable: true`，`statusCode: 200`，`location: null` | 注册入口页响应正常，无异常重定向跳转 |
| **TLS 证书链验证** | `authorized: true`，签发机构 `Let's Encrypt`，CN `*.dalaoyunaff.com`，有效期至 `Feb 13 19:22:40 2027 GMT` | 传输层证书链合法有效 |
| **RDAP 域龄检查** | `dalaoyunaff.com` 查询返回 HTTP `403`（`ok: false`） | 无法读取域名注册时间，域龄暂缺 |

一个值得技术审计人员留意的客观细节是：大佬云入口域 `haozevpn01.dalaoyunaff.com` 与极连云入口域 `haozevpn02.jlyvipaff.com` 具有相近的主机前缀命名规则，且泛域名证书同于 `2027-02-13` 到期（分别对应 `19:22:40` 与 `05:41:41 GMT`）。但这仅反映前端注册着陆页在部署习惯上的相似性，无法作为推断后端节点或运营主体重合的充分证据，因此两家在主库中仍完全独立建档。

## 三、4 档参考套餐逐项核查与字段缺口审计

依据 `data/providers.json`，大佬云当前共收录 4 档参考套餐，每项 `evidenceStatus` 均为 `reference_unverified`，且无一次性流量包（`hasOneTimePack: false`）和免费试用（`hasTrial: false`）：

| 套餐 ID | 套餐名称 | 周期 | 标价 / 月均折算 | 流量与倍率 | 声明线路架构 | 参考备注原文（未实测） |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `dalaoyun-plan-1` | 限时福利小包 | 年付 | ¥96/年（折 ¥8/月） | 60 GB/月 · 1x | `IPLC` | 小流量/新手用户，全IPLC专线2.5Gbps，原生IP解锁，不限设备 |
| `dalaoyun-plan-2` | 限时福利大包 | 年付 | ¥180/年（折 ¥15/月） | 120 GB/月 · 1x | `IEPL / IPLC / 直连` | 电商与AI工作者专属，全节点x1倍率，晚高峰不限速 |
| `dalaoyun-plan-3` | 财云·福利版 | 月付 | ¥19.99/月 | 100 GB/月 · 1x | `IEPL` | 每天不到¥0.65，旗舰级IEPL专线，99.9%高可用SLA保障 |
| `dalaoyun-plan-4` | 初云·进阶版 | 月付 | ¥25.00/月 | 150 GB/月 · 1x | `IEPL / 直连` | 每天不到¥0.80，IEPL专线直连低延迟，适合日常浏览、AI助手与影音 |

### 为何关键字段保持留白（`null` / `[]`）？

与极连云、光年梯相比，大佬云主库中保留了更多刻意留白字段，严格贯彻“无确凿依据不补猜”的准则：

1. **传输协议保持为空（`protocols: []`）**：参考详情未写明究竟下发 `Shadowsocks`、`Trojan` 还是 `VLESS`。虽有外部非官方摘要提及 `VLESS`，但未经官网面板证实，故主库 `protocols` 严格保留为空数组。
2. **优惠码为空（`couponCode: null`）**：原始参考源未披露大佬云可用折扣码，档案不虚构优惠码。
3. **顶层解锁数组为空（`unlockClaimsRaw: []`）**：单档备注虽提及“原生IP解锁”“AI助手与影音”，但未指明具体平台清单（如 Netflix 或 ChatGPT），因此结构化数组留空不作扩写。
4. **“99.9% SLA”与“2.5Gbps”口径提示**：二者均源自参考文本宣传备注，在个人代理面板生态中极少附带可索赔的 SLA 合同条款，也不等价于单人独享带宽。

## 四、待官方核实事项与用户下单前核对清单

计划评估大佬云的用户在注册与付款前，应在官方面板重点核查以下五项未知信息：

1. **实际支持协议类型**：登录查看订阅配置，核实底层为 `Shadowsocks`、`Trojan` 还是 `VLESS`，以确认与现有路由器或客户端兼容。
2. **“限时福利”年付包的续费政策**：确认 ¥96/年 与 ¥180/年 两款年付包是否长期可购、是否限购以及次年续费是否维持原价。
3. **IEPL 与“直连”节点配比**：整体架构包含 `IEPL / IPLC / 直连`，下单与选节点时应区分哪些区域走跨境专线、哪些属于海外公网直连（直连节点在晚高峰易受国际出口波动影响）。
4. **并发设备限制条款**：参考资料声明不限设备，仍须阅读官方条款确认多 IP 同时在线的审计风控阈值。
5. **退款条款与重置周期**：官方退款规则、工单响应渠道以及月流量重置基准（自然月 1 日 vs 购买日 30 天滚动）均属**暂缺 / 待官方页面核对**项，建议先以 ¥19.99/月「财云·福利版」短期试错，勿直接预付年费。

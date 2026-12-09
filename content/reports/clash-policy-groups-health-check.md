---
slug: clash-policy-groups-health-check
codeId: RPT-LAB-12
title: Clash配置中的策略组与健康检查
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 客户端研究组
status: published
noindex: false
summary: 深度解析 Clash（Mihomo / Clash.Meta）配置中 select、url-test、fallback、load-balance 与 relay 五类策略组的调度状态机，以及健康检查参数调优与防震荡、防频控实战方案。
researchQuestion: Clash 配置文件里的自动测速（url-test）与故障转移（fallback）究竟如何触发切换？为什么不当的健康检查间隔会导致节点频繁跳变或触发服务商封禁？
sampleScope: 基于开源活跃维护的 Mihomo（Clash.Meta）核心架构与主流 Clash YAML 订阅规范（不含已停更的旧版闭源 Clash for Windows 私有行为）。
environment: 客户端内核架构拆解与 YAML 配置结构规范分析。
limitations: 部分机场下发的订阅文件会在远端动态注入策略组参数；若用户在客户端启用了“覆盖订阅（Merge/Override）”但脚本优先级设置不当，可能被下次订阅更新还原。
sources:
  - label: Clash Verge Rev 客户端档案
    url: /lab/clients/clash-verge/
  - label: 客户端规则命中顺序实验
    url: /market/reports/rule-matching-order/
relatedRoutes:
  - label: 订阅更新失败与令牌保护
    to: /market/reports/token-protection-on-failure/
  - label: 连接故障诊断台
    to: /lab/diagnose/
---

## 一、策略组在 Clash 内核中的调度架构

在 Clash（当前桌面与软路由生态普遍演进为 **Mihomo / Clash.Meta** 内核）的流量管线中，请求依次经过 **Inbound 解析 → DNS 映射/嗅探 → Rules 规则匹配 → 策略组决策 → Outbound 出站握手**。

规则引擎的终点通常不是物理节点，而是逻辑上的**策略组名称**（如 `MATCH,🚀 节点选择`）。策略组本质上是带有状态缓存的出站适配器选择器：
1. **递归展开树**：策略组可嵌套引用子组（如主选择组包含自动测速组与容灾组），发起连接时内核递归解析至唯一物理节点。
2. **异步探针协程**：`url-test` 与 `fallback` 在后台按固定周期异步探测并更新存活/延迟缓存表，使日常请求路由匹配保持微秒级开销，无需每次新建连接都现场测速。

## 二、五类核心策略组机制对比

| 策略组类型 (`type`) | 选路决策逻辑 | 节点切换触发条件 | 适用场景 | 潜在风险与陷阱 |
| :--- | :--- | :--- | :--- | :--- |
| **`select`** | 人工在 UI 指定生效出站 | 仅人工切换或重载 | 主选组、AI/流媒体手动锁定 | 锁定节点宕机后不会自动恢复 |
| **`url-test`** | 定期并发测速，选最低延迟节点 | 定时到期且新节点低于 `当前延迟 - tolerance` | 日常网页与低延迟自动选路 | 混入高倍率节点易超额扣流；震荡引发风控 |
| **`fallback`** | 按列表顺序选首个健康节点 | 仅当前首位节点超时或状态码异常 | 主力节点 + 备用节点容灾 | 首位节点临界波动时可能反复回跳 |
| **`load-balance`** | `round-robin` 或 `consistent-hashing` 分发 | 按新连接动态轮询或哈希分配 | 无状态大并发下载或采集 | 登录态业务（银行/AI）因 IP 跳变触发风控 |
| **`relay`** | 多节点串联为链式多跳代理 | 静态链式（新内核推荐改用 `dialer-proxy`） | 境内跳板 + 自建落地机 | 任一跳故障即全链中断，延迟累加 |

## 三、健康检查（Health Check）参数拆解与配置模板

以下为符合 Mihomo 规范、兼顾低功耗与防频控的标准化 YAML 配置结构示例：

```yaml
proxy-groups:
  - name: "🚀 节点选择"
    type: select
    proxies:
      - "♻️ 低倍率自动"
      - "🛡️ 故障转移容灾"
      - DIRECT

  - name: "♻️ 低倍率自动"
    type: url-test
    url: "https://cp.cloudflare.com/generate_204"
    interval: 300
    tolerance: 60
    timeout: 5000
    lazy: true
    expected-status: 204
    include-all-proxies: true
    filter: "(?i)^(?!.*(2x|3x|5x|倍率|剩余|到期|官网)).*(香港|台湾|新加坡|日本).*$"

  - name: "🛡️ 故障转移容灾"
    type: fallback
    url: "https://www.gstatic.com/generate_204"
    interval: 180
    timeout: 4000
    lazy: true
    expected-status: 204
    proxies:
      - "香港-专线-01"
      - "新加坡-专线-02"
```

关键参数解析：
1. **`url` 与 `expected-status`**：健康检查通过目标节点向探测地址发起完整 HTTP/HTTPS 请求，而非仅测 TCP 端口（防止中转活着但落地失联的假在线）。使用 `204` 空响应端点可将单次损耗压至数 KB；配置 `expected-status: 204` 可过滤机场欠费拦截页（返回 200/302）。
2. **`interval`（秒）**：全组自动探测周期。桌面端建议设 `300–600` 秒，移动端建议 `600` 秒以上，避免过度唤醒基带。
3. **`tolerance`（毫秒）**：`url-test` 防抖核心参数。设 `60` 时，仅当备选节点比当前节点低 60ms 以上或当前节点超时，才触发切换，抑制微弱波动带来的无意义跳线。
4. **`lazy`（布尔值）**：设为 `true` 时，仅在该策略组近期被实际流量调用过才执行后台探测，闲置组自动休眠，大幅降低背景并发。

## 四、四个高频配置陷阱分析

1. **`interval` 过短触发机场频控**：若订阅含 60 个节点且挂载 5 个地区 `url-test` 组，将 `interval` 设为 `15` 秒会导致每分钟产生上千次 TLS 并发握手，极易挤占路由器 NAT 表并触发服务商审计系统封禁。
2. **`tolerance` 为 `0` 引发连接震荡**：节点延迟轻微波动几毫秒即触发换线。虽然既有长连接仍走原出口，但页面后续并发子请求与 API 心跳会切至新 IP，导致 AI 对话报风控拦截或视频转圈。
3. **未用 `filter` 剔除高倍率与提示节点**：部分订阅将「剩余流量/到期日」及 `2x–5x` 专线混在同一列表，未加负向正则过滤时，`url-test` 可能全天候锁定高倍率节点导致流量提前耗尽。
4. **登录态业务误用 `load-balance`**：轮询模式会使同页面的认证与 API 接口从不同国家 IP 发出，即使开启 `consistent-hashing`，跨子域请求（`auth.` 与 `api.`）仍可能散列到不同出口，触发账号冻结。

## 五、策略组异常排障五步清单

1. **检查嵌套死循环**：确认策略组 A 与 B 无互相引用，且 `rules` 中的 `MATCH` 组名与 `proxy-groups` 严格一致；使用 `proxy-providers` 外部节点集时，需核对 `use` 字段引用的 provider 名称拼写无误。
2. **更换探测 URL 与超时阈值**：将 `url` 临时改为 `https://cp.cloudflare.com/generate_204`，排查是否因特定落地出口屏蔽了谷歌 `gstatic` 域名导致全组误判超时；高延迟跨境链路的 `timeout` 建议保留 `4000–5000` 毫秒。
3. **核对系统时钟与证书链**：健康检查依赖 HTTPS 证书有效期校验，本地系统时间偏差超过数分钟会导致所有节点在 TLS 握手期统一超时。
4. **手动切断复用连接**：在 UI 切换节点后若浏览器仍走旧出口，属于 HTTP/2 或 QUIC 连接复用特性，需在客户端「连接（Connections）」面板执行 **Close All** 强制按新策略重连。
5. **用覆写（Override/Merge）隔离改动**：切勿直接编辑远程订阅生成的 YAML 主文件，以免下次更新订阅时覆盖参数；应通过全局扩展脚本或 Merge 模板动态注入 `interval`、`tolerance` 与 `filter`，确保长期可复现维护。

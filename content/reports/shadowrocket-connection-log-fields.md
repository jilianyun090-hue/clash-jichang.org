---
slug: shadowrocket-connection-log-fields
codeId: RPT-LAB-13
title: Shadowrocket连接日志中的常见字段
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 客户端研究组
status: published
noindex: false
summary: 全面解读 iOS/iPadOS 平台 Shadowrocket（小火箭）网络请求日志的底层架构来源、关键字段含义、规则决策状态码及常见异常日志的标准化排障路径。
researchQuestion: Shadowrocket 的「日志」与「数据」面板中记录了大量的 DIRECT、PROXY、Rule、DNS 与耗时数字，普通用户与排障人员该如何准确读懂这些字段并定位故障？
sampleScope: iOS / iPadOS 平台 Shadowrocket 商业客户端基于 NEPacketTunnelProvider 的连接记录与日志视图机制。
environment: 客户端架构梳理与日志字段语义解析（基于官方功能特性与标准网络协议栈）。
limitations: Shadowrocket 为闭源商业软件，不同小版本之间的 UI 文案或日志展开层级可能略有微调；开启“日志级别”开关后若未限制保留上限，长时开启抓包/详细日志会增加内存占用。
sources:
  - label: Shadowrocket 客户端档案
    url: /lab/clients/shadowrocket/
  - label: 连接故障诊断台
    url: /lab/diagnose/
relatedRoutes:
  - label: 客户端规则命中顺序实验
    to: /market/reports/rule-matching-order/
  - label: 订阅更新失败与令牌保护
    to: /market/reports/token-protection-on-failure/
---

## 一、Shadowrocket 日志生成的底层工作流

在 iOS 与 iPadOS 生态中，代理应用必须通过苹果官方 **`NEPacketTunnelProvider`**（Network Extension 数据包隧道扩展）接口接管设备流量。开启连接开关后，后台数据流转依次为：

1. **虚拟网卡接管**：系统建立 `utun` 虚拟接口，将业务数据包导向 Shadowrocket 扩展进程。
2. **协议嗅探与 Fake-IP 映射**：客户端截获 DNS 请求并返回 `198.18.0.0/15` 保留段虚拟 IP；后续业务流带着虚拟 IP 进入隧道时，内核反查映射表恢复出原始目标域名。
3. **规则匹配与日志落盘**：自上而下匹配本地规则确定动作（`DIRECT`/`PROXY`/`REJECT`），并在连接建立至关闭周期内记录耗时与流量元数据。

因此，日志展示的是**进入 `utun` 隧道后的决策结果**；若极少数系统级通道（如苹果推送 APNs）被系统底层绕过，则不会出现在日志中。

## 二、连接日志核心字段全解表

在 Shadowrocket 进入「数据 → 日志（或代理日志）」展开单条连接记录时，核心字段语义如下：

| 字段名称 / 展示位置 | 常见取值示例 | 技术含义拆解 | 排障判读价值 |
| :--- | :--- | :--- | :--- |
| **目标地址 (Host/IP)** | `api.openai.com:443` 或 `104.18.x.x:443` | 发起连接的目标域名或原始 IP 与端口 | 全显示纯 IP 说明未走域名嗅探或 App 硬编码 IP 直连 |
| **匹配规则 (Rule)** | `DOMAIN-SUFFIX,openai.com` / `FINAL` | 规则引擎中**第一条命中**并停止匹配的规则 | 核实分流是否符合预期；命中 `FINAL` 说明前序未覆盖 |
| **执行策略 (Policy)** | `DIRECT` / `REJECT` / `🇭🇰 香港-01` | 最终承载该条流量的出站动作或底层节点名 | 区分流量走了直连、拦截还是某条具体物理节点 |
| **协议类型 (Protocol)** | `TCP` / `UDP` / `HTTPS` | 传输层协议或解密后的应用协议标识 | 语音、游戏、HTTP/3 显示 `UDP`，断流需核查 UDP 转发 |
| **DNS 解析耗时 (DNS)** | `2ms` / `145ms` / `Failed` | 真实域名解析耗时（Fake-IP 命中通常极短） | `DIRECT` 若现数百毫秒或 `Failed`，提示本地上游 DNS 异常 |
| **连接耗时 (Connect)** | `42ms` / `Timeout` | 本地建立握手或经代理隧道准备的总耗时 | 区分“域名未解析”与“远端端口不可达/握手超时” |
| **状态标记 (Status)** | `200` / `Established` / `Reset` / `EOF` | HTTP 状态码或 Socket 终止状态 | `Reset`（RST）或 `EOF` 提示连接在中途被掐断或拒绝 |
| **流量计数 (Up/Down)** | `↑ 1.2 KB / ↓ 48.5 KB` | 该单连接累计上下行字节数 | 上行数百字节而下行长期 `0 B` 表明远端无有效回包 |

## 三、决策结果（DIRECT / PROXY / REJECT）判读规范

1. **`DIRECT`（本地直连）**：流量直接从物理 Wi-Fi/蜂窝网卡发出，不扣机场流量。国内服务、局域网地址及机场订阅更新域名本身应正确落入 `DIRECT`。
2. **`PROXY` / 具体节点名**：加密封装后经代理节点转发。即使主路由选用了「自动测速」组，日志也会记录**最终解析到的底层节点名**，便于多节点混杂时精确定位故障节点。
3. **`REJECT`（主动丢弃）**：命中广告过滤或隐私拦截规则，请求在本地直接返回拒绝。若正常 App 登录验证码或支付弹窗失败，通常源自误命中了过激的 `REJECT` 规则。

## 四、六类典型异常日志特征与排障步骤

| 故障症状 | 日志典型特征 | 标准化排障步骤 |
| :--- | :--- | :--- |
| **节点绿但网页打不开** | 出现目标域名，`Up` 有数百字节，`Down` 始终 `0 B` 并报 `Timeout` | 1. 在首页运行 HTTP「连通性测试」（而非仅 TCP Ping），排除中转存活但落地断网<br>2. 检查系统时间自动同步，时差过大会导致 TLS 握手静默失败<br>3. 若使用 `Hysteria2` 等 UDP 协议，切换至 `Trojan`/`SS` 排查运营商 UDP 阻断 |
| **国内网站误走代理** | 日志充满纯 IP（如 `220.181.x.x`）并命中 `FINAL` 走了节点 | 1. 确认规则中 `GEOIP,CN,DIRECT` 位于 `FINAL` 之前<br>2. 检查本地 DNS 是否正常返回；注意无 `no-resolve` 的 `GEOIP` 规则会触发本地解析 |
| **订阅拉取始终超时** | 日志显示机场面板域名命中当前已失效的 `PROXY` 节点 | 1. 排障截图务必遮蔽 `?token=` 参数防止泄露<br>2. 临时切至「直连」模式或关闭代理更新订阅<br>3. 在自定义规则顶部添加 `DOMAIN-SUFFIX,<订阅域>,DIRECT` 防止死锁 |
| **语音或游戏频繁断流** | `TCP` 正常，大量 `UDP` 记录发送后迅速 `EOF` 或无下行 | 1. 编辑节点确认已开启「转发 UDP」<br>2. 核对服务端是否支持非标端口 UDP 转发<br>3. 关闭 iOS 系统自带的「iCloud 专用代理（Private Relay）」避免冲突 |
| **连接初期即卡死解析** | 大量记录卡在 `DNS Failed` 或 `DNS` 耗时超过 `2000ms` | 1. 检查「设置 → DNS」中直连上游（如 `223.5.5.5`）是否通畅，勿将境外 DoH 设为直连 DNS<br>2. 切换 Wi-Fi 与蜂窝网后手动执行「清除 DNS 缓存」 |
| **银行或系统 App 报错** | 开启 HTTPS 解密（MITM）后特定域名报握手失败或被拒 | 1. 立即关闭全局 MITM 或将银行/支付/Apple 域名加入跳过列表<br>2. 高安全 App 普遍启用证书固定（SSL Pinning），拦截解密必然断连 |

## 五、日志使用安全与合规边界

1. **勿长时开启全量抓包**：详细载荷日志（如开启全局 HTTPS 解密与请求体缓存）会持续占用内存与闪存 I/O，可能导致后台扩展进程被 iOS 内存机制强制查杀；排障完毕后建议立即调低日志级别或关闭抓包记录。
2. **外发日志强制脱敏**：向社区或技术支持求助粘贴日志前，必须将订阅 URL 中的 `?token=`、内网局域网 IP、Cookie 及个人账户标识替换为 `***REDACTED***`，避免他人通过日志恢复订阅凭据。
3. **理解并发连接清理时机**：在 Shadowrocket 切换出站节点或修改分流规则后，已经处于 `Established` 状态的后台长连接（如聊天软件心跳包或 HTTP/2 连接池）可能暂留旧节点，需短按断开重连以强制新流量按新日志规则路径生效。
4. **坚持正版官方安装**：Shadowrocket 仅在海外区 App Store 官方售卖，切勿登录陌生共享 Apple ID 的 iCloud 设置或安装第三方企业签名包，避免设备隐私泄露与远程锁机风险。

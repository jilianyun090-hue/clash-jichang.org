---
slug: dns-cache-repeat-latency
codeId: RPT-LAB-08
title: DNS缓存如何改变重复访问耗时
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 协议分析组
status: published
noindex: false
summary: 拆解 DNS 冷查询与热缓存之间的耗时数量级差异，对比本地解析、redir-host 与 fake-ip 三种代理客户端 DNS 工作模式对重复访问速度的影响，给出防泄露 DNS 配置代码与缓存验证实验方法。
researchQuestion: 为什么同一个境外网站第一次打开需要两三秒转圈，而几秒后刷新或打开同域子页面却瞬间响应，代理客户端的 DNS 缓存与 Fake-IP 在其中起了什么作用？
sampleScope: 面向代理客户端（Mihomo / sing-box / Surge）与操作系统本地解析器的 DNS 缓存与映射机制。
environment: 域名解析路径拆解与对比测量实验指南（不包含商业节点跑分）。
limitations: 部分浏览器自带的独立 Async DNS 或安全 DNS（DoH）开关可能绕过系统常规 DNS 缓存或干扰代理分流，实测前须核对浏览器设置。
sources:
  - label: DNS、UDP 与 MTU 专题
    url: /lab/network/mtu-udp-dns/
  - label: 连接故障诊断台
    url: /lab/diagnose/
relatedRoutes:
  - label: 客户端规则命中顺序
    to: /market/reports/rule-matching-order/
  - label: IPv4 与 IPv6 出口识别差异
    to: /market/reports/ipv4-vs-ipv6-egress-detection/
  - label: TCP 握手耗时拆解
    to: /market/reports/tcp-handshake-proxy-setup/
---

## 一、从 150ms 到 0.2ms：冷查询与热缓存的数量级鸿沟

在发起任何 TCP 握手之前，网络栈必须先将域名解析为 IP。如果本机与路由器尚无记录（**冷查询**），请求需要经由客户端 DNS 模块向 DoH/DoT 上游递归查询。完整一次跨境或未缓存递归常消耗 **30ms–200ms**；当复杂网页引用二十多个第三方静态子域时，串联等待会把首屏加载拖慢数秒。

一旦完成首次查询，DNS 报文中的 **TTL（生存时间，常见 60–3600 秒）** 会指示客户端与系统将其写入内存缓存。TTL 有效期内重复访问同一域名（**热缓存命中**）时，查找直接在本地内存表完成，耗时降至 **0.1ms–1ms**，相当于直接消除了整个 DNS 往返开销。

## 二、代理客户端三大 DNS 工作模式对比

在代理环境中，DNS 不仅决定解析速度，还直接绑定分流准确率与防泄露能力：

| DNS 处理模式 | 核心工作机制 | 首次与重复访问耗时特征 | 优势与潜在缺陷 |
| :--- | :--- | :--- | :--- |
| **未接管（纯本地解析）** | 浏览器直连 ISP DNS 解析 IP，再交给代理 | 依赖系统缓存；极易遭抢答污染 | **高危缺陷**：海外域名可能拿到虚假 IP，触发规则误判与 DNS 泄露 |
| **`redir-host`（真实 IP 模式）** | 代理核心拦截查询并向分流上游拉取真实 IP，同时建立本地缓存 | 首次须等待真实上游响应后才建连；热缓存命中后极快 | 应用兼容性极佳，但冷启动仍需完整等待一次解析 RTT |
| **`fake-ip`（虚拟 IP 映射模式）** | 收到查询后**不等待上游响应**，立即分配保留网段虚拟 IP（如 `198.18.0.0/16`）返回应用；建连时再反查域名按规则转发或交远端解析 | **首次本地解析等待近 0ms**，彻底消除客户端侧 DNS 阻塞 | 部分校验证书 IP 的软件或断网切回直连时若未清缓存，短时可能误连无效的 `198.18.x.x` |

## 三、DNS 传输协议与抗污染参数对照

为兼顾国内 CDN 就近调度与境外防污染，客户端普遍组合使用多类上游协议：

| 传输协议 | 默认端口 | 抗干扰与隐私性 | 协议层典型延迟特征 | 适用定位 |
| :--- | :--- | :--- | :--- | :--- |
| **明文 UDP/TCP** | 53 | 无加密，极易遭受劫持或抢答 | 极低（1 RTT，无握手） | 仅建议用于境内可信公共 DNS 查国内域名或内网 |
| **DoT (DNS over TLS)** | 853 | 独立 TCP+TLS 加密防篡改 | 复用长连接后仅 1 RTT | 适合对性能敏感且 853 端口未被封锁的环境 |
| **DoH (DNS over HTTPS)** | 443 | 融入标准 HTTPS 流，穿透力最强 | 复用 HTTP/2 多路复用后稳定 | **跨境防污染境外上游首选协议** |
| **DoQ (DNS over QUIC)** | 853 | 基于 QUIC 加密，无队头阻塞 | 握手 0–1 RTT，抗无线抖动 | 适合支持现代内核的桌面与移动客户端 |

## 四、防泄露与缓存优化标准配置示范

核心原则：**国内域名交由境内高速 DNS 保证 CDN 精准调度；海外域名交由加密 DoH 或透传给代理落地端解析，严禁节点域名走代理形成环路。**

### 1. Mihomo (Clash.Meta) 分流 DNS 与 Fake-IP 缓存配置

```yaml
dns:
  enable: true
  listen: 127.0.0.1:1053
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "+.stun.*.*"
  respect-rules: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  proxy-server-nameserver:        # 专门解析机场节点域名，强制走直连防死锁
    - 223.5.5.5
  nameserver-policy:
    "geosite:geolocation-!cn":
      - https://dns.google/dns-query#PROXY
```

### 2. sing-box 独立缓存与策略路由 DNS 配置

```json
{
  "dns": {
    "servers": [
      { "tag": "dns-remote", "address": "https://dns.google/dns-query", "detour": "proxy-main" },
      { "tag": "dns-local", "address": "https://223.5.5.5/dns-query", "detour": "direct" }
    ],
    "rules": [
      { "outbound": "any", "server": "dns-local" },
      { "rule_set": "geosite-cn", "server": "dns-local" }
    ],
    "final": "dns-remote",
    "independent_cache": true
  }
}
```

## 五、冷查询与热缓存耗时对比实验命令

借助 `dig` 查询本地代理 DNS 监听端口（如 `127.0.0.1:1053`），直观验证 TTL 缓存对重复解析时间的削减：

```bash
# 第一次查询（冷查询），观察 Query time 与返回结果
dig @127.0.0.1 -p 1053 api.github.com +noall +answer +stats

# 立即发起第二次查询（命中内存热缓存）
dig @127.0.0.1 -p 1053 api.github.com +noall +answer +stats
```

在 `redir-host` 下，首次 `Query time` 通常为数十至上百毫秒，第二次瞬间跌至 `0–1 msec`；而在 `fake-ip` 下首次即近 `0 msec`（真实海外解析被延迟至代理落地机建连阶段执行）。

## 六、DNS 缓存异常与故障排障清单

- [ ] **排查“节点延迟全绿但网页打不开”**：优先核查 `proxy-server-nameserver` 是否误走代理，避免节点域名解析陷入死循环。
- [ ] **关闭浏览器自带安全 DNS (DoH)**：Chrome/Edge 启用独立安全 DNS 会跳过本地 `fake-ip` 与 53 端口劫持，导致分流失效。
- [ ] **切换网络后刷新系统 DNS 缓存**：停用代理或切换内网后若残留 `198.18.x.x` 记录，执行 `ipconfig /flushdns`（Win）或 `sudo dscacheutil -flushcache`（macOS）清除。
- [ ] **核对 CDN 调度归属**：若国内应用资源被分流至海外节点导致降速，检查 `nameserver-policy` 是否遗漏了对应规则集。
- [ ] **排查 53/1053 端口抢占**：若同时运行 Docker DNS、AdGuard Home 或其他 VPN，用 `lsof -i :53` 检查端口冲突。

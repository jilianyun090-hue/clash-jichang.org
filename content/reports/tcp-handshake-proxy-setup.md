---
slug: tcp-handshake-proxy-setup
codeId: RPT-LAB-05
title: TCP握手耗时与代理连接建立过程
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 协议分析组
status: published
noindex: false
summary: 逐帧拆解直连访问与分段代理（本地入站、中转入口、落地转发、目标站点）的 TCP 三次握手与 TLS 协商时序，解释为何 ICMP Ping 不能代表真实打开速度，并给出 curl 耗时分离命令与内核优化参数。
researchQuestion: 从浏览器发起请求到收到目标网站第一个字节，TCP 三次握手、TLS 密钥协商与代理协议建立过程各自贡献了多少毫秒的等待？
sampleScope: 面向 TCP 传输层的标准代理链路（Shadowsocks / Trojan / VLESS / 直连 HTTPS）。
environment: 传输层与协议栈时序分析实验文档（不含具体商家的实测延迟跑分）。
limitations: 是否开启连接池复用（Pre-connect / Mux）以及浏览器 HTTP/2 持久连接状态会显著改变“热连接”实际握手次数，测量时须区分冷启动与热连接。
sources:
  - label: 传输协议与握手耗时专题
    url: /lab/network/protocols-tls/
  - label: 直连与中转架构边界
    url: /lab/network/transit-direct/
relatedRoutes:
  - label: TLS 加密与代理协议职责
    to: /market/reports/tls-vs-proxy-protocol-roles/
  - label: UDP 转发与实时应用
    to: /market/reports/udp-forwarding-realtime-apps/
  - label: DNS 缓存与访问耗时
    to: /market/reports/dns-cache-repeat-latency/
---

## 一、为什么 ICMP Ping 极易误导网页加载体感

很多用户习惯在客户端点击一次“延迟测试”，看到节点显示 `45ms` 就认为网页也会在 45ms 内打开。实际上，ICMP Ping 仅测算了单个小报文在链路两端走完一个往返（1 RTT）的基础物理时间，而**浏览器真正拉取网页首字节（TTFB）需要经历多阶段串联握手**。

通过代理访问境外站点时，连接并非端到端直通，而是被切分为**本地应用 → 客户端内核 → 境内中转入口 → 境外落地机 → 目标网站**多段独立会话。任何一段出现轻微丢包，都会触发各自独立的 TCP 超时重传，导致冷启动建立时间成倍放大。

## 二、直连与代理链路的握手时序逐层拆解

设用户到境内中转入口往返为 $RTT_1$，中转入口到境外落地机为 $RTT_2$，落地机到目标网站服务器（如 GitHub 或 API 接口）为 $RTT_3$。一次“冷启动”新建连接包含以下阶段：

### 1. 本地应用到代理客户端入站（回环 `< 1ms`）

浏览器向本机 `127.0.0.1:7890` 发起本地 TCP 三次握手（SYN → SYN-ACK → ACK），随后发送 `CONNECT` 或 SOCKS5 目标地址指令。因全程走系统内存回环接口，耗时通常不足 `0.5ms`。

### 2. 客户端到代理入口的传输层与安全层建连

- **TCP 三次握手（1 × RTT）**：客户端与代理入口机完成 SYN/ACK 交互。因 TCP Fast Open 在公网兼容度受限，通常消耗完整 1 个 RTT（中转架构为 $RTT_1$，直连架构为 $RTT_{本地 \to 境外}$）。
- **TLS 安全层握手（1 × RTT）**：对 Trojan、VLESS+TLS 或 VLESS+Reality 等协议，TCP 就绪后还须交互 `ClientHello` / `ServerHello` 完成 TLS 1.3 密钥协商。
- **首包指令与无握手优化**：Shadowsocks 等仅依赖预共享密钥加密载荷的协议，可在 TCP ACK 发出时直接携带加密后的目标地址首包，省去独立 TLS 握手 RTT。

### 3. 落地端连接最终目标网站（远端消耗 $2 \sim 3 \times RTT_3$）

境外落地服务端解密得到目标域名后，在远端完成解析并向目标网站发起标准的 TCP 三次握手（$1 \times RTT_3$）与端到端业务 TLS 1.3 握手（$1 \times RTT_3$），随后才能转发业务 HTTP 请求。若落地机在香港而目标服务器在美东（$RTT_3 \approx 180ms$），即便本地到香港仅有 `20ms`，冷启动总 TTFB 仍会超过 `400ms`。

## 三、不同协议与架构的冷启动 RTT 构成对照

| 协议与传输架构模式 | 本地→入口建连 RTT | 入口→落地转发特征 | 落地→目标站点建连 | 典型冷启动总 TTFB 估算量级 |
| :--- | :--- | :--- | :--- | :--- |
| **本地直连境内 HTTPS** | 1 TCP + 1 TLS 1.3（2 RTT） | 无 | 无 | `2 × RTT_本地 + 服务处理` |
| **Shadowsocks + 中转/专线** | 1 TCP（无外层 TLS 握手） | 内网转发至落地 | 1 TCP + 1 TLS + 1 HTTP | `1 × RTT_1 + 1 × RTT_2 + 3 × RTT_3` |
| **Trojan / VLESS+TLS（直连）** | 1 TCP + 1 TLS 1.3（2 RTT） | 落地即终点 | 1 TCP + 1 TLS + 1 HTTP | `2 × (RTT_1 + RTT_2) + 3 × RTT_3` |
| **VLESS + Reality** | 1 TCP + 1 TLS 1.3（伪装握手） | 直连或中转转发 | 1 TCP + 1 TLS + 1 HTTP | `2 × RTT_接入 + 3 × RTT_3` |
| **Hysteria2（QUIC/UDP）** | 1 QUIC 握手（合并传输加密） | 多路复用免除重连 | 1 TCP + 1 TLS + 1 HTTP | `1 × RTT_接入 + 3 × RTT_3`（热连接近 0-RTT） |

*注：客户端 `URL-Test`（请求 `generate_204`）通常部署在全球 Anycast 就近节点且客户端会保持长连接状态，故数值远小于真实冷访问海外源站的总耗时。*

## 四、使用 curl 精确测量与分离各阶段握手耗时

排查网页转圈慢时，可通过 `curl` 强制禁用复用（`--no-keepalive`）并将握手与首字节耗时拆开测量：

```bash
curl -x http://127.0.0.1:7890 --no-keepalive -o /dev/null -s -w \
"DNS解析: %{time_namelookup}s
本地入站TCP: %{time_connect}s
端到端TLS完成: %{time_appconnect}s
发送请求前就绪: %{time_pretransfer}s
收到首字节(TTFB): %{time_starttransfer}s
总耗时: %{time_total}s\n" \
"https://www.google.com/generate_204"
```

- `time_appconnect - time_connect`：反映整条代理链抵达目标并完成端到端 TLS 握手的累积 RTT 成本。
- `time_starttransfer - time_appconnect`：反映 HTTP 请求往返与目标服务端处理的时间。若握手很快但 TTFB 骤增，瓶颈通常在远端服务器响应或返回报文丢包。

## 五、客户端连接复用与测速校准配置

### 1. Mihomo 统一延迟与长连接保活配置

```yaml
unified-delay: true          # 消除不同协议首次握手 RTT 差异带来的测速排序偏差
tcp-concurrent: true         # 对多 IP 目标并发建连并取最快响应
keep-alive-idle: 600         # 延长空闲隧道保活时长，减少重复三次握手
keep-alive-interval: 15
```

### 2. sing-box 多路复用（Sing-mux）配置参考

对高频短请求场景，开启 `multiplex` 可在单条隧道内复用逻辑流，将后续建连耗时压至接近零：

```json
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "proxy-node",
      "server": "edge.example.invalid",
      "server_port": 443,
      "multiplex": {
        "enabled": true,
        "protocol": "h2mux",
        "max_connections": 4,
        "min_streams": 4,
        "padding": true
      }
    }
  ]
}
```

*注意：Hysteria2 与 TUIC 本身已原生具备 QUIC 多路复用，禁止再叠加 `multiplex`。*

## 六、TCP 握手异常与假死排障清单

- [ ] **分辨“TCP 通但 TLS 卡死”**：`time_connect` 极快而 `time_appconnect` 超时，常见于 SNI 不匹配、证书错误或中间路由针对特定特征干扰。
- [ ] **核查 `unified-delay` 开关**：若发现裸 SS 节点测速数值总是显著低于 Trojan，检查是否因未开启统一延迟导致少算了一次 TLS 握手 RTT。
- [ ] **控制自动测速并发频率**：将 `url-test` 间隔设得过短（如低于 60 秒）会对大量节点高频发起并发 SYN，易触发入口防火墙连接频控。
- [ ] **排查 Mux 引发的队头阻塞**：若开启多路复用后大文件吞吐骤降或单页卡死拖垮所有标签页，关闭 `multiplex` 恢复独立连接以隔离丢包。
- [ ] **检查服务端 BBR 与系统时间**：未开启 BBR 算法在轻微丢包下会导致拥塞窗口急剧收缩；客户端本地时间偏差过大则会直接导致 TLS 握手失败。

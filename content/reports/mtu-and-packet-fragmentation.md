---
slug: mtu-and-packet-fragmentation
codeId: RPT-LAB-10
title: MTU设置与网络分片的关系
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 协议分析组
status: published
noindex: false
summary: 从以太网 1500 字节帧上限出发，精算 PPPoE、TUN 虚拟网卡、TLS 与代理协议的多层封装开销，揭秘 PMTUD 黑洞导致“Ping 全通但大图/视频卡死”的原理，并提供各平台无分片 MTU 探测命令与调优方案。
researchQuestion: 为什么在开启 TUN 模式或使用特定隧道协议时，常常出现小文件与 Ping 测试完全正常、一旦打开高清图片或大文件传输却瞬间卡死的现象，这与 MTU 和分片有什么关系？
sampleScope: 家庭 PPPoE 宽带、蜂窝网络、TUN 全局虚拟网卡及 WireGuard / QUIC / TLS 隧道封装链路。
environment: 网络层与传输层分片机理分析与实操排障规范。
limitations: 若途径公网路由器在 IPv4 下强制剥离 DF 标志并执行非标准重组，外部探测工具可能测出偏大的假象 MTU，须结合大载荷 HTTPS 传输复核。
sources:
  - label: DNS、UDP 与 MTU 专题
    url: /lab/network/mtu-udp-dns/
  - label: 代理客户端矩阵
    url: /lab/clients/clash-verge/
relatedRoutes:
  - label: 排除本地 Wi-Fi 干扰
    to: /market/reports/exclude-local-wifi-interference/
  - label: UDP 转发与实时应用
    to: /market/reports/udp-forwarding-realtime-apps/
  - label: TCP 握手耗时拆解
    to: /market/reports/tcp-handshake-proxy-setup/
---

## 一、1500 字节上限与多层“嵌套封装”超重问题

标准以太网（Ethernet II）单帧允许承载的最大 IP 数据包总长度——即 **MTU（最大传输单元）**——默认上限为 **1500 字节**。一旦数据包超出沿途任意一台路由器出接口的 MTU，设备要么将其**分片（IP Fragmentation）**，要么**丢弃并向源端发送警告**。

开启代理 TUN 模式或 WireGuard 等三层隧道后极易撞上 MTU 墙，根本原因在于**嵌套封装开销**：
- **PPPoE 宽带拨号**需插入 8 字节 PPPoE 头，直接将物理出口 MTU 压低至 **1492 字节**；
- **TUN + 隧道封装**：系统生成的原始数据包进入隧道后，会被再次套上代理头、AEAD 认证标签、TLS 头与外层 IP/UDP 头，体积额外膨胀 **60–100 字节**。若 TUN 网卡仍按 `1500` 甚至错误的 `9000` 巨型帧切包，封包抵达家用光猫时必然超限。

## 二、分片代价与“PMTUD 黑洞”致命症状

允许 IPv4 分片时，路由器把大包拆成两片，丢任意一片都会导致整包重传且 UDP/QUIC 分片极易被防火墙抛弃。而现代 TCP 与 IPv6 默认携带 **DF（禁止分片）** 标记，依赖 **PMTUD（路径 MTU 发现）** 动态缩小发包：

1. 路由器发现超限 DF 包时丢弃并回发 ICMP `Fragmentation Needed`（IPv6 下为 `Packet Too Big`）。
2. **PMTUD 黑洞诞生**：公网中大量安全组与光猫无差别拦截所有入站 ICMP 报文，导致源端收不到“缩小”通知，陷入不断用 1500 字节重传、网关不断丢弃的死循环。

这造就了极具迷惑性的**黑洞现象**：`ping`（64 字节）100% 畅通，TCP 握手也正常，但**一旦开始拉取大块 TLS 证书链、高清图片或大文件，吞吐瞬间跌至 `0 B/s` 直至超时**。

## 三、常见接入链路与隧道的 MTU / MSS 账本

TCP **MSS（最大报文段长度）** 计算公式为 `MSS = MTU - 40`（IPv6 头长 40 字节，故需减 60）：

| 物理接入与隧道场景 | 额外封装开销 | 推荐接口 MTU 值 | 安全 TCP MSS (v4/v6) | 常见配置失误风险 |
| :--- | :--- | :--- | :--- | :--- |
| **标准以太网直连** | 0 字节 | `1500` | `1460 / 1440` | 物理上限基准 |
| **家庭 PPPoE 拨号** | +8 字节 | `1492` | `1452 / 1432` | 未开 MSS Clamping 时内网主机大包撞黑洞 |
| **4G / 5G 蜂窝热点** | GTP 核心网隧道开销 | `1400–1420` | `1360–1380 / 1340–1360` | 手机开热点叠开代理 TUN，1500 MTU 易断流 |
| **WireGuard 隧道** | IP+UDP+WG加密+认证 | `1420`（PPPoE 下 `1412`） | `1380 / 1360` | 嵌套代理或移动网络下需进一步降至 1280–1380 |
| **TUN 虚拟网卡** | 内外双层 IP 与协议头 | 常规 `1500`，黑洞调 `1400` | 内核自动适配或 TUN 重组 | 盲目照抄 `mtu: 9000` 在部分网卡驱动下诱发分片失败 |
| **IPv6 协议底线** | 协议强制下限 | **不可低于 `1280`** | `1220` | 低于 1280 直接违反 IPv6 规范导致接口瘫痪 |

## 四、客户端 TUN 模式与路由器防黑洞配置

### 1. Mihomo 与 sing-box TUN MTU 调优示范

```yaml
# Mihomo YAML：PPPoE 或移动热点下收紧 TUN MTU
tun:
  enable: true
  stack: system            # 遇到异常可切换 gvisor 用户态协议栈对照
  mtu: 1400                # 若仍遇大包卡死，可降至 1280 保底
  auto-route: true
  auto-detect-interface: true
```

```json
// sing-box JSON：稳健型 TUN MTU 配置
{
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "mtu": 1400,
      "auto_route": true,
      "strict_route": true
    }
  ]
}
```

### 2. Linux / OpenWrt 路由层 MSS 钳制（Clamping）

在软路由网关配置防火墙规则，让内核转发 `SYN` 包时自动将 MSS 钳制为出接口适配值（兼容旧版 `iptables` 与新版 `nftables` 防火墙框架）：

```bash
# iptables 方案：在 FORWARD 链启用自动 PMTU 适配
iptables -t mangle -A FORWARD -p tcp --tcp-flags SYN,RST SYN -j TCPMSS --clamp-mss-to-pmtu

# nftables 方案（现代 OpenWrt 22.03+ / Linux 主流发行版）
nft add rule inet fw4 forward tcp flags syn tcp option maxseg size set rt mtu
```

此外，桌面客户端 TUN 的 `stack` 模式同样影响分片处理：`system` 栈直接调用操作系统内核 TCP/IP 协议栈，吞吐效率最高但对物理网卡 MTU 敏感；而 `gvisor` 是在用户态重新实现 TCP 状态机，能够在本地拦截并重新切分超限载荷，因此在某些复杂虚拟网卡或异构热点下往往具备更好的分片黑洞容错表现。

## 五、三平台命令行禁止分片实测真实 Path MTU

利用 `ping` 附加禁止分片标志，配合二分法可在 30 秒内测出链路极限（`真实 MTU = payload + 28`）：

```bash
# 1. macOS（-D 禁止分片，1472 + 28 = 1500；若报错逐步降至 1464 / 1372）
ping -D -c 3 -s 1472 223.5.5.5
ping -D -c 3 -s 1464 223.5.5.5

# 2. Linux（-M do 开启 DF 标志）
ping -M do -c 3 -s 1472 223.5.5.5

# 3. Windows CMD（-f 禁止分片，-l 指定负载）
ping -f -n 3 -l 1472 223.5.5.5
```

若 `1464` 提示需要分片而 `1452` 顺利收到回复，说明当前真实 Path MTU 为 $1452 + 28 = 1480$。将客户端 TUN MTU 设为不高于 `1400`（预留 80 字节隧道余量）即可彻底消除黑洞。

## 六、MTU 错配与分片故障排障清单

- [ ] **识别“Ping 通但大文件卡死”特征**：遇到纯文本可开但 JS/大图/视频流停滞在 0%，立即执行上述 `-D`/`-f` 探测。
- [ ] **清理历史 `mtu: 9000` 模板**：部分旧 Clash 教程默认携带巨型帧配置，极易在虚拟网卡或热点下引发异常，应改回 `1400` 或 `1280`。
- [ ] **关注 WireGuard 与 QUIC (Hysteria2/TUIC) 无 MSS 特性**：UDP 类协议无 TCP MSS 自动协商，超限即被公网丢弃，务必在客户端留足 80 字节安全余量。
- [ ] **检查光猫桥接后路由器 MSS Clamping**：确保主路由 PPPoE 接口开启了 MSS 钳制。
- [ ] **对比系统代理与 TUN 差异**：若仅 TUN 模式下大图卡死、切回 HTTP 系统代理瞬间正常，可直接锁定故障在 TUN MTU 或虚拟网卡 `stack` 选项。

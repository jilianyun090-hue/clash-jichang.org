---
slug: ipv4-vs-ipv6-egress-detection
codeId: RPT-LAB-09
title: IPv4与IPv6出口识别的差异
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 协议分析组
status: published
noindex: false
summary: 剖析双栈环境下 IPv4 与 IPv6 出口识别的核心差异，解释 Happy Eyeballs (RFC 8305) 如何引发“代理已开启却漏出本地 IPv6”及风控异常，并提供双栈分流配置与 `curl -4/-6` 核验清单。
researchQuestion: 明明已经开启代理并接管了全部浏览器流量，为什么部分检测网站依然显示本地运营商的 IPv6 地址，或同一节点在 IPv4 与 IPv6 下的解锁与风控表现截然不同？
sampleScope: 面向运营商双栈家庭宽带、5G 蜂窝网络与仅 IPv4 / 双栈代理服务端的出口识别分析。
environment: 网络协议与双栈路由行为分析文档（不涉及对特定商家的虚构测速评价）。
limitations: 全球各大流媒体与 AI 平台的 GeoIP 数据库与 IPv6 风控策略动态更新，单次探测到的出口地理归属与解锁结果仅代表当前快照状态。
sources:
  - label: 代理出口 ASN 与原生 IP 专题
    url: /lab/network/ip-asn/
  - label: 极连云 IP 地区声明核对方法
    url: /market/reports/jilianyun-ip-check/
relatedRoutes:
  - label: DNS 缓存与解析模式
    to: /market/reports/dns-cache-repeat-latency/
  - label: 客户端规则命中顺序
    to: /market/reports/rule-matching-order/
  - label: v2rayNG 客户端档案
    to: /lab/clients/v2rayng/
---

## 一、双栈时代的盲区：为什么代理开了还会“漏出”本地 IPv6

国内宽带、校园网与 5G 蜂窝网络全面普及双栈后，终端同时拥有私网 IPv4 与公网 IPv6 地址。用户常遇到一种割裂现象：访问仅 IPv4 网站时显示境外节点 IP，访问支持双栈的检测站或搜索引擎时，却赫然露出本地省网运营商的 IPv6。

其底层原因主要有二：
1. **代理核心未接管 IPv6 路由却放行了 `AAAA` 解析**：当客户端仅工作在 HTTP 系统代理模式，或开启 TUN 却未配置 `inet6` 虚拟地址与路由劫持时，若 DNS 模块仍向系统返回了 `AAAA` 记录，系统就会绕过代理直接用本地 IPv6 建连。
2. **Happy Eyeballs (RFC 8305) 的抢跑竞速**：现代浏览器会并发请求 `AAAA` 与 `A` 记录，并给予 IPv6 连接 **50ms–250ms 优先建连窗口**。只要本地直连 IPv6 可达，浏览器便会直接采纳本地通道，形成隐蔽的**出口分流撕裂（Split Tunneling Leak）**。

## 二、IPv4 与 IPv6 出口识别的五大底层差异

即便客户端完整接管双栈流量且节点支持双栈出站，目标网站对两者的识别与风控逻辑仍存在显著区别：

| 对比维度 | IPv4 出口特征 | IPv6 出口特征 | 对体验与风控的实际影响 |
| :--- | :--- | :--- | :--- |
| **地址分配密度** | 极度稀缺，共享机场多节点复用同一 `/32` 公网地址 | 极其充裕，机房常默认分配整段 `/64` 或 `/48` 前缀 | 部分服务端动态轮换 `/64` 内后缀出站，但风控系统常将整个 `/64` 视为同源 |
| **NAT 映射方式** | 普遍经网关 SNAT 转换 | 常见原生公网前缀直出或 NAT66 | 更换同前缀下的尾数通常无法绕过整段封禁 |
| **GeoIP 归属准确度** | 分配历史久，MaxMind 等地理库成熟稳定 | 广播段与新建机房更新快，跨库国别归属易出现偏差 | 常出现“节点标称香港，IPv4 识别为香港，但 IPv6 在搜索页跳成美国” |
| **主流平台风控阈值** | 云厂商数据中心段已被常规标记，触发频率可预期 | 高防站与 AI 平台对数据中心 `/48` IPv6 段风控常更严厉 | 若节点 IPv6 位于被标记的机房段，启用后反而导致高频人机验证 |
| **入站连通兼容性** | 三网对境外节点 IPv4 入口支持度成熟 | 部分中转入口未监听 IPv6，或移动基站存在半残 IPv6 | 盲目开启“优先 IPv6 连接节点入口”极易触发握手超时 |

## 三、双栈环境三种典型策略与取舍

1. **保守防泄露策略（`ipv4-only` / 关闭客户端 IPv6）**：稳定性最高的默认基线。客户端禁止查询与返回 `AAAA` 记录，所有流量统一走 IPv4 隧道，彻底杜绝旁路泄露与地区漂移（缺点是无法访问极少数纯 IPv6 站点）。
2. **入口 IPv4 + 落地按需双栈（`prefer_ipv4`）**：客户端与中转间维持稳态 IPv4 通信，仅当目标站只存在 `AAAA` 记录时才启用落地 IPv6。
3. **完整双栈接管（`ipv6: true` + `tun.inet6`）**：仅建议在确认**TUN 完整拦截 `::/0` 路由**且**节点自身具备干净双栈出口**时启用。否则节点无 IPv6 却放行了 `AAAA`，会引发浏览器每次访问都先苦等几秒 IPv6 超时再回退 IPv4 的卡顿黑洞。

## 四、Mihomo 与 sing-box 双栈控制配置示范

### 1. Mihomo (Clash.Meta) 防泄露与双栈接管对比

```yaml
# 方案 A：稳妥防泄露基线（阻断 IPv6 解析与转发）
ipv6: false
dns:
  enable: true
  ipv6: false               # 不向本地返回 AAAA 记录
tun:
  enable: true
  auto-route: true

# 方案 B：需要完整双栈支持时的 TUN 接管配置
# ipv6: true
# dns: { enable: true, ipv6: true }
# tun:
#   enable: true
#   stack: system
#   inet6-address: ["fdfe:dcba:9876::1/126"]
#   auto-route: true
```

### 2. sing-box JSON 域名解析策略指定

```json
{
  "dns": {
    "servers": [
      { "tag": "remote", "address": "https://dns.google/dns-query", "strategy": "ipv4_only", "detour": "proxy" },
      { "tag": "local", "address": "https://223.5.5.5/dns-query", "strategy": "prefer_ipv4", "detour": "direct" }
    ],
    "strategy": "ipv4_only"
  },
  "outbounds": [
    { "type": "vless", "tag": "proxy", "server": "edge.example.invalid", "server_port": 443, "domain_strategy": "ipv4_only" }
  ]
}
```

## 五、命令行独立核验 IPv4 与 IPv6 出口状态

普通查 IP 网页往往只走单栈，务必用 `curl` 强制指定 `-4` 与 `-6` 分别验证：

```bash
# 1. 强制经代理端口探测 IPv4 出口
curl -4 -x http://127.0.0.1:7890 -s https://api4.ipify.org && echo ""

# 2. 强制经代理端口探测 IPv6 出口
curl -6 -x http://127.0.0.1:7890 --connect-timeout 5 -s https://api64.ipify.org && echo ""

# 3. 测试系统 TUN 路由是否漏出本地 ISP 公网 IPv6（不走 -x 代理端口）
curl -6 --connect-timeout 5 -s https://api6.ipify.org && echo ""
```

**判读标准**：若开启 TUN 后第 3 条命令返回 `2408:`（联通）、`2409:`（移动）或 `240e:`（电信）开头地址，实锤存在 **IPv6 旁路泄露**；若第 1 条与第 2 条返回的国家地区不一致，说明落地机存在双栈地理广播差异，建议关闭 `dns.ipv6`。

## 六、IPv6 双栈故障排障清单

- [ ] **排查“首开固定卡顿 3–5 秒后恢复”**：典型半残 IPv6 症状（本地解析出 `AAAA` 但节点不支持出站，触发 Happy Eyeballs 超时回退），在客户端禁用 `ipv6` 即可解决。
- [ ] **核查移动端「优先 IPv6」设置**：Android 客户端在 5G 蜂窝下若遇频繁握手超时，关闭「优先 IPv6」开关往往立竿见影。
- [ ] **核对系统 IPv6 默认路由表**：开启 TUN 后分别运行 `netstat -rn -f inet6`（macOS）或 `route print -6`（Windows），确认 `::/0` 是否正确指向虚拟网卡。
- [ ] **定位异常风控与验证码激增**：若特定节点在搜索或 AI 平台突然频发 CAPTCHA，分别对比 `-4` 与 `-6` 出口归属及 ASN，排查是否因优先走了风控严苛的 IPv6 段。

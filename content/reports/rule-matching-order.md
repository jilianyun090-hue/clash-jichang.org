---
slug: rule-matching-order
codeId: RPT-LAB-02
title: 客户端规则命中顺序的示意实验
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 客户端研究组
status: published
noindex: false
summary: 解析 Clash (Mihomo) 与 sing-box 规则引擎的自上而下首命中原则，通过典型错误拓扑对照、no-resolve 参数行为拆解及日志追踪方法，说明规则顺序错置如何引发订阅死锁与内网流量误代理。
researchQuestion: 客户端配置文件中动辄数千条的 DOMAIN、IP-CIDR、GEOIP 与 MATCH 规则，究竟遵循怎样的先后顺序生效，配置顺序出错会引发哪些隐蔽故障？
sampleScope: Clash (Mihomo) / Surge / Shadowrocket / sing-box 等主流客户端规则引擎通用匹配模型。
environment: 逻辑架构解析与配置规则对照实验（不含未实测的特定服务商运行状态）。
limitations: 不同内核版本在规则集格式（如 Mihomo MRS 与 sing-box SRS 二进制规则集）及 DNS 嗅探阶段存在细微差异，实操前需核对对应内核文档。
sources:
  - label: Clash Verge Rev 客户端档案
    url: /lab/clients/clash-verge/
  - label: sing-box 客户端档案
    url: /lab/clients/sing-box/
relatedRoutes:
  - label: 连接故障诊断台
    to: /lab/diagnose/
  - label: 订阅令牌安全保护
    to: /market/reports/token-protection-on-failure/
  - label: DNS 缓存与解析模式
    to: /market/reports/dns-cache-repeat-latency/
---

## 一、自上而下“首命中即停”核心机制

许多用户常误以为代理客户端会像路由器最长前缀匹配（LPM）那样，自动挑选“最精确”的规则生效。实际上，绝大多数现代代理内核（包括 Mihomo、Surge、Shadowrocket 与 sing-box）均严格遵循 **First Match Wins（自上而下首命中即停）** 原则。

当一条连接请求进入核心后，引擎会按照配置文件中 `rules` 数组的物理排列顺序从第 1 行向下逐条比对。一旦某条规则返回匹配成功，引擎立即停止后续遍历并将流量移交对应策略组。这意味着：**书写位置越靠前的规则实际优先级越高，哪怕一条宽泛通配规则排在前方，也足以架空其后的所有精确规则。**

## 二、标准五层规则分层拓扑

为兼顾分流准确率与匹配效率，建议将规则集划分为五个由窄到宽的逻辑层级：

| 逻辑层级 | 典型规则类型 | 推荐动作 | 设计意图与底层原理 |
| :--- | :--- | :--- | :--- |
| **L1 运维白名单** | `DOMAIN-SUFFIX` / `DOMAIN` | `DIRECT` | 保障机场订阅域名、本地控制台与内网服务永远直连，防止节点失效导致订阅死锁 |
| **L2 广告与拦截** | `RULE-SET` (隐私/广告库) | `REJECT` | 在建连前向本地返回拦截响应，节省流量并减少恶意请求 |
| **L3 专用分流组** | `DOMAIN-SUFFIX` / `KEYWORD` | 指定策略组 | 将 AI 平台、学术数据库或流媒体定向至对应出口属性分组 |
| **L4 局域网与直连** | `IP-CIDR` / `GEOIP,CN` | `DIRECT` | 拦截 `192.168.0.0/16` 等私有地址与境内 IP 段，防止内网通信绕行境外 |
| **L5 全局兜底规则** | `MATCH` / `final` | `PROXY` | 接收上述 L1–L4 均未命中的长尾海外域名，作为路由闭环终点 |

## 三、no-resolve 参数对 DNS 与规则流转的影响

`IP-CIDR` 与 `GEOIP` 规则末尾的 `no-resolve` 参数决定了“域名请求何时触发本地 DNS 解析”：

1. **未加 `no-resolve`**：若目标为域名且上方 L1–L3 域名规则均未命中，引擎执行到 `IP-CIDR` 或 `GEOIP` 时**会暂停匹配并强制调用本地 DNS 解析该域名**，拿到 IP 后再做网段比对。若海外域名遭污染返回虚假境内 IP，便会误走直连或造成 DNS 泄露。
2. **添加 `no-resolve`**：引擎遇到域名请求时直接跳过该条 IP 规则继续向下匹配，直至命中后方的域名规则或 `MATCH,PROXY`，再将原始域名直接透传给远端代理节点解析。
3. **实战原则**：私有保留网段（如 `192.168.0.0/16,DIRECT,no-resolve`）务必附带 `no-resolve`，避免无意义的本地解析；仅在确实需要依据归属地拦截直连 CDN IP 时，才可去掉 `no-resolve` 让 `GEOIP,CN` 生效。

## 四、双引擎配置正反对照代码段

### 1. Mihomo (Clash YAML) 规则顺序正反示范

```yaml
# 【正确示例】精确白名单 -> 私有IP(no-resolve) -> 专用分组 -> 境内直连 -> 兜底
rules:
  - DOMAIN-SUFFIX,example-panel.invalid,DIRECT
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - DOMAIN-SUFFIX,openai.com,AI-Group
  - DOMAIN-SUFFIX,github.com,Proxy-Main
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,Proxy-Main
```

```yaml
# 【常见错误示例】导致规则失效的三类典型反例
rules:
  - MATCH,DIRECT                         # 错误1：兜底规则置顶，下方规则全部失效
  - DOMAIN-KEYWORD,google,Proxy-Main     # 错误2：宽泛关键词排在精确子域之前截胡
  - DOMAIN,scholar.google.com,Academic
  - GEOIP,CN,DIRECT                      # 错误3：无 no-resolve 的 GEOIP 截断混合域名
  - DOMAIN-SUFFIX,cdn-hybrid.example,Proxy-Main
```

### 2. sing-box JSON 路由匹配示范

sing-box 1.11+ 逐步采用二进制 `rule_set` 替代旧版内置 `geoip`/`geosite` 字段，同样按 `route.rules` 数组自上而下生效：

```json
{
  "route": {
    "rules": [
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "domain_suffix": ["openai.com", "anthropic.com"], "outbound": "ai-proxy" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "final": "main-proxy",
    "auto_detect_interface": true
  }
}
```

## 五、五类高频规则错置故障特征表

| 故障表象 | 极可能触发的规则错误 | 底层发生机制 | 日志定位关键词 |
| :--- | :--- | :--- | :--- |
| 节点全挂后刷新订阅同时超时 | 订阅域名未在 L1 置顶 `DIRECT` | 更新订阅的请求命中 `MATCH,PROXY` 送入失效节点，形成死锁 | 日志显示订阅域命中 `MATCH` |
| 打开 NAS 或网银控制台极慢 | 私有 IP 规则缺失或置于 `MATCH` 后 | `192.168.x.x` 被发往境外节点寻找内网主机 | 日志出现 `192.168.x.x -> PROXY` |
| 配了专用组却总走默认线路 | 更宽泛的 `KEYWORD` 或规则集排在上方 | 引擎在抵达专用规则前已被上游条件终止匹配 | `Rule` 显示命中上方宽泛条件 |
| 海外混合服务被误判直连 | `GEOIP,CN` 置于目标规则前且无 `no-resolve` | 触发本地解析并命中境内边缘 IP，跳过了后续代理规则 | `Rule` 显示 `GEOIP,CN -> DIRECT` |
| sing-box 升级内核启动报错 | 沿用废弃 `geoip` 字段或规则格式冲突 | 新内核移除了旧版路由字段写法 | 检查命令提示 `deprecated` |

## 六、连接日志追踪与排障操作清单

- [ ] **抓取实时连接日志**：在 Clash Verge Rev「连接」面板或 Shadowrocket「数据日志」中搜索目标域名，观察最近一条记录。
- [ ] **核对 `Rule` 与 `Chain` 字段**：若显示命中 `MATCH` 说明前方预期规则条件不匹配（如将子域误写为精确 `DOMAIN`）。
- [ ] **校验订阅覆写方向**：使用远程托管订阅时，确认本地覆写脚本是前置插入（`prepend-rules`）而非错误追加到 `MATCH` 之后。
- [ ] **执行静态语法体检**：sing-box 修改配置后先运行 `sing-box check -c config.json`；Mihomo 确认规则集下载完整而非空集。
- [ ] **清理旧连接与缓存**：调整顺序重载后，浏览器 HTTP/2 或 QUIC 长连接仍绑定旧路径，须断开现有连接并刷新 DNS 再复测。
- [ ] **排查 `sniff` 嗅探改写**：若开启了域名嗅探，纯 IP 连接会被提取出 TLS SNI 域名重新参与匹配，排查时须同时比对原始目标与嗅探结果。

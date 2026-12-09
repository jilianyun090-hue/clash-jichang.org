---
slug: sing-box-migration-compatibility
codeId: RPT-LAB-15
title: sing-box配置迁移时的版本兼容问题
section: 连接实验室
publishedAt: "2026-12-09"
reviewedAt: "2026-12-09"
author: ROUTE LAB 客户端研究组
status: published
noindex: false
summary: 梳理 sing-box 内核在 1.8 至 1.11+ 大版本迭代中的破坏性变更与废弃字段清理路线，提供旧版 Geo 数据库与路由语法向新版 Rule-Set 及 Rule Action 迁移的对照模板与命令行核查清单。
researchQuestion: 为什么在升级 sing-box（或基于它的客户端、软路由核心）后，原本运行良好的 JSON 配置文件突然报错无法启动？跨版本迁移必须修改哪些关键字段？
sampleScope: sing-box 通用开源代理平台 JSON 配置规范（覆盖 1.8、1.10 与 1.11+ 版本核心 Schema 变更）。
environment: 配置文件语法结构分析与官方迁移规范整理（不含未经实测的第三方订阅面板私钥兼容结果）。
limitations: 不同图形壳客户端（如 v2rayN、Hiddify、Nekobox）封装的 sing-box 内核更新节奏并不一致，迁移配置前必须先确认当前前端实际调用的内核版本号。
sources:
  - label: sing-box 客户端档案
    url: /lab/clients/sing-box/
  - label: v2rayN 系统代理与 TUN 模式
    url: /market/reports/v2rayn-system-proxy-vs-tun/
relatedRoutes:
  - label: 客户端规则命中顺序实验
    to: /market/reports/rule-matching-order/
  - label: 连接故障诊断台
    to: /lab/diagnose/
---

## 一、为什么 sing-box 版本迭代频繁触发配置报错

作为新一代全平台通用代理内核，sing-box（覆盖 Windows、macOS、Linux、Android、iOS 及 OpenWrt 软路由）采用了高度统一且强类型的 JSON Schema 描述入站、出站、路由与 DNS 管线。与部分长期向后兼容冗余写法的引擎不同，sing-box 的维护策略非常激进：**先在一个大版本中将旧字段标记为 `deprecated`（在日志打印警告），随后在下一个或隔代大版本中直接彻底移除支持**。

这种设计虽然大幅降低了内存占用并消除了历史包袱，却在用户日常使用中造成了两类典型断点：
1. **内核升了，模板没升**：用户更新了客户端或软路由插件里的 `sing-box` 二进制内核，却继续使用一年前手工编写的 `config.json`，或直接拉取只适配旧版本语法的机场订阅，导致启动即刻报错退出。
2. **多端内核版本错位**：桌面端已是 1.11+，手机端或软路由仍停留在 1.8/1.9，导致同一份 JSON 无法跨端通用。

## 二、1.8 → 1.10 → 1.11+ 核心废弃与迁移变更对照表

| 变更模块 | 旧版废弃写法 (1.8 及以前常见) | 新版推荐/强制写法 (1.10 / 1.11+) | 迁移核心原因与行为差异 |
| :--- | :--- | :--- | :--- |
| **分流数据库** | `route.geoip`、`route.geosite` 与规则内 `geoip`/`geosite` 字段 | 统一迁移为 `route.rule_set`（引用本地或远程 `.srs` 二进制规则集） | `geoip.db`/`geosite.db` 全量加载内存开销大；`.srs` 按需加载且支持热更新 |
| **DNS 与流量嗅探** | `inbounds` 内的 `sniff`、`sniff_override_destination` 与 `domain_strategy` | 移至 `route.rules` 中，使用 `action: "sniff"` 与 `action: "resolve"` | 将协议嗅探统一并入路由引擎生命周期，支持按入站/端口精细控制 |
| **DNS 劫持出站** | 声明 `type: "dns"` 的出站，并在路由中写 `outbound: "dns-out"` | 移除 `dns` 类型出站，路由直接配置 `action: "hijack-dns"` | 消除伪出站概念，路由动作模型（Rule Action）语义更清晰 |
| **TUN 地址定义** | `inet4_address` 与 `inet6_address` 分别独立填写 | 合并为统一的 `address: ["172.18.0.1/30", "fdfe:dcba:9876::1/126"]` | 简化双栈配置结构，消除单栈/双栈字段重复 |
| **TUN 自动路由** | 仅依赖 `auto_route` 配合外部脚本排除地址 | 新增 `route_exclude_address` 与 `route_address` 数组原生控制 | 允许直接在 JSON 内声明需绕过虚拟网卡的私有或内网 CIDR 段 |
| **DNS 服务器格式** | 旧式 URL 占位（如 `rcode://success`）在部分规则中用法受限 | 在 `dns.rules` 与 `route.rules` 中采用对应 `action: "reject"` 或 `predefined` | 分离「协议层拦截」与「DNS 应答伪造」，避免空指针或循环查找 |

## 三、新旧配置结构对照示例（路由与 TUN 片段）

从 1.8 迁移至 1.11+ `rule_set` 与 `Rule Action` 体系时的核心结构差异如下：

```json
// ❌ 旧版 1.8 风格（新版将触发报错或警告）
{
  "inbounds": [{ "type": "tun", "inet4_address": "172.19.0.1/30", "sniff": true }],
  "outbounds": [{ "type": "direct", "tag": "direct" }, { "type": "dns", "tag": "dns-out" }],
  "route": {
    "geoip": { "path": "geoip.db" },
    "rules": [{ "protocol": "dns", "outbound": "dns-out" }, { "geoip": ["cn"], "outbound": "direct" }]
  }
}
```

```json
// ✅ 新版 1.11+ 迁移规范（address 数组、Rule Action 与 .srs）
{
  "inbounds": [{ "type": "tun", "address": ["172.19.0.1/30"], "auto_route": true }],
  "outbounds": [{ "type": "direct", "tag": "direct" }],
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "rule_set": ["geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [{ "tag": "geoip-cn", "type": "remote", "format": "binary", "url": "https://.../geoip-cn.srs", "download_detour": "direct" }]
  }
}
```

迁移要点：配置远程 `.srs` 规则集时务必明确 `download_detour`（下载出站）。若国内无法直连代码托管站，将下载出站设为直连会导致初次启动卡死；设为代理又会因未冷启动形成死锁。稳妥做法是将 `.srs` 预缓存至本地改用 `"type": "local"`，或使用可直连镜像。

## 四、迁移前后的四步命令行验证流程

替换配置前，应通过 `sing-box` 自带工具完成静态预检：

1. **核查精确版本**：执行 `sing-box version` 确认目标环境大版本（如 `1.10.x` 或 `1.11.x`），勿盲目套用跨版本教程。
2. **语法与废弃体检**：运行 `sing-box check -c config.json`。若输出 `deprecated` 警告，说明当前虽暂兼容，但下个大版本必将报错，应立即替换对应字段。
3. **格式化对齐**：运行 `sing-box format -c config.json -w` 整理缩进并排查多余逗号或引号错误。
4. **预编译二进制规则**：运行 `sing-box rule-set compile custom.json -o custom.srs`，提前暴露规则语法错误并降低运行时内存峰值。

## 五、迁移失败高频报错排障清单

| 启动报错关键词 | 对应根因 | 修复与处置步骤 |
| :--- | :--- | :--- |
| `geoip`/`geosite` unknown field | 1.12+ 已移除旧数据库字段 | 改用 `rule_set` 引用 `.srs`，并用 `ip_is_private: true` 替代 `private` |
| `unknown outbound type: dns` | 新版用路由动作替代伪出站 | 删去 `outbounds` 中 `dns`/`block`，改用 `action: "hijack-dns"` 与 `"reject"` |
| `inet4_address` unsupported | TUN 地址字段已合并 | 删除 `inet4_address` / `inet6_address`，统一写入 `address` 数组 |
| `download rule_set` 超时 | 首次冷启动拉取远程 `.srs` 阻塞 | 调整 `download_detour` 或离线下载 `.srs` 改用 `"type": "local"` |
| 启动正常但无代理或 DNS 死循环 | 漏写 `sniff` 或 `hijack-dns` 顺序错位 | 检查 `route.rules` 顶部已依次放置 `sniff` 与 `hijack-dns` |

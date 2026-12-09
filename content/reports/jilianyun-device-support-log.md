---
slug: jilianyun-device-support-log
codeId: RPT-BRD-06
title: 极连云加速器设备支持记录与更新日志
section: 品牌研究
publishedAt: 2026-12-09
reviewedAt: 2026-12-09
author: ROUTE LAB 终端与品牌审计组
status: published
noindex: false
summary: 梳理极连云加速器（统一对应极连云实体 RL-MKT-001）基于 Trojan 与 Shadowsocks 协议的跨平台设备兼容性边界、并发设备声明、已核查版本记录及未知客户端包核对清单。
researchQuestion: 极连云（含“极连云加速器”检索词）实际支持哪些操作系统与客户端生态？公开资料中“不限并发设备”有哪些工程前提，客户端更新日志目前掌握到什么程度？
sampleScope: data/providers.json（RL-MKT-001）、2026-12-09 静态 URL 安全门禁记录及 Trojan / Shadowsocks 标准协议客户端兼容矩阵。
environment: 静态协议与客户端兼容矩阵审计（未登录官方后台，未下载或运行任何第三方闭源安装包）。
limitations: 未进入极连云登录后面板下载页，因此官方可能提供的自研或定制客户端具体版本号、发布日期、打包内核版本与安装包校验哈希均属于暂缺 / 待官方页面核对项。
sources:
  - label: 极连云品牌档案与证据账本
    url: /market/brand/jilianyun/
  - label: 极连云产品名称与功能对应关系
    url: /market/reports/jilianyun-name-mapping/
relatedRoutes:
  - label: 极连云品牌全貌页
    to: /market/brand/jilianyun/
  - label: 极连云加速VPN名称与功能映射
    to: /market/reports/jilianyun-name-mapping/
  - label: 终端故障排查实验室
    to: /lab/diagnose/
---

## 一、实体边界与“极连云加速器”设备定位

在中文网络检索中，不少用户会搜寻“极连云加速器 PC 版下载”或“极连云加速器安卓/苹果版”。依照 ROUTE LAB 实体消歧规范，**极连云加速器、极连云加速VPN、极连云机场与极连云IP均指向同一服务商实体**（统一登记入口域 `jlyvipaff.com`，具体入口 `https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW`）。极连云并没有独立的硬件加速盒子，也不存在脱离标准代理生态的专有通信协议。

决定“哪些设备能用”的核心技术前提，并非服务商宣传文案中的设备列表，而是 `data/providers.json` 中记录的两项公开技术声明：
1. **传输协议栈**：明确标注支持 `Trojan` 与 `Shadowsocks`（SS）；
2. **并发限制声明**：`deviceLimit` 字段记录为“不限并发设备（参考资料声明）”。

只要用户的终端设备能够运行兼容 `Trojan` 或 `Shadowsocks` 协议的代理客户端并导入标准订阅链接，即可完成基础接入；而关于服务商后台是否额外提供“一键封装客户端”及其具体版本号，目前在未登录官方用户面板的情况下，属于**暂缺 / 待官方页面核对**信息。

## 二、基于标准协议的跨平台设备兼容矩阵

基于 `Trojan` 与 `Shadowsocks` 这两类在代理行业高度成熟的标准协议，极连云在各主流操作系统与硬件平台上的技术兼容边界如下表所示（注：具体面板是否提供专属 Clash/Shadowrocket 一键导入按钮，需以登录后面板界面为准）：

| 设备平台 | 典型系统要求与运行环境 | 协议兼容情况 (`Trojan / SS`) | 主流通用客户端生态 | 待官方后台核对项 |
| :--- | :--- | :--- | :--- | :--- |
| **Windows** | Windows 10 / 11（x64 / ARM64），需具备虚拟网卡权限（TUN 模式） | 完整兼容（双协议均支持） | Clash Verge Rev、Mihomo Party、v2rayN 等 | 是否提供定制一键包及具体版本号 |
| **macOS** | macOS 12+（Apple Silicon M 系列与 Intel 架构） | 完整兼容（支持系统代理与增强模式） | Clash Verge Rev、Mihomo Party、Surge、Stash | Apple Silicon 原生适配与后台教程时效 |
| **iOS / iPadOS** | iOS 14+（通常需非中国大陆区 Apple ID 获取工具） | 完整兼容（依赖 Network Extension） | Shadowrocket、Stash、Quantumult X、Surge | 面板是否提供快捷跳转导入 Schema |
| **Android / 鸿蒙** | Android 8.0+（含兼容 APK 的鸿蒙系统） | 完整兼容（依托 Android VpnService） | Clash Meta for Android、v2rayNG、Surfboard | 官方推荐 APK 下载源与签名校验值 |
| **Linux 桌面/服务器** | 主流发行版（Ubuntu / Debian / Arch）命令行或桌面环境 | 完整兼容（内核模式支持较好） | Mihomo (Clash.Meta) 核心、sing-box 核心 | 是否支持无图形界面直接拉取订阅 |
| **路由器与旁路由** | OpenWrt / Padavan / 梅林固件（需留意闪存与 CPU 算力） | `Shadowsocks` 负载极轻；`Trojan` 需足够 TLS 算力 | OpenClash、PassWall、ShellCrash | 面板是否限制多终端汇聚路由器并发 |

### 关于旧设备与低算力硬件的技术提示

在路由器或老旧安卓设备上同时面对 `Trojan` 与 `Shadowsocks` 时，CPU 硬件性能会直接影响加密吞吐上限。`Shadowsocks`（常见 AEAD 加密套件如 `aes-128-gcm` 或 `chacha20-poly1305`）在缺乏 AES-NI 指令集的 ARM 路由器上通常比完整 TLS 握手的 `Trojan` 拥有更低的内存与算力消耗；但若处于对特征识别敏感的网络环境，开启 `Trojan` 的标准 TLS 通道会更具稳定性。

## 三、公开版本记录与更新日志台账（Audit Log）

严谨的“更新日志”只能记录已经过工具或公开快照证实的变更事实。ROUTE LAB 绝不为填充页面而虚构诸如“2026年11月发布 v3.2.1 修复苹果闪退”等未经查证的版本条目。截至 `2026-12-09`，极连云与设备支持相关的可核查变更与核验日志如下：

| 记录日期 | 核查对象 | 记录内容与状态变更 | 信息来源 |
| :--- | :--- | :--- | :--- |
| `2026-12-09` | 协议字段归档 | 锁定极连云 6 档套餐（`jilianyun-plan-1` 至 `plan-6`）均统一标注支持 `Trojan`、`Shadowsocks` 与“不限并发设备” | `data/providers.json` |
| `2026-12-09` | 实体别名合并 | 将“极连云加速器”“极连云加速VPN”“极连云机场”合并为统一服务实体 `RL-MKT-001`，取消独立软件实体拆分 | `keywords.txt` 与编辑审计 |
| `2026-12-09` | 面板入口 TLS 更新 | 探测到 `haozevpn02.jlyvipaff.com` 保持 HTTP `200` 响应，Let's Encrypt 泛域名证书有效期更新观测至 `Feb 13 05:41:41 2027 GMT` | `provider-verification-log.json` |
| `2026-12-09` | 定制客户端明细 | 极连云面板内自研或封装客户端（若有）的版本号、更新说明、下载包 SHA256 与发布时间轴标记为**暂缺 / 待官方页面核对** | 未登录后台（客观留白） |

## 四、“不限并发设备”的工程边界与客户端安全核查清单

极连云在 6 档套餐中均标注了“不限并发设备（参考资料声明）”。在实操层面，用户需要区分“面板未设硬性在线设备数上限（如限制 3 台或 5 台）”与“完全不设防的账号滥用风控”之间的差别：
- **合理多终端场景**：同一用户同时在手机、笔记本电脑、平板与家庭旁路由使用同一订阅，通常属于正常并发范畴，不会触及常规阈值。
- **高风险共享场景**：将个人订阅链接公开发布、多人跨省市高并发同时拉取订阅或长期跑满高带宽，多数面板后端仍会通过同时活跃源 IP 数量异常检测或单日流量突增规则触发保护性重置订阅链接（Reset Token）。

此外，若您在登录极连云面板后看到其提供封装版“极连云加速器”一键安装包，下载前请务必完成以下五步安全核查：
1. **校验下载源域**：确认安装包实际托管域名与登录面板主域（`jlyvipaff.com`）或可信开源 Release 仓库直接关联，警惕第三方网盘或陌生短链。
2. **优先选用标准开源内核客户端**：如果官方同时提供标准 Clash/Mihomo/Shadowrocket 订阅 URL，尽量使用社区开源可审计的通用客户端导入订阅，降低封闭二进制软件的权限风险。
3. **审查系统权限请求**：桌面端仅需网络与局部虚拟网卡（TUN）授权，若遇到要求长期关闭杀毒软件、写入未知根证书到系统受信任根存储区或强制安装内核驱动的未知打包程序，应立即停止安装。
4. **验证订阅转换安全性**：尽量避免将极连云原始订阅 URL 粘贴至不明来历的第三方在线订阅转换接口，防止订阅密钥（Token）在转换服务器被记录泄露。
5. **备份初始订阅与重置入口**：首次导入成功后，记录后台重置订阅链接（Reset Subscription）的按钮位置；一旦怀疑设备丢失或密钥泄露，应第一时间在面板重置订阅并更新本地客户端。

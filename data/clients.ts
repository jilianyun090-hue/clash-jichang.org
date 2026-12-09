export interface ClientProfile {
  slug: string
  codeId: string
  name: string
  platforms: string[]
  coreEngine: string
  licenseType: string
  officialUrl: string
  supportedProtocols: string[]
  tunSupport: boolean
  subscriptionFormat: string
  summary: string
  highlights: string[]
  risksAndCaveats: string[]
  configNotes: string[]
}

export const CLIENT_PROFILES: ClientProfile[] = [
  {
    slug: 'clash-verge',
    codeId: 'CLI-01',
    name: 'Clash Verge Rev (Mihomo)',
    platforms: ['Windows', 'macOS', 'Linux'],
    coreEngine: 'Mihomo (Clash.Meta)',
    licenseType: '开源 (GPL-3.0)',
    officialUrl: 'https://github.com/clash-verge-rev/clash-verge-rev',
    supportedProtocols: ['Shadowsocks', 'Trojan', 'VMess', 'VLESS', 'Hysteria2', 'TUIC'],
    tunSupport: true,
    subscriptionFormat: 'Clash YAML (Mihomo 扩展)',
    summary: '桌面端主流开源图形客户端，基于活跃维护的 Mihomo 内核，支持策略组自动测速、TUN 全局虚拟网卡与规则微调。',
    highlights: [
      '支持 Mihomo 全部现代协议（包含 VLESS Reality 与 Hysteria2）',
      '内置增强模式（TUN）与系统代理快捷切换',
      '支持 Merge / Script 订阅覆写，无需改动上游机场规则即可自定义分流'
    ],
    risksAndCaveats: [
      '严禁从非官方 GitHub Releases 站点下载第三方捆绑安装包',
      '原版 Clash for Windows 已归档停更，不应继续用于新部署'
    ],
    configNotes: [
      '策略组 `url-test` 健康检查间隔建议设为 300s–600s，过高频率会引发部分机场频控。',
      '导入订阅失败时检查机场是否因 UA 识别需开启 `User-Agent: clash.meta`。'
    ]
  },
  {
    slug: 'shadowrocket',
    codeId: 'CLI-02',
    name: 'Shadowrocket (小火箭)',
    platforms: ['iOS', 'iPadOS', 'macOS (Apple Silicon)'],
    coreEngine: '闭源商业内核',
    licenseType: '付费买断 ($2.99)',
    officialUrl: 'https://apps.apple.com/us/app/shadowrocket/id932747118',
    supportedProtocols: ['Shadowsocks', 'Trojan', 'VMess', 'VLESS', 'Hysteria2', 'WireGuard'],
    tunSupport: true,
    subscriptionFormat: 'Base64 URI / Clash / SIP008',
    summary: 'iOS 生态最广泛使用的轻量级代理工具，依赖 iOS NEPacketTunnelProvider 机制运行，具备详细连接日志与场景路由。',
    highlights: [
      '原生低功耗常驻，支持 iCloud 配置同步',
      '内置连接日志可查看域名、命中规则、代理策略与出口耗时',
      '支持连通性测试（HTTP/TCP）与按 SSID 切换场景'
    ],
    risksAndCaveats: [
      '仅限非中国大陆区 App Store 官方购买；切勿登录网络共享 Apple ID 的 iCloud 设置',
      '连接日志字段中 `DIRECT` 与 `PROXY` 混用异常通常源自本地 DNS 或规则顺序错误'
    ],
    configNotes: [
      '若订阅更新超时，先确认是否误将订阅域名自身走入失效代理节点。',
      '开启「按流量/延迟自动选择」时注意避免将高倍率节点与 1.0x 节点混入同一测速组。'
    ]
  },
  {
    slug: 'v2rayn',
    codeId: 'CLI-03',
    name: 'v2rayN',
    platforms: ['Windows', 'macOS', 'Linux'],
    coreEngine: 'Xray-core / sing-box 多核调度',
    licenseType: '开源 (GPL-3.0)',
    officialUrl: 'https://github.com/2dust/v2rayN',
    supportedProtocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'WireGuard'],
    tunSupport: true,
    subscriptionFormat: 'Base64 / V2RayN / Clash 转换',
    summary: 'Windows 平台老牌开源客户端，支持在 Xray 与 sing-box 内核间切换，提供清晰的系统代理与 TUN 路由模式切换。',
    highlights: [
      '系统代理模式仅接管支持 HTTP/SOCKS5 的浏览器与应用，资源占用低',
      'TUN 模式建立虚拟网卡，可覆盖命令行终端、游戏及不遵循系统代理的程序',
      '支持路由规则集导入与自定义分流'
    ],
    risksAndCaveats: [
      '在 TUN 模式下同时开启其他 VPN 软件会导致虚拟网卡路由冲突或断网',
      '仅提供纯 Clash YAML 而无标准节点列表的机场，在 v2rayN 中需确认内置转换可用性'
    ],
    configNotes: [
      '退出 v2rayN 前确保系统代理已重置为清除状态，否则本地浏览器将报代理连接失败。'
    ]
  },
  {
    slug: 'v2rayng',
    codeId: 'CLI-04',
    name: 'v2rayNG',
    platforms: ['Android'],
    coreEngine: 'Xray-core / libv2ray',
    licenseType: '开源 (GPL-3.0)',
    officialUrl: 'https://github.com/2dust/v2rayNG',
    supportedProtocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2'],
    tunSupport: true,
    subscriptionFormat: 'Base64 URI / 通用订阅',
    summary: 'Android 端轻量级开源客户端，使用 Android VpnService 接管应用流量，支持分应用代理白名单与局域网共享。',
    highlights: [
      '分应用代理可精准让国内金融/银行 App 绕过代理',
      '内存占用小，适合长时后台驻留',
      '支持实时真连接测试（Real Delay）筛选可用节点'
    ],
    risksAndCaveats: [
      'Android 省电策略可能杀死后台进程，需在系统电池优化中设为无限制',
      '使用 Clash 专属格式订阅的机场需先经订阅转换或选用支持通用订阅的服务'
    ],
    configNotes: [
      '关闭「优先 IPv6」可在部分移动蜂窝网络 IPv6 路由不稳时减少握手超时。'
    ]
  },
  {
    slug: 'stash',
    codeId: 'CLI-05',
    name: 'Stash',
    platforms: ['iOS', 'iPadOS', 'macOS'],
    coreEngine: '闭源商业 (Clash 规则兼容)',
    licenseType: '付费买断',
    officialUrl: 'https://stash.ws/',
    supportedProtocols: ['Shadowsocks', 'Trojan', 'VMess', 'VLESS', 'Hysteria2'],
    tunSupport: true,
    subscriptionFormat: 'Clash YAML',
    summary: '苹果生态专为 Clash 规则体系设计的商业客户端，支持规则覆写、HTTP 抓包调试及配置本地/云端备份。',
    highlights: [
      '完整支持 Clash 策略组与覆写（Override）脚本',
      '提供直观的实时流量波形与连接排查面板',
      '更新远程配置前可导出当前 YAML 快照防止规则丢失'
    ],
    risksAndCaveats: [
      '直接覆盖远程配置文件会重置手动编辑的本地规则，务必采用覆写文件机制并提前备份',
      '同样需海外区 Apple ID 购买正版'
    ],
    configNotes: [
      '建议将机场原始订阅与个人自定义规则分离存放在覆写文件（stoverride）中。'
    ]
  },
  {
    slug: 'surge',
    codeId: 'CLI-06',
    name: 'Surge',
    platforms: ['macOS', 'iOS', 'tvOS'],
    coreEngine: '闭源商业网络引擎',
    licenseType: '商业订阅 / 买断',
    officialUrl: 'https://nssurge.com/',
    supportedProtocols: ['Shadowsocks', 'Trojan', 'VMess', 'Hysteria2', 'Snell', 'TUIC'],
    tunSupport: true,
    subscriptionFormat: 'Surge Conf / 托管配置',
    summary: '面向开发者与网络工程师的专业级网络调试与代理工具，内置详尽的诊断仪、抓包解密与 Ponte 穿透模块。',
    highlights: [
      '网络诊断工具可直接列出 DNS 解析耗时、TCP 握手耗时、TLS 耗时与规则命中路径',
      '支持 macOS 网关模式接管局域网其他设备',
      '极高的规则匹配吞吐效率与脚本扩展能力'
    ],
    risksAndCaveats: [
      '学习门槛与授权价格均显著高于普通工具',
      '部分小机场不直接提供原生 Surge 托管链接，需确认托管转换兼容性'
    ],
    configNotes: [
      '排查「延迟正常但网页打不开」时优先检查 Surge 诊断中的 DNS 阶段是否返回预期结果。'
    ]
  },
  {
    slug: 'quantumult-x',
    codeId: 'CLI-07',
    name: 'Quantumult X (圈X)',
    platforms: ['iOS', 'iPadOS', 'macOS (M系列)'],
    coreEngine: '闭源商业内核',
    licenseType: '付费买断 ($7.99)',
    officialUrl: 'https://apps.apple.com/us/app/quantumult-x/id1443988620',
    supportedProtocols: ['Shadowsocks', 'Trojan', 'VMess', 'VLESS', 'HTTP'],
    tunSupport: true,
    subscriptionFormat: 'QX 资源订阅 / 分流引用',
    summary: 'iOS 上以高度可定制分流、重写与定时脚本闻名的代理工具，资源引用机制清晰但配置学习曲线较陡。',
    highlights: [
      '精细的请求重写（Rewrite）与 MITM 调试能力',
      '支持策略组嵌套与独立图标美化',
      '网络活动日志清晰展现每条 TCP/UDP 会话'
    ],
    risksAndCaveats: [
      '对 Hysteria2 等新兴 QUIC 协议支持与更新节奏需核查最新版本号',
      '订阅远程资源片段前须审阅脚本权限，避免引入不可信第三方重写规则'
    ],
    configNotes: [
      '机场节点资源标签与策略组过滤正则（filter）需保持一致，否则策略组会显示空节点。'
    ]
  },
  {
    slug: 'sing-box',
    codeId: 'CLI-08',
    name: 'sing-box',
    platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
    coreEngine: 'sing-box 通用内核',
    licenseType: '开源 (GPL-3.0)',
    officialUrl: 'https://sing-box.sagernet.org/',
    supportedProtocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC', 'WireGuard'],
    tunSupport: true,
    subscriptionFormat: 'sing-box JSON',
    summary: '新一代全平台通用代理平台，采用统一 JSON 结构描述入站、出站、路由与 DNS，性能优异但版本字段迭代较快。',
    highlights: [
      '统一内核横跨手机、桌面与软路由（OpenWrt）',
      '原生支持 SRS 二进制规则集，大幅降低内存占用',
      '支持多路复用（sing-mux）与现代 QUIC 传输协议'
    ],
    risksAndCaveats: [
      '1.8、1.10、1.11 等大版本间存在遗弃字段（如旧式 DNS inbound/outbound 写法与 `geoip`/`geosite` 迁移为 `rule_set`）',
      '直接升级客户端内核却沿用旧格式订阅模板时极易触发启动报错'
    ],
    configNotes: [
      '迁移配置前务必使用 `sing-box check -c config.json` 做语法与废弃字段检查。'
    ]
  },
  {
    slug: 'hiddify',
    codeId: 'CLI-09',
    name: 'Hiddify',
    platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
    coreEngine: 'sing-box',
    licenseType: '开源 (GPL-3.0)',
    officialUrl: 'https://github.com/hiddify/hiddify-app',
    supportedProtocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC', 'SSH'],
    tunSupport: true,
    subscriptionFormat: 'sing-box / Clash / URI 多格式自动识别',
    summary: '基于 sing-box 的开源全平台极简客户端，界面一致且支持自动识别多种机场订阅格式，适合跨设备新手。',
    highlights: [
      '全平台开源免费，无需额外购置商业客户端许可',
      '支持多种常见订阅格式自动解析',
      '支持内置分流地区预设与暗色/高对比界面'
    ],
    risksAndCaveats: [
      '深度自定义规则能力弱于 Surge 或 Clash Verge Rev',
      '与部分只下发定制私有加密订阅的机场不兼容'
    ],
    configNotes: [
      '若导入 Clash 订阅后出现规则失效，可在配置选项中切换订阅解析模式并检查区域分流设置。'
    ]
  }
]

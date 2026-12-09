export interface FitIntentConfig {
  slug: string
  codeId: string
  title: string
  h1: string
  description: string
  targetKeywords: string[]
  directAnswer: string
  defaultMaxMonthly: number | null
  requireDedicatedLine: boolean
  requireOneTimePack: boolean
  requireTrial: boolean
  requireAiUnlock: boolean
  constraintsNote: string
  relatedRoutes: { label: string; to: string }[]
}

export const FIT_INTENTS: FitIntentConfig[] = [
  {
    slug: 'cheap',
    codeId: 'FIT-01',
    title: '2026 便宜机场推荐与高性价比机场排行（2026-12-09 · 低价梯子/VPN筛选）',
    h1: '2026 便宜机场推荐与高性价比梯子/VPN 筛选矩阵（2026-12-09）',
    description: '区分年付折合月均价与单月独立付费门槛，按实际单 GB 成本、流量重置周期与低价超售风险筛选候选服务。',
    targetKeywords: ['便宜机场推荐', '低价机场推荐', '高性价比机场推荐', '学生党机场推荐', '小流量机场推荐', '便宜稳定机场'],
    directAnswer: '判断低价套餐是否划算，必须区分「年付折算月均 ¥7–¥10」与「单月付 ¥6–¥15」两类口径：前者需承担长周期预付风险，后者适合新手低成本实测本地网络连通性。',
    defaultMaxMonthly: 18,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: '低价区间（≤ ¥18/月或年付折算 ≤ ¥12/月）常见隐性约束为月流量偏小（45–100GB）或非高峰与晚高峰共享带宽，切忌忽略高倍率扣费与年付跑路风险。',
    relatedRoutes: [
      { label: '按量计费与不限时包', to: '/market/fit/payg/' },
      { label: '套餐折算计算器', to: '/market/plans/' },
      { label: '高危与跑路避雷记录', to: '/market/catalog/' }
    ]
  },
  {
    slug: 'payg',
    codeId: 'FIT-02',
    title: '2026 按量计费机场与不限时流量包推荐（2026-12-09 梯子/VPN 灾备榜）',
    h1: '2026 按量计费机场与不限时流量包推荐筛选',
    description: '面向出差备用、低频访问或防失联灾备需求，按一次性永久流量总额、单价与倍率说明筛选不限时流量包。',
    targetKeywords: ['按量计费机场', '不限时机场推荐', '流量包机场推荐', '月付机场推荐', '年付机场推荐'],
    directAnswer: '不限时流量包是一次性购买固定额度（如 100GB–600GB）且不按自然月清零的套餐，适合月均用量低于 20GB 的轻度用户或作为主用机场的灾备线路。',
    defaultMaxMonthly: null,
    requireDedicatedLine: false,
    requireOneTimePack: true,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: '购买「永久有效/不限时」套餐仍受限于服务商本身存续周期，不建议一次性囤积过大金额，同时须核对是否存在单节点 2x/5x 高倍率消耗。',
    relatedRoutes: [
      { label: '短期出差采购清单', to: '/market/reports/short-trip-checklist/' },
      { label: '节点倍率影响实验', to: '/market/reports/multiplier-effective-traffic/' }
    ]
  },
  {
    slug: 'trial',
    codeId: 'FIT-03',
    title: '2026 机场试用、一元体验与优惠码推荐核查（2026-12-09 梯子/VPN 入门）',
    h1: '2026 机场试用与优惠码核查推荐指南',
    description: '整理明确标注提供试用或一元体验的候选服务，对照正式套餐的节点权限、设备数差异及已登记优惠码适用范围。',
    targetKeywords: ['机场试用', '免费试用机场', '一元试用机场', '机场优惠码', '机场折扣码', '机场优惠活动'],
    directAnswer: '参考样本中仅鲲鹏加速、大哥云明确标注提供免费/一元试用入口；多数服务采用“月付入门档 + 有限期退款条款”替代无门槛试用，且部分特惠年付包不参与全站优惠码。',
    defaultMaxMonthly: 25,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: true,
    requireAiUnlock: false,
    constraintsNote: '试用节点池可能与正式付费节点池不同，且官方折扣码存在首单有效与循环折扣的区别，实际金额以官方结算页为准。',
    relatedRoutes: [
      { label: '已登记优惠码台账', to: '/market/offers/' },
      { label: '试用与正式权限差异', to: '/market/reports/trial-vs-paid-scope/' }
    ]
  },
  {
    slug: 'dedicated',
    codeId: 'FIT-04',
    title: '2026 专线机场推荐与 IEPL/IPLC 机场排行（2026-12-09 高速梯子/VPN）',
    h1: '2026 专线机场推荐：IEPL、IPLC 与 BGP 中转梯子/VPN 筛选矩阵',
    description: '基于服务商公开宣称架构区分 IPLC、IEPL 物理内网专线与 BGP 多线中转，说明晚高峰稳定性核查重点与价格区间。',
    targetKeywords: ['专线机场推荐', 'IEPL 机场推荐', 'IPLC 机场推荐', '中转机场推荐', '直连机场推荐', 'BGP 机场推荐', 'CN2 机场推荐', '晚高峰稳定机场', '低延迟机场推荐'],
    directAnswer: 'IPLC 与 IEPL 均属跨境点对点传输专线（IEPL 基于以太网接口并常具更高弹性），与公网直连或普通 BGP 中转相比受国际出口拥塞影响更小，但单价通常高于纯直连服务；商家宣传的专线名词仍需结合晚高峰丢包观察验证。',
    defaultMaxMonthly: null,
    requireDedicatedLine: true,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: '部分服务商在不同页面混用 IPLC 与 IEPL 表述（例如极连云在参考总览与详情中的混用记录），本站保留原始冲突标注而不自动等效。',
    relatedRoutes: [
      { label: 'IPLC 与 IEPL 核查方法', to: '/lab/network/iplc-iepl/' },
      { label: '跨运营商采样方案', to: '/market/reports/cross-isp-sampling/' }
    ]
  },
  {
    slug: 'ai-streaming',
    codeId: 'FIT-05',
    title: '2026 ChatGPT / 流媒体解锁机场推荐与原生 IP VPN 排行（2026-12-09）',
    h1: '2026 ChatGPT AI 与流媒体解锁机场/梯子筛选专题',
    description: '整理明确在参考资料中声明支持 ChatGPT、Claude、Gemini、Netflix、Disney+、TikTok 的服务，解释出口 IP 类型与风控边界。',
    targetKeywords: ['ChatGPT 机场推荐', '流媒体解锁机场', 'Netflix 机场推荐', 'Disney+ 机场推荐', 'TikTok 机场推荐', '原生 IP 机场推荐', '大流量机场推荐'],
    directAnswer: '流媒体与 AI 服务主要考察出口 IP 所在地区合规性、IP 信誉库评级（住宅/家宽 vs 数据中心广播 IP）及并发用户密度；任何机场的解锁状态均为动态变更，不存在永久不变的解锁承诺。',
    defaultMaxMonthly: null,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: true,
    constraintsNote: '高并发共享出口 IP 容易触发 AI 平台人机验证或风控降级。对账号风控敏感的外贸/研发用户建议先核对出口 ASN 与分流策略。',
    relatedRoutes: [
      { label: '出口 ASN 与 IP 边界', to: '/lab/network/ip-asn/' },
      { label: 'AI 工具地区政策索引', to: '/world/ai/' }
    ]
  },
  {
    slug: 'vpn-ladder',
    codeId: 'FIT-06',
    title: '2026 梯子推荐、VPN推荐与代理机场排行榜总览（2026-12-09 选型指南）',
    h1: '2026 梯子推荐、VPN 推荐与代理机场架构选型指南（2026-12-09）',
    description: '厘清传统商业 VPN、分流代理客户端与机场订阅三者技术关系，帮助桌面与移动用户根据可控性选择方案。',
    targetKeywords: ['梯子推荐', '2026 梯子推荐', '好用的梯子推荐', '稳定梯子推荐', '便宜梯子推荐', '手机梯子推荐', '电脑梯子推荐', '梯子软件推荐', '梯子工具推荐', '梯子导航', '梯子排行榜', '2026 梯子排行榜', '翻墙梯子推荐', '科学上网梯子推荐', '魔法上网工具', '科学上网工具', '科学上网软件推荐', '科学上网机场推荐'],
    directAnswer: '“梯子”是中文语境对跨境代理工具的统称：传统 VPN 多接管全局网络且内置私有客户端，而“机场”是提供多协议节点订阅的服务商，需配合 Clash、Shadowrocket、v2rayN 或 sing-box 等开源/商业客户端实现精细分流。',
    defaultMaxMonthly: null,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: '部分机场（如极连云参考资料中提及的“加速VPN/加速器”或速界/快狸的一键客户端）将订阅包装为一体化客户端，选购前应确认是否同时开放标准 Clash/sing-box 订阅导出。',
    relatedRoutes: [
      { label: '极连云名称与功能对应', to: '/market/brand/jilianyun/' },
      { label: '全平台客户端矩阵', to: '/lab/clients/clash-verge/' }
    ]
  },
  {
    slug: 'clash',
    codeId: 'FIT-07',
    title: '2026 Clash 机场推荐与 Clash Verge / Mihomo 梯子排行（2026-12-09）',
    h1: '2026 Clash 机场推荐与 Mihomo 内核兼容配置矩阵',
    description: '针对 Windows / macOS / Linux 桌面用户常用 Clash Verge Rev、Mihomo Party 与 Stash，筛选兼容标准订阅转换的机场服务。',
    targetKeywords: ['Clash 机场推荐', 'Clash 订阅机场推荐', 'Clash 节点推荐', 'Clash 科学上网机场', 'Clash Verge 机场推荐', 'Clash Meta 机场推荐'],
    directAnswer: '现代 Clash 生态（Mihomo / Clash Verge Rev）普遍支持 Shadowsocks、Trojan、VLESS Reality 与 Hysteria2 协议；选购时应确认服务商下发的订阅 YAML 是否原生兼容 Mihomo 内核，并避开已停止维护的原版 Clash 客户端。',
    defaultMaxMonthly: null,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: '使用 VLESS 或 Hysteria2 协议的机场（如神行加速、9云、Lumina）必须搭配支持 Mihomo 内核的客户端，旧版 Clash 内核会导入失败或节点不可见。',
    relatedRoutes: [
      { label: 'Clash Verge 客户端文档', to: '/lab/clients/clash-verge/' },
      { label: 'Stash 备份与规则实验', to: '/lab/clients/stash/' }
    ]
  },
  {
    slug: 'shadowrocket',
    codeId: 'FIT-08',
    title: '2026 Shadowrocket 小火箭机场推荐与 iOS 梯子/VPN 精选（2026-12-09）',
    h1: '2026 Shadowrocket 机场推荐与 iOS 端配置矩阵',
    description: '面向 iPhone / iPad 用户使用 Shadowrocket、Quantumult X、Surge 或 Stash，核查协议兼容性、App Store 地区账号与订阅链接导入规范。',
    targetKeywords: ['Shadowrocket 机场推荐', 'Shadowrocket 节点推荐', '小火箭机场推荐', '小火箭订阅推荐', 'Quantumult X 机场推荐', '圈 X 机场推荐', 'Surge 机场推荐', 'Stash 机场推荐'],
    directAnswer: 'Shadowrocket 对 Shadowsocks、Trojan、VLESS 与 Hysteria2 均有完善支持，但对机场订阅链接的 UA 请求头识别和节点并发数敏感；若需在 iPhone 与桌面共享同一订阅，优先选不限并发设备或明确允许多端同时在线的套餐。',
    defaultMaxMonthly: null,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: '以上 iOS 工具均需非中国大陆区 Apple ID 在官方 App Store 购置，请勿使用来源不明的共享账号登录 iCloud，以免导致设备锁死。',
    relatedRoutes: [
      { label: 'Shadowrocket 客户端手册', to: '/lab/clients/shadowrocket/' },
      { label: '海外应用商店地区政策', to: '/world/apps/' }
    ]
  },
  {
    slug: 'v2rayn',
    codeId: 'FIT-09',
    title: '2026 v2rayN / sing-box 多核机场推荐与梯子/VPN 精选（2026-12-09）',
    h1: '2026 v2rayN 与 sing-box 兼容机场/梯子推荐矩阵',
    description: '面向 Windows (v2rayN)、Android (v2rayNG) 及跨平台 sing-box / Hiddify 用户，对比系统代理与 TUN 模式需求及协议匹配度。',
    targetKeywords: ['v2rayN 机场推荐', 'v2rayNG 机场推荐', 'sing-box 机场推荐', 'Hiddify 机场推荐'],
    directAnswer: 'v2rayN 与 v2rayNG 可通过切换 Xray-core 或 sing-box 内核兼容绝大多数协议；但部分仅下发定制 Clash YAML 的机场在导入 v2rayN 时需启用内置解析或选用同时提供通用 Base64 / sing-box JSON 订阅的服务商。',
    defaultMaxMonthly: null,
    requireDedicatedLine: false,
    requireOneTimePack: false,
    requireTrial: false,
    requireAiUnlock: false,
    constraintsNote: 'sing-box 1.8+ 至 1.11+ 的 DNS 与入站配置字段经历多轮变更，若订阅模板长期未更新可能导致配置迁移报错。',
    relatedRoutes: [
      { label: 'v2rayN 系统代理 vs TUN', to: '/lab/clients/v2rayn/' },
      { label: 'sing-box 版本迁移指南', to: '/lab/clients/sing-box/' }
    ]
  }
]

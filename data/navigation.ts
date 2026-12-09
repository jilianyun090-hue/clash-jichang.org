export interface NavItem {
  code: string
  label: string
  to: string
  badge?: string
  description?: string
}

export interface NavGroup {
  id: 'nav-hub' | 'accelerators' | 'science-guide' | 'jilianyun-eco' | 'articles-hub'
  code: string
  title: string
  subtitle: string
  primaryTo: string
  items: NavItem[]
}

export const TOP_NAV_GROUPS: NavGroup[] = [
  {
    id: 'nav-hub',
    code: '01',
    title: '飞机场导航',
    subtitle: '2026 代理推荐、57 家核验名录与 12 篇市场研究',
    primaryTo: '/market/',
    items: [
      { code: 'N01', label: '2026 代理推荐综合榜', to: '/market/', badge: '分离排序', description: '合作席位与客观参数分离对照' },
      { code: 'N02', label: '2026 飞机场导航 (57)', to: '/market/catalog/', badge: '含隔离区', description: '全量登记目录与跑路高危预警' },
      { code: 'N03', label: '市场研究专栏 (12 篇)', to: '/articles/market/', badge: '深度长文', description: '榜单样本偏差、倍率算法与续费条款审计' },
      { code: 'N04', label: '套餐倍率单价计算', to: '/market/plans/', description: '年付折算 vs 单月付真实每 GB 成本' },
      { code: 'N05', label: '优惠码与折扣核查', to: '/market/offers/', description: '仅收已登记真实折扣码与适用范围' }
    ]
  },
  {
    id: 'accelerators',
    code: '02',
    title: '外网加速与开放网',
    subtitle: '2026 外网加速器 · 加速梯子 · 18 篇开放互联网',
    primaryTo: '/guide/accelerator-hub/',
    items: [
      { code: 'A01', label: '2026 加速梯子与飞机场导航', to: '/guide/accelerator-hub/', badge: '核心总览', description: '代理梯子加速器全场景选型枢纽' },
      { code: 'A02', label: '2026 外网加速器推荐', to: '/market/fit/dedicated/', description: 'IEPL / IPLC 专线与晚高峰稳态筛选' },
      { code: 'A03', label: '开放互联网专栏 (18 篇)', to: '/articles/world/', badge: '深度长文', description: 'AI 额度政策、学术检索、云协作与文档离线' },
      { code: 'A04', label: '外网跨境指南 (2026)', to: '/guide/cross-border/', description: '海外 AI、学术检索与外贸合规接入全景' },
      { code: 'A05', label: 'AI / 应用 / 媒体目录', to: '/world/ai/', description: '分场景工具权限对照与流媒体解锁提示' }
    ]
  },
  {
    id: 'science-guide',
    code: '03',
    title: '科普与连接实验室',
    subtitle: '代理科普 · 协议图解 · 20 篇连接实验室长文',
    primaryTo: '/guide/proxy-science/',
    items: [
      { code: 'G01', label: '代理科普与代理 IP 百科', to: '/guide/proxy-science/', badge: '深度科普', description: '代理 vs VPN、原生/住宅 IP 与 ASN 读法' },
      { code: 'G02', label: '连接实验室专栏 (20 篇)', to: '/articles/lab/', badge: '深度长文', description: 'TCP/TLS/UDP、MTU、6 大客户端内核实操' },
      { code: 'G03', label: '客户端配置矩阵', to: '/lab/clients/clash-verge/', description: 'Clash Verge / Shadowrocket / sing-box' },
      { code: 'G04', label: '连接故障诊断台', to: '/lab/diagnose/', description: '订阅超时排查树与 Token 本地脱敏' },
      { code: 'G05', label: '189 问长尾 FAQ 百科', to: '/lab/questions/basics/', description: '直答锚点覆盖全场景代理疑问' }
    ]
  },
  {
    id: 'jilianyun-eco',
    code: '04',
    title: '极连云与品牌研究',
    subtitle: '品牌实体消歧 · 加速VPN/IP/机场 · 10 篇品牌研究',
    primaryTo: '/market/brand/jilianyun/',
    items: [
      { code: 'J01', label: '极连云全维品牌档案', to: '/market/brand/jilianyun/', badge: '重点档案', description: '套餐明细、8 折优惠码与证据账本' },
      { code: 'J02', label: '品牌研究专栏 (10 篇)', to: '/articles/brand/', badge: '深度长文', description: '极连云、光年梯与大佬云条款及倍率研究' },
      { code: 'J03', label: '极连云加速VPN 实体对应', to: '/market/reports/jilianyun-name-mapping/', description: '实体消歧：VPN/加速器/机场关系' },
      { code: 'J04', label: '极连云 IP 地区声明核对', to: '/market/reports/jilianyun-ip-check/', description: '三步核对出口 ASN 与原生 IP 属性' },
      { code: 'J05', label: '极连云 vs 光年梯同预算对照', to: '/market/reports/jilianyun-vs-guangnianti/', description: '年付、月付、不限时包逐档比较' }
    ]
  },
  {
    id: 'articles-hub',
    code: '05',
    title: '60 篇深度专栏',
    subtitle: '全库约 18 万字长文：四大分类一站直达',
    primaryTo: '/articles/',
    items: [
      { code: 'C00', label: '全部 60 篇深度文章库', to: '/articles/', badge: '全库索引', description: '实时关键词过滤 + 按四大分类标签切换' },
      { code: 'C01', label: '市场研究 (12 篇)', to: '/articles/market/', description: '榜单偏差、有效期调查、倍率与续费条款' },
      { code: 'C02', label: '品牌研究 (10 篇)', to: '/articles/brand/', description: '极连云全系、大佬云与光年梯公开账本' },
      { code: 'C03', label: '连接实验室 (20 篇)', to: '/articles/lab/', description: 'TCP/UDP/TLS/DNS/MTU 与六大客户端实证' },
      { code: 'C04', label: '开放互联网 (18 篇)', to: '/articles/world/', description: 'AI 工具配额、多模态、学术搜索与云协作' }
    ]
  }
]

export const NAV_GROUPS = TOP_NAV_GROUPS

export const GOVERNANCE_LINKS: NavItem[] = [
  { code: 'G01', label: '编辑政策与60选题', to: '/editorial-policy/' },
  { code: 'G02', label: '商业推广披露', to: '/disclosure/' },
  { code: 'G03', label: '核验与测试方法', to: '/methodology/' },
  { code: 'G04', label: '冲突与纠错台账', to: '/corrections/' },
  { code: 'G05', label: '隐私政策', to: '/privacy/' },
  { code: 'G06', label: '关于实验室', to: '/about/' }
]

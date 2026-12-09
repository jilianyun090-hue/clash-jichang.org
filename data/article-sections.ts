export interface ArticleSectionMeta {
  slug: 'market' | 'brand' | 'lab' | 'world'
  sectionName: '市场研究' | '品牌研究' | '连接实验室' | '开放互联网'
  code: string
  navZoneTitle: string
  navZoneTo: string
  headline: string
  description: string
  methodologyNote: string
}

export const ARTICLE_SECTIONS: ArticleSectionMeta[] = [
  {
    slug: 'market',
    sectionName: '市场研究',
    code: 'SEC-MKT',
    navZoneTitle: '飞机场导航 · 市场研究',
    navZoneTo: '/market/',
    headline: '市场研究专栏（12 篇）：套餐定价、倍率机制、榜单偏差与续费审计',
    description:
      '围绕 2026–2027 代理与机场服务市场结构，拆解排行榜样本偏差、同价位流量有效期、倍率先耗算法、自动续费与退款条文、短期出差与多端设备组合核算。',
    methodologyNote:
      '本栏全部研报以已登记 57 家公开价格、倍率与条款口径为基底；涉 2027 年度方法论框架篇标记 noindex 避免提前占位索引，其余 11 篇均可完整索引与交叉对照。'
  },
  {
    slug: 'brand',
    sectionName: '品牌研究',
    code: 'SEC-BRD',
    navZoneTitle: '极连云与品牌研究 · 品牌研究',
    navZoneTo: '/market/brand/jilianyun/',
    headline: '品牌研究专栏（10 篇）：极连云、光年梯与大佬云实体资料及条款核查',
    description:
      '深入覆盖极连云加速VPN、加速IP、加速器与飞机场品牌实体消歧，记录节点倍率复核、地区 IP 核对方法、设备更新日志、以及同预算跨品牌对比。',
    methodologyNote:
      '聚焦极连云统一官方注册域 jlyvipaff.com 与光年梯、大佬云的真实核验记录；仅基于静态文本与已知套餐口径对照，不伪造未经实测的速度数据与假评价。'
  },
  {
    slug: 'lab',
    sectionName: '连接实验室',
    code: 'SEC-LAB',
    navZoneTitle: '科普与连接实验室',
    navZoneTo: '/guide/proxy-science/',
    headline: '连接实验室专栏（20 篇）：TCP/TLS/UDP、DNS、MTU、客户端内核与 IP/ASN 排查',
    description:
      '从 TCP 握手与 TLS 分层职责出发，穿透 DNS 缓存、MTU 分片、IPv4/IPv6、Wi-Fi 干扰剔除、分位数抖动统计，一直到 Clash/Shadowrocket/v2rayN/sing-box/Stash/Surge 六端实操与 IEPL/ASN 核查。',
    methodologyNote:
      '全 20 篇严格围绕协议机制分析、客户端字段解读及本地诊断模板构建；面向科研与跨境运维复现需求，提供可直接执行的本地排障流程与 Token 脱敏规范。'
  },
  {
    slug: 'world',
    sectionName: '开放互联网',
    code: 'SEC-WLD',
    navZoneTitle: '外网加速与开放网',
    navZoneTo: '/guide/cross-border/',
    headline: '开放互联网专栏（18 篇）：AI 工具政策、学术检索、云协作、音视频与开发者文档',
    description:
      '聚焦跨境合法使用高价值全球数字资源：多模态 AI 与 AI 搜索引用核查、免费额度与数据隐私政策、国际学术检索、应用商店区政策、开放数据集及失效链接治理。',
    methodologyNote:
      '仅收录与公共合规应用、AI 生产力工具、开源开发文档及教育学术平台有关的机制对照与可核验指南，协助用户看懂跨区账号恢复与隐私检测边界。'
  }
]

export const SECTION_BY_SLUG = Object.fromEntries(
  ARTICLE_SECTIONS.map((s) => [s.slug, s])
) as Record<ArticleSectionMeta['slug'], ArticleSectionMeta>

export const SECTION_BY_NAME = Object.fromEntries(
  ARTICLE_SECTIONS.map((s) => [s.sectionName, s])
) as Record<ArticleSectionMeta['sectionName'], ArticleSectionMeta>

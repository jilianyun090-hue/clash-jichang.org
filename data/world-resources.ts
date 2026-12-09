export interface WorldResourceItem {
  id: string
  codeId: string
  name: string
  category: 'ai' | 'sites' | 'apps' | 'media' | 'tools'
  officialUrl: string
  freeTierSummary: string
  paidConstraint: string
  regionPolicy: string
  privacyNote: string
  supportedFormatsOrSpecs: string
  lastReviewed: string
}

export const WORLD_RESOURCES: WorldResourceItem[] = [
  // AI
  {
    id: 'chatgpt',
    codeId: 'W-AI-01',
    name: 'ChatGPT (OpenAI)',
    category: 'ai',
    officialUrl: 'https://chatgpt.com/',
    freeTierSummary: '提供基础模型对话、限时高级模型配额、有限图片生成与文件上传分析。',
    paidConstraint: 'Plus/Pro 订阅解除了高峰限频并扩大上下文与多模态限额；支持国际银行卡及部分应用商店内购。',
    regionPolicy: '不支持中国大陆及部分受限地区直接访问；对高并发数据中心共享出口 IP 易触发风控验证。',
    privacyNote: '默认可能使用网页端对话改进模型，可在 Data Controls 中手动关闭训练授权。',
    supportedFormatsOrSpecs: '文本、PDF、DOCX、CSV、XLSX、常见代码文件、PNG/JPEG/WebP 图像',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'claude',
    codeId: 'W-AI-02',
    name: 'Claude (Anthropic)',
    category: 'ai',
    officialUrl: 'https://claude.ai/',
    freeTierSummary: '支持基础对话与文档解析，高峰时段动态限制消息频率。',
    paidConstraint: 'Pro/Max 提高 5 小时窗口消息上限及 Projects/Artifacts 空间使用额度。',
    regionPolicy: '注册与使用对节点地区与手机号验证、出口 IP 纯净度要求极高，异常跨区切换易封号。',
    privacyNote: '官方隐私政策承诺商业/API 调用不用于模型训练，消费级用户可配置隐私开关。',
    supportedFormatsOrSpecs: 'PDF（含视觉排版解析）、TXT、CSV、HTML、Markdown、JPEG/PNG/GIF/WebP',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'gemini',
    codeId: 'W-AI-03',
    name: 'Google Gemini',
    category: 'ai',
    officialUrl: 'https://gemini.google.com/',
    freeTierSummary: '免费提供通用多模态对话，并可与 Google Workspace 生态基础集成。',
    paidConstraint: 'Google One AI Premium 解锁更大上下文窗口与 Google Docs/Drive 深度整合。',
    regionPolicy: '需在支持地区网络环境下使用；节点归属地与 Google 账号关联地区差异会影响可用功能。',
    privacyNote: '可在 Gemini Apps Activity 中关闭活动记录保存，人工审阅片段最长可保留数年。',
    supportedFormatsOrSpecs: '多模态长文本、音频、视频、代码仓库、PDF、表格与图像',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'perplexity',
    codeId: 'W-AI-04',
    name: 'Perplexity AI（引用检查指南）',
    category: 'ai',
    officialUrl: 'https://www.perplexity.ai/',
    freeTierSummary: '免费支持实时联网搜索及有限次数 Pro Search 深度检索。',
    paidConstraint: 'Pro 版开放更多文件上传与模型切换次数。',
    regionPolicy: '多数海外常规地区可直接访问，对 IP 纯净度要求相对宽松，但仍建议检查引用一手原文。',
    privacyNote: '核对 AI 搜索结果时务必点击角标逐条打开原始网页，防止模型对数字或年份产生误摘要。',
    supportedFormatsOrSpecs: '实时网页引文索引、PDF、CSV、文本附件',
    lastReviewed: '2026-12-09'
  },
  // Sites: 学术搜索、开放数据与文档站
  {
    id: 'google-scholar',
    codeId: 'W-SIT-01',
    name: 'Google Scholar & Semantic Scholar',
    category: 'sites',
    officialUrl: 'https://scholar.google.com/',
    freeTierSummary: '免费检索跨学科论文索引、引用频次与开放获取 PDF 链接。',
    paidConstraint: '无付费墙（但部分出版商全文需机构订阅或作者预印本）。',
    regionPolicy: 'Google Scholar 对共享代理 IP 高频抓取极易弹出验证码（CAPTCHA）；Semantic Scholar 提供开放 API 与宽松频率限制。',
    privacyNote: '公共检索工具，无需上传个人敏感数据。',
    supportedFormatsOrSpecs: 'BibTeX、EndNote、RefMan 引用导出与开放预印本链接',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'devdocs',
    codeId: 'W-SIT-02',
    name: 'DevDocs 离线开发者文档站',
    category: 'sites',
    officialUrl: 'https://devdocs.io/',
    freeTierSummary: '完全免费，聚合数百种语言、框架与 Web API 官方文档。',
    paidConstraint: '无付费墙，支持全站浏览器 IndexedDB 离线缓存下载。',
    regionPolicy: '全球可访问，离线安装后在无网络环境下依然可毫秒级检索。',
    privacyNote: '纯静态前端架构与本地存储，不收集查询正文。',
    supportedFormatsOrSpecs: 'Web PWA 离线包、Docker 本地私有部署',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'openstreetmap-datasets',
    codeId: 'W-SIT-03',
    name: 'OpenStreetMap & 公共开放数据集目录',
    category: 'sites',
    officialUrl: 'https://www.openstreetmap.org/',
    freeTierSummary: '遵循 ODbL 开放协议的全球矢量地理数据与公共 API 资源。',
    paidConstraint: '基础地图浏览与小批量导出免费，大规模商业瓦片调用需遵守使用政策或自建服务。',
    regionPolicy: '全球可访问，部分地区图源 CDN 速度受国际网络质量影响。',
    privacyNote: '查看地理数据时注意第三方瓦片服务器日志政策。',
    supportedFormatsOrSpecs: 'OSM XML、PBF、GeoJSON、Overpass API',
    lastReviewed: '2026-12-09'
  },
  // Apps: 海外应用商店地区政策
  {
    id: 'apple-appstore-regions',
    codeId: 'W-APP-01',
    name: 'Apple App Store 跨区账号与地区政策索引',
    category: 'apps',
    officialUrl: 'https://support.apple.com/',
    freeTierSummary: '不同国家/地区 App Store 的应用上架目录、内购币种与合规政策相互独立。',
    paidConstraint: '跨区付费应用（如 Shadowrocket、Surge、Stash）需对应地区礼品卡或有效支付方式，切换地区要求余额清零且无进行中订阅。',
    regionPolicy: '严格遵守 Apple 账户安全规范：仅在「媒体与购买项目」切换商店账号，切勿在系统主 iCloud 登录来源不明的共享账号。',
    privacyNote: '启用双重认证（2FA）并独立保管主账号恢复密钥。',
    supportedFormatsOrSpecs: 'iOS / iPadOS / macOS App Store 地区切换规范',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'google-play-regions',
    codeId: 'W-APP-02',
    name: 'Google Play 地区锁定与 GitHub 开源校验',
    category: 'apps',
    officialUrl: 'https://play.google.com/',
    freeTierSummary: 'Android 用户除 Google Play 地区切换外，开源代理工具优先从官方 GitHub Releases 下载并校验 SHA-256。',
    paidConstraint: 'Google Play 付款资料地区每年通常限制变更一次（每 12 个月一次）。',
    regionPolicy: '下载客户端前核对仓库发布者签名，避免下载搜索引擎广告推广的假冒 APK。',
    privacyNote: '审慎授予第三方应用「安装未知应用」权限。',
    supportedFormatsOrSpecs: 'APK / AAB、GitHub Release SHA-256 哈希核验',
    lastReviewed: '2026-12-09'
  },
  // Media: 国际影音、无障碍与播客
  {
    id: 'youtube-accessibility',
    codeId: 'W-MED-01',
    name: '国际视频平台字幕、多音轨与无障碍功能索引',
    category: 'media',
    officialUrl: 'https://www.youtube.com/',
    freeTierSummary: '支持自动识别字幕、社区/创作者 WebVTT 外挂字幕、多语言音轨切换及键盘快捷键（J/K/L/C）。',
    paidConstraint: 'Premium 订阅免广告、提供后台播放及离线缓存功能，不同定价区存在地区账号核验。',
    regionPolicy: '部分高码率 HDR/AV1 流与地区版权内容会校验出口 IP 所在地及数据中心风控级别。',
    privacyNote: '可使用浏览器无痕模式或清理观看历史减少推荐算法画像追踪。',
    supportedFormatsOrSpecs: 'WebVTT / SRT 字幕、VP9 / AV1 编码、ARIA 播放器控件',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'open-podcast-rss',
    codeId: 'W-MED-02',
    name: '海外播客 RSS 开放订阅与离线下载标准',
    category: 'media',
    officialUrl: 'https://podcastindex.org/',
    freeTierSummary: '基于标准 RSS 2.0 + `<enclosure>` 标签的开放播客生态支持跨客户端无锁定订阅与 MP3/AAC 离线缓存。',
    paidConstraint: '部分平台（如 Spotify 独家节目或 Patreon 会员源）采用私有 Token RSS，订阅链接泄露将影响个人配额。',
    regionPolicy: '苹果播客、Pocket Casts、Overcast 在不同地区的节目索引可用性随版权辖区变化。',
    privacyNote: '避免在公开仓库提交含个人 Token 的私有播客 RSS URL。',
    supportedFormatsOrSpecs: 'RSS 2.0 XML、OPML 导入导出、Podcasting 2.0 Chapters/Transcripts',
    lastReviewed: '2026-12-09'
  },
  // Tools: 协作、邮件恢复、云存储、设计、隐私检测
  {
    id: 'global-mail-recovery',
    codeId: 'W-TLS-01',
    name: '全球邮件服务（Gmail / Proton / Outlook）账号恢复机制',
    category: 'tools',
    officialUrl: 'https://proton.me/mail',
    freeTierSummary: '均提供免费基础邮箱容量；注册或异地登录时强烈依赖备份邮箱、硬件密钥或恢复短语。',
    paidConstraint: '付费档提升存储容量、自定义域名绑定及端到端加密别名数量。',
    regionPolicy: '通过代理高频更换不同国家节点登录免费邮箱极易触发风控锁号，建议固定使用稳定节点地区并提前配置 TOTP 认证器。',
    privacyNote: 'Proton Mail 等零访问加密邮箱一旦遗失恢复短语与密码，官方亦无法解密历史邮件。',
    supportedFormatsOrSpecs: 'IMAP/SMTP、PGP、FIDO2 Passkey、12/24 词恢复助记词',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'browser-privacy-audit',
    codeId: 'W-TLS-02',
    name: '浏览器隐私检测（WebRTC / DNS / 指纹）结果解释指南',
    category: 'tools',
    officialUrl: 'https://coveryourtracks.eff.org/',
    freeTierSummary: '免费检测浏览器 User-Agent、Canvas 指纹熵值、追踪器拦截状态及 WebRTC 内网 IP 暴露风险。',
    paidConstraint: '无付费墙，纯浏览器端技术检测。',
    regionPolicy: '测试时须关闭浏览器内置实验性异步 DNS 或核实系统代理/TUN 是否已接管 UDP WebRTC 流量。',
    privacyNote: '结果呈现“唯一指纹”并不代表一定泄露真实身份，需结合 IP 隔离、Cookie 分区（First-Party Isolation）综合判断。',
    supportedFormatsOrSpecs: 'WebRTC ICE 检查、TLS JA3/JA4 特征、HTTP Header 审计',
    lastReviewed: '2026-12-09'
  },
  {
    id: 'cloud-collab-permissions',
    codeId: 'W-TLS-03',
    name: '在线协作、设计导出与云存储共享权限检查清单',
    category: 'tools',
    officialUrl: 'https://www.figma.com/',
    freeTierSummary: 'Figma / Notion / Google Drive 均支持免费个人版与访客只读分享，导出格式与团队席位受限。',
    paidConstraint: '商业授权区分个人免费版导出版权、高分辨率 PDF/SVG 导出及外部访客编辑权限。',
    regionPolicy: '部分云协作服务对高风险代理 IP 限制批量下载或分享链接创建。',
    privacyNote: '公开链接默认应设为「仅查看」并关闭「允许访客复制/下载源文件」，定期审计失效链接与孤立共享权限。',
    supportedFormatsOrSpecs: 'SVG / PDF / PNG、Markdown / CSV 导出、RBAC 链接访问权限',
    lastReviewed: '2026-12-09'
  }
]

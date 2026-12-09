export interface NetworkTopic {
  slug: string
  codeId: string
  title: string
  category: '线路架构' | '传输协议' | 'IP 与路由' | '测试方法'
  directAnswer: string
  variables: string[]
  observations: string[]
  layerFocus: 'app' | 'proxy' | 'tls' | 'transport' | 'exit'
  verificationChecklist: string[]
  relatedSlugs: string[]
}

export const NETWORK_TOPICS: NetworkTopic[] = [
  {
    slug: 'iplc-iepl',
    codeId: 'NET-01',
    title: 'IPLC 与 IEPL 术语在服务商宣传中的核查方法',
    category: '线路架构',
    directAnswer: 'IPLC（国际专线租用线路）与 IEPL（国际以太网专线）均为运营商级别的跨境点对点传输电路，不经公网国际出口拥塞路由；但普通用户无法仅凭面板名称确认底层电路真实性，需结合多时段丢包与延迟抖动采样进行交叉核查。',
    variables: ['境内入口运营商（电信/联通/移动）', '跨境物理路由长度', '晚高峰 20:00–23:00 负载率'],
    observations: [
      '参考资料中多个低价套餐同时宣传“全 IPLC/IEPL 专线”，但部分条目未公开入口城市或落地 ASN 信息。',
      '极端低价（如月均不足 ¥5）且宣称无限高速 IPLC 的服务在带宽经济学上通常伴随严格限速、高倍率或动态超售。',
      '同一服务商在不同渠道页面的术语混用（如总览写 IPLC、详情写 IEPL）应记录为术语口径待核实，不可直接作为性能定论。'
    ],
    layerFocus: 'transport',
    verificationChecklist: [
      '记录境内接入地与目标落地地区，计算物理光速理论往返时间（RTT 下限）',
      '对比工作日下午 15:00 与晚高峰 21:30 的 P95 TCP 握手延迟差异',
      '确认面板标注倍率是否为 1.0x，防止专线节点实际按 2x–5x 扣费'
    ],
    relatedSlugs: ['transit-direct', 'jitter-benchmark']
  },
  {
    slug: 'transit-direct',
    codeId: 'NET-02',
    title: '直连、BGP 多线中转与专线入口的技术边界',
    category: '线路架构',
    directAnswer: '直连由本地网络直接访问境外落地机，受国际出口拥塞与干扰影响大；BGP 中转利用境内多线机房作为跳板转发至境外，显著改善跨网互联；专线则进一步通过点对点内网电路跨境，成本由低到高依次为直连 < BGP 中转 < IPLC/IEPL 专线。',
    variables: ['本地 ISP 归属（电信 163/CN2、联通 4837/9929、移动 CMI）', '中转机房 BGP 互联质量', '晚高峰国际出口拥塞程度'],
    observations: [
      '移动/联通用户在部分直连或普通优化线路上可能表现良好，但电信 163 骨干在晚高峰往往需要 BGP 中转或 CN2 GIA/专线才能维持低丢包。',
      'Anycast 多入口中转有助于就近接入，但若多用户共享同一出口节点仍受限于上游落地带宽。'
    ],
    layerFocus: 'transport',
    verificationChecklist: [
      '核实客户端展示的服务器地址是境内中转入口域名还是境外直连 IP',
      '避免仅根据单次 ICMP Ping 判断“中转速度”，中转延迟包含“本地→入口 + 入口→落地”两段'
    ],
    relatedSlugs: ['iplc-iepl', 'ip-asn']
  },
  {
    slug: 'protocols-tls',
    codeId: 'NET-03',
    title: 'TLS 加密、代理协议（Trojan / VLESS / SS / Hy2）与握手耗时',
    category: '传输协议',
    directAnswer: '代理协议负责客户端与服务端之间的指令封装、鉴权与多路复用；TLS 负责传输层防窃听与身份伪装；两者分担不同职责。TCP 握手耗时、TLS 密钥协商往返与代理首包开销共同决定了网页首字节响应（TTFB）。',
    variables: ['传输层（TCP vs QUIC/UDP）', 'TLS 版本与 0-RTT / Reality 握手特征', '客户端与中转机房距离'],
    observations: [
      'Shadowsocks（SS）在经过专线内网转发时协议头极轻、CPU 开销低，但裸露公网时依赖规范加密套件与混淆设计。',
      'Trojan 与 VLESS+TLS 借用标准 443 端口 HTTPS 特征，握手通常需 1–2 个 RTT；Hysteria2 基于 QUIC (UDP)，在弱网高丢包环境下首包更快但受限于部分运营商对 UDP QoS 限速。'
    ],
    layerFocus: 'tls',
    verificationChecklist: [
      '检查节点端口与客户端内核版本是否匹配（如 VLESS Reality 需 Xray >= 1.8 或 Mihomo）',
      '若游戏或视频通话频繁断流，优先核查协议与客户端是否开启并支持 UDP 转发'
    ],
    relatedSlugs: ['mtu-udp-dns', 'iplc-iepl']
  },
  {
    slug: 'ip-asn',
    codeId: 'NET-04',
    title: '代理出口 ASN、原生 IP 与共享出口 IP 的责任边界',
    category: 'IP 与路由',
    directAnswer: 'ASN（自治系统号）标识出口 IP 所属的网络运营主体（如云厂商数据中心或居民宽带运营商）。原生 IP 指 IP 注册地与实际使用机房地一致；共享出口 IP 意味着数百名用户共用同一公网出口地址，任何用户的异常请求都可能触发目标平台连带风控。',
    variables: ['出口 ASN 类型（IDC 托管 vs ISP 住宅）', '同出口 IP 并发用户数', '目标平台（Netflix / ChatGPT / TikTok）风控策略'],
    observations: [
      '部分宣传“原生家宽/住宅 IP”的低价机场实际仅在特定 1–2 个分组提供双ISP或广播 IP，其余节点仍为常规数据中心 IP。',
      '使用共享出口 IP 访问高敏感度金融账号、开发后台或 AI 账号时，务必启用独立验证（2FA/Passkey）并注意目标站点的并发风控限制。'
    ],
    layerFocus: 'exit',
    verificationChecklist: [
      '通过公开 BGP/ASN 查询工具核对出口 ASN 是云服务商（如 AWS/DigitalOcean）还是本地 ISP',
      '区分「解锁代理跳转（DNS 解锁）」与「真实本地原生出口」：前者可能仅代理特定流媒体域名'
    ],
    relatedSlugs: ['protocols-tls', 'mtu-udp-dns']
  },
  {
    slug: 'mtu-udp-dns',
    codeId: 'NET-05',
    title: 'DNS 缓存、UDP 转发与 MTU 分片对实际体验的影响',
    category: 'IP 与路由',
    directAnswer: 'DNS 缓存命中可将重复域名解析耗时从数十毫秒降至 1ms 以内；UDP 转发决定了语音通话、WebRTC 与 QUIC (HTTP/3) 的可用性；过大的 MTU 设置在多层隧道封装（如 TUN + 代理协议）下会触发分片重传，导致大文件吞吐骤降。',
    variables: ['客户端 DNS 模式（Fake-IP vs Redir-Host）', 'TUN 虚拟网卡 MTU 值（常见 1500 vs 9000 vs 1400）', '运营商 UDP 限速策略'],
    observations: [
      'Fake-IP 模式通过立即返回保留网段虚拟地址省略本地等待真实 DNS 查询，但切换网络环境或排查域名解析失败时需及时清空 DNS 缓存。',
      '开启 TUN 模式且链路经过 PPPoE 拨号时，将 TUN MTU 调至 1280–1400 往往能消除莫名断流与网页图片加载卡半截的现象。'
    ],
    layerFocus: 'proxy',
    verificationChecklist: [
      '出现「节点延迟绿但网页打不开」时，优先检查客户端 DNS 配置是否发生回环或污染',
      '使用语音/游戏联机时确认客户端规则与节点同时启用 `udp: true`'
    ],
    relatedSlugs: ['protocols-tls', 'jitter-benchmark']
  },
  {
    slug: 'jitter-benchmark',
    codeId: 'NET-06',
    title: '网络抖动分位数统计与可复现跨时段测试方法',
    category: '测试方法',
    directAnswer: '单次测速截图极易误导判断：完整的可复现测试必须记录样本量、P50/P95/P99 延迟分位数、丢包率、本地基线（直连参考）、时段（闲时 vs 晚高峰 20:00–23:00）以及测试设备的 Wi-Fi/有线隔离状态。',
    variables: ['采样窗口（建议不少于 72 小时跨时段）', '本地有线 vs 2.4GHz Wi-Fi 干扰', '客户端并发任务'],
    observations: [
      '平均延迟会被少量高延迟毛刺拉偏，而 P95 与 P99 分位数才能真实反映视频会议与实时交互的卡顿频率。',
      '在未排除本地 Wi-Fi 信道拥挤（例如同一路由器后台正在下载）前进行的机场测速，不具备跨服务横向比较价值。'
    ],
    layerFocus: 'app',
    verificationChecklist: [
      '测试前使用千兆网线直连光猫/主路由，或确认 5GHz 频段本地网关 Ping < 3ms、0% 丢包',
      '每次采样固定记录：日期时间、省市、ISP、设备型号、客户端版本、基线状态'
    ],
    relatedSlugs: ['iplc-iepl', 'mtu-udp-dns']
  }
]

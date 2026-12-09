<script setup lang="ts">
usePageSeo({
  title: '2026 代理科普与梯子/VPN 区别全书：代理推荐原理与代理 IP 解析 (2026-12-09) | Clash机场导航',
  description:
    '深度代理科普指南：解析代理服务与 VPN 区别、代理 IP（原生 IP / 住宅 IP / 机房 IP / ASN）读取方法、Trojan/VLESS/Hysteria2 协议原理及订阅安全防护。',
  canonicalPath: '/guide/proxy-science/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '代理科普与代理 IP 百科', path: '/guide/proxy-science/' }
  ],
  extraSchemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '代理科普全书：代理推荐原理、代理 IP 分类与协议加密边界',
      datePublished: '2026-12-09',
      dateModified: '2026-12-09',
      author: { '@type': 'Organization', name: 'Clash机场导航 (clash-jichang.org) 技术实验组' }
    }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">代理科普与代理 IP 百科</li>
      </ol>
    </nav>

    <header class="lab-panel lab-panel--deep">
      <h1 style="color: var(--rl-mist); margin-top: 0;">代理科普：从代理推荐逻辑、代理 IP 识别到传输协议层析</h1>
      <p style="color: var(--rl-mint-gray); max-inline-size: 74ch; margin-bottom: 0;">
        本页面向首次接触网络代理与需要深入辨别“代理 IP 质量”“VPN 与机场区别”的读者，提供结构化的原理说明、常见术语消歧以及可复核的测速排障规范。
      </p>
    </header>

    <!-- 1. 代理 vs VPN vs 机场 -->
    <section class="lab-panel">
      <h2>一、代理、VPN 与“机场”在技术上到底有什么区别？</h2>
      <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="proxy-diff-cap">
        <table class="data-table">
          <caption id="proxy-diff-cap">代理（Proxy/机场订阅）与传统 VPN 架构边界对照</caption>
          <thead>
            <tr>
              <th scope="col">对比维度</th>
              <th scope="col">传统商业 VPN（系统级隧道）</th>
              <th scope="col">协议代理服务（机场订阅 + 客户端）</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">工作网络层</th>
              <td>L3 网络层 / 虚拟网卡全局接管（IPsec / OpenVPN / WireGuard）</td>
              <td>L4/L5 应用与会话层按规则分流（Shadowsocks / Trojan / VLESS / Hy2）</td>
            </tr>
            <tr>
              <th scope="row">国内流量处理</th>
              <td>默认全部走隧道，访问国内应用易延迟升高</td>
              <td>依据本地 <code>GEOIP,CN,DIRECT</code> 与域名库直连，互不干扰</td>
            </tr>
            <tr>
              <th scope="row">客户端灵活性</th>
              <td>绑定服务商私有 App</td>
              <td>可自由选用 Clash Verge、Shadowrocket、Surge、v2rayN、sing-box</td>
            </tr>
            <tr>
              <th scope="row">口语称谓混用</th>
              <td colspan="2">
                中文检索中用户常把二者统称为“加速VPN / 加速器 / 梯子 / 科学上网工具”，但实际技术实现与排查方式完全不同。
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 2. 交互拓扑组件 -->
    <ProtocolTopologyDiagram initial-layer="exit" />

    <!-- 3. 代理 IP 核心科普 -->
    <section class="lab-panel">
      <h2>二、代理 IP 科普：原生 IP、住宅 IP、广播 IP 与出口 ASN 怎么分辨？</h2>
      <div class="grid-3">
        <article class="lab-panel lab-panel--tinted">
          <span class="mono badge">1</span>
          <h3 style="margin-top: 8px;">原生 IP (Native IP)</h3>
          <p class="muted" style="margin-bottom: 0;">
            指该 IP 在区域互联网注册机构（ARIN/RIPE/APNIC）的登记国家与服务器实际物理机房所在国家一致。部分流媒体优先核验该属性，但并不等于一定不会触发风控。
          </p>
        </article>
        <article class="lab-panel lab-panel--tinted">
          <span class="mono badge">2</span>
          <h3 style="margin-top: 8px;">住宅 IP (Residential ISP)</h3>
          <p class="muted" style="margin-bottom: 0;">
            出口 ASN 归属当地民用宽带运营商而非云计算数据中心。在 TikTok 运营、Claude/ChatGPT 注册防风控中更受关注；但若多人共用仍会因并发过高被限流。
          </p>
        </article>
        <article class="lab-panel lab-panel--tinted">
          <span class="mono badge">3</span>
          <h3 style="margin-top: 8px;">数据中心共享出口 IP</h3>
          <p class="muted" style="margin-bottom: 0;">
            绝大多数常规机场节点采用的标准机房出口（如 AWS、GCore、Cogent）。性价比高、带宽冗余大，但访问 Google Scholar 或敏感金融站点时容易触发人机验证。
          </p>
        </article>
      </div>
      <div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px;">
        <NuxtLink to="/lab/network/ip-asn/" class="btn btn--sm btn--primary">深入阅读 ASN 与共享/独享边界 →</NuxtLink>
        <NuxtLink to="/market/reports/jilianyun-ip-check/" class="btn btn--sm">查看极连云 IP 地区核对三步法</NuxtLink>
      </div>
    </section>

    <!-- 4. 科普报告合集 -->
    <section class="lab-panel lab-panel--tinted">
      <h2>三、推荐精读：可复核测速、倍率与安全防泄露实验报告</h2>
      <div class="grid-2">
        <NuxtLink to="/market/reports/multiplier-effective-traffic/" class="lab-panel lab-card-interactive" style="text-decoration: none;">
          <strong>RPT-MKT-03 · 节点倍率对实际可用流量的影响实验</strong>
          <p class="muted" style="margin: 6px 0 0;">用公式拆解 1.5x / 2.0x / 5.0x 如何压缩可用额度。</p>
        </NuxtLink>
        <NuxtLink to="/market/reports/cross-isp-sampling/" class="lab-panel lab-card-interactive" style="text-decoration: none;">
          <strong>RPT-MKT-04 · 跨运营商连接表现应该如何采样</strong>
          <p class="muted" style="margin: 6px 0 0;">电信 163 / 联通 4837 / 移动 CMI 晚高峰差异与测试设计。</p>
        </NuxtLink>
        <NuxtLink to="/market/reports/token-protection-on-failure/" class="lab-panel lab-card-interactive" style="text-decoration: none;">
          <strong>RPT-LAB-03 · 订阅更新失败时如何保护访问令牌</strong>
          <p class="muted" style="margin: 6px 0 0;">避免第三方转换器与报错截图泄露个人订阅 Token。</p>
        </NuxtLink>
        <NuxtLink to="/market/reports/exclude-local-wifi-interference/" class="lab-panel lab-card-interactive" style="text-decoration: none;">
          <strong>RPT-LAB-04 · 网络测试结果如何排除本地 Wi-Fi 干扰</strong>
          <p class="muted" style="margin: 6px 0 0;">排除 2.4GHz 干扰与 Bufferbloat 缓冲膨胀。</p>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

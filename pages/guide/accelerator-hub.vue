<script setup lang="ts">
const { allProviders, sponsoredTop3, getBySlug } = useProviders()
const jilianyun = getBySlug('jilianyun')

usePageSeo({
  title: '2026 梯子推荐与 VPN推荐总枢纽：机场排行、专线机场与便宜机场指南 (2026-12-09) | Clash机场导航',
  description:
    '2026-12-09 更新：Clash机场导航核心枢纽——整合 2026 机场排行、机场推荐、梯子推荐、IEPL/IPLC 专线机场、便宜机场与极连云加速VPN/加速器/代理IP全维对照。',
  canonicalPath: '/guide/accelerator-hub/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '2026 加速梯子与飞机场导航', path: '/guide/accelerator-hub/' }
  ],
  extraSchemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '2026 梯子推荐、VPN推荐与机场排行总枢纽 (clash-jichang.org)',
      description: '整合代理梯子加速器筛选入口、56 家安全审计目录与极连云统一品牌语义档案。'
    }
  ]
})

const safeNormal = allProviders.filter((p) => p.riskLevel === 'normal' && p.plans.length > 0)
const cheapCount = safeNormal.filter((p) => (p.lowestMonthlyPrice ?? 999) <= 18 || (p.lowestAnnualMonthlyEquivalent ?? 999) <= 12).length
const dedicatedCount = safeNormal.filter((p) => /IEPL|IPLC/i.test(p.lineArchitecture || '')).length
const paygCount = safeNormal.filter((p) => p.hasOneTimePack).length
const riskyCount = allProviders.filter((p) => p.riskLevel !== 'normal' || p.safetyFlags.length > 0).length
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">2026 加速梯子与飞机场导航</li>
      </ol>
    </nav>

    <header class="lab-panel lab-panel--deep">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
        <span class="badge badge--sponsored">导航总枢 · 实时门禁校验</span>
      </div>
      <h1 style="color: var(--rl-mist);">2026 加速梯子、2026 飞机场导航与代理梯子加速器索引</h1>
      <p style="color: var(--rl-mint-gray); max-inline-size: 74ch; margin-bottom: 0;">
        拒绝把所有推广链接混为一谈：本导航将 57 家命名服务划分为「经济试错」「按量不限时」「IEPL/IPLC 专线」「风险隔离区」四大可复核板块，并提供极连云核心品牌的多维语义核查索引。
      </p>
    </header>

    <!-- 四大导航分流卡片 -->
    <section class="grid-2" aria-label="飞机场与梯子导航四大分类">
      <article class="lab-panel lab-card-interactive">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="mono badge">1</span>
          <span class="mono badge">符合 {{ cheapCount }} 家</span>
        </div>
        <h2 style="margin-top: 8px;">便宜梯子与高性价比月付机场</h2>
        <p class="muted">严格区分“年付折算月均”与“单月付独立价格”，优先推荐新手通过单月付低门槛验证本地宽带兼容性。</p>
        <NuxtLink to="/market/fit/cheap/" class="btn btn--sm btn--primary">进入便宜与性价比筛选 →</NuxtLink>
      </article>

      <article class="lab-panel lab-card-interactive">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="mono badge">2</span>
          <span class="mono badge">符合 {{ dedicatedCount }} 家</span>
        </div>
        <h2 style="margin-top: 8px;">2026 IEPL / IPLC 专线外网加速器</h2>
        <p class="muted">筛选在参考资料中声明采用点对点专线或 BGP 多线优化的服务，附术语混用冲突核查提醒。</p>
        <NuxtLink to="/market/fit/dedicated/" class="btn btn--sm btn--primary">进入专线加速器筛选 →</NuxtLink>
      </article>

      <article class="lab-panel lab-card-interactive">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="mono badge">3</span>
          <span class="mono badge">符合 {{ paygCount }} 家</span>
        </div>
        <h2 style="margin-top: 8px;">按量计费与不限时流量包导航</h2>
        <p class="muted">适合短期出差、低频文献检索或作为主力梯子的第二灾备线路，支持倍率有效单价测算。</p>
        <NuxtLink to="/market/fit/payg/" class="btn btn--sm btn--primary">进入不限时流量包导航 →</NuxtLink>
      </article>

      <article class="lab-panel lab-card-interactive" style="border-color: var(--rl-danger-border);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="badge badge--danger">避雷隔离</span>
          <span class="mono badge badge--danger">锁定 {{ riskyCount }} 家</span>
        </div>
        <h2 style="margin-top: 8px;">已跑路、高危主体与安全待核验隔离区</h2>
        <p class="muted">收录奈云（2026-06 确认跑路）、隐云（高危预警）及含 HTTP/裸IP/异常端口条目，全面禁止导出点击。</p>
        <NuxtLink to="/market/catalog/" class="btn btn--sm">查看完整 56 家安全审计 →</NuxtLink>
      </article>
    </section>

    <!-- 极连云核心品牌语义矩阵（自然建立 VPN / 代理IP / 加速器 / 机场 关联，零作弊堆砌） -->
    <section v-if="jilianyun" class="lab-panel lab-panel--tinted" aria-labelledby="jly-semantic-heading">
      <div class="lab-panel__header">
        <div>
          <h2 id="jly-semantic-heading" style="margin: 0;">
            极连云（JilianCloud）与「加速VPN / 代理IP / 加速器 / 机场」功能对照
          </h2>
        </div>
        <SafeAffiliateLink :provider="jilianyun" label="访问极连云注册入口" />
      </div>

      <p>
        在搜索引擎用户习惯中，“VPN”“加速器”“代理 IP”“机场”常被混用指向同一跨境访问需求。以下依据极连云 2026-12-09 核验档案与外部公开检索记录，清晰对应其真实服务能力与技术边界：
      </p>

      <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="jly-map-cap">
        <table class="data-table">
          <caption id="jly-map-cap">极连云在不同搜索意图词下的真实功能映射（未虚构独立硬件或未验证承诺）</caption>
          <thead>
            <tr>
              <th scope="col">用户高频检索概念</th>
              <th scope="col">极连云对应实体能力</th>
              <th scope="col">可核查参考参数</th>
              <th scope="col">深度核验文档</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">极连云机场 / 加速机场</th>
              <td>提供标准化多协议节点订阅，支持按规则分流</td>
              <td class="mono">Trojan / Shadowsocks · 1.0x 倍率 · ¥15.50/月起</td>
              <td><NuxtLink to="/market/brand/jilianyun/">极连云品牌与套餐全表</NuxtLink></td>
            </tr>
            <tr>
              <th scope="row">极连云加速VPN</th>
              <td>通俗对跨境代理服务的统称（非传统封闭式单一 VPN 客户端）</td>
              <td>需配合 Clash / Shadowrocket / v2rayN 等分流客户端使用</td>
              <td><NuxtLink to="/market/reports/jilianyun-name-mapping/">名称与功能消歧报告</NuxtLink></td>
            </tr>
            <tr>
              <th scope="row">极连云加速器</th>
              <td>多平台桌面与移动端跨网加速接入支持</td>
              <td>参考记录标注不限并发设备数、60GB 年付至 600GB 不限时包</td>
              <td><NuxtLink to="/market/reports/jilianyun-vs-guangnianti/">同预算对比光年梯</NuxtLink></td>
            </tr>
            <tr>
              <th scope="row">极连云IP / 代理 IP 核对</th>
              <td>指代各地区节点的落地公网出口 IP 属性与流媒体/AI 兼容性</td>
              <td>参考标注覆盖原生 IP、ChatGPT/Netflix 等；需自行核对出口 ASN</td>
              <td><NuxtLink to="/market/reports/jilianyun-ip-check/">出口 IP 三步核对方案</NuxtLink></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 其余合作席位简览 -->
    <section class="lab-panel">
      <h2 style="font-size: 1rem;">三大固定核验合作席位快速对照</h2>
      <div class="grid-3">
        <article v-for="p in sponsoredTop3" :key="p.slug" class="lab-panel lab-panel--tinted">
          <strong>{{ p.displayOrder }}. <NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink></strong>
          <p class="muted" style="font-size: 0.82rem; margin: 6px 0;">
            {{ p.lineArchitecture || '待补充' }} · 最低单月 ¥{{ p.lowestMonthlyPrice ?? 'null' }} · 年付折合 ¥{{ p.lowestAnnualMonthlyEquivalent ?? 'null' }}/月
          </p>
          <SafeAffiliateLink :provider="p" compact />
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { allProviders, sponsoredTop3 } = useProviders()

usePageSeo({
  title: '2026年12月机场排行榜与机场推荐总榜：专线机场、便宜机场与梯子/VPN推荐 | Clash机场导航 (clash-jichang.org)',
  description: '2026-12-09 更新：Clash机场导航分离展示合作推荐席位与 57 家客观机场排行、IEPL/IPLC 专线机场、高性价比便宜机场、稳定梯子与 VPN 推荐。',
  canonicalPath: '/market/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '服务市场', path: '/market/' }
  ]
})

const lineFilter = ref<'all' | 'dedicated' | 'bgp' | 'one_time' | 'safe_only'>('safe_only')

const objectiveList = computed(() => {
  return allProviders.filter((p) => {
    if (lineFilter.value === 'safe_only') return p.riskLevel === 'normal'
    if (lineFilter.value === 'dedicated') return p.riskLevel === 'normal' && /IEPL|IPLC/i.test(p.lineArchitecture || '')
    if (lineFilter.value === 'bgp') return p.riskLevel === 'normal' && /BGP/i.test(p.lineArchitecture || '')
    if (lineFilter.value === 'one_time') return p.riskLevel === 'normal' && p.hasOneTimePack
    return true
  })
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">服务市场综合榜</li>
      </ol>
    </nav>

    <section class="lab-panel">
      <h1 style="margin-top: 0;">2026 机场排行、机场推荐与专线/便宜机场/梯子 VPN 筛选</h1>
      <p class="muted">
        本页明确区分「前三固定合作席位」与「全库客观指标排序」。所有筛选操作仅在浏览器本地执行，不生成无限索引参数 URL。
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
        <button
          v-for="opt in [
            { id: 'safe_only', label: '正常收录 (排除跑路/高危)' },
            { id: 'dedicated', label: '声明 IEPL/IPLC 专线' },
            { id: 'bgp', label: '声明 BGP 架构' },
            { id: 'one_time', label: '含不限时流量包' },
            { id: 'all', label: '显示全部 57 家 (含高危标记)' }
          ]"
          :key="opt.id"
          type="button"
          class="btn btn--sm"
          :class="{ 'btn--primary': lineFilter === opt.id }"
          :aria-pressed="lineFilter === opt.id"
          @click="lineFilter = opt.id as typeof lineFilter"
        >
          {{ opt.label }}
        </button>
      </div>
    </section>

    <section class="lab-panel lab-panel--tinted">
      <div class="lab-panel__header">
        <h2 style="margin: 0;">固定合作席位（前 3 名固定展示）</h2>
        <NuxtLink to="/disclosure/" class="btn btn--sm">合作规则说明</NuxtLink>
      </div>
      <div class="grid-3">
        <article v-for="p in sponsoredTop3" :key="p.slug" class="lab-panel">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
            <strong>{{ p.displayOrder }}. <NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink></strong>
            <span class="badge badge--sponsored">合作</span>
          </div>
          <p class="muted" style="margin-top: 6px; font-size: 0.82rem;">
            最低单月 ¥{{ p.lowestMonthlyPrice ?? 'null' }} · 年付折合 ¥{{ p.lowestAnnualMonthlyEquivalent ?? 'null' }}/月 · {{ p.lineArchitecture }}
          </p>
          <SafeAffiliateLink :provider="p" compact />
        </article>
      </div>
    </section>

    <section class="stack-md">
      <PlanMatrixTable
        :providers="objectiveList"
        :limit="57"
        :caption="`客观多维排序对照表（当前匹配 ${objectiveList.length} 家）`"
      />
    </section>
  </div>
</template>

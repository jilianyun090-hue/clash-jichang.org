<script setup lang="ts">
import excludedList from '~/data/excluded-and-extra.json'

const { allProviders } = useProviders()

usePageSeo({
  title: '2026 机场推荐大全与机场排行名录 (57家 · 2026-12-09)：梯子推荐与VPN推荐库 | Clash机场导航',
  description: '2026-12-09 最新整理 57 家机场排行与机场推荐目录：涵盖专线机场、便宜机场、梯子推荐、VPN 推荐与跑路高危隔离区清单。',
  canonicalPath: '/market/catalog/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '服务市场', path: '/market/' },
    { name: '机场库', path: '/market/catalog/' }
  ]
})

const searchText = ref('')
const riskyProviders = computed(() =>
  allProviders.filter((p) => p.riskLevel !== 'normal' || p.safetyFlags.length > 0)
)
const normalProviders = computed(() => {
  const q = searchText.value.trim().toLowerCase()
  return allProviders.filter((p) => {
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      p.codeId.toLowerCase().includes(q) ||
      (p.lineArchitecture || '').toLowerCase().includes(q)
    )
  })
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/market/">服务市场</NuxtLink></li>
        <li aria-current="page">机场库 (56)</li>
      </ol>
    </nav>

    <section class="lab-panel">
      <h1 style="margin-top: 0;">2026 机场排行与机场推荐名录（57 家固定序位 · 梯子/VPN 导航）</h1>
      <p class="muted">
        前 8 位固定序列为极连云、光年梯、快狸、大佬云、速界、瞬云、环球梯、神行加速，其余 49 家保持固定序列。凡 HTTP、裸 IP、异常端口、疑似重复、WAF/跳转异常、已跑路或高危预警品牌均锁定直达入口。
      </p>

      <div class="field-group" style="max-inline-size: 380px; margin-top: 12px;">
        <label for="catalog-filter">快速过滤名录（名称 / 线路）</label>
        <input id="catalog-filter" v-model="searchText" type="search" class="field-input" placeholder="输入关键字，如 极连云、IEPL、Trojan..." />
      </div>
    </section>

    <!-- 风险与安全隔离区 -->
    <section class="lab-panel" style="border-color: var(--rl-danger-border); background: #FFFDFB;" aria-labelledby="risk-zone-heading">
      <div class="lab-panel__header">
        <div>
          <span class="badge badge--danger">SECURITY QUARANTINE</span>
          <h2 id="risk-zone-heading" style="margin-top: 6px; margin-bottom: 0;">风险警告与安全规则隔离条目（{{ riskyProviders.length }} 项）</h2>
        </div>
      </div>

      <div class="grid-2">
        <article v-for="p in riskyProviders" :key="p.slug" class="lab-panel">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
            <strong><NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink></strong>
            <span v-if="p.riskLevel === 'defunct'" class="badge badge--danger">已跑路失联</span>
            <span v-else-if="p.riskLevel === 'high_risk'" class="badge badge--danger">高危预警</span>
            <span v-else class="badge badge--warn">{{ p.safetyFlags.join(' · ') }}</span>
          </div>
          <p class="muted" style="margin: 6px 0 8px; font-size: 0.82rem;">{{ p.summaryNeutral }}</p>
          <SafeAffiliateLink :provider="p" compact />
        </article>
      </div>
    </section>

    <!-- 全量目录网格 -->
    <section aria-labelledby="all-dir-heading" class="stack-md">
      <h2 id="all-dir-heading">全量固定序列目录（{{ normalProviders.length }} / 57）</h2>
      <div class="grid-3">
        <article v-for="p in normalProviders" :key="p.slug" class="lab-panel dir-card">
          <div class="dir-card__head">
            <div style="display: flex; align-items: center; gap: 8px;">
              <BrandMonogram :name="p.name" :code-id="p.codeId" :logo-url="p.logoUrl" :risk-level="p.riskLevel" :sponsored="p.placement === 'sponsored'" />
              <div>
                <span class="mono muted" style="font-size: 0.78rem; font-weight: 700;">{{ p.displayOrder }}</span>
                <h3 style="margin: 0;"><NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink></h3>
              </div>
            </div>
            <span v-if="p.placement === 'sponsored'" class="badge badge--sponsored">合作</span>
            <span v-else-if="p.plans.length === 0" class="badge">缺报价</span>
          </div>

          <p class="muted" style="font-size: 0.8125rem; margin: 8px 0;">
            {{ p.lineArchitecture || '线路未注明' }} ·
            {{ p.lowestMonthlyPrice !== null ? `月付 ¥${p.lowestMonthlyPrice} 起` : p.lowestAnnualMonthlyEquivalent !== null ? `年付折合 ¥${p.lowestAnnualMonthlyEquivalent}/月` : '套餐明细暂缺 (null)' }}
          </p>

          <div style="margin-top: auto; display: flex; justify-content: space-between; align-items: center; gap: 6px;">
            <SafeAffiliateLink :provider="p" compact />
            <NuxtLink :to="`/market/brand/${p.slug}/`" class="btn btn--sm">详情</NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <!-- 剔除与未纳入记录 -->
    <section class="lab-panel lab-panel--tinted">
      <h2>数据清洗剔除与未入库记录</h2>
      <ul style="margin: 0; padding-left: 18px;">
        <li v-for="(ex, idx) in excludedList" :key="idx" style="margin-bottom: 6px; font-size: 0.875rem;">
          <strong>{{ ex.name || `原始序位 #${ex.displayOrder} (空白名称)` }}</strong>：{{ ex.reason }}
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.dir-card {
  display: flex;
  flex-direction: column;
}

.dir-card__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 6px;
}
</style>

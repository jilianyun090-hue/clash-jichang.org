<script setup lang="ts">
const { allProviders } = useProviders()

usePageSeo({
  title: '2026 便宜机场与套餐倍率单价计算器（2026-12-09）：月付/年付对比 | Clash机场导航',
  description: '2026-12-09 实算对照：将全库 190+ 条套餐折算为月均单价与每 GB 成本，直观挑选便宜机场、按量梯子与性价比 VPN 套餐。',
  canonicalPath: '/market/plans/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '服务市场', path: '/market/' },
    { name: '套餐对照计算', path: '/market/plans/' }
  ]
})

const cycleFilter = ref<'all' | 'monthly' | 'annual' | 'one_time' | 'trial'>('all')
const multiplierSim = ref<number>(1)

const flatPlans = computed(() => {
  const rows: {
    providerName: string
    providerSlug: string
    codeId: string
    planName: string
    billingCycle: string
    price: number | null
    monthlyEquivalent: number | null
    trafficGb: number | null
    effectiveGb: number | null
    costPerGb: number | null
    lineType: string | null
  }[] = []

  for (const p of allProviders) {
    if (p.riskLevel !== 'normal') continue
    for (const pl of p.plans) {
      if (cycleFilter.value !== 'all' && pl.billingCycle !== cycleFilter.value) continue
      const effectiveGb = pl.trafficGb !== null ? Number((pl.trafficGb / multiplierSim.value).toFixed(1)) : null
      const baseCost = pl.billingCycle === 'annual' ? pl.monthlyEquivalent : pl.price
      const costPerGb =
        baseCost !== null && effectiveGb && effectiveGb > 0
          ? Number((baseCost / effectiveGb).toFixed(3))
          : null

      rows.push({
        providerName: p.name,
        providerSlug: p.slug,
        codeId: p.codeId,
        planName: pl.name,
        billingCycle: pl.billingCycle,
        price: pl.price,
        monthlyEquivalent: pl.monthlyEquivalent,
        trafficGb: pl.trafficGb,
        effectiveGb,
        costPerGb,
        lineType: pl.lineType
      })
    }
  }
  return rows
})

const cycleLabel = (c: string) => {
  if (c === 'monthly') return '单月付'
  if (c === 'annual') return '年付 (月重置)'
  if (c === 'one_time') return '不限时包'
  if (c === 'trial') return '试用体验'
  return '未知'
}
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/market/">服务市场</NuxtLink></li>
        <li aria-current="page">套餐对照计算</li>
      </ol>
    </nav>

    <section class="lab-panel">
      <h1 style="margin-top: 0;">全库套餐横向对照与倍率有效单价计算</h1>
      <p class="muted">
        将不同计费周期（单月付、年付折算、不限时一次性包）与节点倍率模拟放在同一张计算表内，自动排除已跑路/高危品牌。
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; margin-top: 12px;">
        <div class="field-group">
          <label for="plan-cycle">按计费周期筛选</label>
          <select id="plan-cycle" v-model="cycleFilter" class="field-select">
            <option value="all">全部计费周期 ({{ flatPlans.length }})</option>
            <option value="monthly">仅单月付</option>
            <option value="annual">仅年付折算</option>
            <option value="one_time">仅不限时流量包</option>
            <option value="trial">仅试用体验</option>
          </select>
        </div>

        <div class="field-group">
          <label for="plan-mult">节点倍率模拟器</label>
          <select id="plan-mult" v-model.number="multiplierSim" class="field-select">
            <option :value="1">1.0x（按原值计算）</option>
            <option :value="1.5">1.5x（可用流量 ÷ 1.5）</option>
            <option :value="2">2.0x（可用流量 ÷ 2）</option>
            <option :value="3">3.0x（可用流量 ÷ 3）</option>
          </select>
        </div>
      </div>
    </section>

    <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="all-plans-cap">
      <table class="data-table">
        <caption id="all-plans-cap">
          参考套餐明细对照（当前展示 {{ flatPlans.length }} 条 · 模拟倍率 {{ multiplierSim }}x）
        </caption>
        <thead>
          <tr>
            <th scope="col">服务商</th>
            <th scope="col">套餐名称</th>
            <th scope="col">计费口径</th>
            <th scope="col">标价</th>
            <th scope="col">模拟有效流量</th>
            <th scope="col">折算每 GB 成本</th>
            <th scope="col">线路声明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in flatPlans" :key="`${row.providerSlug}-${i}`">
            <th scope="row">
              <NuxtLink :to="`/market/brand/${row.providerSlug}/`">{{ row.providerName }}</NuxtLink>
            </th>
            <td>{{ row.planName }}</td>
            <td><span class="badge">{{ cycleLabel(row.billingCycle) }}</span></td>
            <td class="mono">{{ row.price !== null ? `¥${row.price}` : '试用/免费' }}</td>
            <td class="mono">{{ row.effectiveGb !== null ? `${row.effectiveGb} GB` : '限量' }}</td>
            <td class="mono">{{ row.costPerGb !== null ? `¥${row.costPerGb}/GB` : '—' }}</td>
            <td>{{ row.lineType || '未注明' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

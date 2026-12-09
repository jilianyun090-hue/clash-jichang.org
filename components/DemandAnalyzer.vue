<script setup lang="ts">
import type { ProviderRecord } from '~/types/domain'

const props = withDefaults(
  defineProps<{
    providers: ProviderRecord[]
    initialBudget?: number
    initialNeed?: 'all' | 'dedicated' | 'one_time' | 'ai'
  }>(),
  {
    initialBudget: 30,
    initialNeed: 'all'
  }
)

const { toggleCompare, isCompared } = useLabWorkspaceState()

const maxBudget = ref(props.initialBudget)
const minTraffic = ref(100)
const needMode = ref<'all' | 'dedicated' | 'one_time' | 'ai'>(props.initialNeed)
const assumedMultiplier = ref(1)

const matches = computed(() => {
  return props.providers
    .filter((p) => p.riskLevel === 'normal' && p.plans.length > 0)
    .map((p) => {
      const candidatePlans = p.plans.filter((pl) => {
        if (pl.price === null || pl.trafficGb === null) return false
        if (needMode.value === 'one_time') return pl.billingCycle === 'one_time'
        if (pl.billingCycle === 'one_time' || pl.billingCycle === 'trial') return false
        const monthlyCost = pl.monthlyEquivalent ?? pl.price
        const effectiveTraffic = pl.trafficGb / assumedMultiplier.value
        return monthlyCost <= maxBudget.value && effectiveTraffic >= minTraffic.value
      })
      if (candidatePlans.length === 0) return null
      if (needMode.value === 'dedicated' && !/IEPL|IPLC/i.test(p.lineArchitecture || '')) return null
      if (needMode.value === 'ai' && !p.unlockClaimsRaw.some((u) => /ChatGPT|Claude|Gemini/i.test(u))) return null

      const bestPlan = [...candidatePlans].sort(
        (a, b) => (a.monthlyEquivalent ?? a.price ?? 999) - (b.monthlyEquivalent ?? b.price ?? 999)
      )[0]
      return { provider: p, bestPlan }
    })
    .filter((x): x is { provider: ProviderRecord; bestPlan: ProviderRecord['plans'][number] } => Boolean(x))
    .sort((a, b) => {
      const pa = a.bestPlan.monthlyEquivalent ?? a.bestPlan.price ?? 999
      const pb = b.bestPlan.monthlyEquivalent ?? b.bestPlan.price ?? 999
      return pa - pb
    })
    .slice(0, 8)
})
</script>

<template>
  <section class="lab-panel lab-panel--tinted" aria-labelledby="analyzer-heading">
    <div class="lab-panel__header">
      <div>
        <h2 id="analyzer-heading" style="margin: 0;">机场套餐需求分析与倍率折算器</h2>
      </div>
      <span class="badge">客观参数过滤 · 独立于合作席位</span>
    </div>

    <div class="analyzer-controls">
      <div class="field-group">
        <label for="an-budget">月均预算上限 (¥ {{ maxBudget }}/月)</label>
        <input id="an-budget" v-model.number="maxBudget" type="range" min="6" max="150" step="2" />
      </div>

      <div class="field-group">
        <label for="an-traffic">所需月有效流量 ({{ minTraffic }} GB)</label>
        <input id="an-traffic" v-model.number="minTraffic" type="range" min="20" max="600" step="20" />
      </div>

      <div class="field-group">
        <label for="an-mult">假设使用节点倍率</label>
        <select id="an-mult" v-model.number="assumedMultiplier" class="field-select">
          <option :value="1">1.0x（标准不扣倍率）</option>
          <option :value="1.5">1.5x（部分双程优化）</option>
          <option :value="2">2.0x（高消耗节点模拟）</option>
        </select>
      </div>

      <div class="field-group">
        <label for="an-mode">核心约束偏好</label>
        <select id="an-mode" v-model="needMode" class="field-select">
          <option value="all">全线路通用周期套餐</option>
          <option value="dedicated">仅看声明 IEPL / IPLC 专线</option>
          <option value="ai">声明支持 ChatGPT / Claude / Gemini</option>
          <option value="one_time">仅看一次性不限时流量包</option>
        </select>
      </div>
    </div>

    <p class="muted" role="status" style="margin-top: 12px;">
      匹配结果：共 {{ matches.length }} 家服务商的参考套餐满足以上条件（按参考折合月均/总价升序排列，已自动排除跑路/高危与无报价条目）。
    </p>

    <div v-if="matches.length === 0" class="lab-panel" style="margin-top: 10px;">
      <p style="margin: 0;">当前条件过严，无完全匹配套餐。建议放宽预算上限或将节点倍率调整为 1.0x。</p>
    </div>

    <div v-else class="grid-2" style="margin-top: 12px;">
      <article v-for="item in matches" :key="item.provider.slug" class="lab-panel analyzer-card">
        <div class="analyzer-card__top">
          <div class="analyzer-card__title">
            <span class="mono badge">{{ item.provider.displayOrder }}</span>
            <NuxtLink :to="`/market/brand/${item.provider.slug}/`" class="analyzer-card__name">
              {{ item.provider.name }}
            </NuxtLink>
          </div>
          <span class="badge">{{ item.bestPlan.billingCycle === 'annual' ? '年付折算口径' : item.bestPlan.billingCycle === 'one_time' ? '不限时包' : '单月付' }}</span>
        </div>

        <p class="analyzer-card__plan">
          <strong>{{ item.bestPlan.name }}</strong> ·
          <span class="mono">
            ¥{{ item.bestPlan.price }}{{ item.bestPlan.billingCycle === 'annual' ? `/年 (折合 ¥${item.bestPlan.monthlyEquivalent}/月)` : item.bestPlan.billingCycle === 'one_time' ? ' (一次性)' : '/月' }}
          </span>
          · 名义 {{ item.bestPlan.trafficGb }}GB（按 {{ assumedMultiplier }}x 折算可用 {{ Math.round((item.bestPlan.trafficGb || 0) / assumedMultiplier) }}GB）
        </p>

        <div class="analyzer-card__foot">
          <button
            type="button"
            class="btn btn--sm"
            :aria-pressed="isCompared(item.provider.slug)"
            @click="toggleCompare(item.provider.slug)"
          >
            {{ isCompared(item.provider.slug) ? '已加入对比' : '+ 加入对比' }}
          </button>
          <NuxtLink :to="`/market/brand/${item.provider.slug}/`" class="btn btn--sm btn--primary">
            核查详情
          </NuxtLink>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.analyzer-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
  gap: 12px;
}

.analyzer-card {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.analyzer-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.analyzer-card__title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.analyzer-card__name {
  font-weight: 800;
  font-size: 1rem;
  text-decoration: none;
}

.analyzer-card__plan {
  margin: 0;
  font-size: 0.85rem;
}

.analyzer-card__foot {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 6px;
}
</style>

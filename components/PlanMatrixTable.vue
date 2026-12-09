<script setup lang="ts">
import type { ProviderRecord } from '~/types/domain'

const props = withDefaults(
  defineProps<{
    providers: ProviderRecord[]
    caption?: string
    limit?: number
  }>(),
  {
    caption: '服务商公开参考套餐与安全状态客观对照矩阵（点击列标题排序）',
    limit: 25
  }
)

const { toggleCompare, isCompared } = useLabWorkspaceState()

type SortKey = 'displayOrder' | 'name' | 'lowestMonthlyPrice' | 'lowestAnnualMonthlyEquivalent' | 'planCount'
const sortKey = ref<SortKey>('displayOrder')
const sortDir = ref<'ascending' | 'descending'>('ascending')
const statusMessage = ref('')
const tableEl = ref<HTMLTableElement | null>(null)

const visibleRows = computed(() => {
  const base = props.providers.slice(0, props.limit)
  const factor = sortDir.value === 'ascending' ? 1 : -1
  const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' })

  return [...base].sort((a, b) => {
    if (sortKey.value === 'name') {
      return factor * collator.compare(a.name, b.name)
    }
    const getVal = (p: ProviderRecord) => {
      if (sortKey.value === 'displayOrder') return p.displayOrder
      if (sortKey.value === 'planCount') return p.plans.length
      const v = p[sortKey.value]
      return v === null ? (sortDir.value === 'ascending' ? 99999 : -1) : v
    }
    return factor * (getVal(a) - getVal(b))
  })
})

function triggerSort(key: SortKey, label: string) {
  const nextDir = sortKey.value === key && sortDir.value === 'ascending' ? 'descending' : 'ascending'
  const apply = () => {
    sortKey.value = key
    sortDir.value = nextDir
    statusMessage.value = `已按${label}${nextDir === 'ascending' ? '升序' : '降序'}排列，共 ${visibleRows.value.length} 项`
  }

  const applyAsync = async () => {
    apply()
    await nextTick()
  }

  try {
    if (import.meta.client && tableEl.value && typeof (tableEl.value as any).startViewTransition === 'function') {
      ;(tableEl.value as any).startViewTransition(applyAsync)
    } else if (import.meta.client && typeof document.startViewTransition === 'function') {
      document.startViewTransition(applyAsync)
    } else {
      apply()
    }
  } catch {
    apply()
  }
}

function ariaSortFor(key: SortKey) {
  return sortKey.value === key ? sortDir.value : undefined
}
</script>

<template>
  <div style="min-inline-size: 0; max-inline-size: 100%;">
    <p class="visually-hidden" role="status">{{ statusMessage }}</p>
    <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="matrix-table-caption">
      <table ref="tableEl" class="data-table">
        <caption id="matrix-table-caption">{{ caption }}</caption>
        <thead>
          <tr>
            <th scope="col" data-type="number" :aria-sort="ariaSortFor('displayOrder')">
              <button
                type="button"
                class="table-sort-btn"
                aria-description="点击排序"
                @click="triggerSort('displayOrder', '目录编号')"
              >
                <span>序号</span>
                <span class="sort-indicator" aria-hidden="true" />
              </button>
            </th>
            <th scope="col" data-type="text" :aria-sort="ariaSortFor('name')">
              <button
                type="button"
                class="table-sort-btn"
                aria-description="点击排序"
                @click="triggerSort('name', '服务商')"
              >
                <span>服务商</span>
                <span class="sort-indicator" aria-hidden="true" />
              </button>
            </th>
            <th scope="col" data-type="number" :aria-sort="ariaSortFor('lowestMonthlyPrice')">
              <button
                type="button"
                class="table-sort-btn"
                aria-description="点击排序"
                @click="triggerSort('lowestMonthlyPrice', '最低单月付')"
              >
                <span>最低单月付</span>
                <span class="sort-indicator" aria-hidden="true" />
              </button>
            </th>
            <th scope="col" data-type="number" :aria-sort="ariaSortFor('lowestAnnualMonthlyEquivalent')">
              <button
                type="button"
                class="table-sort-btn"
                aria-description="点击排序"
                @click="triggerSort('lowestAnnualMonthlyEquivalent', '年付月均折算')"
              >
                <span>年付月均</span>
                <span class="sort-indicator" aria-hidden="true" />
              </button>
            </th>
            <th scope="col">参考线路与协议</th>
            <th scope="col">核验状态与入口</th>
            <th scope="col">对比</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in visibleRows" :key="p.slug">
            <td class="mono">{{ p.displayOrder }}</td>
            <th scope="row">
              <div class="row-brand">
                <BrandMonogram :name="p.name" :code-id="p.codeId" :logo-url="p.logoUrl" :risk-level="p.riskLevel" :sponsored="p.placement === 'sponsored'" :size="26" />
                <NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink>
                <span v-if="p.placement === 'sponsored'" class="badge badge--sponsored">合作席位</span>
                <span v-else-if="p.riskLevel === 'defunct'" class="badge badge--danger">已跑路</span>
                <span v-else-if="p.riskLevel === 'high_risk'" class="badge badge--danger">高危预警</span>
                <span v-else-if="p.safetyFlags.length > 0" class="badge badge--warn">URL 标记</span>
              </div>
            </th>
            <td class="mono" :data-value="p.lowestMonthlyPrice ?? 99999">
              {{ p.lowestMonthlyPrice !== null ? `¥${p.lowestMonthlyPrice}/月` : 'null' }}
            </td>
            <td class="mono" :data-value="p.lowestAnnualMonthlyEquivalent ?? 99999">
              {{ p.lowestAnnualMonthlyEquivalent !== null ? `¥${p.lowestAnnualMonthlyEquivalent}/月` : 'null' }}
            </td>
            <td>
              <div>{{ p.lineArchitecture || '未标明' }}</div>
              <div class="muted">{{ p.protocols.length ? p.protocols.join(' / ') : '协议未注明' }}</div>
            </td>
            <td>
              <SafeAffiliateLink :provider="p" compact />
            </td>
            <td>
              <button
                type="button"
                class="btn btn--sm"
                :aria-pressed="isCompared(p.slug)"
                @click="toggleCompare(p.slug)"
              >
                {{ isCompared(p.slug) ? '已选' : '对比' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.row-brand {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
</style>

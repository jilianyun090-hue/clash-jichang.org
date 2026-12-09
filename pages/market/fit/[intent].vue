<script setup lang="ts">
import { FIT_INTENTS } from '~/data/fit-intents'

const route = useRoute()
const intentSlug = String(route.params.intent || '')
const intent = FIT_INTENTS.find((f) => f.slug === intentSlug)

if (!intent) {
  throw createError({ statusCode: 404, statusMessage: `未找到选购匹配专题：${intentSlug}` })
}

const { allProviders } = useProviders()

usePageSeo({
  title: `${intent.title} | Clash机场导航 (clash-jichang.org)`,
  description: intent.description,
  canonicalPath: `/market/fit/${intent.slug}/`,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '服务市场', path: '/market/' },
    { name: intent.h1, path: `/market/fit/${intent.slug}/` }
  ]
})

const maxPriceInput = ref<number>(intent.defaultMaxMonthly || 60)
const onlyDedicated = ref<boolean>(intent.requireDedicatedLine)
const onlyOneTime = ref<boolean>(intent.requireOneTimePack)

const matchedProviders = computed(() => {
  return allProviders.filter((p) => {
    if (p.riskLevel !== 'normal' || p.plans.length === 0) return false
    if (onlyDedicated.value && !/IEPL|IPLC/i.test(p.lineArchitecture || '')) return false
    if (onlyOneTime.value && !p.hasOneTimePack) return false
    if (intent.requireTrial && !p.hasTrial) return false
    if (intent.requireAiUnlock && !p.unlockClaimsRaw.some((u) => /ChatGPT|Claude|Netflix|Disney|TikTok/i.test(u))) {
      return false
    }
    const minRef = Math.min(
      p.lowestMonthlyPrice ?? 9999,
      p.lowestAnnualMonthlyEquivalent ?? 9999
    )
    if (!onlyOneTime.value && minRef > maxPriceInput.value && !intent.requireTrial) return false
    return true
  })
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/market/">服务市场</NuxtLink></li>
        <li aria-current="page">{{ intent.targetKeywords[0] }}</li>
      </ol>
    </nav>

    <header class="lab-panel lab-panel--deep">
      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px;">
        <span v-for="kw in intent.targetKeywords.slice(0, 4)" :key="kw" class="badge">{{ kw }}</span>
      </div>
      <h1 style="color: var(--rl-mist);">{{ intent.h1 }}</h1>
      <p style="color: var(--rl-mint-gray); margin-bottom: 0;">{{ intent.description }}</p>
    </header>

    <!-- GEO 直接答案卡片 -->
    <section class="lab-panel lab-panel--tinted" aria-label="核心结论直答">
      <p style="margin-top: 0; font-weight: 600;">{{ intent.directAnswer }}</p>
      <p class="muted" style="margin: 0;"><strong>约束提醒：</strong>{{ intent.constraintsNote }}</p>
    </section>

    <!-- 约束输入筛选条 -->
    <section class="lab-panel">
      <h2 style="font-size: 1rem;">实时约束输入</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end;">
        <div class="field-group" style="min-inline-size: 220px;">
          <label for="fit-max-price">参考月均预算上限 (¥ {{ maxPriceInput }}/月)</label>
          <input id="fit-max-price" v-model.number="maxPriceInput" type="range" min="8" max="150" step="2" />
        </div>
        <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.875rem; font-weight: 600;">
          <input v-model="onlyDedicated" type="checkbox" /> 仅限 IEPL/IPLC 专线声明
        </label>
        <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.875rem; font-weight: 600;">
          <input v-model="onlyOneTime" type="checkbox" /> 仅看含不限时流量包
        </label>
      </div>
    </section>

    <!-- 比较矩阵 -->
    <PlanMatrixTable
      :providers="matchedProviders"
      :limit="57"
      :caption="`符合当前约束的参考候选（共 ${matchedProviders.length} 家）`"
    />

    <!-- 相关专题互链 -->
    <section class="lab-panel">
      <h2 style="font-size: 1rem;">相关专题与核验文档</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <NuxtLink v-for="rel in intent.relatedRoutes" :key="rel.to" :to="rel.to" class="btn btn--sm btn--primary">
          {{ rel.label }} →
        </NuxtLink>
        <NuxtLink
          v-for="other in FIT_INTENTS.filter((x) => x.slug !== intent.slug)"
          :key="other.slug"
          :to="`/market/fit/${other.slug}/`"
          class="btn btn--sm"
        >
          {{ other.targetKeywords[0] }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

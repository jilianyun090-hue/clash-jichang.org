<script setup lang="ts">
import excludedList from '~/data/excluded-and-extra.json'

const { allProviders } = useProviders()
const conflictProviders = allProviders.filter((p) => p.conflicts.length > 0)

usePageSeo({
  title: '纠错入口与数据冲突审计台账 | Clash机场导航 (clash-jichang.org)',
  description: '公开记录跨来源套餐口径冲突、排序差异、异常端口与裸 IP 标记，以及被剔除或暂未入库的异常条目。',
  canonicalPath: '/corrections/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '纠错与变更', path: '/corrections/' }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">纠错与变更</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <h1 style="margin-top: 0;">数据冲突台账与纠错更新机制</h1>
      <p class="muted">
        当参考目录总览与详情页出现术语混用（如 IPLC/IEPL）、最低价格口径不一（年付折算 vs 单月付）或发现服务失联/涨价时，本站按“不猜测、保留双方原始记录”的原则公开留痕。
      </p>
    </header>

    <section class="lab-panel">
      <h2>已记录口径冲突与安全审计条目（{{ conflictProviders.length }} 项）</h2>
      <div class="stack-md">
        <article v-for="(p, idx) in conflictProviders" :key="p.slug" class="lab-panel lab-panel--tinted">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <span class="mono badge">{{ idx + 1 }}</span>
            <h3 style="margin: 0;"><NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink></h3>
          </div>
          <ul style="margin: 0; padding-left: 18px; font-size: 0.875rem;">
            <li v-for="(c, i) in p.conflicts" :key="i">{{ c }}</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="lab-panel">
      <h2>已剔除或暂未纳入记录（{{ excludedList.length }} 项）</h2>
      <ul style="margin: 0; padding-left: 18px; font-size: 0.875rem;">
        <li v-for="(ex, i) in excludedList" :key="i" style="margin-bottom: 6px;">
          <strong>{{ ex.name || `原始序位 #${ex.displayOrder}（空白名称）` }}</strong>：{{ ex.reason }}
        </li>
      </ul>
    </section>
  </div>
</template>

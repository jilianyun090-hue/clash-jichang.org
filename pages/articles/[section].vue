<script setup lang="ts">
import { ARTICLE_SECTIONS, SECTION_BY_SLUG, type ArticleSectionMeta } from '~/data/article-sections'

interface ReportItem {
  slug: string
  codeId: string
  title: string
  section: ArticleSectionMeta['sectionName']
  summary: string
  publishedAt: string
  reviewedAt: string
  charCount: number
  noindex?: boolean
}

const route = useRoute()
const slugParam = String(route.params.section || '') as ArticleSectionMeta['slug']
const sectionMeta = SECTION_BY_SLUG[slugParam]

if (!sectionMeta) {
  throw createError({ statusCode: 404, statusMessage: `未找到文章栏目：${slugParam}` })
}

const { data: allReports } = await useFetch<ReportItem[]>('/api/reports', { default: () => [] })

const sectionReports = computed(() =>
  (allReports.value || []).filter((r) => r.section === sectionMeta.sectionName)
)

const totalChars = computed(() =>
  sectionReports.value.reduce((acc, r) => acc + (r.charCount || 0), 0)
)

usePageSeo({
  title: `2026 ${sectionMeta.sectionName}专栏 (${sectionReports.value.length} 篇 · 2026-12-09) | Clash机场导航`,
  description: sectionMeta.description,
  canonicalPath: `/articles/${sectionMeta.slug}/`,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '深度文章全库', path: '/articles/' },
    { name: sectionMeta.sectionName, path: `/articles/${sectionMeta.slug}/` }
  ],
  extraSchemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: sectionMeta.headline,
      description: sectionMeta.description
    }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/articles/">深度文章全库</NuxtLink></li>
        <li aria-current="page">{{ sectionMeta.sectionName }}</li>
      </ol>
    </nav>

    <header class="lab-panel lab-panel--tinted">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <span class="mono badge">{{ sectionReports.length }} 篇深度长文</span>
        <span class="mono badge">本栏合计约 {{ (totalChars / 1000).toFixed(1) }} 千字</span>
        <NuxtLink :to="sectionMeta.navZoneTo" class="badge badge--sponsored" style="text-decoration: none;">
          所属导航专区：{{ sectionMeta.navZoneTitle }} ↗
        </NuxtLink>
      </div>
      <h1>{{ sectionMeta.headline }}</h1>
      <p class="muted" style="margin-bottom: 12px;">{{ sectionMeta.description }}</p>
      <p style="font-size: 0.875rem; margin: 0; padding: 10px 12px; background: var(--rl-surface); border-radius: 6px; border: 1px solid var(--rl-mint-gray);">
        <strong>栏目审校边界：</strong>{{ sectionMeta.methodologyNote }}
      </p>
    </header>

    <!-- 四大板块横向切换导航 -->
    <nav class="lab-panel" aria-label="切换研究栏目" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
      <NuxtLink to="/articles/" class="btn btn--sm">全库 60 篇总览</NuxtLink>
      <NuxtLink
        v-for="s in ARTICLE_SECTIONS"
        :key="s.slug"
        :to="`/articles/${s.slug}/`"
        class="btn btn--sm"
        :class="{ 'btn--accent': s.slug === sectionMeta.slug }"
      >
        {{ s.sectionName }}
      </NuxtLink>
    </nav>

    <section aria-label="本栏目全部文章列表" class="grid-3">
      <article
        v-for="(r, idx) in sectionReports"
        :key="r.slug"
        class="lab-panel lab-card-interactive"
        style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;"
      >
        <div>
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; align-items: center;">
            <span class="mono badge">{{ idx + 1 }}</span>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              <span class="mono badge">约 {{ r.charCount }} 字</span>
              <span v-if="r.noindex" class="badge badge--warn">noindex</span>
            </div>
          </div>
          <h2 style="font-size: 1.02rem; margin: 10px 0 6px;">
            <NuxtLink :to="`/market/reports/${r.slug}/`">{{ r.title }}</NuxtLink>
          </h2>
          <p class="muted" style="font-size: 0.875rem; margin: 0;">{{ r.summary }}</p>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-top: 8px; border-top: 1px dashed var(--rl-mint-gray);">
          <span class="mono muted" style="font-size: 0.78rem; white-space: nowrap;">复核 {{ r.reviewedAt }}</span>
          <NuxtLink :to="`/market/reports/${r.slug}/`" class="btn btn--sm btn--primary" style="white-space: nowrap; flex-shrink: 0;">阅读完整长文 →</NuxtLink>
        </div>
      </article>
    </section>
  </div>
</template>

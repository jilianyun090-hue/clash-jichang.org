<script setup lang="ts">
import { ARTICLE_SECTIONS, SECTION_BY_NAME } from '~/data/article-sections'

interface ReportItem {
  slug: string
  codeId: string
  title: string
  section: '市场研究' | '品牌研究' | '连接实验室' | '开放互联网'
  summary: string
  publishedAt: string
  reviewedAt: string
  charCount: number
  noindex?: boolean
}

const { data: reports } = await useFetch<ReportItem[]>('/api/reports', { default: () => [] })

const activeSection = ref<'全部' | ReportItem['section']>('全部')
const searchQuery = ref('')

const sectionCounts = computed(() => {
  const list = reports.value || []
  const counts: Record<string, number> = {
    全部: list.length,
    市场研究: 0,
    品牌研究: 0,
    连接实验室: 0,
    开放互联网: 0
  }
  for (const r of list) {
    counts[r.section] = (counts[r.section] || 0) + 1
  }
  return counts
})

const totalCharCount = computed(() =>
  (reports.value || []).reduce((acc, r) => acc + (r.charCount || 0), 0)
)

const filteredReports = computed(() => {
  const list = reports.value || []
  const q = searchQuery.value.trim().toLowerCase()
  return list.filter((r) => {
    const matchSection = activeSection.value === '全部' || r.section === activeSection.value
    const matchQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q) ||
      r.codeId.toLowerCase().includes(q)
    return matchSection && matchQuery
  })
})

usePageSeo({
  title: '2026 机场排行、梯子推荐与 60 篇深度文章全库 (2026-12-09) | Clash机场导航',
  description:
    'Clash机场导航（clash-jichang.org）完整收录 60 篇约 3000 字级深度研究：覆盖 2026 机场排行与套餐调查、极连云与品牌审计、连接实验与开放互联网资源。',
  canonicalPath: '/articles/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '深度文章全库', path: '/articles/' }
  ],
  extraSchemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Clash机场导航 (clash-jichang.org) 60 篇深度文章全库',
      description: '四大板块共 60 篇结构化独立长文索引'
    }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">深度文章全库 (60)</li>
      </ol>
    </nav>

    <header class="lab-panel lab-panel--tinted">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <span class="mono badge">共 {{ sectionCounts['全部'] }} 篇深度长文</span>
        <span class="mono badge">总正文体量约 {{ (totalCharCount / 10000).toFixed(1) }} 万字</span>
        <span class="badge badge--sponsored">已归类至顶部导航专栏</span>
      </div>
      <h1>Clash机场导航 · 深度研究与科普文章全库（{{ sectionCounts['全部'] }} 篇）</h1>
      <p class="muted" style="margin-bottom: 0;">
        基于 60 个核心去重选题全面扩写为深度长文，并按「市场研究」「品牌研究」「连接实验室」「开放互联网」四大专题精准挂载至全站顶部导航菜单与关联档案页。
      </p>
    </header>

    <!-- 四大板块直达矩阵 -->
    <section
      aria-label="四大栏目专栏入口"
      style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 14px;"
    >
      <article v-for="(sec, sIdx) in ARTICLE_SECTIONS" :key="sec.slug" class="lab-panel lab-card-interactive">
        <div style="display: flex; justify-content: space-between; gap: 8px; align-items: center;">
          <span class="mono badge">{{ sIdx + 1 }}</span>
          <span class="mono badge">{{ sectionCounts[sec.sectionName] || 0 }} 篇已完稿</span>
        </div>
        <h2 style="font-size: 1.08rem; margin: 10px 0 6px;">
          <NuxtLink :to="`/articles/${sec.slug}/`">{{ sec.headline }}</NuxtLink>
        </h2>
        <p class="muted" style="font-size: 0.875rem; margin-bottom: 12px;">
          {{ sec.description }}
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <NuxtLink :to="`/articles/${sec.slug}/`" class="btn btn--sm btn--primary">
            浏览 {{ sec.sectionName }} 专栏 →
          </NuxtLink>
          <NuxtLink :to="sec.navZoneTo" class="btn btn--sm">
            对应导航区：{{ sec.navZoneTitle }}
          </NuxtLink>
        </div>
      </article>
    </section>

    <!-- 交互式筛选控制台 -->
    <section class="lab-panel stack-md" aria-label="全库检索与栏目筛选">
      <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center;">
        <div style="display: flex; flex-wrap: wrap; gap: 6px;" role="tablist" aria-label="按栏目筛选文章">
          <button
            v-for="tab in (['全部', '市场研究', '品牌研究', '连接实验室', '开放互联网'] as const)"
            :key="tab"
            type="button"
            role="tab"
            :aria-selected="activeSection === tab ? 'true' : 'false'"
            class="btn btn--sm"
            :class="{ 'btn--accent': activeSection === tab }"
            @click="activeSection = tab"
          >
            {{ tab }} ({{ sectionCounts[tab] || 0 }})
          </button>
        </div>

        <label style="display: inline-flex; align-items: center; gap: 8px;">
          <span class="sr-only">按标题或关键词过滤文章</span>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="过滤文章标题或关键词..."
            style="min-width: 240px; padding: 6px 10px; border: 1px solid var(--rl-mint-gray); border-radius: 6px; font-size: 0.875rem;"
          />
        </label>
      </div>

      <p class="muted" style="margin: 0; font-size: 0.85rem;">
        当前匹配 <strong>{{ filteredReports.length }}</strong> 篇文章。每篇均附研究问题、样本口径与局限性框，其中涉 2027 年主题的规划稿标有 <code>noindex</code>。
      </p>

      <div class="grid-3">
        <article
          v-for="(r, idx) in filteredReports"
          :key="r.slug"
          class="lab-panel lab-card-interactive report-item"
          style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;"
        >
          <div>
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; align-items: center;">
              <span class="mono badge">{{ idx + 1 }}</span>
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                <NuxtLink
                  v-if="SECTION_BY_NAME[r.section]"
                  :to="`/articles/${SECTION_BY_NAME[r.section].slug}/`"
                  class="badge"
                  style="text-decoration: none;"
                >
                  {{ r.section }}
                </NuxtLink>
                <span class="mono badge">约 {{ r.charCount }} 字</span>
                <span v-if="r.noindex" class="badge badge--warn">noindex</span>
              </div>
            </div>
            <h3 style="font-size: 1rem; margin: 10px 0 6px;">
              <NuxtLink :to="`/market/reports/${r.slug}/`">{{ r.title }}</NuxtLink>
            </h3>
            <p class="muted" style="font-size: 0.85rem; margin: 0;">{{ r.summary }}</p>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-top: 8px; border-top: 1px dashed var(--rl-mint-gray);">
            <span class="mono muted" style="font-size: 0.78rem; white-space: nowrap;">复核 {{ r.reviewedAt }}</span>
            <NuxtLink :to="`/market/reports/${r.slug}/`" class="btn btn--sm" style="white-space: nowrap; flex-shrink: 0;">阅读全文 →</NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

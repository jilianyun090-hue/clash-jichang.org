<script setup lang="ts">
import { SECTION_BY_NAME } from '~/data/article-sections'

const route = useRoute()
const slug = String(route.params.slug || '')

const { data: report, error } = await useFetch(`/api/reports/${slug}`)

if (error.value || !report.value) {
  throw createError({ statusCode: 404, statusMessage: `未找到研究报告：${slug}` })
}

const r = report.value
const sectionSlug = SECTION_BY_NAME[r.section as keyof typeof SECTION_BY_NAME]?.slug || ''
const sectionPath = sectionSlug ? `/articles/${sectionSlug}/` : '/articles/'

usePageSeo({
  title: `${r.title} | Clash机场导航 (clash-jichang.org)`,
  description: r.summary,
  canonicalPath: `/market/reports/${r.slug}/`,
  noindex: Boolean(r.noindex),
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: r.section, path: sectionPath },
    { name: r.title, path: `/market/reports/${r.slug}/` }
  ],
  extraSchemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: r.title,
      description: r.summary,
      datePublished: r.publishedAt,
      dateModified: r.reviewedAt,
      author: {
        '@type': 'Organization',
        name: r.author
      }
    }
  ]
})
</script>

<template>
  <article class="stack-lg" aria-labelledby="report-h1">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/articles/">深度文章全库</NuxtLink></li>
        <li><NuxtLink :to="sectionPath">{{ r.section }}</NuxtLink></li>
        <li aria-current="page">正文</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <span class="badge">{{ r.section }}</span>
        <span class="badge">作者：{{ r.author }}</span>
        <span class="badge">复核日期：{{ r.reviewedAt }}</span>
        <span class="mono badge">约 {{ r.charCount }} 字</span>
        <span v-if="r.noindex" class="badge badge--warn">2027 规划稿 · 当前 noindex</span>
      </div>
      <h1 id="report-h1">{{ r.title }}</h1>
      <p class="muted" style="margin-bottom: 0;">{{ r.summary }}</p>
    </header>

    <!-- 标准化研究契约元数据框（研究问题、样本、环境、局限） -->
    <section class="lab-panel lab-panel--tinted" aria-label="研究方法与样本边界">
      <h2 style="font-size: 1rem;">研究设计、样本范围与局限性</h2>
      <div class="grid-2" style="font-size: 0.875rem;">
        <div>
          <strong>研究问题：</strong>
          <p style="margin: 4px 0 0;">{{ r.researchQuestion }}</p>
        </div>
        <div>
          <strong>样本口径：</strong>
          <p style="margin: 4px 0 0;">{{ r.sampleScope }}</p>
        </div>
        <div>
          <strong>验证环境：</strong>
          <p style="margin: 4px 0 0;">{{ r.environment }}</p>
        </div>
        <div>
          <strong>已知局限：</strong>
          <p style="margin: 4px 0 0;">{{ r.limitations }}</p>
        </div>
      </div>
    </section>

    <!-- 报告正文 -->
    <section class="lab-panel prose" v-html="r.html" />

    <!-- 来源、相关内容及纠错入口 -->
    <footer class="lab-panel lab-panel--tinted stack-md">
      <div>
        <h2 style="font-size: 1rem;">参考来源与延伸导航</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <a
            v-for="src in r.sources"
            :key="src.label"
            :href="src.url"
            class="btn btn--sm"
            :target="src.url.startsWith('http') ? '_blank' : undefined"
            :rel="src.url.startsWith('http') ? 'nofollow noopener noreferrer' : undefined"
          >
            来源：{{ src.label }}
          </a>
          <NuxtLink :to="sectionPath" class="btn btn--sm">
            返回 {{ r.section }} 专栏
          </NuxtLink>
          <NuxtLink v-for="rel in r.relatedRoutes" :key="rel.to" :to="rel.to" class="btn btn--sm btn--primary">
            {{ rel.label }} →
          </NuxtLink>
        </div>
      </div>
      <p class="muted" style="margin: 0;">
        若发现数据口径冲突或条款变更，请通过 <NuxtLink to="/corrections/">纠错与版本记录页面</NuxtLink> 核对并提交修订。
      </p>
    </footer>
  </article>
</template>

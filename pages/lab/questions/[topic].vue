<script setup lang="ts">
import questionsData from '~/data/questions.json'

const route = useRoute()
const topicSlug = String(route.params.topic || '')
const topics = questionsData.topics as Record<string, { slug: string; codeId: string; title: string; description: string }>
const groups = questionsData.groups as Record<string, { id: string; index: number; topic: string; question: string; answer: string }[]>

const currentTopic = topics[topicSlug]
if (!currentTopic) {
  throw createError({ statusCode: 404, statusMessage: `未找到问答主题：${topicSlug}` })
}

const items = groups[topicSlug] || []

usePageSeo({
  title: `2026 ${currentTopic.title} (${items.length} 问) | Clash机场导航 FAQ`,
  description: currentTopic.description,
  canonicalPath: `/lab/questions/${currentTopic.slug}/`,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '问答百科', path: '/lab/questions/basics/' },
    { name: currentTopic.title, path: `/lab/questions/${currentTopic.slug}/` }
  ]
})

const filterQ = ref('')
const filteredItems = computed(() => {
  const q = filterQ.value.trim().toLowerCase()
  if (!q) return items
  return items.filter((item) => item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q))
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li>连接实验室 · 长尾问答库</li>
        <li aria-current="page">{{ currentTopic.title }}</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <span class="badge">本主题收录 {{ items.length }} 题 · 全站共 {{ questionsData.total }} 题</span>
      </div>
      <h1>{{ currentTopic.title }}</h1>
      <p class="muted">{{ currentTopic.description }}</p>

      <!-- 切换主题导航 -->
      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;">
        <NuxtLink
          v-for="(t, tIdx) in Object.values(topics)"
          :key="t.slug"
          :to="`/lab/questions/${t.slug}/`"
          class="btn btn--sm"
          :class="{ 'btn--primary': t.slug === currentTopic.slug }"
        >
          {{ tIdx + 1 }}. {{ t.title.replace('问答', '') }}
        </NuxtLink>
      </div>

      <div class="field-group" style="max-inline-size: 380px; margin-top: 12px;">
        <label for="faq-local-search">在本主题内过滤问题</label>
        <input id="faq-local-search" v-model="filterQ" type="search" class="field-input" placeholder="输入关键词过滤..." />
      </div>
    </header>

    <section class="stack-md" aria-label="问答条目列表">
      <article
        v-for="(item, idx) in filteredItems"
        :id="item.id"
        :key="item.id"
        class="lab-panel faq-item"
      >
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <a :href="`#${item.id}`" class="mono badge" style="text-decoration: none;">{{ idx + 1 }}</a>
          <h2 style="margin: 0; font-size: 1.05rem;">{{ item.question }}</h2>
        </div>
        <p style="margin: 0; font-size: 0.92rem;">{{ item.answer }}</p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.faq-item:target {
  border-color: var(--rl-pine-deep);
  box-shadow: 0 0 0 3px var(--rl-lemon);
}
</style>

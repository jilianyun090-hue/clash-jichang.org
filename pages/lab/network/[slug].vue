<script setup lang="ts">
import { NETWORK_TOPICS } from '~/data/network-topics'

const route = useRoute()
const slug = String(route.params.slug || '')
const topic = NETWORK_TOPICS.find((t) => t.slug === slug)

if (!topic) {
  throw createError({ statusCode: 404, statusMessage: `未找到网络技术专题：${slug}` })
}

usePageSeo({
  title: `${topic.title} | Clash机场导航连接实验室`,
  description: topic.directAnswer,
  canonicalPath: `/lab/network/${topic.slug}/`,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '连接实验室', path: '/lab/network/iplc-iepl/' },
    { name: topic.title, path: `/lab/network/${topic.slug}/` }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li>连接实验室 · 网络技术</li>
        <li aria-current="page">{{ topic.title }}</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <span class="badge">{{ topic.category }}</span>
      </div>
      <h1>{{ topic.title }}</h1>
      <div class="lab-panel lab-panel--tinted" style="margin-top: 12px;">
        <p style="margin: 0; font-weight: 600;">{{ topic.directAnswer }}</p>
      </div>
    </header>

    <!-- 分层协议图 -->
    <ProtocolTopologyDiagram :initial-layer="topic.layerFocus" />

    <!-- 实验变量与观察结果 -->
    <div class="grid-2">
      <section class="lab-panel">
        <h2>关键控制变量</h2>
        <ul style="margin: 0; padding-left: 18px;">
          <li v-for="(v, i) in topic.variables" :key="i" style="margin-bottom: 6px;">{{ v }}</li>
        </ul>
      </section>

      <section class="lab-panel">
        <h2>实验与资料观察结果</h2>
        <ul style="margin: 0; padding-left: 18px;">
          <li v-for="(o, i) in topic.observations" :key="i" style="margin-bottom: 6px;">{{ o }}</li>
        </ul>
      </section>
    </div>

    <section class="lab-panel lab-panel--tinted">
      <h2>自检核查清单</h2>
      <ol style="margin: 0; padding-left: 20px;">
        <li v-for="(c, i) in topic.verificationChecklist" :key="i" style="margin-bottom: 6px;">{{ c }}</li>
      </ol>
    </section>

    <section class="lab-panel">
      <h2 style="font-size: 1rem;">全部连接技术专题</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <NuxtLink
          v-for="(t, idx) in NETWORK_TOPICS"
          :key="t.slug"
          :to="`/lab/network/${t.slug}/`"
          class="btn btn--sm"
          :class="{ 'btn--primary': t.slug === topic.slug }"
        >
          {{ idx + 1 }}. {{ t.category }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

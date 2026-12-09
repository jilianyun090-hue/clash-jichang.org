<script setup lang="ts">
import { CLIENT_PROFILES } from '~/data/clients'

const route = useRoute()
const slug = String(route.params.slug || '')
const client = CLIENT_PROFILES.find((c) => c.slug === slug)

if (!client) {
  throw createError({ statusCode: 404, statusMessage: `未找到客户端研究页：${slug}` })
}

usePageSeo({
  title: `${client.name} 2026 协议支持、配置与排障研究 | Clash机场导航`,
  description: client.summary,
  canonicalPath: `/lab/clients/${client.slug}/`,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '连接实验室', path: '/lab/clients/clash-verge/' },
    { name: client.name, path: `/lab/clients/${client.slug}/` }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li>连接实验室 · 客户端</li>
        <li aria-current="page">{{ client.name }}</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
        <span class="badge">{{ client.licenseType }}</span>
        <span class="badge">内核：{{ client.coreEngine }}</span>
      </div>
      <h1>{{ client.name }} 客户端配置与协议矩阵</h1>
      <p>{{ client.summary }}</p>
      <a :href="client.officialUrl" target="_blank" rel="nofollow noopener noreferrer" class="btn btn--sm btn--primary">
        访问官方项目 / 商店主页 ↗
      </a>
    </header>

    <!-- 系统与协议矩阵 -->
    <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="client-spec-cap">
      <table class="data-table">
        <caption id="client-spec-cap">{{ client.name }} 支持平台与核心能力矩阵</caption>
        <thead>
          <tr>
            <th scope="col">运行平台</th>
            <th scope="col">支持协议栈</th>
            <th scope="col">TUN 虚拟网卡</th>
            <th scope="col">订阅格式</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ client.platforms.join(' / ') }}</td>
            <td>{{ client.supportedProtocols.join(' · ') }}</td>
            <td>{{ client.tunSupport ? '支持' : '不支持' }}</td>
            <td class="mono">{{ client.subscriptionFormat }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="grid-2">
      <section class="lab-panel">
        <h2>功能特性与架构亮点</h2>
        <ul style="margin: 0; padding-left: 18px;">
          <li v-for="(h, i) in client.highlights" :key="i" style="margin-bottom: 6px;">{{ h }}</li>
        </ul>
      </section>

      <section class="lab-panel" style="border-color: var(--rl-warn-border); background: #FFFEF5;">
        <h2>版本风险与使用注意事项</h2>
        <ul style="margin: 0; padding-left: 18px;">
          <li v-for="(r, i) in client.risksAndCaveats" :key="i" style="margin-bottom: 6px;">{{ r }}</li>
        </ul>
      </section>
    </div>

    <section class="lab-panel lab-panel--tinted">
      <h2>配置与排障检查点</h2>
      <ul style="margin: 0; padding-left: 18px;">
        <li v-for="(n, i) in client.configNotes" :key="i" style="margin-bottom: 6px;">{{ n }}</li>
      </ul>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;">
        <NuxtLink to="/lab/diagnose/" class="btn btn--sm btn--primary">前往连接故障诊断台 →</NuxtLink>
        <NuxtLink to="/market/fit/clash/" class="btn btn--sm">Clash 兼容机场矩阵</NuxtLink>
        <NuxtLink to="/market/fit/shadowrocket/" class="btn btn--sm">Shadowrocket 机场矩阵</NuxtLink>
      </div>
    </section>

    <section class="lab-panel">
      <h2 style="font-size: 1rem;">切换查看其他客户端研究档案</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <NuxtLink
          v-for="c in CLIENT_PROFILES"
          :key="c.slug"
          :to="`/lab/clients/${c.slug}/`"
          class="btn btn--sm"
          :class="{ 'btn--primary': c.slug === client.slug }"
        >
          {{ c.name }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

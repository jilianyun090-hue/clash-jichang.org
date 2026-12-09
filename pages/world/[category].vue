<script setup lang="ts">
import { WORLD_RESOURCES } from '~/data/world-resources'

const route = useRoute()
const category = String(route.params.category || '')

const CATEGORY_META: Record<string, { label: string; title: string; h1: string; desc: string }> = {
  ai: {
    label: 'AI 工具政策',
    title: 'AI 工具免费额度、多模态与地区政策索引',
    h1: 'AI 工具索引：免费额度、文件格式与地区可用性记录',
    desc: '对照主流 AI 对话与检索工具的免费配额、多模态上传格式、数据隐私开关及出口地区风控政策。'
  },
  sites: {
    label: '学术与开放数据',
    title: '公开学术检索、开发者离线文档与开放数据集目录',
    h1: '开放互联网学术与公开数据资源索引',
    desc: '收录国际学术搜索引擎、DevDocs 离线文档库及 OpenStreetMap 等开放协议数据接口的访问限制说明。'
  },
  apps: {
    label: '应用商店政策',
    title: '海外应用商店地区政策与客户端安全获取指南',
    h1: '海外应用商店地区政策与官方校验清单',
    desc: '说明 Apple App Store 跨区购买规范、Google Play 地区锁定规则及开源仓库 SHA-256 校验安全边界。'
  },
  media: {
    label: '影音与播客',
    title: '国际影音无障碍字幕与开放播客 RSS 目录',
    h1: '国际视频平台无障碍功能与开放播客订阅索引',
    desc: '记录国际视频平台 WebVTT 字幕、键盘快捷支持以及开放播客 RSS 2.0 订阅标准的下载与防泄露注意事项。'
  },
  tools: {
    label: '协作与隐私检测',
    title: '全球协作、邮件恢复、云存储权限与浏览器隐私检测',
    h1: '全球在线协作工具、邮件安全与隐私检测索引',
    desc: '整理全球邮件账户恢复机制、Figma/网盘访客权限审计清单及 WebRTC/DNS 浏览器隐私测试结果判读。'
  }
}

const meta = CATEGORY_META[category]
if (!meta) {
  throw createError({ statusCode: 404, statusMessage: `未找到开放互联网分类：${category}` })
}

const items = WORLD_RESOURCES.filter((w) => w.category === category)

usePageSeo({
  title: `${meta.title} | Clash机场导航 开放互联网`,
  description: meta.desc,
  canonicalPath: `/world/${category}/`,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '开放互联网', path: '/world/ai/' },
    { name: meta.label, path: `/world/${category}/` }
  ]
})

const keyword = ref('')
const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return items
  return items.filter(
    (w) =>
      w.name.toLowerCase().includes(q) ||
      w.regionPolicy.toLowerCase().includes(q) ||
      w.supportedFormatsOrSpecs.toLowerCase().includes(q)
  )
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li>开放互联网</li>
        <li aria-current="page">{{ meta.label }}</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <h1 style="margin-top: 0;">{{ meta.h1 }}</h1>
      <p class="muted">{{ meta.desc }}</p>

      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;">
        <NuxtLink
          v-for="(m, slugKey) in CATEGORY_META"
          :key="slugKey"
          :to="`/world/${slugKey}/`"
          class="btn btn--sm"
          :class="{ 'btn--primary': slugKey === category }"
        >
          {{ m.label }}
        </NuxtLink>
      </div>

      <div class="field-group" style="max-inline-size: 360px; margin-top: 12px;">
        <label for="world-filter">筛选当前目录条目</label>
        <input id="world-filter" v-model="keyword" type="search" class="field-input" placeholder="搜索工具名、格式或地区限制..." />
      </div>
    </header>

    <section class="stack-md">
      <article v-for="(w, idx) in filtered" :key="w.id" class="lab-panel">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="mono badge">{{ idx + 1 }}</span>
            <h2 style="margin: 0;">{{ w.name }}</h2>
          </div>
          <a :href="w.officialUrl" target="_blank" rel="nofollow noopener noreferrer" class="btn btn--sm btn--primary">
            官方入口 ↗
          </a>
        </div>

        <div class="grid-2" style="margin-top: 12px; font-size: 0.875rem;">
          <div>
            <strong>免费额度与基础功能：</strong>
            <p style="margin: 4px 0 8px;">{{ w.freeTierSummary }}</p>
            <strong>付费限制与规格：</strong>
            <p style="margin: 4px 0 0;">{{ w.paidConstraint }}</p>
          </div>
          <div>
            <strong>地区可用性与 IP 政策：</strong>
            <p style="margin: 4px 0 8px;">{{ w.regionPolicy }}</p>
            <strong>隐私与格式约束：</strong>
            <p style="margin: 4px 0 0;">{{ w.privacyNote }}（支持：{{ w.supportedFormatsOrSpecs }}）</p>
          </div>
        </div>
        <p class="muted" style="margin: 10px 0 0; font-size: 0.78rem;">复核日期：{{ w.lastReviewed }}</p>
      </article>
    </section>
  </div>
</template>

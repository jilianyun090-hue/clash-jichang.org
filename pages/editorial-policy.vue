<script setup lang="ts">
import backlog from '~/data/backlog.json'

usePageSeo({
  title: '编辑政策与 60 选题审核台账 | Clash机场导航 (clash-jichang.org)',
  description: '说明 Clash机场导航（clash-jichang.org）的内容采编原则、年份标题发布限制（2027 标题留草稿不索引）及 60 个选题的去重与证据审核状态。',
  canonicalPath: '/editorial-policy/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '编辑政策', path: '/editorial-policy/' }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">编辑政策</li>
      </ol>
    </nav>

    <header class="lab-panel">
      <h1 style="margin-top: 0;">编辑政策、年份约束与 60 选题审核台账</h1>
      <p>
        本站严格执行三项内容红线：1) <strong>年度标题仅在对应年份发布</strong>（如 2027 选题在 2026 年绝不提前上线索引）；2) <strong>品牌与实验题必须具备可核查事实或方法论支撑</strong>，未完成证据的选题留草稿不生成薄页；3) <strong>严禁复制参考来源正文、编造速度、用户反馈或虚假解锁承诺</strong>。
      </p>
    </header>

    <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="backlog-cap">
      <table class="data-table">
        <caption id="backlog-cap">60 项独立选题当前审核与去重状态（2026-12-09 基线）</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">选题标题</th>
            <th scope="col">状态</th>
            <th scope="col">对应路由 / 处理说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in backlog" :key="b.index">
            <td class="mono">{{ String(b.index).padStart(2, '0') }}</td>
            <th scope="row">{{ b.title }}</th>
            <td>
              <span v-if="b.status === 'published_report'" class="badge badge--ok">已发布 ({{ b.section }} · {{ b.charCount }}字)</span>
              <span v-else class="badge badge--warn">框架稿 · noindex ({{ b.charCount }}字)</span>
            </td>
            <td>
              <div v-if="b.targetRoute">
                <NuxtLink :to="b.targetRoute">{{ b.targetRoute }}</NuxtLink>
                <div class="muted" style="font-size: 0.78rem; margin-top: 2px;">{{ b.note }}</div>
              </div>
              <span v-else class="muted">{{ b.note }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

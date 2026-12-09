<script setup lang="ts">
usePageSeo({
  title: '关于 Clash机场导航 (clash-jichang.org) | 2026 机场排行与研究宗旨',
  description: '介绍 Clash机场导航（clash-jichang.org）的独立研究架构、技术栈透明性、合法合规边界及搜索引擎与 AI 引用友好性设计。',
  canonicalPath: '/about/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '关于实验室', path: '/about/' }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">关于 Clash机场导航</li>
      </ol>
    </nav>

    <article class="lab-panel prose">
      <h1 style="margin-top: 0;">关于 Clash机场导航（clash-jichang.org）</h1>
      <p>
        Clash机场导航（clash-jichang.org）致力于以工程师研究工作台的严谨方式整理 2026 机场排行、机场推荐、梯子/VPN 协议栈及开放互联网工具资源。本站将繁杂的套餐参数、倍率换算与安全风险审计从营销话术中剥离出来，构建可验证、可引用的结构化事实索引。
      </p>
      <h2>合法合规与使用边界</h2>
      <p>
        本站所探讨之网络技术、开源客户端配置与跨境资源目录仅面向软件开发协作、学术文献检索、跨境电商/外贸办公与隐私安全研究等合法合规场景。访问者在使用任何第三方网络服务时应自觉遵守所在国家及地区的法律法规与服务条款。
      </p>
      <h2>工程架构与可访问性</h2>
      <p>
        全站采用 Nuxt 静态预渲染与语义化 HTML 构建：核心正文、目录表格与导航在无 JavaScript 环境下同样完整可读，遵循 WCAG AA 对比度与键盘导航规范，支持系统减少动效设置（<code>prefers-reduced-motion</code>）。
      </p>
    </article>
  </div>
</template>

<script setup lang="ts">
usePageSeo({
  title: '隐私政策与本地零追踪承诺 | Clash机场导航 (clash-jichang.org)',
  description: '说明 Clash机场导航（clash-jichang.org）无后端账户体系、无个人数据收集、纯静态计算器与本地脱敏工具的隐私保护设计。',
  canonicalPath: '/privacy/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '隐私政策', path: '/privacy/' }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">隐私政策</li>
      </ol>
    </nav>

    <article class="lab-panel prose">
      <h1 style="margin-top: 0;">隐私政策与零后台存储声明</h1>
      <p>
        <strong>Clash机场导航（clash-jichang.org）</strong> 为纯静态预渲染研究工作台，不提供用户注册登录，不设后端业务数据库，不记录访客身份画像。
      </p>
      <ul>
        <li><strong>交互计算器与对比抽屉</strong>：预算匹配、倍率折算、服务对比列表与搜索历史仅在您的当前浏览器标签页内存中临时运行，刷新或关闭后即清除，不向任何服务器回传。</li>
        <li><strong>订阅链接脱敏工具</strong>：连接诊断台内的链接参数脱敏完全在客户端本地执行，严禁任何外部请求转发。</li>
        <li><strong>外部链接跳转</strong>：当您主动点击经过核验的外部官网或推广链接（标记 <code>rel="sponsored noopener noreferrer"</code> 或 <code>nofollow</code>）时，目标第三方网站的隐私条款与 Cookie 政策由其各自运营方负责。</li>
      </ul>
    </article>
  </div>
</template>

<script setup lang="ts">
usePageSeo({
  title: '商业合作与推广披露（固定席位与门禁规则） | Clash机场导航',
  description: '披露 Clash机场导航 (clash-jichang.org) 前三固定合作席位安排、联盟推广链接安全门禁（rel=sponsored noopener noreferrer）及 Logo 授权边界。',
  canonicalPath: '/disclosure/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '推广披露', path: '/disclosure/' }
  ]
})
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li aria-current="page">推广披露</li>
      </ol>
    </nav>

    <article class="lab-panel prose">
      <h1 style="margin-top: 0;">商业合作、联盟链接与排序分离披露</h1>

      <h2>1. 固定合作席位说明</h2>
      <p>
        在本站的「服务市场」与首页展示区块中，前 3 位固定为合作推广席位：<strong>1. 极连云、2. 光年梯、3. 大佬云</strong>。该固定排序属于商业合作位置安排，不代表本站对其网络速度、长期存续或任何未核实指标作出客观第一名的背书。
      </p>
      <p>
        所有客观对比矩阵、价格计算器与筛选工具均与合作席位严格分离，用户可随时按最低单月付、年付折合月均价、线路声明或编号重新排序。
      </p>

      <h2>2. 外链安全门禁（静态格式规则 · 不测试外部 HTTPS/TLS）</h2>
      <p>任何服务商登记的推广入口必须满足以下静态格式与风控规则，否则保持 <code>publishLink = false</code> 并锁定为不可点击审计状态：</p>
      <ul>
        <li>必须使用标准 <strong>HTTPS (443)</strong> 协议与有效域名，禁止明文 HTTP、裸 IP 与非标准异常端口；</li>
        <li>不属于已确认跑路（如奈云）或同主体高危预警（如隐云）名单；</li>
        <li>不存在同主机名重复冲突且尚未完成主体归并的嫌疑；</li>
        <li>所有已启用推广外链均强制附带 <code>rel="sponsored noopener noreferrer"</code>，且完整保留原始注册链接及邀请参数，绝不覆盖替换他人邀请码。</li>
      </ul>

      <h2>3. Logo 与商标素材本地化说明</h2>
      <p>
        用户提供的 16 条候选 Logo 中，除已跑路（奈云）、高危预警（隐云）及非图片网页链接（山海）外，其余 <strong>13 个直链图像</strong> 已下载并本地存储至 <code>public/logos/</code> 目录优化呈现；其余品牌统一使用本地生成的几何编号徽标（SVG Monogram），确保零第三方图床泄露且任何图片加载异常均可自动回退。
      </p>
    </article>
  </div>
</template>

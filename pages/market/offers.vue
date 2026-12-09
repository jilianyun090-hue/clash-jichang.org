<script setup lang="ts">
const { allProviders } = useProviders()

usePageSeo({
  title: '2026 机场推荐优惠码与折扣活动核查（2026-12-09）：便宜机场/梯子折扣 | Clash机场导航',
  description: '2026-12-09 核查已登记机场优惠码与首单折扣适用范围，零虚构折扣，辅助筛选 2026 高性价比便宜机场与梯子推荐。',
  canonicalPath: '/market/offers/',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '服务市场', path: '/market/' },
    { name: '优惠核查', path: '/market/offers/' }
  ]
})

const couponProviders = allProviders.filter((p) => p.couponCode || (p.couponNote && p.couponNote !== '无'))
const tierDiscountNotes = allProviders.filter((p) => !p.couponCode && p.plans.some((pl) => /折|年付/.test(pl.notes || '')))
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/market/">服务市场</NuxtLink></li>
        <li aria-current="page">优惠核查</li>
      </ol>
    </nav>

    <section class="lab-panel">
      <h1 style="margin-top: 0;">已登记优惠码与优惠适用条件核查</h1>
      <p class="muted">
        依据编辑准则，本站禁止编造优惠码或承诺永久最低价。下方仅展示 2026-12-09 参考资料中明确登记的优惠码；部分服务商特惠年付包（例如 ¥96/年）通常不叠加折扣码，最终金额以官方结算页实时核验为准。
      </p>
    </section>

    <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="offers-cap">
      <table class="data-table">
        <caption id="offers-cap">参考资料已登记优惠码服务清单（{{ couponProviders.length }} 家）</caption>
        <thead>
          <tr>
            <th scope="col">服务商</th>
            <th scope="col">参考优惠码</th>
            <th scope="col">参考适用说明</th>
            <th scope="col">最低月付参考</th>
            <th scope="col">外链门禁状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in couponProviders" :key="p.slug">
            <th scope="row">
              <NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink>
            </th>
            <td><code class="mono">{{ p.couponCode }}</code></td>
            <td>{{ p.couponNote }}</td>
            <td class="mono">{{ p.lowestMonthlyPrice !== null ? `¥${p.lowestMonthlyPrice}/月` : 'null' }}</td>
            <td><SafeAffiliateLink :provider="p" compact /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <section class="lab-panel lab-panel--tinted">
      <h2>自带多周期阶梯折算提示（无需优惠码）</h2>
      <p class="muted">
        以下服务商在参考资料中未单列优惠码，但包含季付/半年/年付阶梯折扣或特惠年付档（如神行加速、榴莲云等）：
      </p>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <NuxtLink v-for="p in tierDiscountNotes.slice(0, 12)" :key="p.slug" :to="`/market/brand/${p.slug}/`" class="btn btn--sm">
          {{ p.name }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

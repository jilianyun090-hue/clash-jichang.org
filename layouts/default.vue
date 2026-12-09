<script setup lang="ts">
const mobileMenuOpen = ref(false)
</script>

<template>
  <div class="portal-shell">
    <a href="#main-content" class="skip-link visually-hidden">跳转到主研究内容</a>

    <TopCommandNavbar @open-mobile-menu="mobileMenuOpen = true" />

    <main id="main-content" tabindex="-1" class="portal-main">
      <slot />
    </main>

    <footer class="portal-footer">
      <div class="portal-footer__inner">
        <div class="portal-footer__grid">
          <div>
            <p class="portal-footer__brand">
              <span class="tech-code tech-code--dark">CLASH-JICHANG.ORG</span>
              <strong>Clash机场导航 · 2026 机场排行、机场推荐与梯子/VPN 深度导航</strong>
            </p>
            <p class="muted" style="max-inline-size: 60ch;">
              基线核验日期：2026-12-09。整合「代理推荐与科普」「2026 外网跨境指南与外网加速器」「2026 加速梯子与飞机场导航」三大专题区，合作推广席位（极连云 / 光年梯 / 大佬云）与客观参数检索严格分离。
            </p>
          </div>

          <div class="portal-footer__cols">
            <div>
              <h3>三大核心导航区</h3>
              <ul>
                <li><NuxtLink to="/market/">2026 代理推荐综合榜</NuxtLink></li>
                <li><NuxtLink to="/guide/cross-border/">2026 外网跨境指南</NuxtLink></li>
                <li><NuxtLink to="/guide/proxy-science/">代理科普与代理 IP 百科</NuxtLink></li>
                <li><NuxtLink to="/guide/accelerator-hub/">2026 加速梯子与飞机场导航</NuxtLink></li>
              </ul>
            </div>
            <div>
              <h3>极连云与规范治理</h3>
              <ul>
                <li><NuxtLink to="/market/brand/jilianyun/">极连云品牌与套餐档案</NuxtLink></li>
                <li><NuxtLink to="/editorial-policy/">编辑政策与 60 选题台账</NuxtLink></li>
                <li><NuxtLink to="/disclosure/">推广披露与外链门禁</NuxtLink></li>
                <li><NuxtLink to="/corrections/">冲突与纠错记录</NuxtLink></li>
                <li><a href="/sitemap.xml">Sitemap</a> · <a href="/rss.xml">RSS</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>

    <SearchModal />
    <CompareDrawer />
    <MobileNavDrawer :open="mobileMenuOpen" @close="mobileMenuOpen = false" />
  </div>
</template>

<style scoped>
.portal-shell {
  min-block-size: 100svh;
  display: flex;
  flex-direction: column;
}

.portal-main {
  width: 100%;
  min-inline-size: 0;
  max-inline-size: 1220px;
  margin-inline: auto;
  padding: 26px 16px 52px;
  flex: 1;
}

.portal-footer {
  border-top: 2px solid var(--rl-pine-deep);
  background: var(--rl-surface);
  padding: 28px 16px;
}

.portal-footer__inner {
  max-inline-size: 1220px;
  margin-inline: auto;
}

.portal-footer__grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 24px;
}

.portal-footer__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.portal-footer__cols {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
}

.portal-footer__cols h3 {
  font-size: 0.875rem;
  margin-bottom: 8px;
  color: var(--rl-pine-deep);
}

.portal-footer__cols ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.84rem;
}

@media (min-width: 960px) {
  .portal-main {
    padding: 32px 24px 64px;
  }
}
</style>

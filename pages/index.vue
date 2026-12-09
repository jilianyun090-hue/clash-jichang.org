<script setup lang="ts">
import { WORLD_RESOURCES } from '~/data/world-resources'
import questionsData from '~/data/questions.json'

const { allProviders, sponsoredTop3, getBySlug } = useProviders()
const { toggleCompare, isCompared } = useLabWorkspaceState()
const { data: reports } = await useFetch('/api/reports', { default: () => [] })
const jilianyun = getBySlug('jilianyun')

usePageSeo({
  title: '2026年12月机场排行与机场推荐：梯子推荐、专线机场、便宜机场与VPN推荐指南 | Clash机场导航 (clash-jichang.org)',
  description:
    'Clash机场导航（clash-jichang.org）2026-12-09 更新：汇总 57 家 2026 机场排行与机场推荐、稳定梯子推荐、IEPL/IPLC 专线机场、高性价比便宜机场与外网加速 VPN 推荐，提供极连云等全维品牌核验档案与 60 篇深度评测。',
  canonicalPath: '/',
  breadcrumbs: [{ name: '首页', path: '/' }],
  extraSchemas: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Clash机场导航 (clash-jichang.org)',
      alternateName: ['Clash机场', '2026机场排行', '2026机场推荐', '梯子推荐', 'VPN推荐'],
      url: 'https://clash-jichang.org/'
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: '2026年12月机场排行与专线/便宜机场推荐核心席位',
      itemListElement: sponsoredTop3.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.name,
        url: `https://clash-jichang.org/market/brand/${p.slug}/`
      }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: (questionsData.groups.basics as { question: string; answer: string }[]).slice(0, 4).map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: q.answer
        }
      }))
    }
  ]
})

const featuredReports = computed(() => {
  const list = (reports.value || []) as {
    slug: string
    codeId: string
    title: string
    section: string
    summary: string
    noindex?: boolean
  }[]
  const indexable = list.filter((r) => !r.noindex)
  const picks = [
    ...indexable.filter((r) => r.section === '市场研究').slice(0, 3),
    ...indexable.filter((r) => r.section === '品牌研究').slice(0, 2),
    ...indexable.filter((r) => r.section === '连接实验室').slice(0, 2),
    ...indexable.filter((r) => r.section === '开放互联网').slice(0, 2)
  ]
  return picks.length > 0 ? picks : list.slice(0, 6)
})
const top8Providers = computed(() => allProviders.slice(0, 8))
const worldHighlights = WORLD_RESOURCES.slice(0, 6)
const homeFaqs = (questionsData.groups.basics as { id: string; question: string; answer: string }[]).slice(0, 6)
</script>

<template>
  <div class="stack-lg">
    <!-- 1. 旗舰交互 Hero（整合三大专题门户 + 动效信号条） -->
    <section class="hero-stage" aria-labelledby="hero-h1">
      <div class="hero-stage__grid">
        <div class="hero-stage__main">
          <div class="hero-stage__pills">
            <span class="tech-code tech-code--dark" style="border-color: #D8F451;">2026-12-09 更新 · CLASH-JICHANG.ORG</span>
            <span class="badge badge--sponsored">机场排行 · 机场推荐 · 梯子/VPN导航</span>
          </div>
          <h1 id="hero-h1" class="hero-stage__h1">
            2026 机场排行、机场推荐与梯子/VPN 导航（2026年12月）
          </h1>
          <p class="hero-stage__lead">
            Clash机场导航（clash-jichang.org）专注 2026 机场排行、稳定梯子推荐、IEPL/IPLC 专线机场、高性价比便宜机场与外网加速 VPN 推荐：57 家服务商独立账本与本地 Logo、URL 静态安全门禁、合作席位与客观单价计算严格分离，并附极连云等全维品牌核验档案。
          </p>

          <div class="hero-stage__actions">
            <NuxtLink to="/guide/accelerator-hub/" class="btn btn--accent">2026 飞机场导航总枢 →</NuxtLink>
            <NuxtLink to="/guide/cross-border/" class="btn">外网跨境指南</NuxtLink>
            <NuxtLink to="/guide/proxy-science/" class="btn">代理科普与 IP 百科</NuxtLink>
            <NuxtLink to="/market/brand/jilianyun/" class="btn">极连云核验档案</NuxtLink>
          </div>
        </div>

        <aside class="hero-stage__telemetry" aria-label="站点数据核验摘要">
          <div class="telemetry-row">
            <span class="mono telemetry-val">57</span>
            <span>入库命名服务商（含拼好连）</span>
          </div>
          <div class="telemetry-row">
            <span class="mono telemetry-val">47</span>
            <span>合规 HTTPS 直达入口（10 项锁定）</span>
          </div>
          <div class="telemetry-row">
            <span class="mono telemetry-val">{{ (reports || []).length }}</span>
            <span>约 3000 字级深度独立研究报告</span>
          </div>
          <div class="telemetry-row">
            <span class="mono telemetry-val">189</span>
            <span>带独立锚点的长尾百科问答</span>
          </div>
        </aside>
      </div>
    </section>

    <!-- 2. 三大整合导航专区舞台 -->
    <section aria-labelledby="pillars-heading" class="stack-md">
      <div class="section-head">
        <div>
          <h2 id="pillars-heading" style="margin: 0;">按核心意图进入深度导航与科普支柱页</h2>
        </div>
      </div>

      <div class="grid-3">
        <article class="lab-panel lab-card-interactive motion-reveal pillar-card">
          <h3 style="margin-top: 0;">代理推荐、代理 IP 与协议科普全书</h3>
          <p class="muted">
            厘清代理与商业 VPN 区别，拆解原生 IP、住宅家宽 IP 与出口 ASN 读法，附节点倍率实算实验与订阅防泄露规范。
          </p>
          <div class="pillar-card__links">
            <NuxtLink to="/guide/proxy-science/" class="btn btn--sm btn--primary">进入代理科普全书 →</NuxtLink>
            <NuxtLink to="/market/" class="btn btn--sm">2026 机场排行综合榜</NuxtLink>
          </div>
        </article>

        <article class="lab-panel lab-card-interactive motion-reveal pillar-card">
          <h3 style="margin-top: 0;">2026 外网跨境指南与专线/VPN推荐</h3>
          <p class="muted">
            面向 ChatGPT / Claude / 学术检索 / 外贸协作与海外 App Store 地区政策，提供分场景专线机场与多端 VPN 配置路线。
          </p>
          <div class="pillar-card__links">
            <NuxtLink to="/guide/cross-border/" class="btn btn--sm btn--primary">进入外网跨境指南 →</NuxtLink>
            <NuxtLink to="/market/fit/dedicated/" class="btn btn--sm">IEPL/IPLC 专线机场</NuxtLink>
          </div>
        </article>

        <article class="lab-panel lab-card-interactive motion-reveal pillar-card">
          <h3 style="margin-top: 0;">2026 梯子推荐、便宜机场与极连云生态</h3>
          <p class="muted">
            四大象限分流 57 家机场排行（便宜机场 / 按量不限时 / 专线机场 / 跑路隔离），并附极连云“加速VPN / IP / 加速器”语义对应矩阵。
          </p>
          <div class="pillar-card__links">
            <NuxtLink to="/guide/accelerator-hub/" class="btn btn--sm btn--primary">进入飞机场导航 →</NuxtLink>
            <NuxtLink to="/market/brand/jilianyun/" class="btn btn--sm">极连云完整档案</NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <div class="ruler-bar" aria-hidden="true">
      <span>需求与倍率分析器</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 3. 需求分析器 -->
    <DemandAnalyzer :providers="allProviders" class="motion-reveal" />

    <div class="ruler-bar" aria-hidden="true">
      <span>前 8 优选与合作披露</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 4. 前 8 核心优选序列（含前三合作席位及 Logo 应用） -->
    <section aria-labelledby="sponsored-heading" class="stack-md">
      <div class="section-head">
        <div>
          <h2 id="sponsored-heading" style="margin-top: 0; margin-bottom: 4px;">2026 机场排行前 8 推荐：极连云 · 光年梯 · 快狸 · 大佬云 · 速界 · 瞬云 · 环球梯 · 神行加速</h2>
          <p class="muted" style="margin: 0;">
            合作席位（极连云、光年梯、大佬云）标有合作徽章；前 8 位全部通过静态 HTTPS 安全格式校验（不执行外部 TLS 探针，仅拦截明文 HTTP、裸 IP、异常端口、同域重复与跑路/高危品牌）。
            <NuxtLink to="/disclosure/">查看推广披露与门禁标准</NuxtLink>
          </p>
        </div>
        <NuxtLink to="/market/catalog/" class="btn btn--sm">浏览全库 57 家 (含避雷区) →</NuxtLink>
      </div>

      <div class="grid-3">
        <article
          v-for="p in top8Providers"
          :key="p.slug"
          class="lab-panel lab-card-interactive motion-reveal sponsored-card"
          :class="{ 'sponsored-card--lead': p.slug === 'jilianyun' }"
        >
          <div class="sponsored-card__top">
            <div class="sponsored-card__id">
              <BrandMonogram :name="p.name" :code-id="p.codeId" :logo-url="p.logoUrl" :sponsored="p.placement === 'sponsored'" />
              <div>
                <span class="mono" style="font-size: 0.78rem; font-weight: 700; color: var(--rl-ink-muted);">{{ p.displayOrder }}</span>
                <h3 style="margin: 0;">
                  <NuxtLink :to="`/market/brand/${p.slug}/`">{{ p.name }}</NuxtLink>
                </h3>
              </div>
            </div>
            <span v-if="p.placement === 'sponsored'" class="badge badge--sponsored">{{ p.slug === 'jilianyun' ? '重点关联' : '合作席位' }}</span>
            <span v-else class="badge badge--ok">优选 #{{ p.displayOrder }}</span>
          </div>

          <div class="sponsored-card__metrics">
            <div>
              <span class="muted">最低单月付</span>
              <strong class="mono">{{ p.lowestMonthlyPrice !== null ? `¥${p.lowestMonthlyPrice}/月` : 'null' }}</strong>
            </div>
            <div>
              <span class="muted">年付折合月均</span>
              <strong class="mono">{{ p.lowestAnnualMonthlyEquivalent !== null ? `¥${p.lowestAnnualMonthlyEquivalent}/月` : 'null' }}</strong>
            </div>
            <div>
              <span class="muted">参考线路</span>
              <strong>{{ p.lineArchitecture || '暂缺' }}</strong>
            </div>
            <div>
              <span class="muted">参考优惠码</span>
              <strong class="mono">{{ p.couponCode || '无' }}</strong>
            </div>
          </div>

          <p class="sponsored-card__note">{{ p.summaryNeutral }}</p>

          <div v-if="p.slug === 'jilianyun' && jilianyun" class="jly-pills">
            <NuxtLink to="/market/reports/jilianyun-name-mapping/" class="badge">极连云加速VPN对应</NuxtLink>
            <NuxtLink to="/market/reports/jilianyun-ip-check/" class="badge">极连云IP核对</NuxtLink>
          </div>

          <div class="sponsored-card__actions">
            <SafeAffiliateLink :provider="p" label="访问官网注册" compact />
            <div style="display: flex; gap: 6px;">
              <button
                type="button"
                class="btn btn--sm"
                :aria-pressed="isCompared(p.slug)"
                @click="toggleCompare(p.slug)"
              >
                {{ isCompared(p.slug) ? '已加对比' : '对比' }}
              </button>
              <NuxtLink :to="`/market/brand/${p.slug}/`" class="btn btn--sm">档案</NuxtLink>
            </div>
          </div>
        </article>
      </div>
    </section>

    <div class="ruler-bar" aria-hidden="true">
      <span>机场排行与价格参数矩阵</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 5. 套餐矩阵 -->
    <section aria-labelledby="matrix-heading" class="stack-md">
      <div class="section-head">
        <div>
          <h2 id="matrix-heading" style="margin-bottom: 4px;">服务商客观参数与价格矩阵（支持表头动态排序）</h2>
          <p class="muted" style="margin: 0;">
            按单月付、年付折合月均或目录编号客观排序；跑路、高危及安全未核验条目自动锁定不可导流。
          </p>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <NuxtLink to="/market/plans/" class="btn btn--sm btn--primary">全部套餐倍率计算器</NuxtLink>
          <NuxtLink to="/market/offers/" class="btn btn--sm">优惠码核查表</NuxtLink>
        </div>
      </div>

      <PlanMatrixTable :providers="allProviders" :limit="15" />
    </section>

    <div class="ruler-bar" aria-hidden="true">
      <span>60 篇深度研究专栏</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 6. 深度导航博客文章流 -->
    <section aria-labelledby="reports-heading" class="stack-md">
      <div class="section-head">
        <div>
          <h2 id="reports-heading" style="margin-bottom: 4px;">深度导航博客：60 篇独立研究、品牌审计与排障实验</h2>
          <p class="muted" style="margin: 0;">覆盖市场研究 (12)、品牌研究 (10)、连接实验室 (20)、开放互联网 (18)；每篇均附样本口径与局限性框。</p>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <NuxtLink to="/articles/" class="btn btn--sm btn--primary">浏览全库 60 篇 →</NuxtLink>
          <NuxtLink to="/articles/market/" class="btn btn--sm">市场研究 (12)</NuxtLink>
          <NuxtLink to="/articles/brand/" class="btn btn--sm">品牌研究 (10)</NuxtLink>
          <NuxtLink to="/articles/lab/" class="btn btn--sm">连接实验室 (20)</NuxtLink>
          <NuxtLink to="/articles/world/" class="btn btn--sm">开放互联网 (18)</NuxtLink>
        </div>
      </div>

      <div class="grid-3">
        <article v-for="(r, idx) in featuredReports" :key="r.slug" class="lab-panel lab-card-interactive motion-reveal report-card">
          <div style="display: flex; justify-content: space-between; gap: 6px; align-items: center;">
            <span class="mono badge">{{ idx + 1 }}</span>
            <span class="badge">{{ r.section }}</span>
          </div>
          <h3 style="margin-top: 8px;">
            <NuxtLink :to="`/market/reports/${r.slug}/`">{{ r.title }}</NuxtLink>
          </h3>
          <p class="muted" style="margin-bottom: 10px;">{{ r.summary }}</p>
          <NuxtLink :to="`/market/reports/${r.slug}/`" class="btn btn--sm">阅读完整正文 →</NuxtLink>
        </article>
      </div>
    </section>

    <div class="ruler-bar" aria-hidden="true">
      <span>代理协议拓扑流向</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 7. 线路动态拓扑图 -->
    <ProtocolTopologyDiagram />

    <div class="ruler-bar" aria-hidden="true">
      <span>多端客户端配置矩阵</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 8. 客户端选择器 -->
    <ClientSelectorPanel />

    <div class="ruler-bar" aria-hidden="true">
      <span>开放互联网目录与常见问题</span>
      <span class="ruler-ticks" />
    </div>

    <!-- 9. 全球资源 & FAQ 双栏精要 -->
    <div class="grid-2">
      <section class="lab-panel" aria-labelledby="world-heading">
        <div class="lab-panel__header">
          <h2 id="world-heading" style="margin: 0;">开放互联网与 AI 政策目录</h2>
          <NuxtLink to="/world/ai/" class="btn btn--sm">进入目录 →</NuxtLink>
        </div>
        <ul class="home-compact-list">
          <li v-for="w in worldHighlights" :key="w.id">
            <NuxtLink :to="`/world/${w.category}/`">
              <strong>{{ w.name }}</strong>
              <span class="muted"> — {{ w.freeTierSummary }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section class="lab-panel" aria-labelledby="home-faq-heading">
        <div class="lab-panel__header">
          <h2 id="home-faq-heading" style="margin: 0;">高频科普与排障 FAQ (189 问)</h2>
          <NuxtLink to="/lab/questions/basics/" class="btn btn--sm">全部问答 →</NuxtLink>
        </div>
        <ul class="home-compact-list">
          <li v-for="q in homeFaqs" :key="q.id">
            <NuxtLink :to="`/lab/questions/basics/#${q.id}`">
              <strong>{{ q.question }}</strong>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.hero-stage {
  border-radius: var(--radius-lg);
  padding: clamp(20px, 3vw, 34px);
  background:
    radial-gradient(circle at 88% 18%, rgba(216, 244, 81, 0.16), transparent 42%),
    linear-gradient(135deg, #0b2d27 0%, #103D35 55%, #164f45 100%);
  color: var(--rl-mist);
  border: 1px solid var(--rl-pine-deep);
  box-shadow: 0 22px 44px -22px rgba(16, 61, 53, 0.5);
}

.hero-stage__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: center;
}

@media (min-width: 900px) {
  .hero-stage__grid {
    grid-template-columns: minmax(0, 1.7fr) minmax(260px, 1fr);
  }
}

.hero-stage__pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.hero-stage__h1 {
  color: var(--rl-mist);
  font-size: clamp(1.55rem, 3vw, 2.25rem);
  margin-bottom: 10px;
}

.hero-stage__lead {
  color: var(--rl-mint-gray);
  max-inline-size: 68ch;
  margin-bottom: 18px;
}

.hero-stage__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hero-stage__telemetry {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.telemetry-row {
  padding: 12px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(221, 231, 223, 0.22);
  background: rgba(11, 45, 39, 0.68);
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.78rem;
  color: var(--rl-mint-gray);
}

.telemetry-val {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--rl-lemon);
}

.section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.pillar-card {
  display: flex;
  flex-direction: column;
  border-top: 3px solid var(--rl-pine-deep);
}

.pillar-card__links {
  margin-top: auto;
  padding-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sponsored-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 4px solid var(--rl-pine-deep);
}

.sponsored-card--lead {
  border-top-color: var(--rl-lemon);
  box-shadow: 0 0 0 1px var(--rl-pine-deep);
}

.sponsored-card__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.sponsored-card__id {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sponsored-card__metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 10px;
  background: var(--rl-surface-alt);
  border-radius: var(--radius-sm);
  font-size: 0.8125rem;
}

.sponsored-card__metrics > div {
  display: flex;
  flex-direction: column;
}

.sponsored-card__note {
  font-size: 0.8125rem;
  color: var(--rl-ink-muted);
  margin: 0;
}

.jly-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.jly-pills a {
  text-decoration: none;
}

.sponsored-card__actions {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--rl-mint-gray);
}

.report-card {
  display: flex;
  flex-direction: column;
}

.report-card a.btn {
  margin-top: auto;
  align-self: flex-start;
}

.home-compact-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
}

.home-compact-list a {
  display: block;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--rl-mint-gray);
  background: var(--rl-mist);
  text-decoration: none;
}

.home-compact-list a:hover {
  border-color: var(--rl-pine-deep);
  background: var(--rl-surface-alt);
}
</style>

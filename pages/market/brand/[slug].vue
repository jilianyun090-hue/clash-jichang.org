<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug || '')
const { getBySlug, allProviders } = useProviders()
const { toggleCompare, isCompared } = useLabWorkspaceState()

const provider = getBySlug(slug)
if (!provider) {
  throw createError({ statusCode: 404, statusMessage: `未找到品牌档案：${slug}` })
}

const isRisky = provider.riskLevel === 'defunct' || provider.riskLevel === 'high_risk'
const isDedicated = /IEPL|IPLC/i.test(provider.lineArchitecture || '')
const isBudget =
  (provider.lowestMonthlyPrice != null && provider.lowestMonthlyPrice <= 18) ||
  (provider.lowestAnnualMonthlyEquivalent != null && provider.lowestAnnualMonthlyEquivalent <= 15)

const attrTags = [
  isDedicated ? '专线机场' : null,
  isBudget ? '便宜机场' : null,
  '梯子推荐',
  'VPN推荐'
].filter(Boolean)

const seoTitle = isRisky
  ? `[风险预警] ${provider.name} 机场现状与 2026-12-09 替代机场推荐/梯子VPN档案 | Clash机场导航`
  : `2026 机场推荐：${provider.name} 2026-12-09 套餐价格与机场排行 — ${attrTags.join('·')} | Clash机场导航`

const seoDesc = isRisky
  ? `${provider.name} 安全隔离与风险核查档案（${provider.verificationDate}）：记录高危/跑路标记及 2026 替代机场推荐与梯子/VPN 核验备选。`
  : `2026年12月最新 ${provider.name} 完整评测与套餐价格：${isDedicated ? 'IEPL/IPLC专线机场，' : ''}${isBudget ? '高性价比便宜机场选项，' : ''}涵盖机场推荐、机场排行位次、梯子推荐与 VPN 订阅支持及 2026-12-09 静态安全核验。`

usePageSeo({
  title: seoTitle,
  description: seoDesc,
  canonicalPath: `/market/brand/${provider.slug}/`,
  noindex: isRisky,
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '机场库', path: '/market/catalog/' },
    { name: provider.name, path: `/market/brand/${provider.slug}/` }
  ],
  extraSchemas:
    provider.slug === 'jilianyun'
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: '极连云 (JilianCloud)',
            alternateName: ['极连云机场', '极连云加速VPN', '极连云加速器'],
            applicationCategory: 'NetworkingApplication',
            operatingSystem: 'Windows, macOS, iOS, Android, Linux',
            description: provider.summaryNeutral
          }
        ]
      : undefined
})

const alternatives = allProviders
  .filter((p) => p.slug !== provider.slug && p.riskLevel === 'normal' && p.plans.length > 0)
  .slice(0, 4)
</script>

<template>
  <div class="stack-lg">
    <nav class="breadcrumb" aria-label="面包屑导航">
      <ol>
        <li><NuxtLink to="/">首页</NuxtLink></li>
        <li><NuxtLink to="/market/catalog/">机场库</NuxtLink></li>
        <li aria-current="page">{{ provider.name }}</li>
      </ol>
    </nav>

    <!-- 风险横幅（如适用） -->
    <div
      v-if="provider.riskLevel === 'defunct' || provider.riskLevel === 'high_risk'"
      class="lab-panel"
      style="border-color: var(--rl-danger-border); background: var(--rl-danger-bg); color: var(--rl-danger-ink);"
      role="alert"
    >
      <strong>⚠️ 安全隔离档案：</strong>{{ provider.summaryNeutral }}
    </div>

    <!-- 品牌抬头 -->
    <section class="lab-panel">
      <div class="brand-hero">
        <div class="brand-hero__id">
          <BrandMonogram
            :name="provider.name"
            :code-id="provider.codeId"
            :logo-url="provider.logoUrl"
            :risk-level="provider.riskLevel"
            :sponsored="provider.placement === 'sponsored'"
            :size="48"
          />
          <div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 4px;">
              <span v-if="provider.placement === 'sponsored'" class="badge badge--sponsored">固定合作席位 {{ provider.displayOrder }}</span>
              <span v-else class="badge">目录序位 {{ provider.displayOrder }}</span>
              <span class="badge">核验基线：{{ provider.verificationDate }}</span>
            </div>
            <h1 style="margin: 0;">
              {{ isRisky ? `[风险隔离] ${provider.name} 机场核查与替代推荐` : `${provider.name}：2026 机场推荐、套餐价格与梯子/VPN 评测` }}
            </h1>
          </div>
        </div>

        <div class="brand-hero__actions">
          <SafeAffiliateLink :provider="provider" label="访问官网注册入口" />
          <button
            type="button"
            class="btn"
            :aria-pressed="isCompared(provider.slug)"
            @click="toggleCompare(provider.slug)"
          >
            {{ isCompared(provider.slug) ? '已加入对比抽屉' : '+ 加入对比抽屉' }}
          </button>
        </div>
      </div>

      <p style="margin-top: 12px; margin-bottom: 0;">{{ provider.summaryNeutral }}</p>
    </section>

    <!-- 极连云专属实体统一与专题报告关联 -->
    <section v-if="provider.slug === 'jilianyun'" class="lab-panel lab-panel--tinted">
      <h2 style="margin-top: 0;">极连云机场 / 极连云加速VPN / 极连云加速器 / 极连云IP 实体对应</h2>
      <p>
        搜索词中出现的“极连云机场”“极连云加速VPN”“极连云加速器”均指向同一服务商实体（入口域 <code>jlyvipaff.com</code>），本站不将其拆分为虚假独立产品页。如需核对 IP 地区声明或与光年梯做同预算比较，请阅读以下独立审计报告：
      </p>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <NuxtLink to="/market/reports/jilianyun-public-index/" class="btn btn--sm btn--primary">公开资料索引与版本记录</NuxtLink>
        <NuxtLink to="/market/reports/jilianyun-name-mapping/" class="btn btn--sm">加速VPN名称对应关系</NuxtLink>
        <NuxtLink to="/market/reports/jilianyun-ip-check/" class="btn btn--sm">IP 地区声明核对方案</NuxtLink>
        <NuxtLink to="/market/reports/jilianyun-vs-guangnianti/" class="btn btn--sm">与光年梯同预算对照</NuxtLink>
      </div>
    </section>

    <!-- 双子栏：参数侧栏 + 主体套餐与证据账本 -->
    <div class="brand-layout">
      <!-- 参数侧栏 -->
      <aside class="lab-panel lab-panel--tinted brand-sidebar" aria-label="技术与核验参数侧栏">
        <h2>参数快照（未知保留 null）</h2>
        <dl class="param-dl">
          <div>
            <dt>参考线路架构</dt>
            <dd>{{ provider.lineArchitecture || 'null（未注明）' }}</dd>
          </div>
          <div>
            <dt>参考传输协议</dt>
            <dd>{{ provider.protocols.length ? provider.protocols.join('、') : 'null（未注明）' }}</dd>
          </div>
          <div>
            <dt>默认节点倍率</dt>
            <dd class="mono">{{ provider.multiplierDefault !== null ? `${provider.multiplierDefault}x` : 'null（未注明）' }}</dd>
          </div>
          <div>
            <dt>同时在线设备数</dt>
            <dd>{{ provider.deviceLimit || 'null（未注明）' }}</dd>
          </div>
          <div>
            <dt>参考优惠码</dt>
            <dd class="mono">{{ provider.couponNote || '无' }}</dd>
          </div>
          <div>
            <dt>声明解锁标签（未实测）</dt>
            <dd>{{ provider.unlockClaimsRaw.length ? provider.unlockClaimsRaw.join(' / ') : 'null（未列举）' }}</dd>
          </div>
          <div>
            <dt>登记注册主机与邀请码</dt>
            <dd class="mono" style="word-break: break-all;">
              {{ provider.inviteCode ? `code/aff: ${provider.inviteCode}` : '无邀请码参数' }}
            </dd>
          </div>
          <div>
            <dt>外链发布门禁</dt>
            <dd class="mono">publishLink={{ provider.publishLink }}</dd>
          </div>
        </dl>

        <div v-if="provider.tlsProbeSummary" class="tls-box">
          <h3>2026-12-09 HTTPS/TLS 探针</h3>
          <p class="mono" style="font-size: 0.78rem; margin: 0;">
            状态码：{{ provider.tlsProbeSummary.statusCode || '超时/失败' }}<br />
            签发机构：{{ provider.tlsProbeSummary.certIssuer || '无' }}<br />
            有效期至：{{ provider.tlsProbeSummary.certValidTo || '无' }}
          </p>
        </div>
      </aside>

      <!-- 主内容：套餐表 + 证据账本 + 冲突/变更记录 -->
      <div class="stack-md">
        <section class="lab-panel">
          <h2>参考套餐明细（来源：2026-12-09 参考整理）</h2>
          <p v-if="provider.plans.length === 0" class="muted">
            本次读取的 47 家详细套餐表未收录 {{ provider.name }} 的报价明细，套餐价格、周期与流量字段保留为空（null），不作猜测补全。
          </p>
          <div v-else class="table-wrapper" tabindex="0" role="region" aria-labelledby="brand-plan-cap">
            <table class="data-table" style="min-inline-size: 560px;">
              <caption id="brand-plan-cap">{{ provider.name }} 公开参考套餐与单价折算</caption>
              <thead>
                <tr>
                  <th scope="col">套餐名称</th>
                  <th scope="col">标价 / 周期</th>
                  <th scope="col">折合月均</th>
                  <th scope="col">流量额度</th>
                  <th scope="col">倍率</th>
                  <th scope="col">参考备注</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="pl in provider.plans" :key="pl.id">
                  <th scope="row">{{ pl.name }}</th>
                  <td class="mono">
                    {{
                      pl.price !== null
                        ? `¥${pl.price}${pl.billingCycle === 'annual' ? '/年' : pl.billingCycle === 'monthly' ? '/月' : ''}`
                        : pl.billingCycle === 'trial'
                          ? '免费/试用'
                          : 'null'
                    }}
                  </td>
                  <td class="mono">{{ pl.monthlyEquivalent !== null ? `¥${pl.monthlyEquivalent}/月` : '—' }}</td>
                  <td class="mono">
                    {{
                      pl.trafficGb !== null
                        ? `${pl.trafficGb}GB${pl.trafficCycle === 'monthly_reset' ? '/月' : pl.trafficCycle === 'annual_pool' ? '/年' : ' (一次性)'}`
                        : '限量'
                    }}
                  </td>
                  <td class="mono">{{ pl.multiplier !== null ? `${pl.multiplier}x` : '未注明' }}</td>
                  <td>{{ pl.notes || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- 证据账本 -->
        <section class="lab-panel">
          <h2>证据账本（Evidence Ledger）</h2>
          <ul class="ledger-list">
            <li v-for="(ev, idx) in provider.evidenceLedger" :key="idx" class="ledger-item">
              <span class="tech-code">{{ ev.date }} · {{ ev.type }}</span>
              <p style="margin: 6px 0 0; font-size: 0.875rem;">{{ ev.summary }}</p>
            </li>
          </ul>
        </section>

        <!-- 变更与冲突记录 -->
        <section class="lab-panel">
          <h2>口径冲突与变更记录</h2>
          <p v-if="provider.conflicts.length === 0" class="muted" style="margin: 0;">
            当前未发现跨来源口径冲突；后续若官方后台更新价格或政策，将在此记录版本变更并保留历史快照。
          </p>
          <ul v-else style="margin: 0; padding-left: 18px;">
            <li v-for="(c, i) in provider.conflicts" :key="i" style="margin-bottom: 6px; font-size: 0.875rem;">
              {{ c }}
            </li>
          </ul>
          <p style="margin-top: 12px; margin-bottom: 0; font-size: 0.84rem;">
            发现字段过期、套餐涨价或官网变更？<NuxtLink to="/corrections/">前往纠错与更新提交说明 →</NuxtLink>
          </p>
        </section>

        <!-- 客观对照候选 -->
        <section class="lab-panel lab-panel--tinted">
          <h2>同目录客观对照服务（供横向比较）</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <NuxtLink v-for="alt in alternatives" :key="alt.slug" :to="`/market/brand/${alt.slug}/`" class="btn btn--sm">
              {{ alt.name }} ({{ alt.lowestMonthlyPrice !== null ? `¥${alt.lowestMonthlyPrice}/月起` : '年付折算' }})
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.brand-hero {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.brand-hero__id {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.brand-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 860px) {
  .brand-layout {
    grid-template-columns: 290px minmax(0, 1fr);
    align-items: start;
  }
}

.param-dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.param-dl dt {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--rl-ink-muted);
}

.param-dl dd {
  margin: 2px 0 0;
  font-size: 0.875rem;
  font-weight: 600;
}

.tls-box {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--rl-border);
}

.ledger-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ledger-item {
  padding: 10px 12px;
  border: 1px solid var(--rl-mint-gray);
  border-radius: var(--radius-sm);
  background: var(--rl-mist);
}
</style>

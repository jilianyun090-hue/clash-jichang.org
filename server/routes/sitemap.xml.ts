import { defineEventHandler, getRequestURL } from 'h3'
import providers from '~/data/providers.json'
import { FIT_INTENTS } from '~/data/fit-intents'
import { CLIENT_PROFILES } from '~/data/clients'
import { NETWORK_TOPICS } from '~/data/network-topics'
import questionsData from '~/data/questions.json'
import { loadAllReports } from '~/server/utils/reports'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const reqUrl = getRequestURL(event)
  const baseUrl = (config.public.siteUrl || `${reqUrl.protocol}//${reqUrl.host}`).replace(/\/+$/, '')

  const urls: { loc: string; lastmod: string; priority: string }[] = [
    { loc: '/', lastmod: '2026-12-09', priority: '1.0' },
    { loc: '/market/', lastmod: '2026-12-09', priority: '0.9' },
    { loc: '/market/catalog/', lastmod: '2026-12-09', priority: '0.8' },
    { loc: '/market/plans/', lastmod: '2026-12-09', priority: '0.8' },
    { loc: '/market/offers/', lastmod: '2026-12-09', priority: '0.7' },
    { loc: '/articles/', lastmod: '2026-12-09', priority: '0.9' },
    { loc: '/articles/market/', lastmod: '2026-12-09', priority: '0.85' },
    { loc: '/articles/brand/', lastmod: '2026-12-09', priority: '0.85' },
    { loc: '/articles/lab/', lastmod: '2026-12-09', priority: '0.85' },
    { loc: '/articles/world/', lastmod: '2026-12-09', priority: '0.85' },
    { loc: '/guide/cross-border/', lastmod: '2026-12-09', priority: '0.9' },
    { loc: '/guide/proxy-science/', lastmod: '2026-12-09', priority: '0.9' },
    { loc: '/guide/accelerator-hub/', lastmod: '2026-12-09', priority: '0.9' },
    { loc: '/lab/diagnose/', lastmod: '2026-12-09', priority: '0.8' },
    { loc: '/world/ai/', lastmod: '2026-12-09', priority: '0.8' },
    { loc: '/world/sites/', lastmod: '2026-12-09', priority: '0.7' },
    { loc: '/world/apps/', lastmod: '2026-12-09', priority: '0.7' },
    { loc: '/world/media/', lastmod: '2026-12-09', priority: '0.7' },
    { loc: '/world/tools/', lastmod: '2026-12-09', priority: '0.7' },
    { loc: '/editorial-policy/', lastmod: '2026-12-09', priority: '0.5' },
    { loc: '/disclosure/', lastmod: '2026-12-09', priority: '0.5' },
    { loc: '/methodology/', lastmod: '2026-12-09', priority: '0.5' },
    { loc: '/corrections/', lastmod: '2026-12-09', priority: '0.5' },
    { loc: '/privacy/', lastmod: '2026-12-09', priority: '0.4' },
    { loc: '/about/', lastmod: '2026-12-09', priority: '0.5' }
  ]

  for (const intent of FIT_INTENTS) {
    urls.push({ loc: `/market/fit/${intent.slug}/`, lastmod: '2026-12-09', priority: '0.85' })
  }
  for (const rpt of loadAllReports()) {
    if (rpt.noindex) continue
    urls.push({ loc: `/market/reports/${rpt.slug}/`, lastmod: rpt.reviewedAt, priority: '0.8' })
  }
  for (const p of providers as { slug: string; riskLevel: string }[]) {
    urls.push({
      loc: `/market/brand/${p.slug}/`,
      lastmod: '2026-12-09',
      priority: p.riskLevel === 'normal' ? '0.75' : '0.4'
    })
  }
  for (const cli of CLIENT_PROFILES) {
    urls.push({ loc: `/lab/clients/${cli.slug}/`, lastmod: '2026-12-09', priority: '0.75' })
  }
  for (const net of NETWORK_TOPICS) {
    urls.push({ loc: `/lab/network/${net.slug}/`, lastmod: '2026-12-09', priority: '0.75' })
  }
  for (const topicSlug of Object.keys(questionsData.topics)) {
    urls.push({ loc: `/lab/questions/${topicSlug}/`, lastmod: '2026-12-09', priority: '0.75' })
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url><loc>${baseUrl}${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`
    ),
    '</urlset>'
  ].join('\n')

  event.node.res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  return xml
})

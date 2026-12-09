import providers from './data/providers.json'
import { FIT_INTENTS } from './data/fit-intents'
import { CLIENT_PROFILES } from './data/clients'
import { NETWORK_TOPICS } from './data/network-topics'
import questionsData from './data/questions.json'
import fs from 'node:fs'
import path from 'node:path'

function getPrerenderRoutes() {
  const routes: string[] = [
    '/',
    '/market/',
    '/market/catalog/',
    '/market/plans/',
    '/market/offers/',
    '/articles/',
    '/articles/market/',
    '/articles/brand/',
    '/articles/lab/',
    '/articles/world/',
    '/guide/cross-border/',
    '/guide/proxy-science/',
    '/guide/accelerator-hub/',
    '/lab/diagnose/',
    '/world/ai/',
    '/world/sites/',
    '/world/apps/',
    '/world/media/',
    '/world/tools/',
    '/editorial-policy/',
    '/disclosure/',
    '/methodology/',
    '/corrections/',
    '/privacy/',
    '/about/',
    '/404.html',
    '/sitemap.xml',
    '/rss.xml',
    '/robots.txt'
  ]

  for (const intent of FIT_INTENTS) routes.push(`/market/fit/${intent.slug}/`)
  for (const p of providers as { slug: string }[]) routes.push(`/market/brand/${p.slug}/`)
  for (const cli of CLIENT_PROFILES) routes.push(`/lab/clients/${cli.slug}/`)
  for (const net of NETWORK_TOPICS) routes.push(`/lab/network/${net.slug}/`)
  for (const topic of Object.keys(questionsData.topics)) routes.push(`/lab/questions/${topic}/`)

  const reportsDir = path.resolve(process.cwd(), 'content/reports')
  if (fs.existsSync(reportsDir)) {
    for (const f of fs.readdirSync(reportsDir)) {
      if (f.endsWith('.md')) {
        routes.push(`/market/reports/${f.replace(/\.md$/, '')}/`)
      }
    }
  }
  return routes
}

export default defineNuxtConfig({
  compatibilityDate: '2025-02-01',
  devtools: { enabled: false },
  ssr: true,
  css: ['~/assets/css/tokens.css', '~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://clash-jichang.org',
      indexNowKey: process.env.NUXT_PUBLIC_INDEXNOW_KEY || '',
      bingVerification: process.env.NUXT_PUBLIC_BING_VERIFICATION || ''
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'alternate', type: 'application/rss+xml', title: 'Clash机场导航 (clash-jichang.org) 研究与评测 RSS', href: '/rss.xml' }
      ]
    }
  },
  routeRules: {
    '/**': { prerender: true }
  },
  nitro: {
    prerender: {
      crawlLinks: false,
      routes: getPrerenderRoutes()
    }
  }
})

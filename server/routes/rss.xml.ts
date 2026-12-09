import { defineEventHandler, getRequestURL } from 'h3'
import { loadAllReports } from '~/server/utils/reports'

function escapeXml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const reqUrl = getRequestURL(event)
  const baseUrl = (config.public.siteUrl || `${reqUrl.protocol}//${reqUrl.host}`).replace(/\/+$/, '')
  const reports = loadAllReports().filter((r) => !r.noindex)

  const items = reports
    .map((r) => {
      const link = `${baseUrl}/market/reports/${r.slug}/`
      return [
        '    <item>',
        `      <title>${escapeXml(r.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${new Date(r.publishedAt).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(r.summary)}</description>`,
        `      <category>${escapeXml(r.section)}</category>`,
        '    </item>'
      ].join('\n')
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Clash机场导航 (clash-jichang.org) — 2026 机场排行、机场推荐与深度研究</title>
    <link>${escapeXml(baseUrl)}/</link>
    <description>Clash机场导航 (clash-jichang.org) 2026 机场排行、梯子推荐、专线机场、便宜机场、VPN 推荐及协议实验报告</description>
    <language>zh-CN</language>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`

  event.node.res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  return xml
})

import { defineEventHandler, getRequestURL } from 'h3'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const reqUrl = getRequestURL(event)
  const baseUrl = (config.public.siteUrl || `${reqUrl.protocol}//${reqUrl.host}`).replace(/\/+$/, '')

  event.node.res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  return `User-agent: *
Allow: /
Disallow: /*?*

Sitemap: ${baseUrl}/sitemap.xml
`
})

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface PageSeoOptions {
  title: string
  description: string
  canonicalPath: string
  breadcrumbs?: BreadcrumbItem[]
  noindex?: boolean
  extraSchemas?: Record<string, unknown>[]
}

export function usePageSeo(options: PageSeoOptions) {
  const config = useRuntimeConfig()
  const baseUrl = (config.public.siteUrl || 'https://clash-jichang.org').replace(/\/+$/, '')
  const cleanPath = options.canonicalPath.startsWith('/') ? options.canonicalPath : `/${options.canonicalPath}`
  const canonicalUrl = `${baseUrl}${cleanPath}`

  const meta: Record<string, string>[] = [
    { name: 'description', content: options.description },
    { property: 'og:title', content: options.title },
    { property: 'og:description', content: options.description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Clash机场导航 (clash-jichang.org)' }
  ]

  if (options.noindex) {
    meta.push({ name: 'robots', content: 'noindex, nofollow' })
  }
  if (config.public.bingVerification) {
    meta.push({ name: 'msvalidate.01', content: String(config.public.bingVerification) })
  }

  const schemas: Record<string, unknown>[] = []

  if (options.breadcrumbs && options.breadcrumbs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: options.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: `${baseUrl}${b.path}`
      }))
    })
  }

  if (options.extraSchemas) {
    schemas.push(...options.extraSchemas)
  }

  useHead({
    title: options.title,
    meta,
    link: [{ rel: 'canonical', href: canonicalUrl }],
    script: schemas.map((schema, idx) => ({
      key: `ld-json-${idx}`,
      type: 'application/ld+json',
      innerHTML: JSON.stringify(schema)
    }))
  })
}

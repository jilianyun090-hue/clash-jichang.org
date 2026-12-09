import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'

export interface ReportFrontmatter {
  slug: string
  codeId: string
  title: string
  section: '市场研究' | '品牌研究' | '连接实验室' | '开放互联网'
  publishedAt: string
  reviewedAt: string
  author: string
  status: 'published' | 'draft'
  noindex?: boolean
  summary: string
  researchQuestion: string
  sampleScope: string
  environment: string
  limitations: string
  sources: { label: string; url: string }[]
  relatedRoutes: { label: string; to: string }[]
}

export interface ParsedReport extends ReportFrontmatter {
  html: string
  charCount: number
  headings: { id: string; text: string; depth: number }[]
}

let cachedReports: ParsedReport[] | null = null

function formatDateStr(val: unknown): string {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10)
  }
  const s = String(val || '2026-12-09').trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
  const parsed = new Date(s)
  return Number.isNaN(parsed.getTime()) ? s : parsed.toISOString().slice(0, 10)
}

export function loadAllReports(forceReload = false): ParsedReport[] {
  if (cachedReports && !forceReload) return cachedReports

  const dir = path.resolve(process.cwd(), 'content/reports')
  if (!fs.existsSync(dir)) return []

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
  const list: ParsedReport[] = []

  for (const file of files) {
    const raw = fs.readFileSync(path.join(dir, file), 'utf-8')
    const { data, content } = matter(raw)
    const fm = data as ReportFrontmatter
    if (fm.status !== 'published') continue

    const headings: { id: string; text: string; depth: number }[] = []
    const renderer = new marked.Renderer()
    renderer.heading = ({ tokens, depth }) => {
      const text = tokens.map((t) => ('text' in t ? t.text : '')).join('').trim() || 'section'
      const id = `sec-${headings.length + 1}`
      headings.push({ id, text, depth })
      return `<h${depth} id="${id}">${text}</h${depth}>\n`
    }

    const html = marked.parse(content, { renderer, async: false }) as string
    const charCount = content.replace(/\s+/g, '').length
    list.push({
      ...fm,
      noindex: Boolean(fm.noindex),
      publishedAt: formatDateStr(fm.publishedAt),
      reviewedAt: formatDateStr(fm.reviewedAt),
      charCount,
      html,
      headings
    })
  }

  cachedReports = list.sort((a, b) => a.codeId.localeCompare(b.codeId))
  return cachedReports
}

export function getReportBySlug(slug: string): ParsedReport | null {
  return loadAllReports().find((r) => r.slug === slug) || null
}

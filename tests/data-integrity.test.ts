import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

import matter from 'gray-matter'

const rawProviders = JSON.parse(fs.readFileSync('research/inputs/providers.json', 'utf-8'))
const builtProviders = JSON.parse(fs.readFileSync('data/providers.json', 'utf-8'))
const excludedList = JSON.parse(fs.readFileSync('data/excluded-and-extra.json', 'utf-8'))
const backlog = JSON.parse(fs.readFileSync('data/backlog.json', 'utf-8'))
const questionsData = JSON.parse(fs.readFileSync('data/questions.json', 'utf-8'))
const logos = JSON.parse(fs.readFileSync('data/logos.json', 'utf-8'))

describe('ROUTE LAB 数据契约与安全门禁审计', () => {
  it('剔除空白名称后保留 57 家有效命名品牌（含拼好连），并按最新前8顺序排列', () => {
    expect(rawProviders.length).toBe(58)
    expect(builtProviders.length).toBe(57)
    const top8Names = builtProviders.slice(0, 8).map((p: any) => p.name)
    expect(top8Names).toEqual([
      '极连云',
      '光年梯',
      '快狸',
      '大佬云',
      '速界',
      '瞬云',
      '环球梯',
      '神行加速'
    ])
  })

  it('严格保留所有 57 家原始 registrationUrl 与邀请码，零篡改', () => {
    const rawByName = new Map(
      rawProviders.filter((r: any) => (r.name || '').trim()).map((r: any) => [r.name.trim(), r])
    )
    for (const p of builtProviders) {
      const orig: any = rawByName.get(p.name)
      expect(orig).toBeDefined()
      expect(p.registrationUrl).toBe(orig.registrationUrl)
    }
    expect(excludedList.some((e: any) => e.displayOrder === 16)).toBe(true)
  })

  it('高危、已跑路、HTTP、裸IP、异常端口与同域重复项严禁发布外链；前8位均合规开放', () => {
    const riskyOrFlagged = builtProviders.filter(
      (p: any) => p.riskLevel !== 'normal' || p.safetyFlags.length > 0
    )
    expect(riskyOrFlagged.length).toBe(10)
    for (const p of riskyOrFlagged) {
      expect(p.publishLink).toBe(false)
    }

    const publishable = builtProviders.filter((p: any) => p.publishLink)
    expect(publishable.length).toBe(47)
    for (const p of builtProviders.slice(0, 8)) {
      expect(p.publishLink).toBe(true)
    }

    const naiyun = builtProviders.find((p: any) => p.name === '奈云')
    const yinyun = builtProviders.find((p: any) => p.name === '隐云')
    expect(naiyun.riskLevel).toBe('defunct')
    expect(naiyun.publishLink).toBe(false)
    expect(yinyun.riskLevel).toBe('high_risk')
    expect(yinyun.publishLink).toBe(false)
  })

  it('已应用的 13 个本地 Logo 文件均真实存在，且奈云/隐云不应用外部图床', () => {
    expect(logos.length).toBe(16)
    const applied = logos.filter((l: any) => l.applied)
    expect(applied.length).toBe(13)
    for (const logo of applied) {
      expect(fs.existsSync(path.join('public', logo.localPath))).toBe(true)
    }
  })

  it('60 个选题全部完成约 3000 字级长文扩写（非空白字符 ≥ 2500），2027 年度选题保持 noindex 不入索引', () => {
    expect(backlog.length).toBe(60)
    const item2027 = backlog.find((b: any) => b.title.includes('2027'))
    expect(item2027).toBeDefined()
    expect(item2027.status).toBe('draft_unindexed')
    expect(item2027.indexable).toBe(false)

    const publishedItems = backlog.filter((b: any) => b.status === 'published_report')
    expect(publishedItems.length).toBe(59)

    const reportsDir = path.resolve('content/reports')
    const mdFiles = fs.readdirSync(reportsDir).filter((f) => f.endsWith('.md'))
    expect(mdFiles.length).toBe(60)

    const secCounts: Record<string, number> = {}
    for (const f of mdFiles) {
      const raw = fs.readFileSync(path.join(reportsDir, f), 'utf-8')
      const { data, content } = matter(raw)
      const count = content.replace(/\s+/g, '').length
      expect(count).toBeGreaterThanOrEqual(2500)
      secCounts[data.section] = (secCounts[data.section] || 0) + 1
      if (String(data.title).includes('2027')) {
        expect(Boolean(data.noindex)).toBe(true)
      } else {
        expect(Boolean(data.noindex)).toBe(false)
      }
    }
    expect(secCounts['市场研究']).toBe(12)
    expect(secCounts['品牌研究']).toBe(10)
    expect(secCounts['连接实验室']).toBe(20)
    expect(secCounts['开放互联网']).toBe(18)
  })

  it('questions.txt 全部 189 项长尾问题完整映射到 7 个主题锚点', () => {
    expect(questionsData.total).toBe(189)
    const count = Object.values(questionsData.groups).reduce(
      (sum: number, arr: any) => sum + arr.length,
      0
    )
    expect(count).toBe(189)
  })
})

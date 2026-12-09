import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { chromium } from 'playwright'

const PUBLIC_DIR = path.resolve('.output/public')
const SCREENSHOT_DIR = path.resolve('research/audits/screenshots')
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml'
}

function startStaticServer(port = 4173) {
  const server = http.createServer((req, res) => {
    const cleanPath = (req.url || '/').split('?')[0]
    let target = path.join(PUBLIC_DIR, cleanPath)
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, 'index.html')
    } else if (!fs.existsSync(target) && fs.existsSync(`${target}.html`)) {
      target = `${target}.html`
    }

    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      const notFoundPage = path.join(PUBLIC_DIR, '404.html')
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(fs.existsSync(notFoundPage) ? fs.readFileSync(notFoundPage) : '404 Not Found')
      return
    }

    const ext = path.extname(target)
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    fs.createReadStream(target).pipe(res)
  })

  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`)
}

function runStaticHtmlChecks() {
  const requiredRoutes = [
    'index.html',
    '404.html',
    'sitemap.xml',
    'rss.xml',
    'robots.txt',
    'market/index.html',
    'market/catalog/index.html',
    'market/plans/index.html',
    'market/offers/index.html',
    'articles/index.html',
    'articles/market/index.html',
    'articles/brand/index.html',
    'articles/lab/index.html',
    'articles/world/index.html',
    'guide/cross-border/index.html',
    'guide/proxy-science/index.html',
    'guide/accelerator-hub/index.html',
    'market/brand/jilianyun/index.html',
    'market/brand/guangnianti/index.html',
    'market/brand/dalaoyun/index.html',
    'market/brand/pinhaolian/index.html',
    'market/brand/naiyun/index.html',
    'market/brand/langwang/index.html',
    'market/fit/cheap/index.html',
    'market/fit/dedicated/index.html',
    'market/fit/clash/index.html',
    'market/reports/sample-bias-audit/index.html',
    'market/reports/airport-index-2027-framework/index.html',
    'market/reports/jilianyun-tos-refund-renewal/index.html',
    'market/reports/tcp-handshake-proxy-setup/index.html',
    'market/reports/ai-tools-free-vs-paid-limits/index.html',
    'lab/clients/clash-verge/index.html',
    'lab/network/iplc-iepl/index.html',
    'lab/diagnose/index.html',
    'lab/questions/basics/index.html',
    'world/ai/index.html',
    'editorial-policy/index.html',
    'disclosure/index.html',
    'methodology/index.html',
    'corrections/index.html',
    'privacy/index.html',
    'about/index.html'
  ]

  for (const rel of requiredRoutes) {
    const full = path.join(PUBLIC_DIR, rel)
    assert(fs.existsSync(full), `Missing prerendered artifact: ${rel}`)
  }

  // Check HTML SEO, no-JS readability, canonical, and security link attributes
  const htmlChecks = [
    'index.html',
    'market/index.html',
    'articles/index.html',
    'articles/market/index.html',
    'articles/brand/index.html',
    'articles/lab/index.html',
    'articles/world/index.html',
    'market/brand/jilianyun/index.html',
    'market/brand/naiyun/index.html',
    'market/fit/cheap/index.html',
    'lab/questions/basics/index.html',
    'world/ai/index.html'
  ]

  for (const rel of htmlChecks) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, rel), 'utf-8')
    assert(/<title>[^<]+<\/title>/.test(html), `${rel}: missing <title>`)
    assert(/<h1[^>]*>/.test(html), `${rel}: missing <h1>`)
    assert(/<meta[^>]+name="description"/.test(html), `${rel}: missing description`)
    assert(/<link[^>]+rel="canonical"[^>]+href="https:\/\/[^"?]+"/.test(html), `${rel}: invalid/missing canonical`)
    assert(/<main[^>]*>[\s\S]{300,}<\/main>/.test(html), `${rel}: main content unreadable without JS`)
    assert(/<nav[^>]+aria-label="研究索引导航"/.test(html), `${rel}: sidebar navigation missing in static HTML`)
    assert(html.includes('application/ld+json'), `${rel}: missing JSON-LD structured data`)
  }

  // Verify sponsored rel attributes on jilianyun & homepage
  const jlyHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'market/brand/jilianyun/index.html'), 'utf-8')
  assert(
    jlyHtml.includes('https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW') &&
      jlyHtml.includes('rel="sponsored noopener noreferrer"'),
    'jilianyun page must render intact registrationUrl with rel="sponsored noopener noreferrer"'
  )

  // Verify locked risky/flagged pages NEVER output clickable registration anchor
  for (const [slug, urlPart] of [
    ['naiyun', 'anyaff.cc'],
    ['yinyun', 'wkacc.xyz'],
    ['langwang', 'wavenetaff.com'],
    ['jinyun', '216.236.63.115']
  ]) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, `market/brand/${slug}/index.html`), 'utf-8')
    assert(!new RegExp(`<a[^>]+href="[^"]*${urlPart}`).test(html), `${slug} leaked clickable href!`)
    assert(html.includes('name="robots" content="noindex, nofollow"') || slug === 'langwang' || slug === 'jinyun', `${slug} check`)
  }

  // Verify sitemap excludes 2027 draft and query URLs inside <loc>
  const sitemap = fs.readFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), 'utf-8')
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  assert(locs.length > 100, `sitemap expected >100 locs, got ${locs.length}`)
  assert(!locs.some((u) => u.includes('2027')), 'sitemap must not include 2027 draft')
  assert(!locs.some((u) => u.includes('?')), 'sitemap must not include query parameters')
  assert(sitemap.includes('/market/brand/jilianyun/'), 'sitemap missing brand route')
  assert(sitemap.includes('/articles/market/'), 'sitemap missing articles section route')

  const html2027 = fs.readFileSync(
    path.join(PUBLIC_DIR, 'market/reports/airport-index-2027-framework/index.html'),
    'utf-8'
  )
  assert(
    html2027.includes('name="robots" content="noindex, nofollow"'),
    '2027 framework article must have noindex meta tag'
  )

  console.log('✓ Static HTML / SEO / No-JS / Security Gate checks passed.')
}

async function runBrowserChecks() {
  const server = await startStaticServer(4173)
  const executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const browser = await chromium.launch({
    executablePath: fs.existsSync(executablePath) ? executablePath : undefined,
    headless: true
  })

  try {
    // 1. Desktop 1280x800 checks
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    const consoleErrors = []
    page.on('pageerror', (err) => consoleErrors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
    const h1Text = await page.locator('h1').first().textContent()
    assert(h1Text?.includes('机场推荐'), `Unexpected H1: ${h1Text}`)

    // Test top navbar MegaMenu hover/click interaction
    const navTrigger = page.locator('button.cmd-trigger', { hasText: '外网加速与开放网' })
    await navTrigger.click()
    await page.locator('#mega-panel-accelerators').waitFor({ state: 'visible' })
    await page.waitForTimeout(200)
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-megamenu.png'), fullPage: false })
    await page.keyboard.press('Escape')
    await page.mouse.move(10, 10)
    await page.waitForTimeout(150)

    // Test zone 05 (60 篇深度专栏) mega panel
    const articlesNavTrigger = page.locator('button.cmd-trigger', { hasText: '60 篇深度专栏' })
    await articlesNavTrigger.click()
    await page.locator('#mega-panel-articles-hub').waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    await page.mouse.move(10, 10)
    await page.waitForTimeout(100)

    // Screenshot desktop home
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-home.png'), fullPage: false })

    // Test table sorting (wait for target th aria-sort update)
    const sortBtn = page.locator('button.table-sort-btn', { hasText: '最低单月付' })
    await sortBtn.click()
    const sortTh = sortBtn.locator('..')
    await page.waitForFunction(
      () => {
        const ths = [...document.querySelectorAll('th[aria-sort]')]
        return ths.some((el) => el.textContent?.includes('最低单月付'))
      },
      null,
      { timeout: 3000 }
    )
    const ariaSort = await sortTh.getAttribute('aria-sort')
    assert(ariaSort === 'ascending' || ariaSort === 'descending', `aria-sort missing after click: ${ariaSort}`)

    // Test keyboard search trigger '/'
    await page.keyboard.press('/')
    const searchDialog = page.locator('#global-search-dialog')
    await searchDialog.waitFor({ state: 'visible' })
    await page.locator('#global-search-input').fill('极连云')
    const searchResultCount = await searchDialog.locator('.search-result-link').count()
    assert(searchResultCount > 0, 'Global search returned 0 results for 极连云')
    await page.keyboard.press('Escape')

    // Test compare drawer
    await page.locator('button[aria-controls="compare-drawer-dialog"]').click()
    const compareDialog = page.locator('#compare-drawer-dialog')
    await compareDialog.waitFor({ state: 'visible' })
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-compare.png') })
    await page.keyboard.press('Escape')

    // Test DemandAnalyzer filter select interaction
    const needSelect = page.locator('#an-mode')
    await needSelect.selectOption('one_time')
    const analyzerStatus = await page.locator('section[aria-labelledby="analyzer-heading"] [role="status"]').textContent()
    assert(analyzerStatus?.includes('匹配结果'), 'Analyzer status missing after filter')

    // Test 404 handling in separate page so expected 404 console error does not pollute normal pages
    const page404 = await context.newPage()
    const resp404 = await page404.goto('http://127.0.0.1:4173/non-existent-test-page/', { waitUntil: 'domcontentloaded' })
    assert(resp404?.status() === 404, `Expected 404 status, got ${resp404?.status()}`)
    const h1_404 = await page404.locator('h1').textContent()
    assert(h1_404?.includes('不存在'), `Unexpected 404 heading: ${h1_404}`)
    await page404.close()

    // Test brand page desktop
    await page.goto('http://127.0.0.1:4173/market/brand/jilianyun/', { waitUntil: 'networkidle' })
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-brand-jilianyun.png') })

    // Test articles hub and category filtering
    await page.goto('http://127.0.0.1:4173/articles/', { waitUntil: 'networkidle' })
    const allCount = await page.locator('.report-item').count()
    assert(allCount === 60, `Expected 60 report items on /articles/, got ${allCount}`)
    await page.locator('button[role="tab"]', { hasText: '品牌研究' }).click()
    const brandCount = await page.locator('.report-item').count()
    assert(brandCount === 10, `Expected 10 brand reports after filter, got ${brandCount}`)
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-articles-hub.png'), fullPage: false })

    // Test reduced motion context
    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce'
    })
    const rmPage = await rmCtx.newPage()
    await rmPage.goto('http://127.0.0.1:4173/lab/diagnose/', { waitUntil: 'networkidle' })
    await rmPage.locator('#raw-sub-input').fill('https://sub.example.com/api?token=abcd1234&flag=clash')
    const redacted = await rmPage.locator('pre').textContent()
    assert(redacted?.includes('***REDACTED***'), 'Diagnose token redactor failed')
    await rmCtx.close()

    // 2. Mobile 320x568 viewport & drawer + overflow check
    const mobileCtx = await browser.newContext({ viewport: { width: 320, height: 568 } })
    const mobilePage = await mobileCtx.newPage()
    await mobilePage.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
    const overflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    assert(!overflow, 'Horizontal overflow detected at 320px viewport!')
    await mobilePage.locator('button[aria-controls="mobile-nav-drawer"]').click()
    await mobilePage.locator('#mobile-nav-drawer').waitFor({ state: 'visible' })
    await mobilePage.locator('#mobile-nav-drawer button', { hasText: '关闭菜单' }).click()
    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-320-home.png') })
    await mobileCtx.close()

    assert(consoleErrors.length === 0, `Browser console/page errors found: ${consoleErrors.join(' | ')}`)
    console.log('✓ Playwright Chromium E2E, 320px mobile, keyboard search, sorting, compare drawer, 404 & reduced-motion checks passed.')
    await context.close()
  } finally {
    await browser.close()
    server.close()
  }
}

async function main() {
  runStaticHtmlChecks()
  if (!process.argv.includes('--static-only')) {
    await runBrowserChecks()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

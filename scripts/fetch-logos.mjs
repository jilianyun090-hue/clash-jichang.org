import fs from 'node:fs'
import path from 'node:path'

const logos = JSON.parse(fs.readFileSync('research/inputs/logo-candidates.json', 'utf-8'))

const NAME_TO_SLUG = {
  '瞬云': 'shunyun',
  '寰宇云': 'huanyuyun',
  '极连云': 'jilianyun',
  '光年梯': 'guangnianti',
  '极速云': 'jisuyun',
  '全球云': 'quanqiuyun',
  '光速云': 'guangsuyun',
  '山海': 'shanhai',
  '奈云': 'naiyun',
  '隐云': 'yinyun',
  'edge-x': 'edge-x',
  'lizione': 'lizione',
  '山水云': 'shanshuiyun',
  '可达加速器': 'keda',
  '迅达vpn': 'xunda-vpn',
  '边界云': 'bianjieyun'
}

const OUT_DIR = path.resolve('public/logos')
fs.mkdirSync(OUT_DIR, { recursive: true })

async function main() {
  const results = []
  for (const item of logos) {
    const slug = NAME_TO_SLUG[item.name]
    if (!slug) continue

    // 不下载已跑路或高危品牌 Logo；不下载非图片直链页
    if (slug === 'naiyun' || slug === 'yinyun' || !item.url.startsWith('https://i.ibb.co/')) {
      results.push({ ...item, slug, localPath: null, applied: false, reason: '高危/跑路或非图片直链，沿用SVG徽标' })
      continue
    }

    try {
      const res = await fetch(item.url, { signal: AbortSignal.timeout(8000) })
      const ctype = (res.headers.get('content-type') || '').toLowerCase()
      if (!res.ok || !ctype.startsWith('image/')) {
        results.push({ ...item, slug, localPath: null, applied: false, reason: `HTTP ${res.status} / ${ctype}` })
        continue
      }
      const ext = ctype.includes('png') ? 'png' : ctype.includes('webp') ? 'webp' : 'jpg'
      const buf = Buffer.from(await res.arrayBuffer())
      const fileName = `${slug}.${ext}`
      fs.writeFileSync(path.join(OUT_DIR, fileName), buf)
      results.push({
        ...item,
        slug,
        status: 'applied_local',
        localPath: `/logos/${fileName}`,
        bytes: buf.length,
        applied: true
      })
    } catch (err) {
      results.push({ ...item, slug, localPath: null, applied: false, reason: err.message })
    }
  }

  fs.writeFileSync('data/logos.json', JSON.stringify(results, null, 2))
  console.log(`Fetched logos: ${results.filter((r) => r.applied).length}/${results.length} saved locally to public/logos/.`)
}

main()

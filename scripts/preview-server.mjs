import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const PUBLIC_DIR = path.resolve('.output/public')
const PORT = Number(process.env.PORT || 3000)
const HOST = process.env.HOST || '127.0.0.1'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
}

const server = http.createServer((req, res) => {
  const cleanPath = decodeURIComponent((req.url || '/').split('?')[0])
  let target = path.join(PUBLIC_DIR, cleanPath)

  if (!target.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Forbidden')
    return
  }

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html')
  } else if (!fs.existsSync(target) && fs.existsSync(`${target}.html`)) {
    target = `${target}.html`
  }

  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    const fallback404 = path.join(PUBLIC_DIR, '404.html')
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(fs.existsSync(fallback404) ? fs.readFileSync(fallback404) : '404 Not Found')
    return
  }

  const ext = path.extname(target).toLowerCase()
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
  fs.createReadStream(target).pipe(res)
})

server.listen(PORT, HOST, () => {
  console.log(`ROUTE LAB 本地预览已启动: http://${HOST}:${PORT}/`)
  console.log(`托管目录: ${PUBLIC_DIR}`)
})

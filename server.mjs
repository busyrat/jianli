import { networkInterfaces } from 'node:os'
import { createLan } from './lan.mjs'
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { createHash } from 'node:crypto'

const port = Number(process.env.PORT || 4178)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
}
const root = new URL('./out/', import.meta.url)
const html = await readFile(new URL('index.html', root), 'utf8')
const hashes = Array.from(
  html.matchAll(/<script[^>]*>([^]*?)<\/script>/g),
  (m) => "'sha256-" + createHash('sha256').update(m[1]).digest('base64') + "'",
)
const policy =
  "default-src 'self'; script-src 'self' " +
  hashes.join(' ') +
  "; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
const hosts = new Set(['127.0.0.1'])
const lan = process.argv.includes('--lan') ? createLan(process.env.JIANLI_DIR || '.local') : null
if (lan) {
  for (const nic of Object.values(networkInterfaces()).flat()) {
    if (nic?.family === 'IPv4' && !nic.internal && nic.address.startsWith('192.168.'))
      hosts.add(nic.address)
  }
}
for (const host of hosts) {
  const allowed = host === '127.0.0.1' ? [host + ':' + port, 'localhost:' + port] : [host + ':' + port]
  http
    .createServer(async (req, res) => {
      try {
        const path = new URL(req.url, 'http://localhost').pathname
        if (!allowed.includes(req.headers.host)) return res.writeHead(403).end()
        if (lan && path.startsWith('/lan/')) return await lan(req, res, path)
        const file = path === '/' ? 'index.html' : path.slice(1)
        if (
          !/^(index\.html|style\.css|assets\/[a-z]+\.(png|jpg|woff)|_next\/static\/[\w\-/]+\.(js|css))$/.test(
            file,
          )
        ) {
          res.writeHead(404).end()
          return
        }
        const data =
          lan && file === 'index.html' && !(host === '127.0.0.1' && req.url.includes('?local=1'))
            ? html.replace('<head>', '<head><meta name="jianli-lan" content="enabled">')
            : await readFile(new URL(file, root))
        res
          .writeHead(200, {
            'Content-Type': types[extname(file)],
            'Cache-Control': 'no-store',
            'Content-Security-Policy': policy,
            'X-Frame-Options': 'DENY',
            'Cross-Origin-Resource-Policy': 'same-origin',
          })
          .end(data)
      } catch {
        res.writeHead(404).end()
      }
    })
    .listen(port, host, () => console.log('http://' + host + ':' + port))
}

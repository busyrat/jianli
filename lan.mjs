import { randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export function createLan(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const secret = join(dir, 'lan-password.txt'),
    file = join(dir, 'lan-library.json')
  if (!existsSync(secret))
    writeFileSync(secret, randomBytes(15).toString('base64url') + '\n', { mode: 0o600, flag: 'wx' })
  const password = Buffer.from(readFileSync(secret, 'utf8').trim())
  if (password.length < 12) throw Error('局域网密码至少需要 12 个字符')
  function save(data) {
    writeFileSync(file + '.tmp', JSON.stringify(data), { mode: 0o600, flush: true })
    renameSync(file + '.tmp', file)
  }
  if (!existsSync(file)) {
    const original = join(dir, 'original.json')
    const docs = existsSync(original) ? { main: JSON.parse(readFileSync(original, 'utf8')) } : {}
    save({
      revision: 1,
      docs,
      catalog: {
        docs: Object.keys(docs).map((id) => ({ id, updated: Date.now() })),
        favorites: [],
        prints: [],
      },
    })
  }
  let state = JSON.parse(readFileSync(file, 'utf8'))
  const sessions = new Map(),
    attempts = new Map()
  return async (req, res, path) => {
    const reply = (code, data) => {
      res.writeHead(code, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })
      res.end(JSON.stringify(data))
    }
    if (
      req.headers['x-jianli'] !== '1' ||
      (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
    )
      return reply(403)
    const token = req.headers.authorization,
      now = Date.now()
    for (const [id, expiry] of sessions) if (expiry <= now) sessions.delete(id)
    const login = path === '/lan/login' && req.method === 'POST'
    if (!login && !sessions.has(token)) return reply(401)
    if (path === '/lan/logout' && req.method === 'POST') {
      sessions.delete(token)
      return reply(200, {})
    }
    if (path === '/lan/library' && req.method === 'GET')
      return req.headers['if-none-match'] === '"' + state.revision + '"' ? reply(304) : reply(200, state)
    if (!login && !(path === '/lan/library' && req.method === 'PUT')) return reply(404)
    let size = 0
    const chunks = []
    for await (const chunk of req) {
      if ((size += chunk.length) > (login ? 1024 : 5 * 1024 * 1024)) return reply(413)
      chunks.push(chunk)
    }
    let body
    try {
      body = JSON.parse(Buffer.concat(chunks).toString())
    } catch {
      return reply(400)
    }
    if (login) {
      const ip = req.socket.remoteAddress
      const recent = (attempts.get(ip) || []).filter((t) => now - t < 60000)
      if (recent.length >= 8) return reply(429)
      const input = Buffer.from(String(body?.password))
      if (
        body?.username !== 'admin' ||
        input.length !== password.length ||
        !timingSafeEqual(input, password)
      ) {
        attempts.set(ip, [...recent, now])
        return reply(401)
      }
      attempts.delete(ip)
      const id = randomBytes(32).toString('hex')
      sessions.set(id, now + 12 * 3600000)
      return reply(200, { token: id })
    }
    if (body?.revision !== state.revision) return reply(409)
    const { docs, catalog } = body
    if (
      !Array.isArray(catalog?.docs) ||
      !Array.isArray(catalog.favorites) ||
      !Array.isArray(catalog.prints) ||
      !catalog.docs.every(
        (d) =>
          typeof d?.id === 'string' &&
          /^[\w-]+$/.test(d.id) &&
          docs?.[d.id]?.info &&
          Array.isArray(docs[d.id].sections),
      )
    )
      return reply(400)
    const next = { docs, catalog, revision: state.revision + 1 }
    try {
      save(next)
    } catch {
      return reply(500)
    }
    state = next
    reply(200, { revision: state.revision })
  }
}

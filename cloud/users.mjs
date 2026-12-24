import { vault } from './worker.mjs'
import { manage, valid } from './shares.mjs'
import preview from './preview.mjs'
const enc = new TextEncoder()
const hex = (bytes) =>
  Array.from(new Uint8Array(bytes), (v) => v.toString(16).padStart(2, '0')).join('')
const hash = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))
const random = () => crypto.randomUUID().replaceAll('-', '')
async function derive(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  return hex(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: enc.encode(salt) },
      key,
      256,
    ),
  )
}
function reply(data, status = 200, cookie) {
  const headers = { 'Cache-Control': 'no-store' }
  if (cookie !== undefined)
    headers['Set-Cookie'] =
      '__Host-resume=' +
      cookie +
      '; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=' +
      (cookie ? 604800 : 0)
  return Response.json(data, { status, headers })
}
function scoped(bucket, id) {
  const prefix = id + '/'
  return {
    get: (k) => bucket.get(prefix + k),
    put: (k, ...args) => bucket.put(prefix + k, ...args),
    delete: (keys) => bucket.delete([keys].flat().map((k) => prefix + k)),
    async list(opts) {
      const page = await bucket.list({ ...opts, prefix: prefix + opts.prefix })
      return {
        ...page,
        objects: page.objects.map((o) => ({
          key: o.key.slice(prefix.length),
          customMetadata: o.customMetadata,
          uploaded: o.uploaded,
          size: o.size,
        })),
      }
    },
  }
}
async function api(req, { DB, FILES }, url) {
  const path = url.pathname
  if (req.method !== 'GET' && req.headers.get('origin') !== url.origin) return reply(null, 403)
  const token = req.headers
    .get('cookie')
    ?.match(/(?:^|;\s*)__Host-resume=([a-f0-9]{64})(?:;|$)/)?.[1]
  const old = token ? await hash(token) : ''
  const now = Date.now()
  if (req.method === 'POST' && path === '/api/logout') {
    await DB.prepare('DELETE FROM sessions WHERE token=?').bind(old).run()
    return reply(true, 200, '')
  }
  if (req.method === 'POST' && ['/api/login', '/api/register'].includes(path)) {
    if (
      req.headers.get('content-type') !== 'application/json' ||
      !(Number(req.headers.get('content-length')) <= 2048)
    )
      return reply(null, 400)
    const { name, password } = (await req.json().catch(() => null)) ?? {}
    if (
      typeof name !== 'string' ||
      !/^[a-z0-9_]{3,32}$/.test(name) ||
      ['admin', 'administrator', 'root'].includes(name) ||
      typeof password !== 'string' ||
      password.length < 12 ||
      password.length > 128
    )
      return reply(
        '用户名需为 3–32 位字母、数字或下划线，密码需为 12–128 位。请避开管理员保留名。',
        400,
      )
    const register = path === '/api/register'
    const slot = Math.floor(now / 900000)
    const ip = await hash(req.headers.get('cf-connecting-ip') || 'local')
    for (const key of [path + ip, path + ':' + name]) {
      const row = await DB.prepare(
        'INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits',
      )
        .bind(slot + key, now + 1800000)
        .first()
      if (row.hits > (register ? 5 : 15)) return reply('请求过多，请稍后重试', 429)
    }
    let user = await DB.prepare('SELECT * FROM users WHERE name=?').bind(name).first()
    const salt = user?.salt ?? random()
    const digest = await derive(password, salt)
    if (register) {
      const id = random()
      const result = await DB.prepare('INSERT OR IGNORE INTO users VALUES(?,?,?,?)')
        .bind(id, name, salt, digest)
        .run()
      if (!result.meta.changes) return reply('用户名已被使用', 409)
      user = { id }
    } else if (!user || !crypto.subtle.timingSafeEqual(enc.encode(digest), enc.encode(user.digest)))
      return reply('用户名或密码错误', 401)
    const secret = random() + random()
    await DB.batch([
      DB.prepare('DELETE FROM sessions WHERE token=?').bind(old),
      DB.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(
        await hash(secret),
        user.id,
        now + 604800000,
      ),
    ])
    return reply(true, 200, secret)
  }
  const user = old
    ? await DB.prepare(
        'SELECT users.id,users.name FROM sessions JOIN users ON sessions.user=users.id WHERE token=? AND expires>?',
      )
        .bind(old, now)
        .first()
    : null
  if (path === '/api/session') return reply(user || {})
  if (!user || req.headers.get('x-workspace') !== user.id) return reply(null, 401)
  if(req.method==='POST' && ['/api/backups','/api/shares'].includes(path)){
    const permissions=await DB.prepare('SELECT backup,sharing FROM permissions WHERE user=?').bind(user.id).first()
    if(permissions && !permissions[path==='/api/backups'?'backup':'sharing'])return reply('此功能已被管理员关闭',403)
  }
  const files = scoped(FILES, user.id)
  if (path === '/api/backups') return vault(req, files)
  if (path === '/api/shares') {
    if (
      req.method === 'POST' &&
      (await files.list({ prefix: 'views/', limit: 30 })).objects.length >= 30
    )
      return reply(null, 429)
    return manage(req, files)
  }
  return reply(null, 404)
}
export default {
  async scheduled(_, env) {
    const now = Date.now()
    for (const table of ['sessions', 'attempts'])
      await env.DB.prepare('DELETE FROM ' + table + ' WHERE expires<?')
        .bind(now)
        .run()
    let cursor
    do {
      const page = await env.FILES.list({ cursor, include: ['customMetadata'] })
      const expired = page.objects
        .filter((o) => o.key.includes('/views/') && Number(o.customMetadata?.expires) <= now)
        .map((o) => o.key)
      if (expired.length) await env.FILES.delete(expired)
      cursor = page.truncated ? page.cursor : undefined
    } while (cursor)
  },
  async fetch(req, env) {
    const url = new URL(req.url)
    if (url.pathname.startsWith('/api/')) return api(req, env, url)
    if (url.pathname === '/s' || url.pathname.startsWith('/view/')) {
      const id = url.searchParams.get('u')
      if (!valid(id)) return reply(null, 404)
      return preview.fetch(req, { SHARES: scoped(env.FILES, id) })
    }
    const res = await env.ASSETS.fetch(req)
    const out = new Response(res.body, res)
    out.headers.set('Cache-Control', 'no-store')
    out.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    )
    return out
  },
}

import { publishPage } from './publish.mjs'
import { manage, prune } from './shares.mjs'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import {ownerSync} from './owner-sync.mjs'
import {dashboard} from './dashboard.mjs'
let verifier
async function allowed(req, env) {
  const jwt = req.headers.get('Cf-Access-Jwt-Assertion')
  const { ISSUER, AUDIENCE, OWNER } = env
  if (!jwt || !ISSUER || !AUDIENCE || !OWNER) return false
  verifier ??= createRemoteJWKSet(new URL('/cdn-cgi/access/certs', ISSUER))
  try {
    const { payload } = await jwtVerify(jwt, verifier, {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ['RS256'],
      requiredClaims: ['exp', 'email'],
    })
    return payload.email.toLowerCase() === OWNER.toLowerCase()
  } catch {
    return false
  }
}
function reply(body, status = 200) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
}
export async function vault(req, bucket) {
  const url = new URL(req.url)
  const key = url.searchParams.get('key')
  if (req.method === 'GET' && key) {
    if (!/^snapshots\/\d{13}-[a-f0-9-]{36}$/.test(key)) return reply(null, 400)
    const data = await bucket.get(key)
    return data
      ? new Response(data.body, {
          headers: { 'cache-control': 'no-store', 'content-type': 'application/octet-stream' },
        })
      : reply(null, 404)
  }
  if (req.method === 'GET') {
    const { objects } = await bucket.list({ prefix: 'snapshots/' })
    return reply(objects.reverse().map(({ key, size, uploaded }) => ({ key, size, uploaded })))
  }
  if (
    req.method !== 'POST' ||
    req.headers.get('Origin') !== url.origin ||
    req.headers.get('Content-Type') !== 'application/octet-stream'
  )
    return reply(null, 403)
  const size = Number(req.headers.get('Content-Length'))
  if (!size || size > 16 * 1024 * 1024) return reply(null, 413)
  const bytes = await req.arrayBuffer()
  if (
    bytes.byteLength !== size ||
    size < 50 ||
    new TextDecoder().decode(bytes.slice(0, 5)) !== 'RSM01'
  )
    return reply(null, 400)
  const id = 'snapshots/' + Date.now() + '-' + crypto.randomUUID()
  await bucket.put(id, bytes)
  const { objects } = await bucket.list({ prefix: 'snapshots/' })
  if (objects.length > 30) await bucket.delete(objects.slice(0, -30).map((o) => o.key))
  return reply({ key: id }, 201)
}
export default {
  async scheduled(event, env) {
    await prune(env.SHARES)
  },
  async fetch(req, env) {
    if (!(await allowed(req, env))) return reply(null, 403)
    const path = new URL(req.url).pathname
    if(path==='/admin'||(path==='/' && new URL(req.url).hostname==='admin.jianli.busyrat.cv' && new URL(req.url).searchParams.get('mode')!=='personal'))return dashboard(req,env.DB)
    if(path==='/api/owner-sync')return ownerSync(req,env)
    if (path === '/api/owner-original' && req.method === 'GET') {
      const object = await env.VAULT.get('owner/original-v1')
      if (!object || !env.OWNER_IMPORT_KEY) return reply(null, 404)
      const bytes = new Uint8Array(await object.arrayBuffer())
      const raw = Uint8Array.from(atob(env.OWNER_IMPORT_KEY), c => c.charCodeAt(0))
      const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
      const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
      return reply(JSON.parse(new TextDecoder().decode(plain)))
    }
    if (path === '/publish') return publishPage()
    if (path === '/api/session') return reply({ email: env.OWNER })
    if (path === '/api/shares') return manage(req, env.SHARES)
    if (path === '/api/backups') return vault(req, env.VAULT)
    const result = await env.ASSETS.fetch(req)
    const res = new Response(result.body, result)
    res.headers.set('Cache-Control', 'private, no-store')
    res.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    )
    return res
  },
}

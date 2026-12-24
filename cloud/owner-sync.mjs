export async function ownerSync(req, env) {
  const reply = (data, status = 200) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
  const path = 'sync/v1/' + encodeURIComponent(env.OWNER.toLowerCase())
  const raw = Uint8Array.from(atob(env.OWNER_IMPORT_KEY), (c) => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
  const params = (iv) => ({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(path) })
  if (req.method === 'GET') {
    const item = await env.VAULT.get(path)
    if (!item) return reply({ revision: '', snapshot: null })
    const bytes = new Uint8Array(await item.arrayBuffer())
    const plain = await crypto.subtle.decrypt(params(bytes.slice(0, 12)), key, bytes.slice(12))
    return reply({ revision: item.etag, snapshot: JSON.parse(new TextDecoder().decode(plain)) })
  }
  if (
    req.method !== 'PUT' ||
    req.headers.get('origin') !== new URL(req.url).origin ||
    req.headers.get('content-type') !== 'application/json'
  )
    return reply(null, 403)
  const revision = req.headers.get('x-revision')
  if (revision === null) return reply(null, 400)
  const body = await req.arrayBuffer()
  if (body.byteLength > 12 * 1024 * 1024) return reply(null, 413)
  const data = JSON.parse(new TextDecoder().decode(body))
  if (
    !Array.isArray(data?.catalog?.docs) ||
    !data.catalog.docs.every((d) => typeof data.documents?.[d.id] === 'string')
  )
    return reply(null, 400)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt(params(iv), key, body)
  const bytes = new Uint8Array(12 + encrypted.byteLength)
  bytes.set(iv)
  bytes.set(new Uint8Array(encrypted), 12)
  const saved = await env.VAULT.put(path, bytes, {
    onlyIf: revision ? { etagMatches: revision } : { etagDoesNotMatch: '*' },
  })
  return saved ? reply({ revision: saved.etag }) : reply(null, 409)
}

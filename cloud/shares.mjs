export const valid = (id) => /^[a-f0-9]{32}$/.test(id)
const key = (id) => 'views/' + id
const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
export async function manage(req, bucket) {
  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (req.method === 'GET') {
    const { objects } = await bucket.list({ prefix: 'views/', include: ['customMetadata'] })
    return reply(
      objects
        .map((o) => ({
          id: o.key.slice(6),
          created: o.uploaded,
          expires: Number(o.customMetadata?.expires),
        }))
        .filter((o) => o.expires > Date.now())
        .reverse()
        .sort((a, b) => b.created - a.created),
    )
  }
  if (req.headers.get('origin') !== url.origin) return reply(null, 403)
  if (req.method === 'DELETE' && valid(id)) {
    await bucket.delete(key(id))
    return reply(true)
  }
  const days = Number(url.searchParams.get('days'))
  if (
    req.method !== 'POST' ||
    ![1, 7, 30].includes(days) ||
    req.headers.get('content-type') !== 'application/octet-stream'
  )
    return reply(null, 400)
  const size = Number(req.headers.get('content-length'))
  if (!(size >= 48 && size <= 16 * 1024 * 1024)) return reply(null, 413)
  const data = await req.arrayBuffer()
  if (data.byteLength !== size) return reply(null, 400)
  const token = crypto.randomUUID().replaceAll('-', '')
  const expires = Date.now() + days * 86400000
  await bucket.put(key(token), data, { customMetadata: { expires: String(expires) } })
  return reply({ id: token, expires }, 201)
}
export async function readShare(id, bucket) {
  const object = valid(id) && (await bucket.get(key(id)))
  if (!object || !(Number(object.customMetadata?.expires) > Date.now())) return reply(null, 404)
  return new Response(object.body, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  })
}
export async function prune(bucket) {
  let cursor
  do {
    const page = await bucket.list({ prefix: 'views/', include: ['customMetadata'], cursor })
    const expired = page.objects
      .filter((o) => Number(o.customMetadata?.expires) <= Date.now())
      .map((o) => o.key)
    if (expired.length) await bucket.delete(expired)
    cursor = page.truncated ? page.cursor : undefined
  } while (cursor)
}

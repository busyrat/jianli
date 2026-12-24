import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'
import worker from '../cloud/worker.mjs'

const { privateKey, publicKey } = await generateKeyPair('RS256')
const keys = [{ ...(await exportJWK(publicKey)), kid: 'test' }]
const server = createServer((req, res) => {
  assert.equal(req.url, '/cdn-cgi/access/certs')
  res.end(JSON.stringify({ keys }))
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const env = {
  ISSUER: 'http://127.0.0.1:' + server.address().port,
  OWNER: 'owner@example.org',
  AUDIENCE: 'studio',
  ASSETS: { fetch: () => new Response('ok') },
  SHARES: { list: async () => ({ objects: [] }) },
  VAULT: { list: async () => ({ objects: [] }) },
}
try {
  for (const [claims, expected] of [
    [null, 403],
    [{ email: 'other@example.org' }, 403],
    [{ aud: 'other' }, 403],
    [{ iss: 'https://other.example.org' }, 403],
    [{ exp: 1 }, 403],
    [{}, 200],
  ]) {
    const headers = {}
    if (claims)
      headers['Cf-Access-Jwt-Assertion'] = await new SignJWT({
        email: env.OWNER,
        aud: [env.AUDIENCE],
        iss: env.ISSUER,
        exp: Math.floor(Date.now() / 1000) + 60,
        ...claims,
      })
        .setProtectedHeader({ alg: 'RS256', kid: 'test' })
        .sign(privateKey)
    for (const path of [
      '/',
      '/style.css',
      '/api/backups',
      '/api/shares',
      '/api/session',
      '/publish',
    ]) {
      const res = await worker.fetch(new Request('https://example.org' + path, { headers }), env)
      assert.equal(res.status, expected)
    }
  }
  console.log('36 checks passed')
} finally {
  server.close()
}

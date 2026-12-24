import { readFileSync, writeFileSync } from 'node:fs'

const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account } = process.env
if (!token) throw Error('Missing CLOUDFLARE_API_TOKEN')
if (!account) throw Error('Missing CLOUDFLARE_ACCOUNT_ID')
if (!/^[0-9a-f]{32}$/i.test(account)) throw Error('Invalid CLOUDFLARE_ACCOUNT_ID')

// Reuse the existing production binding without exposing the Worker settings in logs.
let id = process.env.CLOUDFLARE_D1_DATABASE_ID
if (!id) {
  const response = await fetch(
    'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/scripts/www/settings',
    { headers: { Authorization: 'Bearer ' + token }, redirect: 'error' },
  )
  if (!response.ok) throw Error('Worker settings HTTP ' + response.status + '. Check token or set CLOUDFLARE_D1_DATABASE_ID')
  const { result } = await response.json()
  id = result?.bindings?.find(b => b.type === 'd1' && b.name === 'DB')?.id
}
if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
  throw Error('Missing or invalid DB binding. Set CLOUDFLARE_D1_DATABASE_ID')
console.log('::add-mask::' + id)
for (const path of ['cloud/users.jsonc','cloud/www.jsonc','wrangler.jsonc']) {
  const config = readFileSync(path,'utf8')
  if (!config.includes('REPLACE_WITH_D1_DATABASE_ID')) throw Error('Unexpected D1 configuration in ' + path)
  writeFileSync(path, config.replace('REPLACE_WITH_D1_DATABASE_ID',id))
}

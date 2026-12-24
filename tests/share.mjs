import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { manage, readShare, prune } from '../cloud/shares.mjs'
import preview from '../cloud/preview.mjs'
import { publishPage } from '../cloud/publish.mjs'
const map = new Map()
const bucket = {
  put: (key, body, opts) => map.set(key, { body, key, ...opts, uploaded: new Date() }),
  get: (key) => map.get(key),
  delete: (keys) => [keys].flat().forEach((k) => map.delete(k)),
  list: () => ({ objects: [...map.values()] }),
}
const studio = 'https://resume-studio-private.jianli.workers.dev'
const viewer = 'https://s.jianli.workers.dev'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const ctx = await browser.newContext()
  ctx.setDefaultTimeout(8000)
  async function send(route, response) {
    await route.fulfill({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: Buffer.from(await response.arrayBuffer()),
    })
  }
  await ctx.route(studio + '/**', async (route) => {
    const req = route.request(),
      url = new URL(req.url())
    if (url.pathname === '/publish') return send(route, publishPage())
    if (url.pathname === '/style.css') return route.fulfill({ body: '', contentType: 'text/css' })
    if (url.pathname !== '/api/shares') return route.abort()
    const body = req.postDataBuffer()
    const headers = await req.allHeaders()
    if (body) headers['content-length'] = String(body.length)
    await send(
      route,
      await manage(new Request(url, { method: req.method(), headers, body }), bucket),
    )
  })
  await ctx.route(viewer + '/**', async (route) =>
    send(route, await preview.fetch(new Request(route.request().url()), { SHARES: bucket })),
  )
  const page = await ctx.newPage()
  ctx.on('page', (p) => p.on('pageerror', (e) => console.error(e.message)))
  await page.addInitScript(() =>
    localStorage.setItem(
      'resume-wang-v1',
      JSON.stringify({
        title: '虚构简历',
        info: { name: '陈小雨', job: '产品设计师' },
        sections: [
          {
            title: '工作经历',
            type: 'work',
            items: [{ title: '示例公司', body: '<p>测试预览文字</p>'.repeat(66) }],
          },
        ],
      }),
    ),
  )
  await page.goto('http://127.0.0.1:4178/#/list')
  await page.getByText('分享', { exact: true }).click()
  await page.waitForFunction(() => !document.querySelector('.sharing[open] .primary')?.disabled)
  console.log(await page.locator('.sharing[open]').innerText())
  const imgs = page.locator('.sharePages img')
  assert((await imgs.count()) >= 2)
  await imgs.first().screenshot({ path: 'tmp/share.png' })
  const popup = page.waitForEvent('popup')
  await page.getByText('登录并生成链接').click()
  const auth = await popup
  await auth.getByText('确认上传加密快照').click()
  const link = await page.getByLabel('分享链接').inputValue()
  assert.equal(map.size, 1)
  const view = await ctx.newPage()
  await view.goto(link)
  await view.locator('img').first().waitFor()
  assert.equal(await view.locator('img').count(), await imgs.count())
  assert.equal(
    await view.locator('img').first().getAttribute('src'),
    await imgs.first().getAttribute('src'),
  )
  const id = link.split('#')[1].split('.')[0]
  const object = map.get('views/' + id)
  object.customMetadata.expires = '1'
  assert.equal((await readShare(id, bucket)).status, 404)
  await prune(bucket)
  assert.equal(map.size, 0)
  map.set(object.key, object)
  object.customMetadata.expires = String(Date.now() + 60000)
  assert.equal(
    (
      await manage(
        new Request(studio + '/api/shares?id=' + id, {
          method: 'DELETE',
          headers: { origin: studio },
        }),
        bucket,
      )
    ).status,
    200,
  )
  await view.reload()
  await view.getByText(/已撤销/).waitFor()
  console.log('share regression passed')
} finally {
  await browser.close()
}

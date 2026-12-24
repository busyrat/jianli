import worker, { vault } from '../cloud/worker.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import fs from 'node:fs'
const url = 'https://test.invalid/api/backups'
assert.equal((await worker.fetch(new Request(url), {})).status, 403)
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  await page.addInitScript(() => {
    if (!localStorage.getItem('resume-wang-v1'))
      localStorage.setItem(
        'resume-wang-v1',
        JSON.stringify({ title: '虚构测试简历', info: { name: '虚构姓名' }, sections: [] }),
      )
  })
  await page.goto('http://127.0.0.1:4178/#/list')
  await page.getByText('数据管理', { exact: true }).click()
  const input = page.getByLabel('备份密码')
  await input.fill('test-password-123')
  const download = page.waitForEvent('download')
  await page.getByText('下载加密文件').click()
  const bytes = fs.readFileSync(await (await download).path())
  assert(!bytes.includes('虚构姓名'))
  const map = new Map()
  const store = {
    list: async () => ({ objects: [...map.keys()].map((key) => ({ key })) }),
    put: (k, b) => map.set(k, b),
    delete: (keys) => keys.forEach((k) => map.delete(k)),
    get: (key) => ({ body: map.get(key) }),
  }
  for (let i = 0; i < 31; i++) {
    const resp = await vault(
      new Request(url, {
        method: 'POST',
        headers: {
          Origin: new URL(url).origin,
          'Content-Type': 'application/octet-stream',
          'Content-Length': String(bytes.length),
        },
        body: bytes,
      }),
      store,
    )
    assert.equal(resp.status, 201)
  }
  assert.equal(map.size, 30)
  const restored = await vault(new Request(url + '?key=' + map.keys().next().value), store)
  assert.deepEqual(Buffer.from(await restored.arrayBuffer()), bytes)
  const upload = () =>
    page
      .locator('.vault input[type=file]')
      .setInputFiles({ name: 'test.enc', mimeType: 'application/octet-stream', buffer: bytes })
  await input.fill('wrong-password-123')
  await upload()
  await page.getByText('密码错误或文件损坏').waitFor()
  await input.fill('test-password-123')
  page.on('dialog', (d) => d.accept())
  await Promise.all([page.waitForEvent('load'), upload()])
  await page.waitForSelector('.mast')
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.getItem('resume-wang-v1-library')).docs.length),
    2,
  )
  console.log(
    'encrypted download, wrong password, additive restore, deny by default and mock R2 retention passed',
  )
} finally {
  await browser.close()
}

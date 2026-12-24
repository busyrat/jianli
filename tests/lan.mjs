import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
const dir = mkdtempSync(join(tmpdir(), 'jianli-'))
writeFileSync(
  join(dir, 'original.json'),
  JSON.stringify({ title: '虚构测试', info: { name: '测试姓名' }, sections: [] }),
)
const url = 'http://127.0.0.1:4197'
const server = spawn(process.execPath, ['server.mjs', '--lan'], {
  env: { ...process.env, PORT: '4197', JIANLI_DIR: dir },
})
server.stderr.pipe(process.stderr)
let b
try {
  await once(server.stdout, 'data')
  assert.equal((await fetch(url + '/lan/library', { headers: { 'x-jianli': '1' } })).status, 401)
  b = await chromium.launch({ channel: 'chrome' })
  const login = async () => {
    const p = await b.newPage()
    p.on('pageerror', (e) => console.log(e.message))
    p.setDefaultTimeout(7000)
    await p.goto(url + '/#/edit/main')
    await p.fill('[name=password]', readFileSync(join(dir, 'lan-password.txt'), 'utf8').trim())
    await p.click('.lanLogin button')
    await p.waitForSelector('#basic .entry')
    return p
  }
  const [a, c] = await Promise.all([login(), login()])
  const edit = async (p, name) => {
    await p.click('#basic .entry')
    await p.fill('[data-key=name]', name)
    await p.click('.actions [data-act=done]')
  }
  await a.context().setOffline(true)
  await edit(a, '同步测试')
  await a.getByText(/连接异常/).waitFor()
  await a.context().setOffline(false)
  await c.locator('#basic').getByText('同步测试').waitFor()
  await c.click('#basic .entry')
  await edit(a, '保留主机版本')
  await a.getByText(/已同步/).waitFor()
  await c.fill('[data-key=name]', '并发版本')
  await c.getByText('下载本机副本').waitFor()
  assert.equal(
    JSON.parse(readFileSync(join(dir, 'lan-library.json'))).docs.main.info.name,
    '保留主机版本',
  )
  console.log('LAN authorization, sync, retry, conflict passed')
} finally {
  server.kill()
  await b?.close()
}

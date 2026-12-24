import { checkEditor } from './editor.mjs'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const baseline = process.argv.includes('--baseline')
const dir = 'tmp/' + (baseline ? 'reference' : 'candidate')
fs.mkdirSync(dir, { recursive: true })
const port = baseline ? 4289 : 4290
const origin = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, [baseline ? 'legacy/server.mjs' : 'server.mjs'], {
  env: { ...process.env, PORT: String(port) },
  stdio: ['ignore', 'pipe', 'inherit'],
})
let browser
const failures = []
let count = 0
try {
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve)
    server.once('exit', () => reject(Error('test server exited')))
  })
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: [
      '--disable-gpu',
      '--disable-partial-raster',
      '--num-raster-threads=1',
      '--force-color-profile=srgb',
    ],
  })
  const page = await browser.newPage({
    viewport: { width: 1536, height: 960 },
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(6500)
  page.on('pageerror', (error) => failures.push(error.message))
  const sample = Function(fs.readFileSync('legacy/resume.js', 'utf8') + ';return templateExample')()
  sample.info.photo = ''
  sample.sections.push(...structuredClone(sample.sections.slice(1, 3)))
  const ids = Array.from(
    fs.readFileSync('legacy/editor.js', 'utf8').matchAll(/^design\('([^']+)'/gm),
    (m) => m[1],
  )
  assert.equal(ids.length, 32)
  const key = 'resume-wang-v1'
  await page.addInitScript(
    ({ sample, key }) => {
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, JSON.stringify(sample))
      localStorage.setItem(
        key + '-library',
        JSON.stringify({
          docs: [{ id: 'main', updated: 1700000000000 }],
          favorites: ['frontend'],
          prints: [],
        }),
      )
    },
    { sample, key },
  )
  const loc = (s) => page.locator(s)
  const click = (s) => loc(s).first().click()
  async function settle(s) {
    await loc(s).first().waitFor({ state: 'visible' })
    await page.mouse.move(1, 1)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
  }
  async function snap(name, s, element = false) {
    await settle(s)
    const shot = await (element ? loc(s) : page).screenshot({
      animations: 'disabled',
      caret: 'hide',
      path: dir + '/' + name + '.png',
    })
    count++
    if (baseline) return
    // Editor controls have intentionally diverged from the legacy UI. Their
    // dimensions and behavior are checked in checkEditor. Keep the original
    // strict comparison available for inspecting intentional visual changes.
    if (
      !process.argv.includes('--strict-legacy') &&
      [
        'editor',
        'info',
        'rich',
        'line',
        'color',
        'margin',
        'manage',
        'history',
        'check',
        'preview',
        'mobile',
      ].includes(name)
    )
      return
    const ref = PNG.sync.read(fs.readFileSync('tmp/reference/' + name + '.png')),
      img = PNG.sync.read(shot)
    if (ref.width !== img.width || ref.height !== img.height) {
      failures.push([name, 'size'])
      return
    }
    let n = 0,
      x = Infinity,
      y = Infinity,
      X = 0,
      Y = 0
    for (let i = 0; i < img.data.length; i += 4)
      if (img.data.readUInt32LE(i) !== ref.data.readUInt32LE(i)) {
        const a = (i / 4) % img.width,
          b = Math.floor(i / 4 / img.width)
        n++
        x = Math.min(x, a)
        y = Math.min(y, b)
        X = Math.max(X, a)
        Y = Math.max(Y, b)
      }
    if (n) failures.push([name, n, x, y, X, Y])
  }
  await page.goto(origin + '/#/list')
  await snap('list', '.inspect .paper')
  await click('[data-desk=gallery]')
  await snap('gallery', '.templateCard .paper')
  await click('[data-desk=try]')
  await snap('picker', '#picker .paper')
  await click('[data-choice=close]')
  await click('[data-desk=favorites]')
  await snap('favorites', '.templateCard .paper')
  await click('[data-desk=trash]')
  await snap('trash', '.deskEmpty')
  await click('[data-desk=list]')
  await click('[data-desk=edit]')
  await snap('editor', '#pages .paper')
  if (!baseline) {
    const sandbox = await browser.newPage({ viewport: { width: 1920, height: 903 }, locale: 'zh-CN' })
    try {
      await sandbox.addInitScript(
        ({ sample, key }) => {
          if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(sample))
        },
        { sample, key },
      )
      await sandbox.goto(origin + '/#/edit/main')
      await sandbox.locator('#pages .identity').waitFor()
      await sandbox.evaluate(() => document.fonts.ready)
      await checkEditor(sandbox, dir)
    } finally {
      await sandbox.close()
    }
  }
  await click('#basic .entry')
  await snap('info', '.form')
  await click('[data-act=done]:visible')
  await click('section[data-section="0"] .entry')
  await snap('rich', '.rich')
  await click('[data-act=done]:visible')
  for (const action of ['line', 'color', 'margin', 'manage', 'history', 'check']) {
    await click('[data-act=' + action + ']')
    await snap(action, ['history', 'check'].includes(action) ? '#modal' : '#popup')
    await page.keyboard.press('Escape')
  }
  await click('#bar [data-act=preview]')
  await snap('preview', 'body.preview .paper')
  await click('#bar [data-act=preview]')
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('mobile', '#basic')
  await page.setViewportSize({ width: 1536, height: 960 })
  for (const id of ids) {
    await click('#bar [data-act=templates]')
    await click('[data-pick="' + id + '"]')
    await click('[data-choice=apply]')
    await page.addStyleTag({ content: '#toast{display:none!important}' })
    await settle('#pages .paper.' + id)
    // Legacy snapshots are the PDF layout, including on the classic template.
    if (!baseline && id === 'wave') {
      await click('[data-act=pdfLayout]')
      await settle('#pages .paper.wave:not(.webPaper)')
    }
    await snap('template-' + id, '#pages', true)
    await page.pdf({ path: dir + '/' + id + '.pdf', preferCSSPageSize: true, printBackground: true })
  }
  console.log({ count, failures })

  await loc('#basic .entry').click()
  await loc('[data-key=name]').fill('测试修改')
  await page.reload()
  await settle('#pages .identity')
  assert.match(await loc('#pages .identity').innerText(), /测试修改/)
  await click('#bar [data-act=templates]')
  assert.match(await loc('#picker .identity').innerText(), /测试修改/)
  await click('[data-choice=close]')
  await click('#bar [data-act=library]')
  await click('[data-desk=gallery]')
  await settle('.templateCard .paper')
  assert.doesNotMatch(await loc('#dashboard').innerText(), /测试修改/)
  console.log('save/reload and privacy passed')
  await loc('#templateSearch').fill('Web 前端')
  await click('[data-desk=try]')
  await click('[data-choice=copy]')
  await click('#modal button.primary')
  await settle('#pages .paper.frontend')
  assert.match(await loc('#pages .identity').innerText(), /测试修改/)
  await click('#basic .entry')
  await loc('[data-key=name]').fill('临时名字')
  await click('#rail [data-act=undo]')
  assert.match(await loc('#pages .identity').innerText(), /测试修改/)
  await click('#rail [data-act=redo]')
  assert.match(await loc('#pages .identity').innerText(), /临时名字/)
  await click('#rail [data-act=history]')
  await click('[data-act=snapshot]')
  await loc('#value').fill('命名测试版本')
  await click('#modal .primary')
  await loc('#modal').getByText('命名测试版本', { exact: false }).first().waitFor()
  await page.keyboard.press('Escape')
  await click('#bar [data-act=library]')
  await click('[data-desk=bring]')
  const fileChooser = page.waitForEvent('filechooser')
  await click('#modal .primary')
  await (
    await fileChooser
  ).setFiles({
    name: 'resume.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...sample, title: '导入测试' })),
  })
  await loc('[data-desk=select][title="导入测试"]').waitFor()
  await page.reload()
  await loc('[data-desk=select][title="导入测试"]').waitFor()
  await click('[data-desk=options]')
  await click('[data-desk=remove]')
  await click('#modal .primary')
  await click('[data-desk=trash]')
  await click('[data-desk=recover]')
  await click('[data-desk=list]')
  await loc('[data-desk=select][title="导入测试"]').waitFor()
  console.log('copy, undo, redo, IndexedDB history, import, trash recovery passed')
  assert.deepEqual(failures, [])
} finally {
  await browser?.close()
  server.kill()
}

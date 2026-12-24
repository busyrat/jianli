// Optional local-only smoke test. Never writes the private fixture or screenshots.
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const sample = JSON.parse(fs.readFileSync('.local/original.json', 'utf8'))
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: [
    '--disable-gpu',
    '--disable-partial-raster',
    '--num-raster-threads=1',
    '--force-color-profile=srgb',
  ],
})
try {
  const shots = []
  for (const [file, port] of [
    ['legacy/server.mjs', 4291],
    ['server.mjs', 4292],
  ]) {
    const server = spawn(process.execPath, [file], {
      env: { ...process.env, PORT: String(port) },
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    const context = await browser.newContext({ viewport: { width: 1920, height: 960 } })
    try {
      await new Promise((resolve, reject) => {
        server.stdout.once('data', resolve)
        server.once('exit', () => reject(Error('server unavailable')))
      })
      const origin = 'http://127.0.0.1:' + port
      await context.route('**/*', (route) =>
        route
          .request()
          .url()
          .startsWith(origin + '/')
          ? route.continue()
          : route.abort(),
      )
      const page = await context.newPage()
      await page.addInitScript((sample) => {
        localStorage.setItem('resume-wang-v1', JSON.stringify(sample))
      }, sample)
      await page.goto(origin + '/#/edit/main')
      await page.waitForSelector('#pages .identity img')
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].map((i) => i.decode()))
      })
      assert.equal(await page.locator('#pages .paper').count(), 2)
      if (file === 'server.mjs') {
        // Actual bounds on the 720px-wide reference editor sheet.
        const positions = await page
          .locator('#pages .headline span')
          .evaluateAll((nodes) =>
            nodes.map((el) => [el.getBoundingClientRect().x, el.getBoundingClientRect().y]),
          )
        const reference = [232.1, 437.03, 968.42, 1181.98, 1817.65]
        assert.equal(positions.length, reference.length)
        positions.forEach(([x, y], i) => {
          assert.ok(
            Math.abs(x - 1014.2) < 1 && Math.abs(y - reference[i]) < 1,
            'Section ' + i + ' moved to ' + [x, y],
          )
        })
        const seventh = page.locator('#pages .line[data-id="0-0"][data-marker="7."]')
        assert.equal(await seventh.evaluate((n) => n.offsetHeight), 18)
        assert.equal(
          await page.locator('#pages .frame').nth(1).locator('.unit').first().getAttribute('data-id'),
          '3-0',
        )
        await page.locator('[data-act=pdfLayout]').click()
        assert.equal(await seventh.evaluate((n) => n.offsetHeight), 35)
        await page.evaluate(async () => await Promise.all([...document.images].map((i) => i.decode())))
      }
      shots.push(PNG.sync.read(await page.locator('#pages').screenshot()).data)
      assert.equal(
        await page.evaluate(() => localStorage.getItem('resume-wang-v1')),
        JSON.stringify(sample),
      )
      await page.goto(origin + '/#/gallery')
      await page.waitForSelector('.templateCard .paper')
      assert.ok(!(await page.locator('#dashboard').innerText()).includes(sample.info.name))
    } finally {
      await context.close()
      server.kill()
    }
  }
  assert.ok(shots[0].equals(shots[1]), 'Private resume preview differs')
  console.log(
    'Web heading positions and wrapping verified, two-page PDF layout matches, source unchanged, gallery isolated',
  )
} finally {
  await browser.close()
}

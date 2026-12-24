import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true })
  await page.goto('http://127.0.0.1:4178/#/gallery')
  const cards = page.locator('.thumb[data-desk="try"]')
  await cards.first().waitFor()
  const count = await cards.count()
  assert(count >= 32)
  const clipped = []
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded()
    const id = await card.getAttribute('data-ref')
    const paper = card.locator('.paper')
    await paper.waitFor()
    const size = await paper.evaluate(el => [el.offsetWidth, el.offsetHeight])
    // The wave sheet uses metric A4. Other designs use rounded PDF points.
    const expected = id === 'wave' ? [210 * 96 / 25.4, 297 * 96 / 25.4] : [595 * 96 / 72, 842 * 96 / 72]
    if (size.some((px, i) => px !== Math.round(expected[i]))) clipped.push([id, size])
  }
  assert.deepEqual(clipped, [])
  console.log(count, 'mobile gallery thumbnails passed')
} finally {
  await browser.close()
}

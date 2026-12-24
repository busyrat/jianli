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
    const paper = card.locator('.paper')
    await paper.waitFor()
    const size = await paper.evaluate(el => [el.offsetWidth, el.offsetHeight])
    if (size[0] !== 793 || size[1] !== 1123)
      clipped.push([await card.getAttribute('data-ref'), size])
  }
  assert.deepEqual(clipped, [])
  console.log(count, 'mobile gallery thumbnails passed')
} finally {
  await browser.close()
}

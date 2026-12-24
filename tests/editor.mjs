import assert from 'node:assert/strict'

// Measurements from the desktop editor. Use the public fictional sample.
export async function checkEditor(page, dir) {
  const loc = (selector) => page.locator(selector)
  const click = (selector) => loc(selector).first().click()
  const rect = async (selector) => {
    const { x, y, width, height } = await loc(selector).first().boundingBox()
    return [x, y, width, height].map(Math.round)
  }
  await page.setViewportSize({ width: 1920, height: 903 })
  assert.deepEqual(await rect('#basic .card'), [104, 302, 544, 99])
  assert.deepEqual((await rect('#pages .frame')).slice(0, 3), [947, 74, 720])
  await click('section[data-section="1"] .entry')
  assert.deepEqual(await rect('[data-key=title]'), [119, 402, 514, 40])
  assert.deepEqual(await rect('[data-key=role]'), [119, 490, 514, 40])
  assert.deepEqual(await rect('[data-key=dept]'), [119, 578, 245, 40])
  assert.deepEqual(await rect('[data-key=city]'), [388, 578, 245, 40])
  assert.deepEqual(await rect('[data-key=start]'), [119, 670, 245, 40])
  assert.deepEqual(await rect('[data-act=done]'), [549, 831, 84, 36])
  const rich = loc('.rich')
  await rich.fill('排版导出验证')
  await rich.selectText()
  await click('[data-cmd=bold]')
  await click('[data-cmd=justifyRight]')
  const line = loc('#pages .line').filter({ hasText: '排版导出验证' })
  assert.equal(await line.locator('b,strong').count(), 1)
  assert.equal(await line.evaluate((x) => getComputedStyle(x).textAlign), 'right')
  await page.reload()
  await line.waitFor()
  assert.equal(await line.evaluate((x) => getComputedStyle(x).textAlign), 'right')
  await click('section[data-section="1"] .entry')
  await rich.selectText()
  await click('[data-cmd=justifyLeft]')
  await click('[data-cmd=indent]')
  assert.ok(await line.evaluate((x) => parseFloat(getComputedStyle(x).marginLeft) > 0))
  await click('[data-cmd=outdent]')
  await click('[data-cmd=insertOrderedList]')
  assert.equal(await line.getAttribute('data-marker'), '1.')
  await click('[data-act=done]')
  const metrics = () =>
    loc('#pages .unit').evaluateAll((rows) =>
      rows.map((row) => [row.textContent, row.offsetTop, row.offsetHeight, row.offsetWidth]),
    )
  const web = await metrics()
  await click('[data-act=pdfLayout]')
  const edited = await metrics()
  assert.notDeepEqual(web, edited)
  await click('[data-act=webLayout]')
  assert.deepEqual(await metrics(), web)
  await click('#bar [data-act=preview]')
  assert.deepEqual(await metrics(), edited)
  await page.emulateMedia({ media: 'print' })
  assert.deepEqual(await metrics(), edited)
  await page.pdf({ path: dir + '/edited.pdf', preferCSSPageSize: true, printBackground: true })
  await page.emulateMedia({ media: 'screen' })
  await click('#bar [data-act=preview]')
  assert.deepEqual(await metrics(), web)
  await click('section[data-section="1"] .entry')
  const text = '跨页段落验证内容。'.repeat(900)
  await rich.fill(text)
  const segments = loc('#pages .line[data-id="1-0"]')
  assert.equal((await segments.allTextContents()).join(''), text)
  assert.ok((await segments.count()) >= 3)
  assert.ok(
    await segments.evaluateAll((nodes) =>
      nodes.every((n) => n.offsetTop + n.offsetHeight <= n.parentElement.clientHeight),
    ),
  )
  await page.setViewportSize({ width: 390, height: 844 })
  assert.ok(await loc('#editor').evaluate((e) => e.scrollWidth <= e.clientWidth))
  await page.setViewportSize({ width: 1536, height: 960 })
  console.log('Editor dimensions, rich formatting, persistence, print layout and long paragraphs passed')
}

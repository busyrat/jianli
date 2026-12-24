import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 840 } })
    p.setDefaultTimeout(4500)
    await p.addInitScript(() =>
      localStorage.setItem(
        'resume-wang-v1',
        JSON.stringify({
          title: '测试版本',
          info: { name: '旧姓名' },
          sections: [
            {
              title: '项目经历',
              type: 'work',
              items: [{ title: '历史项目', body: '<p>项目内容</p>'.repeat(100) }],
            },
          ],
        }),
      ),
    )
    await p.goto('http://127.0.0.1:4178/?local=1#/edit/main')
    await p.click('#basic .entry')
    await p.fill('[data-key=name]', '新姓名')
    await p.click('.actions [data-act=done]')
    const data = () => p.evaluate(() => JSON.stringify(localStorage))
    const latest = await data()
    let writes = 0
    p.on('request', (r) => {
      if (r.method() !== 'GET') writes++
    })
    const history = () => p.locator('[data-act=history]:visible').first().click()
    const preview = async () => {
      await p.click('[data-act=previewVersion]')
      await p.waitForSelector('.versionPages .frame')
      assert.match(await p.innerText('.versionPages'), /旧姓名/)
      assert((await p.locator('.versionPages .frame').count()) > 1)
      await p.locator('.versionScroll').evaluate((el) => (el.scrollTop = el.scrollHeight))
      assert(
        await p
          .locator('.versionScroll')
          .evaluate((el) => el.scrollTop > 0 && el.scrollWidth <= el.clientWidth),
      )
    }
    await history()
    await preview()
    await p.click('.versionHead [data-act=history]')
    await preview()
    await p.click('.versionHead [data-act=cancel]')
    await history()
    await preview()
    await p.click('[data-act=restoreVersion]')
    await p.click('#modal [data-act=cancel]')
    assert.equal(await data(), latest)
    assert.match(await p.innerText('#basic'), /新姓名/)
    assert.equal(writes, 0)
    await history()
    await preview()
    await p.click('[data-act=restoreVersion]')
    await p.click('#modal .primary')
    await p.locator('#basic').getByText('旧姓名').waitFor()
    await history()
    await p.locator('.historyRow').filter({ hasText: '恢复前' }).first().waitFor()
    console.log(width, 'read-only and restore passed')
    await p.close()
  }
} finally {
  await browser.close()
}

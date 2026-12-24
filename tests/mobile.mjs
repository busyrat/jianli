import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 820 },
    isMobile: true,
    hasTouch: true,
  })
  p.setDefaultTimeout(3500)
  await p.addInitScript(() => {
    if (!localStorage.getItem('resume-wang-v1'))
      localStorage.setItem(
        'resume-wang-v1',
        JSON.stringify({
          title: '产品设计师 · 林知夏',
          info: { name: '林知夏', phone: '13800000000', email: 'lin@example.com', job: '产品设计师' },
          sections: [
            {
              title: '工作经历',
              type: 'work',
              items: [
                {
                  title: '云杉科技有限公司',
                  role: '产品设计师',
                  dept: '体验设计部',
                  city: '杭州',
                  start: '2022-01',
                  end: '2025-06',
                  body: '<p>负责移动端设计系统与组件库维护。</p>'.repeat(55),
                },
                { title: '远山互动', role: '交互设计师', start: '2020-06', end: '2021-12' },
              ],
            },
            { title: '教育经历', type: 'edu', items: [{ title: '江南大学', role: '视觉传达设计' }] },
          ],
        }),
      )
  })
  await p.goto('http://127.0.0.1:4178/#/list')
  await p.locator('[data-desk=edit]:visible').first().click()
  await p.waitForSelector('.dock')
  const shot = (name) => p.screenshot({ path: 'tmp/mobile-' + name + '.png' })
  await shot('list')
  await p.locator('[data-id="0-0"] .entry').click()
  await shot('form')
  await p.locator('.form [data-key=title]').fill('青山设计')
  await p.locator('.actions [data-act=done]').click()
  await p.locator('.dock [data-act=preview]').click()
  await p.waitForSelector('.templateTrack .paper')
  await shot('preview')
  const pages = () => p.locator('#pages .frame').allTextContents()
  const mobile = await pages()
  const more = p.getByText('更多模板', { exact: true })
  await more.click()
  const grid = p.locator('.libraryGrid')
  await grid.locator('.paper').first().waitFor()
  assert.equal(await grid.locator('button').count(), 32)
  assert((await grid.innerText()).includes('青山设计'))
  await shot('library')
  for (const tab of ['推荐', '专业', '经典', '简约', '全部']) {
    await p.locator('.libraryTabs').getByText(tab).click()
    await grid.locator('.paper').first().waitFor()
    assert.equal(await grid.locator('button').count(), tab === '全部' ? 32 : 12)
  }
  await p.locator('.libraryBack').click()
  assert.deepEqual(await pages(), mobile)
  await more.click()
  await grid.locator('[data-v=ux]').click()
  await grid.waitFor({ state: 'hidden' })
  assert.equal(await p.locator('.templateTrack [aria-pressed=true]').getAttribute('data-v'), 'ux')
  await p.locator('.dock [data-act=undo]').click()
  assert.deepEqual(await pages(), mobile)
  const choice = p.locator('.templateTrack button[aria-pressed=false]').first()
  const nextId = await choice.getAttribute('data-v')
  await choice.click()
  assert.equal(await p.locator('.templateTrack [aria-pressed=true]').getAttribute('data-v'), nextId)
  await p.locator('.dock [data-act=undo]').click()
  assert.deepEqual(await pages(), mobile)
  assert(mobile.length > 1 && mobile.join('').includes('青山设计'))
  await p.locator('.dock').getByText('样式').click()
  await p.waitForSelector('.tools.showStyles')
  await p.locator('.dock').getByText('收起').click()
  await p.locator('#bar > button:first-child').click()
  await p.setViewportSize({ width: 320, height: 640 })
  await p.locator('#basic .entry').click()
  assert(await p.locator('.form').evaluate((el) => el.scrollWidth === el.clientWidth))
  await p.locator('.formTitle [data-act=done]').click()
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.reload()
  await p.waitForSelector('#pages .frame')
  if (!(await p.locator('body.preview').count())) await p.locator('#rail [data-act=preview]').click()
  assert.deepEqual(await pages(), mobile)
  console.log('mobile passed')
} finally {
  await browser.close()
}

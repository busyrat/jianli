import type { Resume } from './model'
import { all } from '@/features/dom'
export function plainResume() {
  return all('#pages .unit')
    .map((node) => {
      const marker = node.dataset.marker
      if (node.classList.contains('details'))
        return [...node.children]
          .map((child) => (child as HTMLElement).innerText)
          .filter(Boolean)
          .join('    ')
      return (marker ? marker + ' ' : '') + node.innerText
    })
    .join('\n')
}
export function reviewIssues(cv: Resume) {
  const issues: { msg: string; id: string }[] = [],
    b = cv.info
  const add = (msg: string, id = 'info') => issues.push({ msg, id })
  if (!b.name?.trim()) add('请填写姓名')
  if (!b.job?.trim()) add('建议填写求职意向')
  if (!b.phone?.trim() && !b.email?.trim()) add('请填写手机号码或邮箱')
  if (b.email && !/^\S+@\S+\.\S+$/.test(b.email?.trim())) add('邮箱格式有误')
  if (
    (b.phone && !/^\+?[\d\s()-]+$/.test(b.phone)) ||
    (b.phone && b.phone.replace(/\D/g, '').length < 7)
  )
    add('请核对手机号码')
  function month(s: string) {
    const m = s.trim().match(/^(\d{4})[.年\/-](\d{1,2})月?$/)
    return m && +m[2] >= 1 && +m[2] <= 12 ? Number(m[1]) * 12 + Number(m[2]) : 0
  }
  cv.sections.forEach((sec, i) => {
    if (sec.hidden) return
    sec.items.forEach((it, j) => {
      if (it.hidden) return
      const name = it.title || sec.title + '第 ' + (j + 1) + ' 段',
        id = i + '-' + j
      if (sec.type !== 'custom' && !it.title.trim()) add(name + ' 缺少标题', id)
      if (!it.body.replace(/<[^>]*>|&nbsp;/g, '').trim()) add(name + ' 缺少详细描述', id)
      if ((it.start && !month(it.start)) || (it.end && it.end !== '至今' && !month(it.end)))
        add(name + ' 请核对年月格式', id)
      else if (it.start && it.end && it.end !== '至今' && month(it.start) > month(it.end))
        add(name + ' 开始时间晚于结束时间', id)
      else if (!!it.start !== !!it.end) add(name + ' 起止时间不完整', id)
    })
  })
  all('#pages .paper').forEach((paper, i) => {
    const out = all('.unit', paper).find(
      (n) => n.offsetTop + n.offsetHeight > paper.offsetHeight + 1 || n.scrollWidth > n.clientWidth + 2,
    )
    if (out) add('第 ' + (i + 1) + ' 页内容超出边界', out.dataset.id)
  })
  return issues
}

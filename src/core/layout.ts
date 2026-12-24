import type { Resume } from './model'
import { designs, fonts } from '../templates/registry'
import { icon, esc } from './icons'
// Convert editable blocks into individual, measurable lines. Lists and indented
// blocks must remain splittable even when they span several printed pages.
function paragraphs(
  body: string,
  emit: (html: string, marker: string, align: string, level: number) => void,
) {
  const t = document.createElement('template')
  t.innerHTML = body
  function visit(node: Node, align = '', level = 0, marker = '', depth = 0) {
    let buf = '',
      index = 0
    function flush() {
      if (!buf) return
      emit(buf, marker, align, level)
      marker = ''
      buf = ''
    }
    for (const item of node.childNodes) {
      const child = item as HTMLElement
      const tag = child.localName
      const alignment = child.style?.textAlign || align
      if (['ul', 'ol', 'p', 'div', 'li', 'blockquote'].includes(tag)) {
        flush()
        if (tag === 'li') {
          visit(
            child,
            alignment,
            level,
            (node as Element).localName === 'ol' ? ++index + '.' : '•',
            depth,
          )
        } else if (tag === 'ul' || tag === 'ol') {
          visit(child, alignment, level + Number(depth > 0), '', depth + 1)
        } else {
          visit(child, alignment, level + Number(tag === 'blockquote'), marker, depth)
          marker = ''
        }
      } else if (tag === 'br') {
        if (!buf) buf = '<br>'
        flush()
      } else buf += child.outerHTML ?? esc(item.textContent)
    }
    flush()
  }
  visit(t.content)
}
// The classic template has separate browser and PDF typography. Keep the
// stored point-based settings intact when projecting them into the editor.
export function layoutDocument(cv: Resume, pages: HTMLElement, view: 'editor' | 'print' = 'print') {
  const s = cv.style,
    b = cv.info,
    r = s.size / 12
  const web = view === 'editor' && s.template === 'wave'
  const mm = 72 / 25.4
  const px = 72 / 96
  const margin = web ? 13 * mm * (s.margin / 35) : s.margin
  const topMargin = web ? 12 * mm * (s.top / 45) : s.top
  const line = Math.max(s.line * (web ? (18 * px) / 13 : 1), 10.5 * r)
  const space = web ? (s.space * 5 * px) / 4 : s.space
  const sheetWidth = web ? 210 * mm : 595
  const sheetHeight = web ? 297 * mm : 842
  const rows: HTMLElement[] = []
  function row(k: string, cls: string, html: string, marker = '') {
    const el = document.createElement('div')
    el.className = 'unit ' + cls
    el.dataset.id = k
    if (marker) {
      el.classList.add('numbered')
      el.dataset.marker = marker
    }
    el.innerHTML = html
    rows.push(el)
  }
  const traits = designs[s.template].traits,
    sidebar = /left|right/.test(traits)
  const contacts = [b.phone, b.email, b.city, b.website, b.extra]
    .filter(Boolean)
    .map(esc)
    .join(sidebar ? '<br>' : web ? '<span class="separator">|</span>' : ' 丨')
  row(
    'info',
    'identity',
    (b.photo ? '<img alt="证件照" src="' + b.photo + '">' : '') +
      '<b>' +
      esc(b.name) +
      '</b><div>' +
      contacts +
      '</div><span class="job">' +
      esc(b.job) +
      '</span>',
  )
  let ordinal = 0
  const date = (v?: string) =>
    esc(v).replace(/^(\d{4})[.\/-](\d{1,2})$/, (_, y, m) => y + '年' + m.padStart(2, '0') + '月')
  cv.sections.forEach((sec, i) => {
    const first = sec.items.findIndex((it) => !it.hidden)
    if (sec.hidden || first < 0) return
    row(
      i + '-' + first,
      'headline',
      (s.icons ? (traits ? icon(sec.type) : '<img src="assets/' + sec.type + '.png" alt="">') : '') +
        '<span>' +
        esc(sec.title) +
        '</span>',
    )
    rows.at(-1)!.dataset.ordinal = String(++ordinal).padStart(2, '0')
    sec.items.forEach((it, j) => {
      if (it.hidden) return
      const k = i + '-' + j
      const dates = [it.start, it.end]
        .filter(Boolean)
        .map(date)
        .join(web ? ' - ' : '  - ')
      if (it.title || dates)
        row(k, 'details first', '<b>' + esc(it.title) + '</b><span>' + dates + '</span>')
      if (it.role || it.dept || it.city)
        row(
          k,
          'details',
          '<div>' +
            esc([it.role, it.dept].filter(Boolean).join(' ')) +
            '</div><span>' +
            esc(it.city) +
            '</span>',
        )
      paragraphs(it.body, (html, n, align, level) => {
        row(k, it.extraGap && n === '2.' ? 'line spaced' : 'line', html, n)
        const line = rows.at(-1)!
        if (align) line.style.textAlign = align
        if (level) line.style.marginLeft = Math.min(level, 4) * 1.667 + 'em'
      })
    })
  })
  pages.replaceChildren()
  const rail = 171
  function pageAt(index: number) {
    if (pages.children[index]) return pages.children[index].firstChild as HTMLElement
    const frame = document.createElement('div')
    frame.className = web ? 'frame webFrame' : 'frame'
    const paper = document.createElement('article')
    paper.className = 'paper ' + s.template + (traits ? ' themed ' + traits : '')
    if (web) paper.classList.add('webPaper')
    paper.style.cssText =
      'padding:0 ' +
      margin +
      'pt;font-size:' +
      s.size +
      'px;--lh:' +
      line +
      'pt;--head:' +
      Math.max(b.photo ? 70 : 40, 87.6 * r) +
      'pt;--color:' +
      s.color +
      ';--rail:' +
      rail +
      'pt'
    paper.style.fontFamily = fonts[s.font]
    paper.style.setProperty('--gutter', margin + 'pt')
    paper.style.setProperty('--headingHeight', 21 * r + 'pt')
    if (s.template === 'wave' || s.template === 'center')
      paper.innerHTML = '<img class="wave" src="assets/wave.png" alt="">'
    frame.append(paper)
    pages.append(frame)
    return paper
  }
  // The on-screen sheet is scaled from an integer CSS width. Allow a single
  // CSS pixel for fractional millimetres at the bottom of its content area.
  const bottom = sheetHeight - (web ? topMargin - px : Math.max(16, s.top * 0.68))
  const has = (el: HTMLElement, c: string) => el?.classList.contains(c)
  // An oversized description can span pages. Split only at a measured line boundary.
  function split(el: HTMLElement, limit: number) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const range = document.createRange(),
      base = el.getBoundingClientRect().top
    let node
    while ((node = walker.nextNode() as Text | null)) {
      let lo = 0,
        hi = node.length
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        range.setStart(node, mid)
        range.setEnd(node, mid + 1)
        if ((range.getBoundingClientRect().bottom - base) * 0.75 > limit) hi = mid
        else lo = mid + 1
      }
      if (lo < node.length) {
        if (lo > 0 && /[\uDC00-\uDFFF]/.test(node.data[lo])) lo--
        const rest = el.cloneNode(false) as HTMLElement
        rest.dataset.marker = ''
        range.setStart(node, lo)
        range.setEnd(el, el.childNodes.length)
        rest.append(range.extractContents())
        return rest
      }
    }
  }
  // Flow the narrow column first. Subsequent sheets regain their full width
  // as soon as all the sidebar content has been placed.
  function flow(items: HTMLElement[], side: boolean) {
    let index = 0,
      paper!: HTMLElement,
      y = 0,
      left = 0,
      right = 0,
      heights: number[] = []
    function begin(start: number, top: number) {
      paper = pageAt(index++)
      if (side) paper.classList.add('withRail')
      const narrow = paper.classList.contains('withRail'),
        prevWidth = sheetWidth - left - right
      y = top
      const outer = side ? 16 : margin,
        inner = side ? 595 - rail + 16 : rail + s.margin
      left = narrow ? inner : outer
      right = outer
      if (side !== traits.includes('right')) [left, right] = [right, left]
      if (start && sheetWidth - left - right === prevWidth) return
      const pending = items.slice(start)
      for (const el of pending) {
        el.classList.toggle('side', side)
        if (sidebar)
          el.style.width =
            'calc(' + (595 - left - right) + 'pt - ' + (el.style.marginLeft || '0px') + ')'
      }
      paper.append(...pending)
      const measured = pending.map((el) => el.getBoundingClientRect().height * 0.75)
      heights = start ? heights.slice(0, start).concat(measured) : measured
    }
    begin(0, topMargin)
    for (let i = 0; i < items.length; i++) {
      const el = items[i],
        heading = has(el, 'headline')
      let h = heights[i],
        needed = h
      if (heading || has(el, 'first'))
        needed +=
          Math.min(heights[i + 1] || 0, 2 * line) +
          space +
          (heading && has(items[i + 1], 'first') ? line : 0)
      if (has(el, 'spaced')) y += space
      if (i && y + needed > bottom) {
        const continuation = web ? 38 * px : 19.4
        begin(i, topMargin + (!traits && heading ? continuation * r : 0))
        h = heights[i]
      }
      paper.append(el)
      el.style.position = 'absolute'
      el.style.left = left + 'pt'
      el.style.right = right + 'pt'
      el.style.top = y + 'pt'
      if (has(el, 'identity') && /wash|banner/.test(traits)) {
        paper.classList.add('hasBanner')
        paper.style.setProperty('--bannerHeight', y + h - 9 + 'pt')
      }
      if (y + h > bottom && has(el, 'line')) {
        const rest = split(el, bottom - y - 1)
        if (rest && el.textContent) {
          paper.append(rest)
          items.splice(i + 1, 0, rest)
          heights.splice(i + 1, 0, rest.getBoundingClientRect().height * 0.75)
        }
      }
      const next = items[i + 1]
      if (web) {
        y += h + (has(el, 'identity') ? 23 * px * r : heading ? 9 * px * r : space)
        // A list has its own bottom spacing in addition to each item's padding.
        if (has(el, 'numbered') && (!has(next, 'numbered') || next.dataset.id !== el.dataset.id))
          y += space
        if (i && has(next, 'headline')) y += 10 * px * r
      } else {
        y += h + (has(el, 'identity') ? 0 : heading ? (traits ? 5 : 2) * r : space)
        if (i > 0 && has(next, 'headline')) y += (traits ? 6 : 1.75) * r
      }
    }
  }
  if (sidebar) {
    const side: HTMLElement[] = [],
      main: HTMLElement[] = []
    for (const row of rows) {
      const section = cv.sections[Number(row.dataset.id!.split('-')[0])]
      ;(!section ||
      section.type === 'edu' ||
      /技能|个人优势|个人简介|语言|证书|技术栈|研究方向|设计工具/.test(section.title)
        ? side
        : main
      ).push(row)
    }
    flow(side, true)
    if (main.length) flow(main, false)
  } else flow(rows, false)
}

import { studio } from '@/services/share'
import { displayMenu } from './menu'
import { $, all } from './dom'
import { plainResume, reviewIssues } from '@/core/review'
import { flushSync } from 'react-dom'
import { update, tabs } from '@/stores/workspace'
import { bindHistory } from './versions'
import { bindLibrary } from './library'
import { dialog, promptText } from './dialog'
import {
  emptyIndex,
  indexKey,
  localOriginal,
  readCatalog,
  readDoc,
  storeDraft,
  writeCatalog,
  safeHTML,
  validate,
} from '@/services/storage'
import { layoutDocument } from '@/core/layout'
import { esc, btn, icon, small } from '@/core/icons'
import type { Style } from '@/core/model'
import { fresh, defaults, templates, templateStyle } from '@/templates/registry'

export function mount(signal: AbortSignal) {
  const editor = $('#editor'),
    viewer = $('#viewer'),
    pages = $('#pages'),
    popup = $('#popup'),
    modal = $<HTMLDialogElement>('#modal')
  const picker = $<HTMLDialogElement>('#picker'),
    desk = $('#dashboard')
  const undo: string[] = [],
    redo: string[] = []

  let catalog = emptyIndex(),
    current = '',
    tab = 'list',
    autoTime = 0
  let cv = fresh(),
    active = '',
    preview = false,
    pdfLayout = false,
    printing = false,
    zoom = 720,
    menu = '',
    timer = 0,
    failed = false
  const activeDocs = () => catalog.docs.filter((d) => !d.deleted).sort((a, b) => b.updated - a.updated)
  function loadCatalog() {
    try {
      catalog = readCatalog()
    } catch {
      toast('无法读取本地简历库，请检查浏览器存储')
    }
  }
  function writeIndex() {
    writeCatalog(catalog)
  }
  function commit() {
    try {
      writeIndex()
      return true
    } catch {
      loadCatalog()
      toast('保存失败，请检查浏览器存储空间')
      return false
    }
  }
  function recordPrint() {
    catalog.prints.unshift({ id: current, title: cv.title, time: Date.now() })
    catalog.prints.length = Math.min(catalog.prints.length, 30)
    commit()
  }

  function showDesk() {
    document.body.className = 'desk'
    preview = false
    current = active = ''
    pages.replaceChildren()
    document.title = tab === 'home' ? '简历工作台 · 在线制作简历' : tabs[tab] + ' · 简历工作台'
    update({
      ready: true,
      tab,
      current,
      active,
      preview,
      catalog: structuredClone(catalog),
      draft: fresh(),
    })
    desk.scrollTop = 0
  }
  function publish(resetForm = false) {
    if (signal.aborted) return
    flushSync(() =>
      update((s) => ({
        ready: true,
        current,
        active,
        preview,
        pdfLayout,
        failed,
        draft: structuredClone(cv),
        revision: s.revision + Number(resetForm),
      })),
    )
  }
  function paint() {
    layoutDocument(cv, pages, preview || printing || pdfLayout ? 'print' : 'editor')
    scale()
    updateTip()
  }
  function render() {
    publish(true)
    paint()
    document.title = cv.title
  }
  function change() {
    save()
    render()
  }
  function sidebar() {
    publish()
    updateTip()
  }
  function bar() {
    publish()
  }
  function listen<K extends keyof DocumentEventMap>(
    target: Document | HTMLElement,
    name: K,
    fn: (event: DocumentEventMap[K] & { target: HTMLElement }) => void,
  ) {
    target.addEventListener(name, fn as EventListener, { signal })
  }
  function toast(msg: string) {
    clearTimeout(timer)
    $('#toast').textContent = msg
    $('#toast').hidden = false
    timer = window.setTimeout(() => ($('#toast').hidden = true), 2600)
  }
  let last = JSON.stringify(cv),
    lastEdit = 0
  function save(group = false) {
    const next = JSON.stringify(cv)
    if (next !== last) {
      if (Date.now() - autoTime > 300000) {
        snapshot('自动保存', last, true)
        autoTime = Date.now()
      }
      if (!group || Date.now() - lastEdit > 700) undo.push(last)
      if (undo.length > 45) undo.shift()
      lastEdit = group ? Date.now() : 0
      redo.length = 0
      last = next
    }
    try {
      storeDraft(catalog, current, last)
      failed = false
    } catch {
      failed = true
      toast('本地保存失败，请导出 JSON 备份')
    }
    document.title = cv.title
    if (group) publish()
  }
  function historyStep(from: string[], to: string[]) {
    if (!from.length) return toast('没有更多记录')
    to.push(last)
    last = from.pop()!
    cv = JSON.parse(last)
    lastEdit = 0
    active = ''
    save()
    render()
  }
  function updateTip() {
    const tip = $('.tip')
    if (tip)
      tip.textContent =
        pages.children.length +
        ' 页 · ' +
        cv.sections
          .filter((s) => !s.hidden)
          .reduce((n, s) => n + s.items.filter((it) => !it.hidden).length, 0) +
        ' 段'
  }
  // Lay out individual paragraphs at print size, then scale only the page frames.
  function scale() {
    const mobile = preview && matchMedia('screen and (max-width: 850px)').matches
    const w = mobile ? Math.floor(Math.min(viewer.clientWidth * .84, Math.max(165,(viewer.clientHeight - 176) * 595 / 842))) : Math.min(preview ? 900 : zoom, Math.max(250, viewer.clientWidth - 32)),
      web = pages.firstElementChild?.classList.contains('webFrame'),
      ratio = w / (web ? Math.round((210 * 96) / 25.4) : (595 * 4) / 3)
    pages.style.width = w + 'px'
    for (const f of pages.children) {
      ;(f as HTMLElement).style.height = (web ? (ratio * 297 * 96) / 25.4 : (w * 842) / 595) + 'px'
      ;(f.firstChild as HTMLElement).style.transform = 'scale(' + ratio + ')'
    }
  }
  function jump(k: string) {
    active = k
    sidebar()
    if (!k || matchMedia("screen and (max-width: 850px)").matches) return
    const card = $('.card[data-id="' + k + '"]')
    if (card) {
      const inset = parseFloat(getComputedStyle(editor).scrollPaddingTop) || 0
      editor.scrollBy({
        top: card.getBoundingClientRect().top - editor.getBoundingClientRect().top - inset - 16,
        behavior: 'instant',
      })
    }
    const el = $('.unit[data-id="' + k + '"]')
    if (el) {
      const top = el.getBoundingClientRect().top
      if (top < 70 || top > innerHeight - 140) viewer.scrollBy({ top: top - 150, behavior: 'smooth' })
    }
  }
  function confirmEdit(title: string, fn: () => void) {
    dialog(title, '<p>操作后可通过左侧撤销按钮恢复。</p>', () => {
      fn()
      active = ''
      change()
    })
  }
  function closeMenu() {
    popup.hidden = true
    menu = ''
  }
  function showMenu(k: string, el: HTMLElement) {
    menu = k
    displayMenu(popup, k, el, cv, current)
  }
  function move<T>(list: T[], i: number, delta: number) {
    const j = i + delta
    if (j < 0 || j >= list.length) return false
    ;[list[i], list[j]] = [list[j], list[i]]
    return true
  }
  function sortItems(i: number) {
    const sec = cv.sections[i]
    dialog(
      '调整' + sec.title + '顺序',
      sec.items
        .map(
          (it, j) =>
            '<div class="row" data-id="' +
            i +
            '-' +
            j +
            '"><span class="spacer">' +
            esc(it.title || '第 ' + (j + 1) + ' 段') +
            '</span>' +
            small('moveUp', 'up', '上移') +
            small('moveDown', 'down', '下移') +
            '</div>',
        )
        .join(''),
    )
  }
  function check(printing = false) {
    const issues = reviewIssues(cv)
    const rows = issues
      .map((o) => btn('locate', esc(o.msg) + icon('next'), '', 'issue', '', 'data-v="' + o.id + '"'))
      .join('')
    const info =
      '<p>A4 · ' +
      pages.children.length +
      ' 页 · ' +
      plainResume().replace(/\s/g, '').length +
      ' 字符</p>'
    dialog(
      printing ? '导出前检查' : '简历检查',
      info +
        (rows || '<p class="complete">联系方式、日期和页面边界检查通过。</p>') +
        (printing
          ? '<p>请在打印窗口选择「另存为 PDF」，纸张选 A4，缩放 100%，无边距并关闭页眉页脚。</p>'
          : ''),
      printing ? printResume : undefined,
      '继续导出',
    )
  }
  async function printResume() {
    const id = current
    await document.fonts.ready
    paint()
    await Promise.all(all<HTMLImageElement>('#pages img').map((im) => im.decode().catch(() => {})))
    if (id !== current) return
    recordPrint()
    window.print()
  }
  function fit() {
    if (pages.children.length === 1) return toast('简历已在一页内')
    const before = { ...cv.style }
    for (const [size, line, space, top] of [
      [12, 12, 2, 32],
      [11, 11, 1, 25],
      [10, 10, 1, 20],
      [9, 9, 0, 15],
      [9, 8.5, 0, 15],
      [8, 8, 0, 15],
    ]) {
      Object.assign(cv.style, { size, line, space, top, margin: top })
      paint()
      if (pages.children.length === 1) {
        save()
        bar()
        return toast('已调整至一页，可撤销恢复')
      }
    }
    cv.style = before
    paint()
    toast('内容较多，已保留原排版，请精简后重试')
  }
  const { snapshot, historyDialog, openVersion, deleteVersion } = bindHistory({
    current: () => current,
    latest: () => last,
    toast,
    restore(data) {
      cv = data
      active = ''
      change()
      return !failed
    },
  })
  function togglePreview() {
    preview = !preview
    document.body.classList.toggle('preview', preview)
    if (preview) pages.scrollLeft = viewer.scrollTop = 0
    bar()
    paint()
  }
  function setPdfLayout(enabled: boolean) {
    if (preview || cv.style.template !== 'wave' || pdfLayout === enabled) return
    pdfLayout = enabled
    bar()
    paint()
  }
  function format(cmd: string) {
    const rich = $('.rich')
    rich.focus()
    function apply(value?: string) {
      const selection = getSelection()
      if (!selection?.anchorNode || !rich.contains(selection.anchorNode)) return
      document.execCommand(cmd, false, value)
      rich.dispatchEvent(new Event('input', { bubbles: true }))
    }
    if (cmd !== 'createLink') return apply()
    const sel = getSelection()
    if (!sel || sel.isCollapsed) return toast('请先选择需要链接的文字')
    const range = sel.getRangeAt(0).cloneRange()
    promptText('输入网址', 'https://', (url) => {
      if (!/^https?:\/\/\S+/i.test(url)) return toast('请输入有效的 http 或 https 网址')
      rich.focus()
      sel.removeAllRanges()
      sel.addRange(range)
      apply(url)
    })
  }
  listen(document, 'selectionchange', () => {
    const rich = document.activeElement
    if (!rich?.matches('.rich')) return
    for (const button of all<HTMLElement>('.format [data-cmd]')) {
      const command = button.dataset.cmd!
      if (
        [
          'bold',
          'italic',
          'underline',
          'insertOrderedList',
          'insertUnorderedList',
          'justifyLeft',
          'justifyRight',
          'justifyFull',
        ].includes(command)
      )
        button.setAttribute('aria-pressed', String(document.queryCommandState(command)))
    }
  })
  listen(document, 'mousedown', (e) => {
    if (e.target.closest<HTMLElement>('[data-act="format"]')) e.preventDefault()
  })
  listen(document, 'paste', (e) => {
    if (e.target.closest<HTMLElement>('.rich')) {
      e.preventDefault()
      document.execCommand('insertText', false, e.clipboardData!.getData('text/plain'))
    }
  })
  listen(document, 'click', async (e) => {
    const el = e.target.closest<HTMLElement>('[data-act]'),
      a = el?.dataset.act!
    if (e.target.closest<HTMLElement>('a')) {
      if (e.target.closest<HTMLElement>('.rich')) e.preventDefault()
      return
    }
    const isPopup = popup.contains(e.target)
    if (!isPopup && !el) closeMenu()
    if (!el) {
      const unit = e.target.closest<HTMLElement>('.unit')
      if (unit) {
        if (preview) togglePreview()
        jump(unit.dataset.id!)
      }
      return
    }
    const k = el.closest<HTMLElement>('[data-id]')?.dataset.id
    const [i, j] = k
      ? k.split('-').map(Number)
      : [Number(el.closest<HTMLElement>('[data-section]')?.dataset.section)]
    const sec = cv.sections[i],
      v = el.dataset.v!
    if (a === 'templates') return openPicker(cv.style.template)
    if (['color', 'headings', 'margin', 'space', 'line', 'manage', 'backup', 'more'].includes(a)) {
      if (menu === a) return closeMenu()
      return showMenu(a, el)
    }
    if (!['sectionUp', 'sectionDown'].includes(a)) closeMenu()
    switch (a) {
      case 'library':
        return backToDesk()
      case 'home':
        editor.scrollTop = viewer.scrollTop = 0
        return jump('')
      case 'basic':
        return jump(active === 'info' ? '' : 'info')
      case 'toggle':
        return jump(active === k ? '' : k!)
      case 'done':
        return jump('')
      case 'quickTemplate': {
        if (!preview || !Object.hasOwn(templates, v)) return
        const library = el.closest<HTMLDialogElement>('.mobileLibrary')
        library?.close()
        if (cv.style.template !== v) {
          cv.style = templateStyle(v, cv.style)
          change()
          pages.scrollLeft = 0
          if (library && !failed) toast('已使用')
        }
        $('.templateTrack [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' })
        return
      }
      case 'preview':
        return togglePreview()
      case 'format':
        return format(el.dataset.cmd!)
      case 'webLayout':
      case 'pdfLayout':
        return setPdfLayout(a === 'pdfLayout')
      case 'fit':
        setPdfLayout(true)
        return fit()
      case 'check':
        setPdfLayout(true)
        return check()
      case 'undo':
        return historyStep(undo, redo)
      case 'redo':
        return historyStep(redo, undo)
      case 'history':
        return historyDialog()
      case 'snapshot':
        modal.close()
        return promptText('版本名称', cv.info.job || cv.title, async (name) => {
          if (await snapshot(name, last)) historyDialog()
        })
      case 'restoreVersion':
        modal.close()
        return openVersion(v)
      case 'removeVersion':
        modal.close()
        return deleteVersion(v)
      case 'locate':
        modal.close()
        if (preview) togglePreview()
        return jump(v)
      case 'cancel':
        return modal.close()
      case 'rename':
        return promptText('简历名称', cv.title, (t) => {
          cv.title = t
          change()
        })
      case 'renameSection':
        return promptText('模块名称', sec.title, (t) => {
          sec.title = t
          change()
        })
      case 'addSection':
        return promptText('添加模块', '', (t) => {
          cv.sections.push({ title: t, type: 'custom', items: [{ title: '', body: '' }] })
          change()
          if (preview) togglePreview()
          jump(cv.sections.length - 1 + '-0')
        })
      case 'deleteSection':
        return confirmEdit('删除「' + sec.title + '」及全部经历？', () => cv.sections.splice(i, 1))
      case 'visibility':
        sec.items[j].hidden = !sec.items[j].hidden
        return change()
      case 'delete':
        return confirmEdit('删除这段' + sec.title + '？', () => sec.items.splice(j, 1))
      case 'add':
        sec.items.push({ title: '', body: '' })
        save()
        jump(i + '-' + (sec.items.length - 1))
        return paint()
      case 'duplicate':
        sec.items.splice(j + 1, 0, { ...sec.items[j] })
        save()
        jump(i + '-' + (j + 1))
        return paint()
      case 'sort':
        return sortItems(i)
      case 'moveUp':
      case 'moveDown': {
        const d = a === 'moveUp' ? -1 : 1
        if (!move(sec.items, j, d)) return
        active = ''
        change()
        return modal.open ? sortItems(i) : jump(i + '-' + (j + d))
      }
      case 'sectionUp':
      case 'sectionDown':
        if (move(cv.sections, i, a === 'sectionUp' ? -1 : 1)) {
          active = ''
          save()
          sidebar()
          paint()
          showMenu('manage', $('#bar [data-act="manage"]'))
        }
        return
      case 'pick':
        cv.style.color = v
        return change()
      case 'reset':
        cv.style = { ...defaults }
        return change()
      case 'restore': {
        const original = localOriginal()
        if (current === 'main' && original)
          return confirmEdit('恢复 PDF 原始内容和排版？', () => (cv = validate(original)))
        return toast('没有本地原稿')
      }
      case 'photo':
        return $('#upload').click()
      case 'removePhoto':
        cv.info.photo = ''
        return change()
      case 'import':
        return $('#backup').click()
      case 'export': {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' }),
        )
        link.download = cv.title + '.json'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 3000)
        return
      }
      case 'print':
        setPdfLayout(true)
        await document.fonts.ready
        paint()
        return check(true)
      case 'text': {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([plainResume()], { type: 'text/plain;charset=utf-8' }))
        a.download = cv.title + '.txt'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 2000)
        return
      }
      case 'help':
        return dialog(
          '使用帮助',
          '<p>点击左侧卡片或预览文字展开编辑，修改自动保存在当前浏览器。建议定期在「备份恢复」导出 JSON。</p><p>在「模块管理」中调整顺序和显隐。点击「导出 PDF」，在打印窗口选择「另存为 PDF」，使用 A4、100% 缩放、无边距并关闭页眉页脚。</p><p>编辑区外使用 ⌘ Z 或 Ctrl Z 撤销，按 Esc 退出预览。</p>',
        )
    }
  })
  listen(document, 'input', (e) => {
    const el = e.target as HTMLInputElement,
      field = el.dataset.key,
      setting = el.dataset.setting
    if (setting) {
      const v =
        el.type === 'checkbox'
          ? el.checked
          : typeof defaults[setting as keyof Style] === 'number'
            ? Number(el.value)
            : el.value
      Object.assign(cv.style, { [setting]: v })
      if (el.type === 'range') el.nextElementSibling!.textContent = String(v)
      if (setting === 'color') $('.swatch').style.setProperty('--c', String(v))
      save(true)
      paint()
      return
    }
    if (el.dataset.show !== undefined) {
      cv.sections[Number(el.dataset.show)].hidden = !el.checked
      active = ''
      save()
      sidebar()
      paint()
      return
    }
    if (!field && !el.matches('.rich')) return
    const card = el.closest<HTMLElement>('.card')!,
      id = card.dataset.id!,
      [i, j] = id.split('-').map(Number)
    const it = id === 'info' ? cv.info : cv.sections[i].items[j]
    Object.assign(it, field ? { [field]: el.value } : { body: safeHTML(el.innerHTML) })
    save(true)
    paint()
  })
  $('#upload').onchange = async (e) => {
    const input = e.target as HTMLInputElement,
      file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const im = await createImageBitmap(file)
      const c = document.createElement('canvas')
      c.width = 464
      c.height = 552
      const scale = Math.max(c.width / im.width, c.height / im.height),
        w = im.width * scale,
        h = im.height * scale
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h)
      im.close()
      cv.info.photo = c.toDataURL('image/jpeg', 0.93)
      change()
    } catch {
      toast('无法读取照片，请使用 JPG 或 PNG 图片')
    }
  }
  $('#backup').onchange = async (e) => {
    const input = e.target as HTMLInputElement,
      file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const data = validate(JSON.parse(await file.text()))
      confirmEdit('用备份替换当前简历？', () => (cv = data))
    } catch {
      toast('备份格式无效，请选择本工具导出的 JSON 文件')
    }
  }
  listen(document, 'keydown', (e) => {
    if (picker.open || modal.open || document.body.classList.contains('desk')) return
    if (e.key === 'Escape') {
      if (menu) closeMenu()
      else if (preview) togglePreview()
      else jump('')
    }
    if (e.key === 'Enter' && e.target.matches('.entry')) e.target.click()
    if (e.target.closest<HTMLElement>('input,select,.rich')) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      if (e.shiftKey) historyStep(redo, undo)
      else historyStep(undo, redo)
    }
  })
  function openPicker(id: string) {
    closeMenu()
    update({ picker: id })
  }
  listen(picker, 'click', (e) => {
    const b = e.target.closest<HTMLElement>('[data-choice]')
    if (!b) return
    const picked = $('.pickFooter', picker).dataset.template!
    const style = $<HTMLInputElement>('#keepStyle')?.checked
      ? { ...cv.style, template: picked }
      : templateStyle(picked, current ? cv.style : undefined)
    picker.close()
    if (b.dataset.choice === 'apply') {
      cv.style = style
      change()
      viewer.scrollTop = 0
      toast('已应用「' + templates[picked] + '」，可撤销')
    }
    if (b.dataset.choice === 'blank') createDoc(picked)
    if (b.dataset.choice === 'copy') chooseCopySource(picked)
  })
  function visit(hash: string): void {
    if (location.hash === hash) return route()
    location.hash = hash
  }
  function backToDesk() {
    if (failed)
      return dialog(
        '当前简历尚未保存',
        '<p>请先用「备份恢复」导出当前 JSON。返回后会丢失未保存的更改。</p>',
        () => visit('#/list'),
        '仍然返回',
      )
    visit('#/list')
  }

  function route(): void {
    closeMenu()
    modal.close()
    picker.close()
    loadCatalog()
    const [, view, id, mode] = location.hash.split('/')
    if (view !== 'edit' || !activeDocs().some((d) => d.id === id)) {
      if (tab !== view || current) update({ query: '', keyword: '', category: '全部' })
      tab = (!view || view === 'home') && location.origin !== studio ? 'home' : Object.hasOwn(tabs, view) ? view : 'list'
      return showDesk()
    }
    try {
      cv = readDoc(id)
    } catch {
      toast('未找到该简历')
      return visit('#/list')
    }
    current = id
    autoTime = 0
    update({ selectedId: id })
    active = ''
    last = JSON.stringify(cv)
    lastEdit = 0
    undo.length = redo.length = 0
    failed = false
    pdfLayout = false
    preview = mode === 'preview'
    document.body.className = preview ? 'preview' : ''
    render()
    editor.scrollTop = viewer.scrollTop = 0
    if (mode === 'basic') jump('info')

    if (mode === 'print') {
      history.replaceState(null, '', '#/edit/' + id)
      $('#bar [data-act="print"]').click()
    }
  }
  const { createDoc, chooseCopySource } = bindLibrary({
    getCatalog: () => catalog,
    toast,
    openPicker,
    loadCatalog,
    commit,
    showDesk,
    visit,
    signal,
  })
  // Browser print shortcuts also use the PDF metrics, even from web view.
  window.addEventListener(
    'beforeprint',
    () => {
      if (!current || !pages.querySelector('.webPaper')) return
      printing = true
      paint()
    },
    { signal },
  )
  window.addEventListener(
    'afterprint',
    () => {
      if (!printing) return
      printing = false
      if (current) paint()
    },
    { signal },
  )
  window.addEventListener('resize', scale, { signal })
  window.addEventListener('hashchange', route, { signal })
  window.addEventListener('lan-update', route, { signal })
  window.addEventListener(
    'storage',
    (e) => {
      if (e.key === indexKey) {
        loadCatalog()
        if (!current && !modal.open && !picker.open) showDesk()
      }
    },
    { signal },
  )
  signal.addEventListener('abort', () => {
    clearTimeout(timer)
    for (const id of ['upload', 'backup', 'bring']) $('#' + id).onchange = null
  })
  route()
  Promise.all([document.fonts.load('12px Resume'), document.fonts.load('bold 12px Resume')]).then(() => {
    if (signal.aborted) return
    if (current) paint()
  })
}

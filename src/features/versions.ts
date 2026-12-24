import { layoutDocument } from '@/core/layout'
import { newId } from '@/services/localId'
import type { Version, Resume } from '@/core/model'
import { versions } from '@/services/history'
import { validate, clockText } from '@/services/storage'
import { dialog } from './dialog'
import { btn, esc } from '@/core/icons'
interface HistoryOptions {
  current: () => string
  latest: () => string
  toast: (msg: string) => void
  restore: (resume: Resume) => boolean
}
export function bindHistory({ current, latest, toast, restore }: HistoryOptions) {
  let versionList: Version[] = []
  async function snapshot(name: string, data: string, automatic = false) {
    const id = current()
    try {
      await versions(id, (items) => {
        if (automatic && items[0]?.data === data) return items
        items.unshift({ id: newId(), time: Date.now(), name, data, automatic })
        let autoCount = 0
        return items.filter((v) => !v.automatic || ++autoCount <= 8)
      })
      return true
    } catch {
      toast('版本保存失败，请使用 JSON 备份')
      return false
    }
  }
  async function historyDialog() {
    const id = current()
    try {
      versionList = await versions(id)
    } catch {
      return dialog('版本历史', '<p>无法访问此浏览器的版本库，请使用 JSON 备份。</p>')
    }
    if (id !== current()) return
    const rows = versionList
      .map((it, j) => {
        const data = JSON.parse(it.data)
        const attr = 'data-v="' + j + '"'
        return (
          '<div class="historyRow"><div>' +
          esc(it.name) +
          '<small>' +
          clockText(it.time) +
          ' · ' +
          esc(data.info.job || data.title) +
          '</small></div>' +
          btn('previewVersion', '预览', 'eye', 'soft', '', attr) +
          btn('removeVersion', '', 'trash', 'small', '删除版本', attr) +
          '</div>'
        )
      })
      .join('')
    dialog(
      '版本历史',
      '<p>自动保留最近 8 个版本，命名版本可长期保留在此浏览器中。</p>' +
        btn('snapshot', '保存当前版本', 'plus', 'outline') +
        rows,
    )
  }
  function previewVersion(v: string) {
    const it = versionList[Number(v)]
    const resume = validate(JSON.parse(it.data))
    const modal = document.querySelector<HTMLDialogElement>('#modal')!
    modal.innerHTML =
      '<div class="versionView"><div class="versionHead">' +
      btn('history', '返回列表', 'back') +
      '<strong>' +
      esc(it.name) +
      '</strong>' +
      btn('cancel', '关闭') +
      '</div>' +
      '<div class="versionScroll" tabindex="0" aria-label="历史简历只读预览"><div class="versionPages"></div></div>' +
      '<div class="versionFoot"><span></span>' +
      btn('restoreVersion', '恢复此版本', '', 'outline', '', 'data-v="' + v + '"') +
      '</div></div>'
    const sheets = modal.querySelector<HTMLElement>('.versionPages')!
    const meta = modal.querySelector<HTMLElement>('.versionFoot span')!
    const resize = () => {
      const w = Math.min(sheets.clientWidth, (595 * 4) / 3)
      for (const frame of sheets.querySelectorAll<HTMLElement>('.frame')) {
        frame.style.width = w + 'px'
        const paper = frame.querySelector<HTMLElement>('.paper')!
        const ratio = w / paper.offsetWidth
        frame.style.height = ratio * paper.offsetHeight + 'px'
        paper.style.transform = 'scale(' + ratio + ')'
      }
    }
    const draw = () => {
      if (!sheets.isConnected || !modal.open) return
      layoutDocument(resume, sheets)
      sheets.inert = true
      meta.textContent = '只读 · ' + clockText(it.time) + ' · 共 ' + sheets.childElementCount + ' 页'
      resize()
    }
    draw()
    if (document.fonts.status === 'loading') document.fonts.ready.then(draw)
    const observer = new ResizeObserver(resize)
    observer.observe(sheets)
    modal.addEventListener(
      'close',
      () => {
        observer.disconnect()
        sheets.replaceChildren()
      },
      { once: true },
    )
    modal.querySelector('button')!.focus()
  }
  function openVersion(v: string) {
    const it = versionList[Number(v)]
    dialog(
      '恢复「' + it.name + '」？',
      '<p>恢复前会自动保留当前内容。</p>',
      async () => {
        const id = current()
        if (!(await snapshot('恢复前', latest(), true)) || id !== current()) return
        if (restore(validate(JSON.parse(it.data)))) toast('已恢复版本')
      },
      '恢复',
    )
  }
  function deleteVersion(v: string) {
    const target = versionList[Number(v)].id
    dialog(
      '删除此版本？',
      '<p>当前简历保持不变，删除的版本无法恢复。</p>',
      async () => {
        try {
          await versions(current(), (items) => items.filter((t) => t.id !== target))
          historyDialog()
        } catch {
          toast('删除版本失败')
        }
      },
      '删除',
    )
  }
  return { snapshot, historyDialog, previewVersion, openVersion, deleteVersion }
}

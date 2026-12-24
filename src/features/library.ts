import { storage } from '@/services/storage'
import { newId } from "@/services/localId"
import type { DocMeta, Catalog, Resume } from '@/core/model'
import { update, tabs } from '@/stores/workspace'
import { templates, blankSections, templateStyle, fresh } from '@/templates/registry'
import { writeCatalog, clockText, docKey, readDoc, validate, originalKey } from '@/services/storage'
import { versions } from '@/services/history'
import { icon, esc } from '@/core/icons'
import { dialog, promptText } from './dialog'
import { $ } from './dom'
interface LibraryOptions {
  getCatalog: () => Catalog
  toast: (s: string) => void
  openPicker: (id: string) => void
  loadCatalog: () => void
  commit: () => boolean
  showDesk: () => void
  visit: (s: string) => void
  signal: AbortSignal
}
export function bindLibrary({
  getCatalog,
  toast,
  openPicker,
  loadCatalog,
  commit,
  showDesk,
  visit,
  signal,
}: LibraryOptions) {
  const modal = $<HTMLDialogElement>('#modal')
  const activeDocs = () =>
    getCatalog()
      .docs.filter((d) => !d.deleted)
      .sort((a, b) => b.updated - a.updated)
  function drawTiles() {
    update({ catalog: structuredClone(getCatalog()) })
  }
  function removeVersions(id: string) {
    versions(id, () => []).catch(() => toast('历史版本清理失败'))
  }
  const action = (a: string, label: string, id = '', cls = '', ic = '', tip = '') =>
    '<button type="button" data-desk="' +
    a +
    '" data-ref="' +
    esc(id) +
    '" class="' +
    cls +
    '" ' +
    (tip ? 'title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' : '') +
    '>' +
    icon(ic) +
    label +
    '</button>'
  function chooseCopySource(id: string) {
    const options = activeDocs().flatMap((doc) => {
      try {
        return ['<option value="' + esc(doc.id) + '">' + esc(readDoc(doc.id).title) + '</option>']
      } catch {
        return []
      }
    })
    if (!options.length) return toast('没有可用的本地简历')
    dialog(
      '套用「' + templates[id] + '」',
      '<p>选择本地简历生成副本，原件保持不变。</p><select id="value" class="gray" aria-label="选择本地简历">' +
        options.join('') +
        '</select>',
      (source) => {
        try {
          const data = readDoc(source)
          appendDocs(
            [
              {
                ...data,
                style: templateStyle(id, data.style),
                title: data.title + ' · ' + templates[id],
              },
            ],
            true,
          )
        } catch {
          toast('无法读取这份本地简历')
        }
      },
      '生成副本',
    )
  }
  function openDoc(id: string, mode = '') {
    visit('#/edit/' + id + (mode ? '/' + mode : ''))
  }
  function appendDocs(list: Resume[], open = false) {
    const ids: string[] = []
    try {
      for (const value of list) {
        const data = validate(value),
          id = newId()
        storage().setItem(docKey(id), JSON.stringify(data))
        ids.push(id)
        getCatalog().docs.unshift({ id, updated: Date.now() })
      }
      writeCatalog(getCatalog())
    } catch {
      ids.forEach((id) => storage().removeItem(docKey(id)))
      loadCatalog()
      return toast('导入失败，请检查文件格式或浏览器存储空间')
    }
    update({ query: '', selectedId: ids[0] })
    if (open) openDoc(ids[0], list[0].info.name ? '' : 'basic')
    else visit('#/list')
  }
  function createDoc(template = 'wave', hue?: string) {
    promptText('新建简历', '我的简历', (title) => {
      const data = { title, info: {}, style: templateStyle(template), sections: blankSections(template) }
      if (hue && /^#[0-9a-f]{6}$/i.test(hue)) data.style.color = hue
      appendDocs([data], true)
    })
  }
  function downloadData(data: unknown, name: string) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    a.download = name + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  function printHistory() {
    const records = getCatalog().prints.map((p) => {
      const doc = activeDocs().some((d) => d.id === p.id)
      return (
        '<div class="historyRow"><div>' +
        esc(p.title) +
        '<small>' +
        clockText(p.time) +
        '</small></div>' +
        (doc ? action('download', '再次导出', p.id, 'soft') : '已移除') +
        '</div>'
      )
    })
    dialog(
      '导出记录',
      records.length
        ? '<p>显示最近打开的打印任务，再次导出会使用当前版本。</p>' + records.join('')
        : '<p>暂无下载记录</p>',
    )
  }
  function moreOptions(id: string) {
    const data = readDoc(id)
    dialog(
      data.title,
      [
        ['edit', '编辑简历', 'edit'],
        ['rename', '重命名', 'doc'],
        ['copy', '复制简历', 'copy'],
        ['preview', '预览简历', 'eye'],
        ['download', '下载 PDF', 'download'],
        ['export', '导出 JSON', 'work'],
        ['remove', '移至回收站', 'trash'],
      ]
        .map(([k, t, ic]) => action(k, t, id, 'menu', ic))
        .join(''),
    )
  }
  function setDeleted(entry: DocMeta, deleted: boolean) {
    entry.deleted = deleted ? Date.now() : 0
    if (commit()) {
      showDesk()
      toast(deleted ? '已移至回收站' : '简历已恢复')
    }
  }
  document.addEventListener(
    'click',
    (e) => {
      if (!(e.target instanceof Element)) return
      const el = e.target.closest<HTMLElement>('[data-desk]')
      if (!el) return
      const { desk: a = '', ref: id = '' } = el.dataset
      modal.close()
      const entry = getCatalog().docs.find((d) => d.id === id)!
      if (a === 'home') return visit('#/home')
      if (Object.hasOwn(tabs, a) || a === 'gallery') return visit('#/' + a)
      switch (a) {
        case 'help':
          return dialog(
            '使用帮助',
            '<p>点击简历名称可切换预览，点星标可置顶。复制简历后可以为不同岗位调整经历。</p><p>简历和历史版本保存在当前浏览器。清理数据前请先用「全部备份」导出在用简历。</p>',
          )
        case 'pin':
          entry.pinned = !entry.pinned
          commit()
          return drawTiles()
        case 'create':
          return dialog(
            '新建简历',
            '<div class="deskChoice">' +
              action('use', '空白简历', 'wave', 'primary', 'plus') +
              action('gallery', '从模板创建', '', 'outline', 'template') +
              '</div>' +
              action('bring', '导入已有简历', '', 'menu', 'doc'),
          )
        case 'use':
          return createDoc(id, el.dataset.hue)
        case 'select':
          return update({ selectedId: id })
        case 'try':
          return openPicker(id)
        case 'edit':
        case 'preview':
        case 'basic':
          return openDoc(id, a === 'edit' ? '' : a)
        case 'download':
          return openDoc(id, 'print')
        case 'prints':
          return printHistory()
        case 'copy': {
          const data = readDoc(id)
          return promptText('复制简历', data.title + ' 副本', (title) =>
            appendDocs([{ ...data, title }]),
          )
        }
        case 'rename':
          return promptText('重命名简历', readDoc(id).title, (title) => {
            try {
              storage().setItem(docKey(id), JSON.stringify({ ...readDoc(id), title }))
              entry.updated = Date.now()
              commit()
              drawTiles()
            } catch {
              toast('重命名失败，请检查存储空间')
            }
          })
        case 'options':
          return moreOptions(id)
        case 'star': {
          const list = getCatalog().favorites
          if (list.includes(id)) list.splice(list.indexOf(id), 1)
          else list.push(id)
          if (commit()) {
            drawTiles()
            toast(list.includes(id) ? '模板已收藏' : '已取消收藏')
          }
          return
        }
        case 'remove':
          return dialog(
            '将「' + readDoc(id).title + '」移至回收站？',
            '<p>之后可以在回收站恢复。</p>',
            () => setDeleted(entry, true),
            '移至回收站',
          )
        case 'recover':
          return setDeleted(entry, false)
        case 'purge':
          return dialog(
            '彻底删除「' + readDoc(id).title + '」？',
            '<p>删除后无法恢复。</p>',
            () => {
              getCatalog().docs = getCatalog().docs.filter((d) => d.id !== id)
              getCatalog().prints = getCatalog().prints.filter((d) => d.id !== id)
              if (commit()) {
                storage().removeItem(docKey(id))
                if (id === 'main') storage().removeItem(originalKey)
                removeVersions(id)
                showDesk()
              }
            },
            '彻底删除',
          )
        case 'export':
          return downloadData(readDoc(id), readDoc(id).title)
        case 'backupAll': {
          const data = activeDocs().map((d) => readDoc(d.id))
          if (!data.length) return toast('暂无简历可备份')
          return downloadData({ documents: data }, '我的简历备份')
        }
        case 'bring':
          return dialog(
            '导入简历',
            '<p>选择本工具导出的 JSON 备份，或将 TXT、Markdown 文件作为纯文本导入新简历。已有简历会保留。</p>',
            () => $('#bring').click(),
            '选择文件',
          )
      }
    },
    { signal },
  )
  $('#bring').onchange = async (e) => {
    const input = e.target as HTMLInputElement,
      file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const text = await file.text()
      if (/\.json$/i.test(file.name)) {
        const data = JSON.parse(text)
        const docs = data.documents || [data]
        if (!Array.isArray(docs) || !docs.length) throw Error()
        appendDocs(docs)
        return
      }
      if (!/\.(txt|md)$/i.test(file.name) || !text.trim()) throw Error()
      const data = fresh()
      data.title = file.name.replace(/\.[^.]+$/, '')
      data.info = {}
      data.sections = [
        {
          title: '个人简历',
          type: 'custom',
          items: [
            {
              title: '',
              body: text
                .split(/\r?\n/)
                .map((s) => '<p>' + esc(s) + '</p>')
                .join(''),
            },
          ],
        },
      ]
      appendDocs([data], true)
    } catch {
      toast('文件不可读，请选择本工具的 JSON 备份或纯文本文件')
    }
  }

  return { createDoc, chooseCopySource }
}

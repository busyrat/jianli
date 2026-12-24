import type { Catalog, Resume, Entry } from '@/core/model'
import { defaults, fonts, templates } from '@/templates/registry'
import { esc } from '@/core/icons'
export let key = 'resume-wang-v1',
  indexKey = key + '-library',
  originalKey = key + '-original'
export function scopeStorage(id: string) {
  key = 'studio-' + id
  indexKey = key + '-library'
  originalKey = key + '-original'
}
export const storage=()=>key==='studio-lan'?sessionStorage:localStorage
export const docKey = (id: string) => (id === 'main' ? key : key + '-document-' + id)
export function localOriginal(): Resume | null {
  try {
    return JSON.parse(storage().getItem(originalKey) || 'null')
  } catch {
    return null
  }
}
export function safeHTML(markup: string) {
  const t = document.createElement('template')
  t.innerHTML = markup
  function clean(node: Node): string {
    if (node.nodeType === 3) return esc(node.textContent)
    const tag = (node as Element).localName
    if (tag === 'br') return '<br>'
    const inner = [...node.childNodes].map(clean).join('')
    if (tag === 'a') {
      const href = (node as Element).getAttribute('href') || ''
      if (/^https?:\/\//i.test(href))
        return (
          '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + inner + '</a>'
        )
    }
    if (
      ![
        'ol',
        'ul',
        'li',
        'b',
        'i',
        'u',
        'strong',
        'em',
        'div',
        'p',
        's',
        'strike',
        'blockquote',
      ].includes(tag)
    )
      return inner
    // Only retain the paragraph alignment produced by the editor.
    const align =
      (node as HTMLElement).style?.textAlign || (node as Element).getAttribute('align') || ''
    const attr = /^(left|right|center|justify)$/.test(align)
      ? ' style="text-align:' + align + '"'
      : ''
    return '<' + tag + attr + '>' + inner + '</' + tag + '>'
  }
  return clean(t.content)
}
export function validate(input: unknown): Resume {
  const data = input as Resume
  if (!data?.info || !Array.isArray(data.sections) || !data.title) throw Error('简历格式错误')
  const info: Record<string, string> = {}
  for (const k of ['name', 'job', 'phone', 'city', 'email', 'photo', 'website', 'extra'] as const)
    info[k] = String(data.info[k] ?? '')
  if (info.photo === 'assets/photo.jpg') info.photo = localOriginal()?.info?.photo || ''
  if (!/^data:image\/(png|jpeg|webp);base64,[\da-z+/=]+$/i.test(info.photo)) info.photo = ''
  const sections = data.sections.map((s) => ({
    title: String(s.title),
    type: ['custom', 'work', 'project', 'edu'].includes(s.type) ? s.type : 'custom',
    hidden: !!s.hidden,
    items: s.items.map((it: Entry) => ({
      title: String(it.title ?? ''),
      city: String(it.city ?? ''),
      role: String(it.role ?? ''),
      dept: String(it.dept ?? ''),
      start: String(it.start ?? ''),
      end: String(it.end ?? ''),
      hidden: !!it.hidden,
      extraGap: it.extraGap === true,
      body: safeHTML(it.body || ''),
    })),
  }))
  const style = { ...defaults },
    v = data.style || defaults
  for (const k of ['margin', 'size', 'line', 'space', 'top'] as const)
    if (Number.isFinite(v[k]) && v[k] >= 0 && v[k] <= 90) style[k] = v[k]
  style.size = Math.max(8, Math.min(20, style.size))
  style.line = Math.max(8, style.line)
  if (Object.hasOwn(fonts, v.font)) style.font = v.font
  if (Object.hasOwn(templates, v.template)) style.template = v.template
  if (/^#[a-f\d]{6}$/i.test(v.color)) style.color = v.color
  style.icons = v.icons !== false
  return { title: String(data.title), info, sections, style }
}
export const emptyIndex = (): Catalog => ({ docs: [], favorites: [], prints: [] })
export function readCatalog(): Catalog {
  const cached = storage().getItem(indexKey)
  const catalog: Catalog = cached ? JSON.parse(cached) : emptyIndex()
  if (storage().getItem(key)) {
    if (!cached) catalog.docs.push({ id: 'main', updated: Date.now() })
  } else catalog.docs = catalog.docs.filter((doc) => doc.id !== 'main')
  if (!cached) {
    const copies = JSON.parse(storage().getItem(key + '-copies') || '[]')
    for (const [i, copy] of copies.entries()) {
      const id = 'legacy-' + i
      storage().setItem(docKey(id), JSON.stringify(validate(copy)))
      catalog.docs.push({ id, updated: Date.now() - i - 1 })
    }
    writeCatalog(catalog)
  }
  return catalog
}
export function writeCatalog(catalog: Catalog) {
  storage().setItem(indexKey, JSON.stringify(catalog))
  window.dispatchEvent(new Event('owner-write'))
  if(key==='studio-lan')window.dispatchEvent(new Event('lan-write'))
}
export function readDoc(id: string) {
  const value = storage().getItem(docKey(id))
  if (!value) throw Error('未找到简历')
  return validate(JSON.parse(value))
}
export function storeDraft(catalog: Catalog, id: string, data: string) {
  const entry = catalog.docs.find((d) => d.id === id)
  if (!entry || entry.deleted) throw Error()
  storage().setItem(docKey(id), data)
  entry.updated = Date.now()
  writeCatalog(catalog)
}
export const clockText = (time: number) =>
  new Date(time).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

export async function importOwnerOriginal() {
  const id = 'owner-original-v1'
  if (storage().getItem(id)) return
  const response = await fetch('/api/owner-original', {redirect:'error', cache:'no-store'})
  if (!response.ok) throw Error('无法读取原稿')
  const resume = validate(await response.json())
  const catalog = readCatalog()
  if (!catalog.docs.some(d => d.id === id)) {
    storage().setItem(docKey(id), JSON.stringify(resume))
    catalog.docs.unshift({ id, updated: Date.now() })
    writeCatalog(catalog)
  }
  storage().setItem(id,'imported')
}

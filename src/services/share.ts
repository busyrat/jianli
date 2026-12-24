import { sessionHeaders } from './session'
import { layoutDocument } from '@/core/layout'
import type { Resume } from '@/core/model'

export const studio = 'https://resume-studio-private.jianli.workers.dev'
export const viewer = 'https://s.jianli.workers.dev'
export type LinkRow = { id: string; expires: number }
export async function shares(path = '', init?: RequestInit) {
  const res = await fetch('/api/shares' + path, {
    ...init,
    headers: sessionHeaders(),
    redirect: 'error',
  })
  if (!res.ok) throw Error('分享失败，请重新登录后重试')
  return res.json()
}
async function inline(url: string) {
  const res = await fetch(url, { redirect: 'error' })
  if (!res.ok) throw Error('无法加载排版资源')
  const blob = await res.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(Error('无法读取排版资源'))
    reader.readAsDataURL(blob)
  })
}
// Capture only printable pixels. Hidden entries, HTML and editing history stay local.
export async function snapshot(cv: Resume) {
  const holder = document.createElement('div')
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:595pt;pointer-events:none'
  document.body.append(holder)
  try {
    layoutDocument(cv, holder)
    await document.fonts.ready
    layoutDocument(cv, holder)
    const css = await (await fetch('/style.css', { redirect: 'error' })).text()
    const style = document.createElement('style')
    style.textContent = css
      .replace('assets/body.woff', await inline('/assets/body.woff'))
      .replace('assets/bold.woff', await inline('/assets/bold.woff'))
    const pages: string[] = []
    const canvas = document.createElement('canvas')
    canvas.width = 1587
    canvas.height = 2246
    const ctx = canvas.getContext('2d')!
    const resources = new Map<string, string>()
    for (const paper of holder.querySelectorAll<HTMLElement>('.paper')) {
      const copy = paper.cloneNode(true) as HTMLElement
      for (const img of copy.querySelectorAll('img')) {
        if (img.src.startsWith('data:')) continue
        const url = new URL(img.src)
        if (url.origin !== location.origin || !/^\/assets\/[a-z]+\.png$/.test(url.pathname))
          throw Error('请使用本地图片')
        if (!resources.has(img.src)) resources.set(img.src, await inline(img.src))
        img.src = resources.get(img.src)!
      }
      const wrapper = document.createElement('div')
      wrapper.append(style, copy)
      const html = new XMLSerializer().serializeToString(wrapper)
      const img = new Image()
      img.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="1587" height="2246" viewBox="0 0 793.5 1123"><foreignObject width="100%" height="100%">' +
            html +
            '</foreignObject></svg>',
        )
      await img.decode()
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
      pages.push(canvas.toDataURL('image/jpeg', 0.95))
    }
    return pages
  } finally {
    holder.remove()
  }
}
export async function seal(pages: string[]) {
  const raw = crypto.getRandomValues(new Uint8Array(32))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt'])
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(JSON.stringify(pages)),
  )
  const body = new Blob([iv, encrypted], { type: 'application/octet-stream' })
  if (body.size > 16 * 1024 * 1024) throw Error('分享超过 16 MB，请减少页数')
  return { body, secret: Array.from(raw, (v) => v.toString(16).padStart(2, '0')).join('') }
}
export function publish(body: Blob, days: number): Promise<LinkRow> {
  if (location.protocol === 'https:') return shares('?days=' + days, { method: 'POST', body })
  const popup = window.open(studio + '/publish', '_blank')
  if (!popup) throw Error('请允许弹出登录窗口')
  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      if (popup.closed) finish()
    }, 500)
    function finish(row?: LinkRow) {
      clearInterval(timer)
      window.removeEventListener('message', receive)
      if (row) resolve(row)
      else reject(Error('分享已取消或登录窗口已关闭，请重试'))
    }
    function receive(e: MessageEvent) {
      if (e.origin !== studio || e.source !== popup) return
      if (e.data === 'ready') popup!.postMessage({ body, days }, studio)
      else if (e.data?.id) finish(e.data)
      else finish()
    }
    window.addEventListener('message', receive)
  })
}

import type { Catalog, Resume } from '@/core/model'
import { docKey, indexKey, scopeStorage, validate } from './storage'

type Library = { revision: number; catalog: Catalog; docs: Record<string, Resume> }
export const lanEnabled = () => !!document.querySelector('meta[name="jianli-lan"]')
export const request = (path: string, method = 'GET', body?: unknown, revision?: number) =>
  fetch('/lan/' + path, {
    method,
    headers: {
      'x-jianli': '1',
      authorization: sessionStorage.lanToken || '',
      ...(revision ? { 'If-None-Match': '"' + revision + '"' } : {}),
    },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    body: body ? JSON.stringify(body) : undefined,
  })

function snapshot(): Library {
  const catalog: Catalog = JSON.parse(sessionStorage.getItem(indexKey)!)
  return {
    catalog,
    revision: Number(sessionStorage.lanRevision),
    docs: Object.fromEntries(
      catalog.docs.map(({ id }) => [id, JSON.parse(sessionStorage.getItem(docKey(id))!)]),
    ),
  }
}
function install(data: Library) {
  const entries = data.catalog.docs.map(({ id }) => [
    docKey(id),
    JSON.stringify(validate(data.docs[id])),
  ])
  for (const key of Object.keys(sessionStorage))
    if (key.startsWith('studio-lan-')) sessionStorage.removeItem(key)
  for (const [key, value] of entries) sessionStorage.setItem(key, value)
  sessionStorage.setItem(indexKey, JSON.stringify(data.catalog))
  sessionStorage.lanRevision = data.revision
}
export function downloadPending() {
  const a = document.createElement('a')
  a.download = '局域网未同步简历.json'
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ documents: Object.values(snapshot().docs) })], {
      type: 'application/json',
    }),
  )
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
export async function startLan(signal: AbortSignal, status: (s: string) => void) {
  if (!sessionStorage.lanToken) return false
  const response = await request('library')
  if (!response.ok) return false
  const data: Library = await response.json()
  if (signal.aborted) return false
  scopeStorage('lan')
  if (!sessionStorage.lanPending) install(data)
  let busy = false,
    blocked = false,
    changes = 0,
    timer = 0
  async function sync() {
    if (busy || blocked || signal.aborted) return
    busy = true
    const writing = !!sessionStorage.lanPending,
      seq = changes
    try {
      const r = writing
        ? await request('library', 'PUT', snapshot())
        : await request('library', 'GET', undefined, Number(sessionStorage.lanRevision))
      if (signal.aborted) return
      if (r.status === 401) {
        sessionStorage.removeItem('lanToken')
        location.reload()
        return
      }
      if (r.status === 409) {
        blocked = true
        status('版本冲突')
        return
      }
      if (r.status === 304) {
        if (!sessionStorage.lanPending) status('已同步')
        return
      }
      if (!r.ok) throw Error()
      const incoming = await r.json()
      if (writing) {
        sessionStorage.lanRevision = incoming.revision
        if (changes === seq) sessionStorage.removeItem('lanPending')
      } else if (!sessionStorage.lanPending) {
        if (document.querySelector('dialog[open],.card.open,input:focus,.rich:focus')) {
          status('其他设备已更新')
          return
        }
        install(incoming)
        window.dispatchEvent(new Event('lan-update'))
      }
      status(sessionStorage.lanPending ? '同步中' : '已同步')
    } catch {
      status('连接异常，重试中')
    } finally {
      busy = false
    }
  }
  window.addEventListener(
    'lan-write',
    () => {
      changes++
      sessionStorage.lanPending = '1'
      status(blocked ? '版本冲突' : '同步中')
      clearTimeout(timer)
      timer = window.setTimeout(sync, 350)
    },
    { signal },
  )
  window.addEventListener(
    'beforeunload',
    (e) => {
      if (sessionStorage.lanPending) {
        e.preventDefault()
        e.returnValue = true
      }
    },
    { signal },
  )
  const interval = window.setInterval(sync, 2500)
  signal.addEventListener('abort', () => {
    clearInterval(interval)
    clearTimeout(timer)
  })
  if (sessionStorage.lanPending) void sync()
  else status('已同步')
  return true
}

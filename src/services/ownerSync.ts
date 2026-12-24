import { readCatalog, docKey, writeCatalog, validate, importOwnerOriginal } from './storage'
import type { Catalog } from '@/core/model'
type Snapshot = { catalog: Catalog; documents: Record<string, string> }
const endpoint = '/api/owner-sync',
  marker = 'owner-sync-v1'
function snapshot(): Snapshot {
  const catalog = readCatalog()
  const documents = Object.fromEntries(
    catalog.docs.map(({ id }) => {
      const raw = localStorage.getItem(docKey(id))
      if (!raw) throw Error()
      return [id, raw]
    }),
  )
  return { catalog, documents }
}
function apply(data: Snapshot) {
  const entries = data.catalog.docs.map(({ id }) => {
    const raw = data.documents[id]
    validate(JSON.parse(raw))
    return [docKey(id), raw]
  })
  for (const [key, value] of entries) localStorage.setItem(key, value)
  writeCatalog(data.catalog)
}
export async function syncOwner(signal: AbortSignal, status: (value: string) => void) {
  let revision = '',
    busy = false,
    dirty = false,
    blocked = false,
    timer = 0
  const request = async (options: RequestInit = {}) => {
    const res = await fetch(endpoint, { cache: 'no-store', redirect: 'error', signal, ...options })
    if(res.status===409) blocked=true
    if (!res.ok) throw Error()
    return res.json()
  }
  function queue() {
    if(blocked)return
    dirty = true
    localStorage.setItem(marker, 'pending')
    status('等待同步')
    clearTimeout(timer)
    timer = window.setTimeout(push, 900)
  }
  async function push() {
    if (busy || !dirty || signal.aborted || blocked) return
    busy = true
    dirty = false
    try {
      const body = JSON.stringify(snapshot())
      const result = await request({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Revision': revision },
        body,
      })
      if (!result.revision) throw Error()
      revision = result.revision
      if (!dirty && body === JSON.stringify(snapshot())) {
        localStorage.setItem(marker, revision)
        status('已同步到云端')
      } else queue()
    } catch {
      if(blocked){dirty=false;status('云端已有更新，请刷新以合并本地版本');return}
      dirty = true
      status('本地已保存，等待重试')
      timer = window.setTimeout(push, 15000)
    } finally {
      busy = false
    }
  }
  const remote = await request()
  if (typeof remote.revision !== 'string' || signal.aborted) throw Error()
  revision = remote.revision
  const last = localStorage.getItem(marker)
  if (!remote.snapshot) {
    if (!readCatalog().docs.length) await importOwnerOriginal()
    queue()
  } else {
    const data: Snapshot = remote.snapshot
    const local = snapshot()
    let merged = false
    if (last !== revision && local.catalog.docs.length && (!last || last === 'pending')) {
      for (const doc of local.catalog.docs) {
        const value = local.documents[doc.id]
        if (value === data.documents[doc.id]) continue
        const id = data.documents[doc.id] ? crypto.randomUUID() : doc.id
        data.documents[id] = value
        data.catalog.docs.push({ ...doc, id })
        merged = true
      }
    }
    apply(data)
    if (merged) queue()
    else {
      localStorage.setItem(marker, revision)
      status('已同步到云端')
    }
  }
  window.addEventListener('owner-write', queue, { signal })
  window.addEventListener('online', push, { signal })
  window.addEventListener(
    'beforeunload',
    (e) => {
      if (dirty || busy) e.preventDefault()
    },
    { signal },
  )
  signal.addEventListener('abort', () => clearTimeout(timer))
}

import { key } from './storage'
import { account } from './session'
import type { Version } from '@/core/model'
let versionsDB: Promise<IDBDatabase> | undefined
function versionStore() {
  if (!versionsDB)
    versionsDB = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('resume-versions' + (key==='studio-lan'?'-lan':account.id || ''), 1)
      request.onupgradeneeded = () => request.result.createObjectStore('versions')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  return versionsDB
}
async function versions(id: string, modify?: (items: Version[]) => Version[]) {
  const db = await versionStore()
  return new Promise<Version[]>((resolve, reject) => {
    const tx = db.transaction('versions', modify ? 'readwrite' : 'readonly')
    const store = tx.objectStore('versions'),
      req = store.get(id)
    let result: Version[]
    req.onsuccess = () => {
      result = req.result || []
      if (modify) {
        result = modify(result)
        if (result.length) store.put(result, id)
        else store.delete(id)
      }
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(tx.error)
  })
}
export { versions }

import { storage } from '@/services/storage'
import { docKey, readCatalog, writeCatalog, readDoc, validate } from './storage'
const utf8 = new TextEncoder()
async function key(password: string, salt: Uint8Array<ArrayBuffer>) {
  if (password.length < 12) throw Error('备份密码至少需要 12 个字符')
  const material = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
export async function pack(password: string) {
  const catalog = readCatalog()
  const docs = catalog.docs.filter((d) => !d.deleted).map((d) => readDoc(d.id))
  if (!docs.length) throw Error('没有可备份的简历')
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await key(password, salt),
    utf8.encode(JSON.stringify({ docs, favorites: catalog.favorites })),
  )
  return new Blob(['RSM01', salt, iv, data], { type: 'application/octet-stream' })
}
export async function unpack(blob: Blob, password: string) {
  if (blob.size > 16 * 1024 * 1024 || (await blob.slice(0, 5).text()) !== 'RSM01')
    throw Error('备份格式或大小不正确')
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const plain = await crypto.subtle
    .decrypt(
      { name: 'AES-GCM', iv: bytes.slice(21, 33) },
      await key(password, bytes.slice(5, 21)),
      bytes.slice(33),
    )
    .catch(() => {
      throw Error('密码错误或文件损坏')
    })
  const { docs, favorites } = JSON.parse(new TextDecoder().decode(plain)) as {
    docs: unknown[]
    favorites: string[]
  }
  return { docs: docs.map(validate), favorites: favorites.filter((x) => typeof x === 'string') }
}
export function restore(data: Awaited<ReturnType<typeof unpack>>) {
  const catalog = readCatalog(),
    added: string[] = []
  try {
    for (const doc of data.docs) {
      const id = crypto.randomUUID()
      storage().setItem(docKey(id), JSON.stringify(doc))
      added.push(id)
      catalog.docs.push({ id, updated: Date.now() })
    }
    catalog.favorites = [...new Set([...catalog.favorites, ...data.favorites])]
    writeCatalog(catalog)
  } catch {
    added.forEach((id) => storage().removeItem(docKey(id)))
    throw Error('本地空间不足，未导入')
  }
  location.reload()
}

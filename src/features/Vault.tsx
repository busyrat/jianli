import { publicApp, account, sessionHeaders } from '@/services/session'
import { useRef, useState } from 'react'
import { pack, unpack, restore } from '@/services/vault'
type Backup = { key: string; uploaded: string; size: number }
async function api(path = '', body?: Blob) {
  const res = await fetch('/api/backups' + path, {
    method: body ? 'POST' : 'GET',
    body,
    redirect: 'error',
    headers: sessionHeaders(),
  })
  if (!res.ok) throw Error(res.status === 413 ? '备份超过 16 MB' : '无法连接备份服务，请重新登录')
  return res
}
export function Vault() {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false),
    [message, msg] = useState(''),
    [rows, list] = useState<Backup[]>([])
  const cloud = process.env.NEXT_PUBLIC_STATIC_ONLY !== '1' && location.protocol === 'https:' && (!publicApp || !!account.id)
  const password = () => input.current!.value
  const refresh = async () => list(await (await api()).json())
  async function run(fn: () => Promise<unknown>) {
    setBusy(true)
    msg('')
    try {
      await fn()
    } catch (e) {
      msg(e instanceof Error ? e.message : '操作失败')
    } finally {
      setBusy(false)
    }
  }
  async function load(blob: Blob) {
    const data = await unpack(blob, password())
    if (confirm('将新增 ' + data.docs.length + ' 份简历，并合并模板收藏。保留已有内容。继续吗？'))
      restore(data)
  }
  async function save(upload: boolean) {
    const file = await pack(password())
    if (upload) {
      if (!confirm('将全部在用简历及照片加密上传到私有 R2，保留最近 30 份备份。继续吗？')) return
      await api('', file)
      await refresh()
      msg('已保存到云端')
    } else {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(file)
      link.download = 'resume-' + Date.now() + '.enc'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 5000)
    }
  }
  return (
    <>
      <button
        onClick={() => {
          dialog.current?.showModal()
          if (cloud) void run(refresh)
        }}
      >
        数据管理
      </button>
      <dialog
        ref={dialog}
        className="vault"
        onClose={() => {
          input.current!.value = ''
          msg('')
        }}
      >
        <h3>加密备份与恢复</h3>
        <p>
          包含在用简历、照片、排版和收藏。回收站及本地历史版本留在原设备。请保存密码，遗失后无法恢复。
        </p>
        <input
          type="password"
          ref={input}
          aria-label="备份密码"
          autoComplete="new-password"
          placeholder="备份密码，至少 12 个字符"
        />
        <fieldset disabled={busy}>
          <button className="outline" onClick={() => run(() => save(false))}>
            下载加密文件
          </button>
          <label>
            导入加密文件
            <input
              type="file"
              accept=".enc"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void run(() => load(file))
              }}
            />
          </label>
          {cloud ? (
            <>
              <button className="primary" onClick={() => run(() => save(true))}>
                上传加密备份
              </button>
              <h4>云端历史 · 最近 30 份</h4>
              {rows.map((row) => (
                <div key={row.key} className="row">
                  <span>
                    {new Date(row.uploaded).toLocaleString()} · {Math.ceil(row.size / 1024)} KB
                  </span>
                  <button
                    onClick={() =>
                      run(async () =>
                        load(await (await api('?key=' + encodeURIComponent(row.key))).blob()),
                      )
                    }
                  >
                    恢复为副本
                  </button>
                </div>
              ))}
            </>
          ) : (
            <p>当前可下载和导入加密文件。</p>
          )}
        </fieldset>
        <p role="status">{busy ? '处理中…' : message}</p>
        <button className="outline" disabled={busy} onClick={() => dialog.current?.close()}>
          关闭
        </button>
      </dialog>
    </>
  )
}

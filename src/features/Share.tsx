import { Login } from './Login'
import { account, publicApp, home } from '@/services/session'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { shares, studio, viewer, snapshot, seal, publish, type LinkRow } from '@/services/share'
import type { Resume } from '@/core/model'

export function Account() {
  const [email, setEmail] = useState(account.name || '')
  const dialog = useRef<HTMLDialogElement>(null)
  const cloud = location.protocol === 'https:'
  const [rows, setRows] = useState<LinkRow[]>([])
  const [message, msg] = useState('')
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_ONLY !== '1' && cloud && !publicApp)
      fetch('/api/session', { redirect: 'error' })
        .then((r) => r.json())
        .then((s) => setEmail(s.email))
        .catch(() => setEmail(''))
  }, [cloud])
  async function refresh() {
    msg('正在读取…')
    try {
      const list = await shares()
      setRows(list)
      msg(list.length ? '' : '暂无有效分享')
    } catch {
      msg('读取失败，请重新登录')
    }
  }
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  if (process.env.NEXT_PUBLIC_STATIC_ONLY === '1') return null
  if (publicApp && !email) return <Login />
  const avatar = (
    <span className="profileAvatar" aria-hidden="true">
      {email ? (
        email[0].toUpperCase()
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      )}
    </span>
  )
  return (
    <>
      <button
        className="profileTrigger"
        title="我的账户"
        aria-label="我的账户"
        ref={trigger}
        popoverTarget="accountMenu"
        onClick={() => {
          const rect = trigger.current!.getBoundingClientRect()
          menu.current!.style.right = Math.max(8, window.innerWidth - rect.right) + 'px'
          menu.current!.style.top = rect.bottom + 8 + 'px'
        }}
      >
        {avatar}
      </button>
      {createPortal(
        <div id="accountMenu" className="accountMenu" ref={menu} popover="auto">
          <div className="profileInfo">
            {avatar}
            <div>
              <strong>{email ? email.split('@')[0] : cloud ? '云端工作台' : '本机工作台'}</strong>
              <small>
                {publicApp ? '普通用户' : email ? '个人模式 · ' + email : '简历保存在当前浏览器'}
              </small>
            </div>
          </div>
          {email ? (
            <>
              {!publicApp && cloud && <a href="/admin" target="_blank" rel="noopener">切换到管理后台<span>↗</span></a>}
              <button
                onClick={() => {
                  menu.current?.hidePopover()
                  dialog.current?.showModal()
                  void refresh()
                }}
              >
                分享管理<span>›</span>
              </button>
              {publicApp ? (
                <button
                  onClick={async () => {
                    try {
                      if (!(await fetch('/api/logout', { method: 'POST' })).ok) throw Error()
                      location.href = '/'
                      location.reload()
                    } catch {
                      alert('退出失败，请重试')
                    }
                  }}
                >
                  退出登录
                </button>
              ) : (
                <a href="/cdn-cgi/access/logout" title="退出后，本浏览器仍保留已保存的简历">
                  退出登录<span>›</span>
                </a>
              )}
            </>
          ) : (
            <a target="_blank" rel="noreferrer" href={cloud ? studio : home}>
              {cloud ? '重新登录' : '登录云端'}
              <span>↗</span>
            </a>
          )}
        </div>,
        document.body,
      )}
      {createPortal(
        <dialog className="sharing" ref={dialog}>
          <h3>分享管理</h3>
          <p>包含所有设备的有效链接。撤销后无法再次打开，已保存的副本不受影响。</p>
          {rows.map((row) => (
            <div className="row sharedRow" key={row.id}>
              <span>
                #{row.id.slice(0, 8)} · {new Date(row.expires).toLocaleString()} 到期
              </span>
              <button
                onClick={async () => {
                  if (confirm('撤销这条分享链接？'))
                    try {
                      await shares('?id=' + row.id, { method: 'DELETE' })
                      await refresh()
                    } catch {
                      msg('撤销失败，请重新登录')
                    }
                }}
              >
                撤销
              </button>
            </div>
          ))}
          <p role="status">{message}</p>
          <button className="outline" onClick={() => dialog.current?.close()}>
            关闭
          </button>
        </dialog>,
        document.body,
      )}
    </>
  )
}
export function Share({ data }: { data: Resume }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pages, setPages] = useState<string[]>([])
  const [days, setDays] = useState(7)
  const [link, setLink] = useState('')
  const [message, msg] = useState('')
  const [busy, setBusy] = useState(false)
  const ready = useRef<Awaited<ReturnType<typeof seal>> | null>(null)
  if (process.env.NEXT_PUBLIC_STATIC_ONLY === '1') return null
  async function open() {
    if (publicApp && !account.id) {
      document.querySelector<HTMLButtonElement>('.loginBtn')?.click()
      return
    }
    ready.current = null
    setBusy(true)
    setPages([])
    setLink('')
    msg('正在生成预览…')
    dialog.current?.showModal()
    try {
      const imgs = await snapshot(data)
      ready.current = await seal(imgs)
      setPages(imgs)
      msg('')
    } catch (e) {
      msg(e instanceof Error ? e.message : '生成预览失败')
    } finally {
      setBusy(false)
    }
  }
  async function create() {
    if (!ready.current) return
    setBusy(true)
    msg(location.protocol === 'https:' ? '正在上传…' : '请在弹出窗口登录并确认分享')
    try {
      const { body, secret } = ready.current
      const row = await publish(body, days)
      setLink(
        (publicApp ? home + '/s?u=' + account.id : viewer + '/s') + '#' + row.id + '.' + secret,
      )
      msg(
        '#' +
          row.id.slice(0, 8) +
          ' · ' +
          new Date(row.expires).toLocaleString() +
          ' 到期。请保存链接，关闭后无法再次复制。',
      )
    } catch (e) {
      msg(e instanceof Error ? e.message : '分享失败')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <button className="outline" onClick={open}>
        分享
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className="sharing"
          onCancel={(e) => {
            if (busy) e.preventDefault()
          }}
          onClose={() => {
            setPages([])
            setLink('')
            ready.current = null
          }}
        >
          <h3>分享预览 · {data.title}</h3>
          <p>
            任何持有完整链接的人都可查看并保存以下页面。后续编辑不会更新快照，可在云端「我的账户」中撤销。
          </p>
          {pages.length > 0 && (
            <div className="sharePages">
              {pages.map((src, i) => (
                <img key={i} src={src} alt={'分享预览第 ' + (i + 1) + ' 页'} />
              ))}
            </div>
          )}
          {link ? (
            <>
              <input
                aria-label="分享链接"
                readOnly
                onFocus={(e) => e.target.select()}
                value={link}
              />
              <div className="row">
                <a href={link} target="_blank" rel="noreferrer">
                  打开预览 ↗
                </a>
                <button
                  className="primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link)
                      msg('链接已复制，请妥善保存')
                    } catch {
                      msg('请选中链接手动复制')
                    }
                  }}
                >
                  复制链接
                </button>
              </div>
            </>
          ) : (
            <div className="row">
              <label>
                有效期{' '}
                <select disabled={busy} value={days} onChange={(e) => setDays(+e.target.value)}>
                  {[1, 7, 30].map((n) => (
                    <option key={n} value={n}>
                      {n} 天
                    </option>
                  ))}
                </select>
              </label>
              <button className="primary" disabled={busy || !pages.length} onClick={create}>
                {location.protocol === 'https:' ? '上传并生成链接' : '登录并生成链接'}
              </button>
            </div>
          )}
          <p role="status">{message}</p>
          <button className="outline" disabled={busy} onClick={() => dialog.current?.close()}>
            关闭
          </button>
        </dialog>,
        document.body,
      )}
    </>
  )
}

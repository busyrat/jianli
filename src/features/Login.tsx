import { useState, useRef } from 'react'
import { createPortal } from 'react-dom'

export function Login() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [register, toggle] = useState(false),
    [busy, set] = useState(false),
    [error, msg] = useState('')
  return (
    <>
      <button className="primary loginBtn" onClick={() => dialog.current?.showModal()}>
        登录 / 注册
      </button>
      {createPortal(
        <dialog
          className="loginBox"
          ref={dialog}
          onClose={() => {
            dialog.current?.querySelector('form')?.reset()
            msg('')
          }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const form = new FormData(e.currentTarget)
              const name = String(form.get('username')).trim().toLowerCase(),
                password = String(form.get('password'))
              if (register && password !== form.get('confirm')) return msg('两次输入的密码不一致')
              set(true)
              msg('')
              try {
                const res = await fetch(register ? '/api/register' : '/api/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ name, password }),
                })
                if (!res.ok) return msg((await res.json()) || '登录失败')
                location.replace('/#/list')
                location.reload()
              } catch {
                msg('连接失败，请重试')
              } finally {
                set(false)
              }
            }}
          >
            <div className="row">
              <h3>{register ? '创建账号' : '登录简历工作台'}</h3>
              <button type="button" aria-label="关闭" onClick={() => dialog.current?.close()}>
                ×
              </button>
            </div>
            <label>
              用户名
              <input
                name="username"
                autoComplete="username"
                required
                pattern="[a-zA-Z0-9_]{3,32}"
                placeholder="3–32 位字母、数字或下划线"
              />
            </label>
            <label>
              密码
              <input
                name="password"
                type="password"
                autoComplete={register ? 'new-password' : 'current-password'}
                required
                minLength={12}
                maxLength={128}
                placeholder="至少 12 位"
              />
            </label>
            {register && (
              <label>
                确认密码
                <input name="confirm" type="password" autoComplete="new-password" required />
              </label>
            )}
            <p>游客草稿保留在本机，退出账号后可查看。登录后可手动备份和分享简历。</p>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy ? '处理中…' : register ? '注册并登录' : '登录'}
            </button>
            <div className="row">
              <button
                type="button"
                onClick={() => {
                  toggle(!register)
                  msg('')
                }}
              >
                {register ? '已有账号，去登录' : '注册新账号'}
              </button>
              <a href="https://admin.jianli.busyrat.cv/">管理员登录</a>
            </div>
          </form>
        </dialog>,
        document.body,
      )}
    </>
  )
}

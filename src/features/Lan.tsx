import { useState } from 'react'
import { downloadPending, request } from '@/services/lan'
export function Lan({ status }: { status: string }) {
  const [error, message] = useState('')
  if (!status) return null
  if (status === '登录')
    return (
      <div className="lanLogin">
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const fields = new FormData(e.currentTarget)
            try {
              const r = await request('login', 'POST', Object.fromEntries(fields))
              if (!r.ok) return message(r.status === 429 ? '尝试过多，请稍后再试' : '账号或密码错误')
              sessionStorage.lanToken = (await r.json()).token
              if (!location.hash) history.replaceState(null, '', '#/list')
              location.reload()
            } catch {
              message('请检查主机连接')
            }
          }}
        >
          <strong>Jianli · 局域网工作区</strong>
          <h2>登录共享简历库</h2>
          <label>
            账号
            <input name="username" autoComplete="username" defaultValue="admin" required />
          </label>
          <label>
            密码
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="primary">登录</button>
          <small role="alert">{error || '请使用主机上的局域网密码，仅在可信网络中访问。'}</small>
          {location.hostname === '127.0.0.1' && <a href="/?local=1#/list">查看本浏览器原有简历</a>}
        </form>
      </div>
    )
  return (
    <div className="lanState">
      {status === '版本冲突' ? (
        <>
          <span>其他设备已保存，当前修改未覆盖服务器。</span>
          <button onClick={downloadPending}>下载本机副本</button>
          <button
            onClick={() => {
              if (confirm('确认已备份本机修改？将加载服务器版本。')) {
                sessionStorage.removeItem('lanPending')
                location.reload()
              }
            }}
          >
            加载新版
          </button>
        </>
      ) : (
        <button
          onClick={async () => {
            if (sessionStorage.lanPending) return alert('修改尚未同步，请保持页面打开。')
            if (!confirm('退出局域网共享账号？')) return
            await request('logout', 'POST').catch(() => {})
            for (const k of Object.keys(sessionStorage))
              if (k.startsWith('lan') || k.startsWith('studio-lan-')) sessionStorage.removeItem(k)
            location.reload()
          }}
          title="退出登录"
        >
          局域网 · {status} · 退出
        </button>
      )}
    </div>
  )
}

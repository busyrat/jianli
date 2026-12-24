// The authenticated window accepts only encrypted snapshots from the local app.
function bridge() {
  const status = document.querySelector('p')
  const button = document.querySelector('button')
  const local = [
    'http://127.0.0.1:4178',
    'http://localhost:4178',
    'http://127.0.0.1:4181',
    'http://localhost:4181',
  ]
  if (!window.opener) {
    status.textContent = '请返回本机工作台，重新点击生成链接。'
    return
  }
  let received = false
  window.addEventListener('message', (e) => {
    if (received) return
    if (
      !local.includes(e.origin) ||
      e.source !== window.opener ||
      !(e.data?.body instanceof Blob) ||
      ![1, 7, 30].includes(e.data.days)
    )
      return
    received = true
    status.textContent =
      '将本机选中的加密快照分享 ' + e.data.days + ' 天。持有完整链接的人均可查看。'
    button.disabled = false
    button.onclick = async () => {
      button.disabled = true
      try {
        const res = await fetch('/api/shares?days=' + e.data.days, {
          method: 'POST',
          body: e.data.body,
          redirect: 'error',
        })
        if (!res.ok) throw Error()
        e.source.postMessage(await res.json(), e.origin)
        status.textContent = '已生成，请返回本机工作台复制链接。'
        setTimeout(() => window.close(), 500)
      } catch {
        status.textContent = '上传失败，请重试或关闭窗口重新登录。'
        button.disabled = false
      }
    }
  })
  for (const origin of local) window.opener.postMessage('ready', origin)
}
export function publishPage() {
  return new Response(
    `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><title>确认分享</title><link rel="stylesheet" href="/style.css"><dialog open style="top:24%"><h3>确认分享简历</h3><p>正在连接本机工作台…</p><button class="primary" disabled>确认上传加密快照</button></dialog><script>(${bridge.toString()})()</script></html>`,
    {
      headers: {
        'Content-Type': 'text/html;charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy':
          "default-src 'self'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
      },
    },
  )
}

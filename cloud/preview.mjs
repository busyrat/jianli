import { readShare } from './shares.mjs'
async function show() {
  const status = document.querySelector('p')
  try {
    const [id, secret] = location.hash.slice(1).split('.')
    if (!/^[a-f0-9]{32}$/.test(id) || !/^[a-f0-9]{64}$/.test(secret)) throw Error()
    const response = await fetch('/view/' + id + location.search, { credentials: 'omit' })
    if (!response.ok) throw Error()
    const bytes = new Uint8Array(await response.arrayBuffer())
    const key = await crypto.subtle.importKey(
      'raw',
      Uint8Array.from(secret.match(/../g), (s) => parseInt(s, 16)),
      'AES-GCM',
      false,
      ['decrypt'],
    )
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes.slice(0, 12) },
      key,
      bytes.slice(12),
    )
    const pages = JSON.parse(new TextDecoder().decode(plain))
    if (!pages.length || !pages.every((src) => src.startsWith('data:image/jpeg;base64,')))
      throw Error()
    for (const [index, src] of pages.entries()) {
      const img = new Image()
      img.alt = '简历第 ' + (index + 1) + ' 页'
      img.src = src
      document.querySelector('main').append(img)
    }
    status.textContent = '只读预览 · 共 ' + pages.length + ' 页'
  } catch {
    status.textContent = '链接无效、已过期或已撤销，请联系分享人。'
  }
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname
    if (req.method !== 'GET') return new Response(null, { status: 405 })
    if (path.startsWith('/view/')) return readShare(path.slice(6), env.SHARES)
    if (!['/', '/s'].includes(path)) return new Response(null, { status: 404 })
    const login = path === '/'
    const title = login ? '简历工作台' : '简历预览'
    return new Response(
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
 <style>*{box-sizing:border-box}body{margin:0;background:#121316;color:white;font:15px/1.6 system-ui}main{margin:auto;width:min(96%,794px);padding:18px 0}img{width:100%;display:block;margin:0 auto 20px}p{color:#b8bcc5;margin:0}section{margin:18vh auto 0;width:min(100%,386px);background:#1e2025;border:1px solid #34363b;padding:36px;border-radius:20px}i{display:block;width:36px;height:44px;border-radius:5px 12px 5px 5px;background:linear-gradient(#fff,#fff) 8px 15px/18px 2px no-repeat,linear-gradient(#fff,#fff) 8px 23px/12px 2px no-repeat,#fe5b43}a{display:block;text-decoration:none;background:#fe5b43;color:white;text-align:center;margin-top:28px;padding:12px;border-radius:9px;font-weight:600}header{display:flex;justify-content:space-between;margin-bottom:16px;gap:15px}</style>
 <main>${login ? '<section><i></i><h1>简历工作台</h1><p>游客可直接制作简历，登录后可备份和分享。</p><a href="https://www.jianli.workers.dev/">进入工作台 →</a><a style="background:none" href="https://resume-studio-private.jianli.workers.dev/">管理员登录</a></section>' : '<header><strong>简历预览</strong><p>正在打开加密快照…</p></header><script>(' + show.toString() + ')()</script>'}</main></html>`,
      {
        headers: {
          'Content-Type': 'text/html;charset=utf-8',
          'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer',
          'X-Robots-Tag': 'noindex, nofollow',
          'Content-Security-Policy':
            "default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
        },
      },
    )
  },
}

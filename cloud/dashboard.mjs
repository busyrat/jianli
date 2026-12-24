export async function dashboard(req, db) {
  const url = new URL(req.url)
  const page = Math.min(100000, Math.max(0, parseInt(url.searchParams.get('page')) || 0))
  if (req.method === 'POST') {
    if (req.headers.get('origin') !== url.origin) return new Response(null, { status: 403 })
    const form = await req.formData()
    const id = form.get('id'),
      field = form.get('field'),
      value = form.get('value')
    if (
      !['backup', 'sharing'].includes(field) ||
      !['0', '1'].includes(value) ||
      !/^[a-f0-9]{32}$/.test(id)
    )
      return new Response(null, { status: 400 })
    const updated = await db
      .prepare(
        'INSERT INTO permissions(user,' +
          field +
          ') SELECT id,? FROM users WHERE id=? ON CONFLICT(user) DO UPDATE SET ' +
          field +
          '=excluded.' +
          field,
      )
      .bind(Number(value), id)
      .run()
    if (!updated.meta.changes) return new Response(null, { status: 404 })
    return Response.redirect(url.origin + url.pathname + '?page=' + page + '&saved=1', 303)
  }
  if (req.method !== 'GET') return new Response(null, { status: 405 })
  const [stats, list] = await db.batch([
    db
      .prepare(
        'SELECT COUNT(*) total, COUNT(DISTINCT s.user) active FROM users u LEFT JOIN (SELECT DISTINCT user FROM sessions WHERE expires>?) s ON s.user=u.id',
      )
      .bind(Date.now()),
    db
      .prepare(
        'SELECT id,name,COALESCE(backup,1) backup,COALESCE(sharing,1) sharing FROM users LEFT JOIN permissions ON user=id ORDER BY name LIMIT 50 OFFSET ?',
      )
      .bind(page * 50),
  ])
  const { total, active } = stats.results[0]
  const toggle = (u, k, label) =>
    `<form method="post"><input type=hidden name=id value="${u.id}"><input type=hidden name=field value="${k}"><button name=value value="${1 - u[k]}" aria-label="${u.name} ${label}" aria-pressed="${!!u[k]}">${u[k] ? '● 已开启' : '○ 已关闭'}</button></form>`
  return new Response(
    `<!doctype html><html lang=zh-CN><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>用户管理 · 简历工作台</title><style>
body{font:15px system-ui;background:#f5f7fb;color:#172941;margin:0 auto;padding:5vw;max-width:960px}header,section{display:flex;justify-content:space-between;align-items:center;gap:16px}header{border-bottom:1px solid #dae1e9;padding-bottom:20px}a{color:#1554b5;text-decoration:none}h1{margin:42px 0 20px}article,table{background:white;border:1px solid #dee5ee;border-radius:16px}article{padding:22px;flex:1}strong{display:block;font-size:36px;margin-top:8px}p{color:#52647b;line-height:1.7}table{width:100%;border-spacing:0;text-align:left;margin:24px 0}td,th{padding:16px 2%;overflow-wrap:anywhere}td{border-top:1px solid #edf1f6}button{border:0;background:#edf1f6;color:#516074;border-radius:22px;padding:9px 12px;cursor:pointer;white-space:nowrap}button[aria-pressed=true]{background:#dcf6ed;color:#086144}button:hover{outline:2px solid #80a8eb}form{margin:0}</style>
<header><b>简历工作台　/　管理模式</b><a href="/?mode=personal#/list">返回我的简历 ↗</a></header>
<h1>用户与权限</h1><section><article>注册用户<strong>${total}</strong></article><article>登录未过期的用户<strong>${active}</strong></article></section>
<p>仅统计用户名注册的账号。点击开关立即保存。关闭权限后，用户仍可恢复已有备份、撤销已有分享，已发布的链接继续有效。</p>
${url.searchParams.has('saved') ? '<b role=status>权限已更新</b>' : ''}
<table><thead><tr><th>用户名<th>上传备份<th>创建分享</tr></thead><tbody>${
      list.results
        .filter((u) => /^[a-z0-9_]+$/.test(u.name) && /^[a-f0-9]{32}$/.test(u.id))
        .map(
          (u) =>
            `<tr><td>${u.name}<td>${toggle(u, 'backup', '上传备份')}<td>${toggle(u, 'sharing', '创建分享')}</tr>`,
        )
        .join('') || '<tr><td colspan=3>暂无注册用户</td></tr>'
    }</tbody></table>
${page ? '<a href="?page=' + (page - 1) + '">上一页</a>' : ''} ${total > (page + 1) * 50 ? '<a href="?page=' + (page + 1) + '">下一页</a>' : ''}</html>`,
    {
      headers: {
        'Content-Type': 'text/html;charset=UTF-8',
        'Cache-Control': 'private, no-store',
        'Content-Security-Policy':
          "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
      },
    },
  )
}

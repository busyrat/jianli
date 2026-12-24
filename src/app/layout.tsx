import type { ReactNode } from 'react'
export const metadata = { title: 'Jianli · 我的简历' }
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body className="desk">{children}</body>
    </html>
  )
}

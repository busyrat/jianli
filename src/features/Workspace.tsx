'use client'
import { Lan } from './Lan'
import { lanEnabled, startLan } from '@/services/lan'
import { initSession, account, publicApp } from '@/services/session'
import { studio } from '@/services/share'
import {syncOwner} from '@/services/ownerSync'
import { scopeStorage } from '@/services/storage'
import { useEffect, useRef, useState } from 'react'
import { useWorkspace } from '@/stores/workspace'
import { TemplatePicker } from './TemplatePicker'
import { Dashboard, Thumb } from './Dashboard'
import { Toolbar, Sidebar, Rail } from './Editor'
import { templates, templateStyle } from '@/templates/registry'
import { mount } from './controller'
const collections = {
  全部: Object.keys(templates),
  推荐: [
    'campus',
    'frontend',
    'product',
    'ux',
    'wave',
    'strategy',
    'data',
    'brand',
    'simple',
    'graduate',
    'ai',
    'media',
  ],
  专业: [
    'frontend',
    'cpp',
    'finance',
    'data',
    'backend',
    'hardware',
    'ai',
    'law',
    'medical',
    'quality',
    'architecture',
    'account',
  ],
  经典: [
    'wave',
    'campus',
    'research',
    'admin',
    'teacher',
    'grad',
    'graduate',
    'trainee',
    'intern',
    'center',
    'sales',
    'medical',
  ],
  简约: [
    'simple',
    'plain',
    'research',
    'finance',
    'admin',
    'law',
    'center',
    'grad',
    'account',
    'intern',
    'teacher',
    'graduate',
  ],
}

function MobileTemplates() {
  const draft = useWorkspace((s) => s.draft)
  const selected = draft.style.template
  const dialog = useRef<HTMLDialogElement>(null)
  const [category, setCategory] = useState<keyof typeof collections | null>(null)
  const card = (id: string) => (
    <button
      key={id}
      aria-label={templates[id]}
      aria-pressed={id === selected}
      data-act="quickTemplate"
      data-v={id}
    >
      <Thumb data={id === selected ? draft : { ...draft, style: templateStyle(id, draft.style) }} />
    </button>
  )
  useEffect(() => {
    const wide = matchMedia('(min-width:851px)')
    const close = () => {
      if (wide.matches) dialog.current?.close()
    }
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])
  return (
    <div className="phone templateStrip">
      <div className="templateTrack" aria-label="快速切换模板">
        {collections.全部.map(card)}
      </div>
      <button
        onClick={() => {
          setCategory('全部')
          dialog.current?.showModal()
        }}
      >
        更多模板
      </button>
      <dialog
        className="mobileLibrary"
        aria-label="全部模板"
        ref={dialog}
        onClose={() => setCategory(null)}
      >
        <button className="libraryBack" onClick={() => dialog.current?.close()}>
          <span aria-hidden="true">‹</span>全部模板
        </button>
        <div className="libraryTabs">
          {(Object.keys(collections) as (keyof typeof collections)[]).map((name) => (
            <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name}
            </button>
          ))}
        </div>
        {category && (
          <div key={category} className="libraryGrid">
            {collections[category].map(card)}
          </div>
        )}
      </dialog>
    </div>
  )
}

export default function Workspace() {
  const [lan, setLan] = useState('')
  const current = useWorkspace((s) => s.current)
  const preview = useWorkspace((s) => s.preview)
  const [sync,setSync]=useState("")
  const ready = useWorkspace((s) => s.ready)
  useEffect(() => {
    const controller = new AbortController()
    queueMicrotask(async () => {
      if (controller.signal.aborted) return
      try {
        if (lanEnabled()) {
          if (!(await startLan(controller.signal, setLan))) {
            setLan('登录')
            return
          }
        } else await initSession()
      } catch {
        alert('暂时无法读取登录状态，请刷新重试')
        return
      }
      if (location.origin === studio || location.hostname==="admin.jianli.busyrat.cv") {
        try {
          await syncOwner(controller.signal,setSync)
        } catch {
          window.addEventListener('owner-write',()=>localStorage.setItem('owner-sync-v1','pending'),{signal:controller.signal})
          setSync('云同步失败，请刷新重试。当前仅保存在本地')
        }
      }
      if (account.id) scopeStorage(account.id)
      else if(publicApp && location.hostname==='jianli.busyrat.cv') scopeStorage('public-guest')
      if (!controller.signal.aborted) mount(controller.signal)
    })
    return () => controller.abort()
  }, [])
  return (
    <>
      <Lan status={lan} />
      {sync && <div role="status" className="owner-sync">{sync}</div>}
      <div id="dashboard">{ready && !current && <Dashboard />}</div>
      <input type="file" id="bring" accept=".json,.txt,.md" hidden />
      <header id="bar">{current && <Toolbar />}</header>
      <main>
        <nav id="rail">{current && <Rail />}</nav>
        <aside id="editor">{current && <Sidebar key={current} />}</aside>
        <div id="viewer">
          <div id="pages" />
          {current && preview && <MobileTemplates />}
        </div>
      </main>
      <div id="popup" hidden />
      <TemplatePicker />
      <dialog id="modal" />
      <div id="toast" role="status" hidden />
      <input type="file" id="upload" accept="image/png,image/jpeg,image/webp" hidden />
      <input type="file" id="backup" accept=".json" hidden />
    </>
  )
}

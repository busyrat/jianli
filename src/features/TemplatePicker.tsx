import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useWorkspace, update } from '@/stores/workspace'
import { matchingDesigns, designs, templateStyle, layoutName } from '@/templates/registry'
import { templateExample } from '@/templates/example'
import { layoutDocument } from '@/core/layout'

export function TemplatePicker() {
  const initial = useWorkspace((s) => s.picker)
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    if (!initial) {
      el.close()
      return
    }
    el.showModal()
    el.querySelector('button[aria-pressed=true]')?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    })
  }, [initial])
  return (
    <dialog ref={dialog} id="picker" aria-labelledby="pickTitle" onClose={() => update({ picker: '' })}>
      {initial && <Compare initial={initial} />}
    </dialog>
  )
}
function Compare({ initial }: { initial: string }) {
  const { draft, current, keyword, tab, category, catalog } = useWorkspace()
  const [picked, setPicked] = useState(initial),
    [keep, setKeep] = useState(false)
  const [term, search] = useState(current ? '' : keyword),
    [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const d = designs[picked]
  const ids = matchingDesigns(
    current ? '全部' : category,
    term,
    !current && tab === 'favorites',
    catalog.favorites,
  )
  useLayoutEffect(() => {
    const sheets = ref.current!
    const resize = () => {
      const w = Math.min(sheets.clientWidth, (595 * 4) / 3)
      for (const frame of sheets.querySelectorAll<HTMLElement>('.frame')) {
        frame.style.width = w + 'px'
        frame.style.height = (w * 842) / 595 + 'px'
        frame.querySelector<HTMLElement>('.paper')!.style.transform =
          'scale(' + w / ((595 * 4) / 3) + ')'
      }
    }
    let live = true
    const draw = () => {
      if (!live) return
      const style = keep
        ? { ...draft.style, template: picked }
        : templateStyle(picked, current ? draft.style : undefined)
      layoutDocument({ ...(current ? draft : templateExample), style }, sheets)
      setCount(sheets.childElementCount)
      resize()
    }
    // Measure only once the native dialog has a layout box.
    const frame = requestAnimationFrame(() => {
      draw()
      if (document.fonts.status === 'loading') document.fonts.ready.then(draw)
    })
    sheets.parentElement!.scrollTop = 0
    const observer = new ResizeObserver(resize)
    observer.observe(sheets)
    return () => {
      live = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [draft, current, picked, keep])
  return (
    <>
      <div className="pickHeader">
        <strong id="pickTitle">{d.name}</strong>
        <span id="pickMeta">
          {layoutName(d)} · {current ? '当前简历' : '虚构示例'} · {count} 页
        </span>
        <button data-choice="close" aria-label="关闭模板预览">
          ×
        </button>
      </div>
      <div className="pickBody">
        <div className="pickSide">
          <input
            id="pickSearch"
            type="search"
            placeholder="搜索模板"
            aria-label="查找模板"
            value={term}
            onChange={(e) => search(e.target.value)}
          />
          <div className="pickList">
            {ids.map((id) => (
              <button
                key={id}
                data-pick={id}
                aria-pressed={picked === id}
                style={{ '--swatch': designs[id].color } as CSSProperties}
                onClick={() => setPicked(id)}
              >
                <i />
                {designs[id].name}
              </button>
            ))}
            {!ids.length && <p>没有匹配的模板</p>}
          </div>
        </div>
        <div className="tryScroll">
          <div className="trySheets" inert ref={ref} />
        </div>
      </div>
      <div className="pickFooter" data-template={picked}>
        <div id="outlineHint">
          {current ? '仅应用版式，保留你的简历内容。' : '空白模板包含 ' + d.outline.join('、')}
        </div>
        {current ? (
          <>
            <label>
              <input
                type="checkbox"
                id="keepStyle"
                checked={keep}
                onChange={(e) => setKeep(e.target.checked)}
              />
              保留当前字体、颜色和间距
            </label>
            <button className="primary" data-choice="apply">
              应用到当前简历
            </button>
          </>
        ) : (
          <>
            <button className="gray" data-choice="blank">
              新建空白简历
            </button>
            {catalog.docs.some((doc) => !doc.deleted) && (
              <button className="primary" data-choice="copy">
                套用到已有简历
              </button>
            )}
          </>
        )}
      </div>
    </>
  )
}

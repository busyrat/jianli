import { Home } from './Home'
import { Account, Share } from './Share'
import { Vault } from './Vault'
import { useEffect, useRef, useState, useMemo } from 'react'
import { useWorkspace, update, tabs } from '@/stores/workspace'
import { clockText, readDoc } from '@/services/storage'
import { layoutDocument } from '@/core/layout'
import type { DocMeta, Resume } from '@/core/model'
import { templateExample } from '@/templates/example'
import {
  groups,
  designs,
  layoutName,
  templateStyle,
  templates,
  matchingDesigns,
} from '@/templates/registry'
import { Button as B, Icon } from './ui'

export function Thumb({
  data,
  id,
  doc,
  number = 0,
  onCount,
}: {
  data?: Resume
  id?: string
  doc?: string
  number?: number
  onCount?: (n: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const target = ref.current!,
      mini = target.firstElementChild as HTMLElement
    let disposed = false
    const resize = new ResizeObserver(([e]) =>
      target.style.setProperty('--mini', String(e.contentRect.width / ((595 * 4) / 3))),
    )
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const render = () => {
          if (disposed) return
          const resume = data ?? { ...templateExample, style: templateStyle(id!) }
          layoutDocument(resume, mini)
          const total = mini.childElementCount
          const paper = mini.children[Math.min(total - 1, number)].firstElementChild!
          mini.replaceChildren(paper)
          if (!resume.info.name && !resume.sections.some((s) => s.items.length))
            mini.insertAdjacentHTML('beforeend', '<div class="emptyForm">点击填写简历</div>')
          onCount?.(total)
        }
        render()
        if (document.fonts.status === 'loading') document.fonts.ready.then(render)
      },
      { root: target.closest('dialog,.templateStrip') ? null : document.getElementById('dashboard'), rootMargin: '500px' },
    )
    resize.observe(target)
    observer.observe(target)
    return () => {
      disposed = true
      resize.disconnect()
      observer.disconnect()
    }
  }, [id, data, number, onCount])
  return (
    <div
      ref={ref}
      className="thumb"
      data-desk={id ? 'try' : doc ? 'edit' : undefined}
      data-ref={id || doc}
      title={doc ? '编辑简历' : undefined}
    >
      <div className="mini" inert aria-hidden="true" />
      {id && (
        <span className="enlarge">
          <Icon name="eye" />
          放大预览
        </span>
      )}
    </div>
  )
}
function TemplateCard({ id, saved }: { id: string; saved: boolean }) {
  const d = designs[id]
  return (
    <div className="templateCard">
      <Thumb id={id} />
      <div className="tileFooter">
        <strong>{d.name}</strong>
        <B
          desk="star"
          id={id}
          cls={saved ? 'starred' : ''}
          ic="star"
          tip={saved ? '取消收藏' : '收藏此模板'}
        />
        <B desk="try" id={id} cls="gray">
          试用
        </B>
      </div>
      <div className="tileMeta">{[layoutName(d), ...d.groups].join(' · ')}</div>
    </div>
  )
}
function Row({ entry, data, selected }: { entry: DocMeta; data: Resume; selected: boolean }) {
  const { id, updated, deleted, pinned } = entry
  return (
    <div
      className={'docRow' + (selected ? ' chosen' : '')}
      data-doc={id}
      onClick={(e) => {
        if (!(e.target as Element).closest('button')) update({ selectedId: id })
      }}
    >
      <div className="rowTop">
        <B desk="select" id={id} cls="rowTitle" tip={data.title}>
          {data.title}
        </B>
        {!deleted && (
          <B
            desk="pin"
            id={id}
            cls={pinned ? 'starred' : ''}
            ic="star"
            tip={pinned ? '取消置顶' : '置顶简历'}
          />
        )}
      </div>
      <div className="rowMeta">
        <span>{data.info.job || '未填写求职意向'}</span>
        <span>{templates[data.style.template]}</span>
        <span>{(deleted ? '删除于 ' : '编辑于 ') + clockText(deleted || updated)}</span>
      </div>
      <div className="rowTools">
        {deleted ? (
          <>
            <B desk="recover" id={id} ic="undo">
              恢复
            </B>
            <B desk="purge" id={id} ic="trash">
              彻底删除
            </B>
          </>
        ) : (
          <>
            <B desk="edit" id={id} ic="edit">
              编辑
            </B>
            <B desk="copy" id={id} ic="copy">
              复制
            </B>
            <Share data={data} />
            <B desk="download" id={id} ic="download">
              导出
            </B>
            <span className="spacer" />
            <B desk="options" id={id} ic="more" tip="简历操作" />
          </>
        )}
      </div>
    </div>
  )
}
function Inspect({ entry, data }: { entry: DocMeta; data: Resume }) {
  const [num, set] = useState(0),
    [count, total] = useState(1)
  return (
    <div className="inspect">
      <div className="inspectBar">
        <strong>简历预览</strong>
        <div className="pager">
          <B onClick={() => set(num - 1)} ic="back" tip="上一页" disabled={num === 0} />
          <span>
            {num + 1} / {count}
          </span>
          <B onClick={() => set(num + 1)} ic="next" tip="下一页" disabled={num >= count - 1} />
        </div>
        {!entry.deleted && (
          <B desk="preview" id={entry.id} ic="eye">
            全屏预览
          </B>
        )}
      </div>
      <Thumb data={data} number={num} onCount={total} doc={entry.deleted ? undefined : entry.id} />
    </div>
  )
}
function matches(data: Resume, query: string) {
  const content = [
    data.title,
    ...Object.entries(data.info)
      .filter(([k]) => k !== 'photo')
      .map(([, v]) => v),
  ]
  data.sections.forEach((s) => {
    content.push(s.title)
    s.items.forEach((it) =>
      content.push(it.title, it.role, it.dept, it.city, it.body.replace(/<[^>]*>/g, '')),
    )
  })
  const index = content.join(' ').toLowerCase()
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((t) => index.includes(t))
}
function Documents() {
  const { catalog, tab, selectedId, query, order } = useWorkspace()
  const trash = tab === 'trash'
  const { rows, invalid } = useMemo(() => {
    let invalid = 0
    const rows = catalog.docs
      .filter((d) => !!d.deleted === trash)
      .flatMap((entry) => {
        try {
          const data = readDoc(entry.id)
          return matches(data, query) ? [{ entry, data }] : []
        } catch {
          invalid++
          return []
        }
      })
    const stamp = (d: DocMeta) => d.deleted || d.updated
    rows.sort(
      (a, b) =>
        Number(!!b.entry.pinned) - Number(!!a.entry.pinned) ||
        (order === 'title'
          ? a.data.title.localeCompare(b.data.title, 'zh-CN')
          : (order === 'updated' ? 1 : -1) * (stamp(b.entry) - stamp(a.entry))),
    )
    return { rows, invalid }
  }, [catalog, query, order, trash])
  const chosen = rows.find((r) => r.entry.id === selectedId) || rows[0]
  return (
    <>
      <div className="filters">
        <label>
          <Icon name="search" />
          <input
            type="search"
            id="findDocs"
            value={query}
            onChange={(e) => update({ query: e.target.value })}
            placeholder="搜索简历、岗位、公司或项目"
            aria-label="搜索简历"
          />
        </label>
        <select
          id="order"
          aria-label="简历排序"
          value={order}
          onChange={(e) => update({ order: e.target.value })}
        >
          <option value="updated">{trash ? '最近删除' : '最近编辑'}</option>
          <option value="title">名称顺序</option>
          <option value="oldest">时间最早</option>
        </select>
      </div>
      {invalid > 0 && <p role="alert">有简历无法读取，请检查备份</p>}
      <div className="deskGrid">
        {chosen ? (
          <>
            <div className="docList">
              {rows.map((r) => (
                <Row key={r.entry.id} {...r} selected={r === chosen} />
              ))}
            </div>
            <Inspect key={chosen.entry.id} {...chosen} />
          </>
        ) : (
          <div className="deskEmpty">
            <Icon name={query ? 'search' : 'doc'} />
            {query ? '没有找到相关简历' : trash ? '回收站为空' : '还没有简历'}
            {query ? (
              <B onClick={() => update({ query: '' })} cls="gray">
                清空搜索
              </B>
            ) : trash ? (
              <B desk="list" cls="gray">
                返回我的简历
              </B>
            ) : (
              <B desk="create" cls="primary">
                新建第一份简历
              </B>
            )}
          </div>
        )}
      </div>
    </>
  )
}
function Gallery({ ids }: { ids: string[] }) {
  const { category, keyword, catalog } = useWorkspace()
  return (
    <>
      <div className="galleryTools">
        <div className="categories">
          {groups.map((g) => (
            <B key={g} cls={g === category ? 'chosen' : ''} onClick={() => update({ category: g })}>
              {g}
            </B>
          ))}
        </div>
        <div className="filters">
          <label>
            <Icon name="search" />
            <input
              type="search"
              id="templateSearch"
              placeholder="搜索岗位、行业、版式"
              aria-label="搜索模板"
              value={keyword}
              onChange={(e) => update({ keyword: e.target.value })}
            />
          </label>
          <span className="sampleNote">虚构人物示例</span>
        </div>
      </div>
      <div className="deskGrid templatesGrid">
        {ids.map((id) => (
          <TemplateCard key={id} id={id} saved={catalog.favorites.includes(id)} />
        ))}
        {!ids.length && (
          <div className="deskEmpty">
            {keyword || category !== '全部' ? (
              <>
                <Icon name="search" />
                没有匹配的模板
                <B onClick={() => update({ keyword: '', category: '全部' })} cls="gray">
                  清空筛选
                </B>
              </>
            ) : (
              <>
                <Icon name="star" />
                还没有收藏的模板
                <B desk="gallery" cls="gray">
                  浏览模板
                </B>
              </>
            )}
          </div>
        )}
      </div>
    </>
  )
}
export function Dashboard() {
  const { tab, catalog, category, keyword } = useWorkspace()
  if (tab === 'home') return <Home Thumb={Thumb} />
  const stars = tab === 'favorites',
    gallery = tab === 'gallery' || stars
  const ids = matchingDesigns(category, keyword, stars, catalog.favorites)
  const count = gallery
    ? ids.length
    : catalog.docs.filter((d) => !!d.deleted === (tab === 'trash')).length
  return (
    <>
      <div className="mast">
        <div className="wrap">
          <B desk="home" cls="brand">
            <i>
              <Icon name="doc" />
            </i>
            简历工作台
          </B>
          <div className="mastLinks">
            {Object.entries(tabs)
              .filter(([id]) => id !== 'favorites')
              .map(([id, t]) => (
                <B key={id} desk={id} cls={(stars ? 'gallery' : tab) === id ? 'selected' : ''}>
                  {t}
                </B>
              ))}
          </div>
          <div className="mastEnd">
            <Vault />
            <B desk="prints" ic="clock">
              导出记录
            </B>
            <B desk="backupAll" ic="download">
              全部备份
            </B>
            <B desk="help" ic="help" tip="使用帮助" />
          </div>
          <Account />
        </div>
      </div>
      <div className="wrap deskBody">
        <div className="deskBar">
          <h1>
            {tabs[tab]}
            <small>{count}</small>
          </h1>
          <div className="deskTools">
            {gallery ? (
              <B desk={stars ? 'gallery' : 'favorites'} cls="gray" ic="star">
                {stars ? '全部模板' : '收藏模板'}
              </B>
            ) : (
              tab === 'list' && (
                <>
                  <B desk="bring" cls="gray" ic="doc">
                    导入简历
                  </B>
                  <B desk="create" cls="primary" ic="plus">
                    新建简历
                  </B>
                </>
              )
            )}
          </div>
        </div>
        {gallery ? <Gallery ids={ids} /> : <Documents />}
      </div>
    </>
  )
}

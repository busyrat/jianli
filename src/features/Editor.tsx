import { Account, Share } from './Share'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useWorkspace } from '@/stores/workspace'
import { fonts } from '@/templates/registry'
import type { Info, Entry } from '@/core/model'
import { Button as B, Icon } from './ui'

export function Toolbar() {
  const {
    draft: { style: s, title },
    preview,
    failed,
  } = useWorkspace()
  const draft = useWorkspace((s) => s.draft)
  const [styles, setStyles] = useState(false)
  const select = (k: 'font' | 'size', options: (number | string)[], title: string) => (
    <label>
      <Icon name="down" />
      <select key={s[k]} data-setting={k} aria-label={title} defaultValue={s[k]}>
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  )
  const drop = (act: string, tip: string, ic?: string, label?: ReactNode) => (
    <B act={act} tip={tip} ic={ic}>
      {label}
      <Icon name="down" />
    </B>
  )
  return (
    <>
      <B act={preview ? 'preview' : 'library'} ic="back">
        {preview ? '返回编辑' : '我的简历'}
      </B>
      <button id="title" data-act="rename" title={title}>
        <span>{title}</span>
        <Icon name="edit" />
      </button>
      <div className="status">
        <Icon name="ok" />
        <span>{failed ? '未保存' : '已保存到本地'}</span>
      </div>
      <div className={'tools' + (preview && styles ? ' showStyles' : '')}>
        <B act="fit" cls="outline">
          智能一页
        </B>
        <B act="manage" ic="sort" tip="调整模块顺序" />
        {select('font', Object.keys(fonts), '字体')}
        {select('size', [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], '字号')}
        {drop('line', '行距', 'lines')}
        {drop('space', '段间距', 'spacing')}
        {drop('margin', '页边距', 'margin')}
        {drop(
          'color',
          '主题色',
          '',
          <i className="swatch" style={{ '--c': s.color } as CSSProperties} />,
        )}
        {drop('headings', '标题样式', 'title')}
        {drop('templates', '模板样式', '', '模板样式')}
        {drop('manage', '模块管理', '', '模块管理')}
      </div>
      <B act="preview" cls="outline optional">
        {preview ? '编辑' : 'PDF 预览'}
      </B>
      <Share data={draft} />
      <B act="print" cls="primary outline" tip="下载 PDF">
        导出 PDF
      </B>
      <B act="history" cls="outline optional">
        版本历史
      </B>
      <B act="more" ic="more" cls="outline" tip="更多操作" />
      <Account />
      <div className="phone dock" key={String(preview)}>
        {preview ? (
          <>
            <B act="print" ic="download">
              导出 PDF
            </B>
            <B act="manage" ic="template">
              布局
            </B>
            <B ic="spacing" onClick={() => setStyles(!styles)}>
              {styles ? '收起' : '样式'}
            </B>
            <B act="undo" ic="undo">
              撤销
            </B>
          </>
        ) : (
          <>
            <B act="preview" ic="eye">
              简历预览
            </B>
            <B act="manage" ic="manage">
              模块管理
            </B>
            <B act="history" ic="clock">
              版本历史
            </B>
            <B act="more" ic="more">
              更多
            </B>
          </>
        )}
      </div>
    </>
  )
}
export function Rail() {
  return (
    <>
      <B act="history" ic="clock">
        版本历史
      </B>
      <B act="home" ic="doc" cls="current">
        简历编辑
      </B>
      <B act="templates" ic="template">
        简历模板
      </B>
      <B act="manage" ic="manage">
        模块管理
      </B>
      <B act="preview" ic="eye">
        PDF 预览
      </B>
      <B act="backup" ic="work">
        备份恢复
      </B>
      <div className="spacer" />
      <B act="undo" ic="undo" cls="round" tip="撤销" />
      <B act="redo" ic="redo" cls="round" tip="重做" />
      <B act="print" ic="download" cls="round" tip="下载 PDF" />
      <B act="help" ic="help" cls="round" tip="使用帮助" />
    </>
  )
}
const infoFields = {
  name: '姓名',
  job: '求职意向',
  phone: '手机号码',
  email: '电子邮箱',
  city: '所在城市',
  website: '个人主页',
  extra: '其他信息',
}
const formats = [
  ['undo', '撤销'],
  ['redo', '重做'],
  ['bold', '加粗'],
  ['italic', '斜体'],
  ['underline', '下划线'],
  ['justifyLeft', '左对齐'],
  ['justifyRight', '右对齐'],
  ['justifyFull', '两端对齐'],
  ['insertUnorderedList', '项目列表'],
  ['insertOrderedList', '编号列表'],
  ['outdent', '减少缩进'],
  ['indent', '增加缩进'],
  ['createLink', '插入链接'],
  ['removeFormat', '清除格式'],
] as const
function RichText({ body }: { body: string }) {
  // Keep the live selection and IME composition under browser control.
  const initial = useRef({ __html: body })
  return (
    <div className="full">
      <div className="richbox">
        <div className="format" role="toolbar" aria-label="文字格式">
          {formats.map(([cmd, title]) => (
            <B key={cmd} act="format" tip={title} cmd={cmd}>
              <Icon name={cmd} />
            </B>
          ))}
        </div>
        <div
          className="rich"
          contentEditable
          role="textbox"
          aria-label="详细描述"
          spellCheck={false}
          dangerouslySetInnerHTML={initial.current}
        />
      </div>
    </div>
  )
}
type Item = Info & Partial<Entry>
function Form({ it, type }: { it: Item; type: string }) {
  const label = useWorkspace((s) => s.draft.sections[Number(s.active.split('-')[0])]?.title)
  const basic = type === 'user',
    edu = type === 'edu',
    work = type === 'work'
  const fields = basic
    ? infoFields
    : {
        title: edu ? '学校名称' : work ? '公司名称' : type === 'project' ? '项目名称' : '标题（选填）',
        role: edu ? '专业' : work ? '职位名称' : '担任角色',
        dept: edu ? '学历' : work ? '所在部门' : '所属单位',
        city: '所在城市',
      }
  const descriptionOnly =
    type === 'custom' && ![it.title, it.role, it.dept, it.city, it.start, it.end].some(Boolean)
  return (
    <div className="form">
      <div className="phone formTitle">
        <B act="done" ic="back">
          {basic ? '基本信息' : label}
        </B>
        <span className="spacer" />
        {!basic && <B act="visibility">{it.hidden ? '恢复显示' : '隐藏经历'}</B>}
      </div>
      {basic && (
        <div className="photoBox">
          {it.photo && <img src={it.photo} alt="证件照" />}
          <B act="photo" cls="outline">
            {it.photo ? '更换照片' : '上传照片'}
          </B>
          {it.photo && <B act="removePhoto">移除</B>}
        </div>
      )}
      <div className={'fields' + (descriptionOnly ? ' descriptionOnly' : '')}>
        {descriptionOnly && (
          <details className="optionalDetails full">
            <summary>添加标题、时间等信息</summary>
          </details>
        )}
        <div className="fieldGroup">
          {Object.entries(fields).map(([k, name]) => (
            <label
              key={k}
              className={(!basic && ['title', 'role'].includes(k)) || k === 'extra' ? 'full' : ''}
            >
              {name}
              <input
                data-key={k}
                defaultValue={String(it[k as keyof Item] ?? '')}
                placeholder={'请输入' + name}
              />
            </label>
          ))}
          {!basic && (
            <div className="full period">
              <span>{work ? '工作时间' : edu ? '就读时间' : '起止时间'}</span>
              <div>
                {(['start', 'end'] as const).map((k) => (
                  <input
                    key={k}
                    data-key={k}
                    aria-label={k === 'start' ? '开始时间' : '结束时间'}
                    defaultValue={it[k]?.replace(/^(\d{4})[./](\d{2})$/, '$1-$2') || ''}
                    placeholder={k === 'start' ? 'YYYY-MM' : 'YYYY-MM 或 至今'}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        {!basic && <RichText body={it.body || ''} />}
      </div>
      <div className="actions">
        {!basic && (
          <>
            <B act="delete" cls="phone">
              删除
            </B>
            <B act="moveUp" ic="up">
              上移
            </B>
            <B act="moveDown" ic="down">
              下移
            </B>
            <B act="duplicate">复制</B>
          </>
        )}
        <B act="done" cls="primary">
          保存
        </B>
      </div>
    </div>
  )
}
function small(act: string, ic: string, tip: string) {
  return <B act={act} ic={ic} cls="small" tip={tip} />
}
function Card({ id, it, type }: { id: string; it: Item; type: string }) {
  const open = useWorkspace((s) => s.active === id)
  const revision = useWorkspace((s) => s.revision)
  const basic = id === 'info'
  const sub = basic
    ? [it.phone, it.email].filter(Boolean).join(' | ')
    : [
        it.role,
        [it.start, it.end]
          .filter(Boolean)
          .map((v) => v?.replace(/^(\d{4})-(\d{2})$/, '$1.$2'))
          .join(' - '),
      ]
        .filter(Boolean)
        .join(' | ')
  return (
    <div className={'card ' + (it.hidden ? 'omitted ' : '') + (open ? 'open' : '')} data-id={id}>
      <div
        className="entry"
        data-act="toggle"
        role="button"
        tabIndex={0}
        aria-label={'编辑' + (it.title || it.name || '描述')}
      >
        <div className="summary">
          {basic ? (
            <strong>{it.name || '填写基本信息'}</strong>
          ) : (
            it.title && <strong>{it.title}</strong>
          )}
          {(sub || basic) && <div>{sub}</div>}
        </div>
        {basic && it.photo && <img className="phone portrait" alt="证件照" src={it.photo} />}
        {basic && <span className="phone arrow">›</span>}
        {!basic && (
          <>
            {small(
              'visibility',
              it.hidden ? 'hide' : 'eye',
              it.hidden ? '显示这段经历' : '隐藏这段经历',
            )}
            {small('delete', 'trash', '删除经历')}
            {small('toggle', 'down', open ? '收起' : '展开')}
          </>
        )}
      </div>
      {open && <Form key={revision} it={it} type={type} />}
    </div>
  )
}
export function Sidebar() {
  const { sections, info, style } = useWorkspace((s) => s.draft)
  const pdfLayout = useWorkspace((s) => s.pdfLayout)
  return (
    <>
      <div className="jumpBar">
        <div className="jumpTitle">
          <Icon name="doc" />
          简历目录
          {style.template === 'wave' && (
            <div className="layoutModes" role="group" aria-label="编辑区排版">
              <button
                type="button"
                data-act="webLayout"
                aria-pressed={!pdfLayout}
                title="沿用原网页排版，预览和导出保持一致"
              >
                标准
              </button>
              <button
                type="button"
                data-act="pdfLayout"
                aria-pressed={pdfLayout}
                title="沿用旧版 PDF 的字距、行距和分页"
              >
                旧版
              </button>
            </div>
          )}
          <span className="tip" />
          <B act="check" ic="ok" cls="checkNow">
            简历检查
          </B>
        </div>
        <div className="chapterLinks">
          {[{ title: '基本信息', hidden: false }, ...sections].map(
            (section, i) =>
              !section.hidden && (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const target = document.querySelector(
                      i === 0 ? '#basic' : 'section[data-section="' + (i - 1) + '"]',
                    )
                    target?.scrollIntoView({ block: 'start', behavior: 'smooth' })
                  }}
                >
                  {section.title}
                </button>
              ),
          )}
        </div>
      </div>
      <section id="basic">
        <div className="heading">
          <i>
            <Icon name="user" />
          </i>
          <h2>基本信息</h2>
          <div className="spacer" />
          {small('basic', 'down', '编辑基本信息')}
        </div>
        <Card id="info" it={info} type="user" />
      </section>
      {sections.map(
        (s, i) =>
          !s.hidden && (
            <section key={i} data-section={i}>
              <div className="heading">
                <i>
                  <Icon name={s.type} />
                </i>
                <h2>{s.title}</h2>
                {small('renameSection', 'edit', '修改模块名称')}
                <span className="spacer" />
                {s.items.length > 1 && small('sort', 'sort', '调整经历顺序')}
                <B act="add" cls="phone" ic="plus" tip={'添加' + s.title} />
                {small('deleteSection', 'trash', '删除模块')}
              </div>
              {s.items.map((it, j) => (
                <Card key={j} id={i + '-' + j} it={it} type={s.type} />
              ))}
              <B act="add" ic="plus" cls="add soft">
                添加一段{s.title}
              </B>
            </section>
          ),
      )}
      <B act="addSection" ic="plus" cls="outline">
        添加自定义模块
      </B>
    </>
  )
}

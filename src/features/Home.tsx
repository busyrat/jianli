import { useRef, useState, type ComponentType, type CSSProperties } from 'react'
import { designs, templateStyle, matchingDesigns } from '@/templates/registry'
import { templateExample } from '@/templates/example'
import { Account } from './Share'
import { Icon } from './ui'
import type { Resume } from '@/core/model'
import { publicApp, home } from '@/services/session'

const palette = [
  ['珊瑚红', '#eb513c'],
  ['海洋蓝', '#396ee9'],
  ['松石绿', '#149e89'],
  ['鸢尾紫', '#8359da'],
  ['石墨黑', '#293448'],
]
const example = {
  title: '示例简历',
  info: { ...templateExample.info, photo: templateExample.info.photo, job: '求职意向：用户体验设计师' },
  sections: [
    {
      title: '教育经历',
      type: 'edu',
      items: [
        {
          title: '江南设计学院',
          role: '视觉传达设计 · 本科',
          start: '2019.09',
          end: '2023.06',
          body: '主修课程：交互设计、用户研究、信息可视化、品牌设计。',
        },
      ],
    },
    {
      title: '工作经历',
      type: 'work',
      items: [
        {
          title: '晴屿数字工作室',
          role: '用户体验设计师',
          start: '2023.07',
          end: '至今',
          body: '<ul><li>负责城市生活服务产品的体验设计，独立完成预约、候补和入场签到等核心流程的改版。</li><li>通过用户访谈和可用性测试优化预约流程，平均操作时间从 96 秒缩短至 58 秒。</li><li>搭建并维护团队设计系统，沉淀 32 个通用组件。</li></ul>',
        },
      ],
    },
    {
      title: '项目经历',
      type: 'project',
      items: [
        {
          title: '听见街巷 · 城市漫步导览',
          role: '设计负责人',
          start: '2024.03',
          end: '2024.08',
          body: '<ul><li>走访 12 条城市漫步路线，梳理沿途的导航和讲解需求。</li><li>完成从低保真原型到视觉交付的全流程设计，协同开发团队推动产品上线。</li></ul>',
        },
      ],
    },
    {
      title: '专业技能',
      type: 'custom',
      items: [
        {
          title: '',
          body: '熟练使用 Figma、Sketch、Photoshop 和 After Effects。擅长用户访谈、交互原型设计和可用性测试。',
        },
      ],
    },
  ],
}
function Flight() {
  return (
    <svg className="flight" aria-hidden="true" viewBox="0 0 242 148" fill="none">
      <defs>
        <linearGradient id="wing" x2=".62" y2="1">
          <stop stopColor="#ffac70" />
          <stop offset=".63" stopColor="#ff643f" />
          <stop offset="1" stopColor="#eb341b" />
        </linearGradient>
      </defs>
      <path
        d="M3 120C66 80 121 143 115 104S54 124 105 132Q145 138 178 66"
        stroke="#fa9475"
        strokeWidth="1.8"
        strokeDasharray="5 6"
        strokeLinecap="round"
      />
      <g style={{ filter: 'drop-shadow(0 9px 8px #e7602938)' }}>
        <path d="M133 39 236 5 183 84 171 53Z" fill="url(#wing)" />
        <path d="M171 53 236 5 181 60 183 84Z" fill="#c9351c" />
        <path d="M181 60 236 5 218 90Z" fill="url(#wing)" />
        <path d="M133 39 236 5 171 53Z" fill="#ff875d" />
        <path d="M181 60 236 5 172 54Z" fill="#fff3e7" opacity=".85" />
      </g>
    </svg>
  )
}
function Waves() {
  return (
    <svg className="homeWaves" viewBox="0 0 1440 480" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${265 + i * 6} C 320 ${490 + i * 2} 460 ${505 - i * 3} 850 ${334 + i * 4} S 1300 ${65 + i * 8} 1480 ${40 + i * 6}`}
          stroke="#ff8760"
          strokeOpacity={0.28 - i * 0.005}
          strokeWidth=".85"
          fill="none"
        />
      ))}
    </svg>
  )
}
function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12h18m-7-7 7 7-7 7" />
    </svg>
  )
}
function Logo() {
  return (
    <button
      className="homeLogo"
      onClick={() => document.getElementById('dashboard')?.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg viewBox="0 0 36 38" fill="none" aria-hidden="true">
        <path d="M3 6Q3 2 7 2H22L33 13V32Q33 36 29 36H7Q3 36 3 32Z" fill="#ff5034" />
        <path d="M22 2V10Q22 13 25 13H33" fill="#ffb8a5" />
        <path d="M10 14h6M10 20h16M10 26h11" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </svg>
      简历工作台
    </button>
  )
}
const faq = [
  [
    '制作简历需要注册吗？',
    '不用。游客可以直接新建简历、切换模板和导出 PDF。草稿保存在当前浏览器，清除浏览器数据前请先下载备份。',
  ],
  [
    '怎样导出排版一致的 PDF？',
    '在编辑器里打开「PDF 预览」检查分页，再点「导出 PDF」。打印时选择另存为 PDF，纸张选 A4，缩放设为 100%，关闭页眉页脚。',
  ],
  [
    '换设备后如何继续编辑？',
    '在「数据管理」下载加密文件，在新设备导入。登录后也可以手动上传加密备份，换设备登录后恢复为副本。请妥善保存备份密码。',
  ],
  [
    '分享链接可以撤销吗？',
    '登录后点击「分享」，选择 1 天、7 天或 30 天。持有链接的人都可以查看快照。你可以在右上角「我的账户」的分享管理中撤销链接，已保存的副本不受影响。',
  ],
]
export function Home({ Thumb }: { Thumb: ComponentType<{ data?: Resume }> }) {
  const [color, choose] = useState(palette[0][1])
  const [group, filter] = useState('精选')
  const modal = useRef<HTMLDialogElement>(null)
  const ids =
    group === '精选'
      ? ['campus', 'frontend', 'ux', 'research']
      : matchingDesigns(group, '', false, []).slice(0, 4)
  const data = {
    ...example,
    style: { ...templateStyle('simple'), size: 18, line: 22, space: 6, top: 36, color },
  }
  const scroll = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const start = (
    <button
      className="startNow"
      data-desk="use"
      data-ref="simple"
      data-hue={color}
      onClick={() => modal.current?.close()}
    >
      免费制作简历 <Arrow />
    </button>
  )
  return (
    <div className="landing">
      <div className="homeWidth homeTop">
        <Logo />
        <div className="homeNav">
          <button aria-current="page" onClick={() => scroll('intro')}>
            首页
          </button>
          <button data-desk="gallery">简历模板</button>
          <button onClick={() => scroll('guide')}>常见问题</button>
        </div>
        <button className="myDesk" data-desk="list">
          <Icon name="doc" />
          我的简历
        </button>
        {process.env.NEXT_PUBLIC_STATIC_ONLY === "1" ? null : publicApp ? (
          <Account />
        ) : (
          <a className="loginBtn" href={home}>
            登录云端
          </a>
        )}
      </div>
      <section className="welcome" id="intro">
        <Waves />
        <div className="homeWidth welcomeInner">
          <div className="pitch">
            <Flight />
            <h1>
              一份好简历，
              <br />
              让你
              <em>
                脱颖而出
                <svg viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 15 Q 113 -6 292 6 Q 300 8 294 12 Q156 6 2 18Z" fill="#ffad7e" />
                </svg>
              </em>
            </h1>
            <p>
              选一款专业模板，写下你的经历。
              <br />
              实时预览排版，一键导出清晰的 PDF 简历。
            </p>
            <div className="heroActions">
              {start}
              <button onClick={() => scroll('featured')}>
                <Icon name="template" />
                浏览模板
              </button>
            </div>
            <div className="promises">
              {['无需注册', '本地保存', '无水印导出'].map((t) => (
                <span key={t}>
                  <Icon name="ok" />
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="showcase" style={{ '--hue': color } as CSSProperties}>
            <div className="documentStack">
              <Thumb data={data} />
              <button
                className="openSample"
                aria-label="放大示例简历"
                onClick={() => modal.current?.showModal()}
              />
            </div>
            <div className="colorTools" role="group" aria-label="简历主题色">
              {palette.map(([name, c]) => (
                <button
                  key={name}
                  style={{ background: c }}
                  aria-label={name}
                  title={name}
                  aria-pressed={color === c}
                  onClick={() => choose(c)}
                >
                  {color === c && (
                    <svg viewBox="0 0 20 20">
                      <path
                        d="m4 10 4 4 8-9"
                        fill="none"
                        stroke="white"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            <button className="pdfSample" onClick={() => modal.current?.showModal()}>
              <svg viewBox="0 0 32 36" aria-hidden="true">
                <path d="M4 3Q4 0 7 0H21L30 9V33Q30 36 27 36H7Q4 36 4 33Z" fill="#ff563b" />
                <path d="M21 0V9H30" fill="#ffb39e" />
                <text x="6" y="26" fontFamily="Arial" fontSize="10" fontWeight="bold" fill="white">
                  PDF
                </text>
              </svg>
              PDF 预览
              <Icon name="eye" />
            </button>
          </div>
        </div>
      </section>
      <section id="featured" className="homeWidth featured">
        <div className="homeTitle">
          <h2>精选简历模板</h2>
          <div className="choices">
            {['精选', '校招', '社招', '互联网', '设计'].map((t) => (
              <button key={t} aria-pressed={group === t} onClick={() => filter(t)}>
                {t}
              </button>
            ))}
          </div>
          <button data-desk="gallery">
            全部模板 <Arrow />
          </button>
        </div>
        <div className="homeGrid">
          {ids.map((id) => (
            <button key={id} data-desk="try" data-ref={id}>
              <div className="tilePaper">
                <Thumb
                  data={{ ...templateExample, info: example.info, style: templateStyle(id) }}
                />
              </div>
              <span>
                {designs[id].name}
                <Icon name="next" />
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="homeWidth questions" id="guide">
        <h2>常见问题</h2>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Icon name="down" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="homeWidth homeBottom">
        <Logo />
        <button data-desk="gallery">简历模板</button>
        <button data-desk="list">我的简历</button>
      </footer>
      <dialog ref={modal} className="sampleDialog">
        <div>
          <strong>简历预览 · 虚构示例</strong>
          <button aria-label="关闭示例" onClick={() => modal.current?.close()}>
            ×
          </button>
        </div>
        <div className="sampleScroll">
          <Thumb data={data} />
        </div>
        <div>{start}</div>
      </dialog>
    </div>
  )
}

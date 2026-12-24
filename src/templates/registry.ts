import type { Design, Style, Resume } from '@/core/model'
const defaults: Style = {
  size: 12,
  font: '微软雅黑',
  space: 4,
  line: 13,
  margin: 35,
  top: 45,
  color: '#4183ff',
  template: 'wave',
  icons: true,
}
const fonts: Record<string, string> = {
  微软雅黑: 'Resume,"Microsoft YaHei","PingFang SC",sans-serif',
  苹方: '"PingFang SC",sans-serif',
  宋体: '"Songti SC",SimSun,serif',
  黑体: '"Heiti SC",SimHei,sans-serif',
  楷体: 'Kaiti SC,KaiTi,serif',
  Arial: 'Arial,sans-serif',
}
// Role-specific outlines are used only for blank documents.
const designs: Record<string, Design> = {}
function design(
  id: string,
  name: string,
  color: string,
  groups: string,
  keywords: string,
  traits: string,
  outline: string,
) {
  designs[id] = {
    name,
    color: '#' + color,
    groups: groups.split(' '),
    keywords,
    traits,
    outline: outline.split(' '),
  }
}
design(
  'campus',
  '应届生 · 初航',
  '2560be',
  '校招 实习',
  '大学生 通用 暑期实习',
  'banner tabs',
  '教育经历 实习经历 校园经历 项目经历 荣誉奖项 专业技能',
)
design(
  'frontend',
  'Web 前端',
  '13475a',
  '互联网 校招 社招',
  '前端开发 JavaScript React Vue 程序员',
  'left dark bar round',
  '专业技能 项目经历 工作经历 开源作品 教育经历',
)
design(
  'research',
  '科研技术',
  '753544',
  '学术 校招',
  '研究所 硕士 博士 国企 研发',
  'serif middle ruled',
  '教育经历 研究方向 科研经历 学术成果 荣誉奖项 专业技能',
)
design(
  'ux',
  '交互设计',
  '7351bd',
  '设计 实习 互联网',
  'AI Designer UI UX 设计师 作品集',
  'portrait count wash round',
  '教育经历 设计项目 实习经历 作品集 设计工具',
)
design(
  'wave',
  '经典波纹',
  '4183ff',
  '社招 互联网',
  '前端开发 通用 原版',
  '',
  '个人优势 工作经历 教育经历 项目经历 个人项目',
)
design(
  'product',
  '产品经理',
  '126f76',
  '互联网 社招',
  '产品策划 B端 需求 用户研究',
  'track portrait',
  '个人优势 工作经历 产品项目 业务成果 教育经历',
)
design(
  'finance',
  '金融投行',
  '253c60',
  '商务 校招 实习',
  '经济 银行 证券 基金',
  'serif stripe bands',
  '教育经历 实习经历 投研项目 校园经历 语言与证书',
)
design(
  'media',
  '新媒体运营',
  'b74231',
  '设计 社招',
  '内容 传媒 传播 文案 市场 广告',
  'right count round',
  '个人简介 运营经历 代表作品 数据成果 专业技能 教育经历',
)
design(
  'cpp',
  'C++ 开发',
  '244375',
  '互联网 校招',
  'C语言 程序员 系统 软件工程 科技岗位',
  'stripe code',
  '教育经历 专业技能 项目经历 实习经历 竞赛获奖',
)
design(
  'admin',
  '行政管理',
  '803127',
  '商务 校招',
  '机关 服务中心 事业单位 国企 后勤',
  'serif box double',
  '教育经历 实习经历 校园经历 志愿服务 荣誉奖项 技能证书',
)
design(
  'intern',
  '在校实习',
  '168468',
  '实习 校招',
  '大三 大学生 寒假 暑期 实习生',
  'middle soft round',
  '教育经历 课程项目 校园经历 社会实践 技能证书',
)
design(
  'data',
  '数据分析',
  '2758ab',
  '互联网 实习',
  'Python SQL 大数据 数据科学 统计',
  'left tabs',
  '教育经历 专业技能 分析项目 实习经历 竞赛获奖',
)
design(
  'strategy',
  '战略咨询',
  '202930',
  '商务 社招',
  '管理咨询 咨询顾问 行业研究',
  'middle double',
  '个人简介 工作经历 咨询项目 教育经历 语言与证书',
)
design(
  'teacher',
  '教师招聘',
  '966026',
  '校招 学术',
  '教育培训 教学 师范 教师资格证',
  'portrait soft wash',
  '教育经历 教学经历 教研成果 校园经历 技能证书',
)
design(
  'backend',
  'Java 后端',
  '32435d',
  '互联网 社招',
  '服务端 Go 程序员 架构师',
  'banner code',
  '技术栈 工作经历 项目经历 开源贡献 教育经历',
)
design(
  'brand',
  '品牌视觉',
  '963b68',
  '设计 实习',
  '平面设计 美工 广告 艺术 品牌公关',
  'right dark ruled',
  '个人简介 设计项目 品牌实践 作品集 专业技能 教育经历',
)
design(
  'simple',
  '商务简洁',
  '4183ff',
  '商务 社招',
  '通用 求职',
  '',
  '个人优势 工作经历 教育经历 项目经历 个人项目',
)
design(
  'grad',
  '保研推免',
  '205a52',
  '校招 学术',
  '研究生 夏令营 高校 申请',
  'serif middle tabs',
  '教育经历 专业排名 科研经历 学科竞赛 荣誉奖项 社会实践',
)
design(
  'hardware',
  '硬件研发',
  '24557b',
  '校招 实习',
  '电子信息 芯片 光学 嵌入式 通信 科技研发精英计划',
  'box bar',
  '教育经历 专业技能 研发项目 实习经历 专利与竞赛',
)
design(
  'sales',
  '销售管理',
  '995027',
  '商务 社招',
  '商务拓展 快消 客户 采购 贸易',
  'banner count',
  '业绩概览 工作经历 重点客户 销售项目 教育经历',
)
design(
  'ai',
  '算法工程师',
  '3c4c8b',
  '学术 互联网 校招',
  'AI 机器学习 人工智能 Python 科技岗位',
  'left ruled',
  '教育经历 研究方向 算法项目 实习经历 论文与专利 专业技能',
)
design(
  'account',
  '财务审计',
  '283e56',
  '商务 实习',
  '四大 会计 金融 事务所',
  'serif portrait ruled',
  '教育经历 实习经历 审计项目 校园经历 专业证书',
)
design(
  'law',
  '法律实务',
  '333333',
  '商务 校招',
  '法务 律师 法学 律所',
  'serif stripe double',
  '教育经历 法律实习 案例研究 社会实践 资格证书',
)
design(
  'trainee',
  '管理培训生',
  '13678b',
  '校招 商务',
  '制造业 管培生 工商管理 快消',
  'middle track',
  '教育经历 实习经历 领导力实践 项目经历 荣誉奖项 语言能力',
)
design(
  'plain',
  '极简线条',
  '4183ff',
  '校招 社招',
  '通用 极简',
  '',
  '个人优势 工作经历 教育经历 项目经历 个人项目',
)
design(
  'graduate',
  '考研复试',
  '27517c',
  '学术 校招',
  '硕士 研究生 复试调剂',
  'serif wash bands',
  '教育经历 初试成绩 科研经历 毕业设计 获奖情况 专业技能',
)
design(
  'game',
  '游戏策划',
  '5844a2',
  '设计 互联网',
  '游戏设计 游戏运营 程序员',
  'banner round soft',
  '个人优势 游戏项目 策划作品 游戏经历 工作经历 教育经历',
)
design(
  'medical',
  '医药健康',
  '167d83',
  '学术 实习',
  '医学 医疗 护理 医院 临床',
  'right bar round',
  '教育经历 临床实习 科研经历 专业技能 资格证书',
)
design(
  'center',
  '居中波纹',
  '4183ff',
  '校招 实习',
  '通用',
  '',
  '个人优势 工作经历 教育经历 项目经历 个人项目',
)
design(
  'ecommerce',
  '电商运营',
  'b05722',
  '互联网 商务 社招',
  '电子商务 市场营销 直播 跨境',
  'wash round bar',
  '业绩概览 工作经历 运营项目 专业技能 教育经历',
)
design(
  'quality',
  '测试运维',
  '26605a',
  '互联网 社招',
  '软件测试 网络安全 SRE 自动化',
  'portrait code',
  '技术栈 工作经历 项目经历 专业证书 教育经历',
)
design(
  'architecture',
  '建筑设计',
  '45443e',
  '设计 校招',
  '房地产 规划 空间 工业设计',
  'stripe count',
  '教育经历 设计项目 实习经历 作品集 竞赛获奖 专业技能',
)
const templates = Object.fromEntries(Object.entries(designs).map(([id, d]) => [id, d.name]))
function templateStyle(id: string, source?: Style): Style {
  const d = designs[id]
  if (source?.template === id) return { ...source }
  const compact = /left|right/.test(d.traits)
  return {
    ...defaults,
    ...(d.traits ? { top: 30, margin: 32, space: 3 } : {}),
    ...(compact ? { size: 11, line: 12, space: 2, margin: 24 } : {}),
    ...(d.traits.includes('serif') ? { font: '宋体' } : {}),
    color: d.color,
    template: id,
  }
}
function blankSections(id: string) {
  return designs[id].outline.map((title) => ({
    title,
    items: [],
    type:
      title === '教育经历'
        ? 'edu'
        : /项目|实践|毕业设计/.test(title)
          ? 'project'
          : /经历|实习/.test(title)
            ? 'work'
            : 'custom',
  }))
}
const fresh = (): Resume => ({ title: '我的简历', info: {}, sections: [], style: { ...defaults } })
const groups = ['全部', '校招', '实习', '社招', '互联网', '商务', '学术', '设计', '双栏']
const layoutName = (d: Design) =>
  d.traits.includes('left')
    ? '左双栏'
    : d.traits.includes('right')
      ? '右双栏'
      : d.traits.includes('track')
        ? '时间轴'
        : d.traits.includes('middle')
          ? '居中单栏'
          : '单栏'
function matchingDesigns(group: string, term: string, stars: boolean, favorites: string[]) {
  const words = term.trim().toLowerCase().split(/\s+/)
  return Object.keys(designs).filter((id) => {
    const d = designs[id]
    if (stars && !favorites.includes(id)) return false
    if (group !== '全部' && !d.groups.includes(group) && !layoutName(d).includes(group)) return false
    const desc = [d.name, id, ...d.groups, layoutName(d), d.keywords, ...d.outline]
      .join(' ')
      .toLowerCase()
    return words.every((w) => desc.includes(w))
  })
}
export {
  defaults,
  fonts,
  designs,
  templates,
  templateStyle,
  blankSections,
  fresh,
  groups,
  layoutName,
  matchingDesigns,
}

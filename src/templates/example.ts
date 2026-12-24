'use strict'
// Fictional gallery content. Kept separate from documents and browser storage.
const samplePortrait =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 144">
<rect width="120" height="144" fill="#d8e6f1"/>
<path fill="#29354a" d="M19 115L25 52Q26 15 60 15T95 52L102 115Z"/>
<path fill="#263953" d="M5 144Q7 108 50 102H70Q113 108 115 144"/>
<path fill="#ecab88" d="M49 84H71V108L60 122L49 108"/>
<path fill="#fff" d="M45 100L60 115L75 100L85 106L70 144H50L35 106Z"/>
<path fill="#ffceae" d="M30 56Q55 50 62 31Q69 47 90 54L87 72Q84 91 60 96Q36 91 33 72Z"/>
<path stroke="#3c3341" stroke-linecap="round" stroke-width="4" d="M46 62V65M74 62V65"/>
<path stroke="#ae5648" stroke-width="2" fill="none" stroke-linecap="round" d="M53 79Q60 85 67 79"/>
</svg>`)
export const templateExample = {
  title: '虚构示例 · 林知夏',
  info: {
    name: '林知夏',
    job: '用户体验设计师',
    city: '杭州',
    phone: '138 **** 0000',
    email: 'zhixia@example.com',
    photo: samplePortrait,
  },
  sections: [
    {
      title: '个人简介',
      type: 'custom',
      items: [
        {
          title: '',
          body: '专注公共服务与生活类产品的体验设计，参与过移动端预约、场馆导览和后台排班系统的设计与迭代。擅长把用户访谈中反复出现的问题转化为原型，通过可用性测试和上线数据验证改动效果。',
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
          dept: '城市服务组',
          city: '杭州',
          start: '2023-07',
          end: '至今',
          body: '<ul><li>负责城市文化场馆小程序的预约、候补与签到流程。走访 6 家场馆，跟随工作人员记录高峰期常见的入场问题。</li><li>将原来分散在三个页面的场次、余票与入场要求整合到同一张日历，用户完成预约的平均时间从 96 秒降至 58 秒。</li><li>建立包含表单、时间选择器和状态提示的组件库，补齐加载、无数据、超时等 24 种边界状态的交互说明。</li><li>每月与客服一起整理用户反馈，按影响人数和处理成本安排迭代，连续两个季度跟踪改版后的咨询量。</li></ul>',
        },
        {
          title: '青棠生活研究社',
          role: '交互设计实习生',
          dept: '产品体验组',
          city: '南京',
          start: '2022-07',
          end: '2023-03',
          body: '<ul><li>参与社区活动平台的报名体验优化，整理 320 条反馈，发现报名后难以查找集合地点是用户重复咨询的主要原因。</li><li>设计活动提醒卡片，把集合位置、出发时间和联系人放在首屏，组织 12 名志愿者完成两轮任务测试。</li><li>协助设计师整理图标与间距规范，完成移动端 18 个核心页面的交付标注和上线验收。</li></ul>',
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
          start: '2024-04',
          end: '2024-10',
          body: '<ul><li>针对游客在户外频繁查看地图的问题，设计以语音提示为主的步行路线，支持提前下载音频和离线查看路线。</li><li>与 4 名讲解员实地走访 3 条路线，根据路口辨识度和步行速度调整 36 个提示点的位置。</li><li>邀请首次到访的游客独立试走，记录偏航和停顿位置，二次测试中独立走完全程的比例由 65% 提升至 90%。</li></ul>',
        },
        {
          title: '纸间 · 社区图书交换计划',
          role: '用户研究与原型设计',
          start: '2023-09',
          end: '2024-01',
          body: '<ul><li>访谈 15 位居民和 5 位志愿者，梳理从提交书目、确认交换到现场领取的服务流程。</li><li>为不熟悉手机操作的读者增设纸质取书码，同时为志愿者提供按书架分区的备书清单。</li><li>在两个社区开展为期四周的试点，共完成 216 次图书交换，整理现场操作手册供后续活动复用。</li></ul>',
        },
      ],
    },
    {
      title: '教育经历',
      type: 'edu',
      items: [
        {
          title: '望川艺术学院',
          role: '数字媒体艺术 · 本科',
          city: '南京',
          start: '2019-09',
          end: '2023-06',
          body: '主修交互设计、信息可视化、用户心理学与服务设计。毕业作品《一座小馆的无障碍导览》获院级优秀作品奖。',
        },
      ],
    },
    {
      title: '专业技能',
      type: 'custom',
      items: [
        {
          title: '',
          body: '<p><b>设计工具</b>　熟练使用 Figma 制作交互原型、组件和设计规范，使用 Illustrator 绘制图标。</p><p><b>研究方法</b>　熟悉半结构化访谈、可用性测试、用户旅程地图及基础数据分析。</p><p><b>语言能力</b>　大学英语六级，可阅读英文设计文档并撰写双语界面文案。</p>',
        },
      ],
    },
  ],
}

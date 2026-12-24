import type { Style, Resume } from '@/core/model'
import { btn, small, esc } from '@/core/icons'
import { localOriginal } from '@/services/storage'
export function displayMenu(
  popup: HTMLElement,
  k: string,
  el: HTMLElement,
  cv: Resume,
  current: string,
) {
  function range(k: keyof Style, title: string, min: number, max: number, step = 1) {
    return (
      '<div class="row"><span>' +
      title +
      '</span><input type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      cv.style[k] +
      '" data-setting="' +
      k +
      '" aria-label="' +
      title +
      '"><output>' +
      cv.style[k] +
      '</output></div>'
    )
  }

  const s = cv.style,
    rect = el.getBoundingClientRect(),
    item = (a: string, t: string, ic: string) => btn(a, t, ic, 'menu')
  const content: Record<string, string> = {
    line: '<h3>行距</h3>' + range('line', '行高 (pt)', 8, 25, 0.5),
    space: '<h3>段间距</h3>' + range('space', '段后 (pt)', 0, 12, 0.5),
    margin: '<h3>页边距</h3>' + range('margin', '左右 (pt)', 15, 70) + range('top', '上下 (pt)', 15, 70),
    color:
      '<h3>主题色</h3><div class="row">' +
      ['#4183ff', '#173d65', '#2d887a', '#cf5334', '#794fac', '#222222']
        .map(
          (c) =>
            '<button data-act="pick" data-v="' +
            c +
            '" aria-label="' +
            c +
            '" style="background:' +
            c +
            ';height:30px;width:30px">' +
            (s.color === c ? '✓' : '') +
            '</button>',
        )
        .join('') +
      '<input type="color" aria-label="自定义颜色" data-setting="color" value="' +
      s.color +
      '"></div>',
    headings:
      '<h3>标题样式</h3><label><input type="checkbox" data-setting="icons" ' +
      (s.icons ? 'checked' : '') +
      '> 显示模块图标</label>' +
      item('color', '调整标题颜色', 'edit'),
    manage:
      '<h3>模块管理</h3>' +
      cv.sections
        .map(
          (sec, i) =>
            '<div class="row" data-section="' +
            i +
            '"><input type="checkbox" title="显示模块" data-show="' +
            i +
            '" ' +
            (sec.hidden ? '' : 'checked') +
            '><span>' +
            esc(sec.title) +
            '</span>' +
            small('sectionUp', 'up', '上移') +
            small('sectionDown', 'down', '下移') +
            small('renameSection', 'edit', '重命名') +
            small('deleteSection', 'trash', '删除') +
            '</div>',
        )
        .join('') +
      '<hr>' +
      item('addSection', '添加自定义模块', 'plus'),
    backup:
      '<h3>本地备份</h3>' +
      item('export', '导出 JSON 备份', 'download') +
      item('import', '导入 JSON 备份', 'doc') +
      (current === 'main' && localOriginal() ? item('restore', '恢复原始简历', 'undo') : ''),
    more:
      item('text', '导出纯文本', 'download') +
      item('rename', '修改文件名', 'edit') +
      item('backup', '备份与恢复', 'work') +
      item('reset', '恢复原始排版', 'undo') +
      item('history', '版本历史', 'doc') +
      item('help', '使用帮助', 'help'),
  }
  popup.innerHTML =
    content[k] +
    (['margin', 'line', 'space', 'color', 'templates', 'headings'].includes(k)
      ? '<div class="actions">' + btn('reset', '恢复原始排版') + '</div>'
      : '')
  popup.hidden = false
  popup.style.left = Math.max(4, Math.min(innerWidth - popup.offsetWidth - 6, rect.left)) + 'px'
  popup.style.top = Math.max(4, Math.min(innerHeight - popup.offsetHeight - 8, rect.bottom + 8)) + 'px'
}

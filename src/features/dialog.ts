import { btn, esc } from '@/core/icons'
import { $ } from './dom'
export function dialog(title: string, body: string, submit?: (v: string) => void, label = '确定') {
  const modal = $<HTMLDialogElement>('#modal')
  modal.innerHTML =
    '<form><h3>' +
    esc(title) +
    '</h3>' +
    body +
    '<div class="actions">' +
    btn('cancel', submit ? '取消' : '关闭') +
    (submit ? '<button class="primary">' + label + '</button>' : '') +
    '</div></form>'
  modal.querySelector('form')!.onsubmit = (e) => {
    e.preventDefault()
    modal.close()
    submit?.($<HTMLInputElement>('#value')?.value.trim() || '')
  }
  modal.showModal()
  $<HTMLInputElement>('#value')?.select?.()
}
export function promptText(title: string, value: string, submit: (v: string) => void) {
  dialog(title, '<input required id="value" value="' + esc(value) + '" maxlength="250">', (v) => {
    if (v) submit(v)
  })
}

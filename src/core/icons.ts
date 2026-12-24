const esc = (s: unknown = '') =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const icons: Record<string, string> = {
  down: 'M5 9l7 7 7-7',
  back: 'M15 5l-7 7 7 7',
  up: 'M5 15l7-7 7 7',
  edit: 'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4M12 21h9',
  ok: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
  sort: 'M2 5h12M2 12h9m-9 7h12m4-16v17m-3-3 3 3 4-4',
  lines: 'M2 6l3-3 3 3M5 3v18m-3-3 3 3 3-3M12 5h10m-10 7h10m-10 7h10',
  spacing: 'M3 3h6v6H3zM3 15h6v6H3zM13 4h9m-9 4h9m-9 8h9m-9 4h9',
  margin: 'M3 3h18v18H3zM7 2v20M17 2v20M2 7h20M2 17h20',
  title: 'M3 3h11m-5.5 0v9m-3 0h6m6-7v7m-2 0h4M3 16h18M3 20h16',
  more: 'M3 12h.1m8.9 0h.1m8.9 0h.1',
  robot: 'M4 8q0-2 2-2h12q2 0 2 2v10q0 2-2 2H6q-2 0-2-2zM1 11v4m22-4v4M12 6V2m-1 0h2M9 12v2m6-2v2',
  doc: 'M19 14v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h9M7 8h5M7 12h3m2 2 8-8 2 2-8 8-3 1z',
  template: 'M10 2l12 3-4 16L6 18zM5 6 2 17l11 5m-2-14 6 1.5m-7 2.5 5 1',
  eye: 'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  manage: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  work: 'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 13v2',
  edu: 'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 9v8',
  custom: 'M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 1 0-6z',
  project: 'M3 4h18v6H3zM3 14h18v6H3zM6 7h1m-1 10h1',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2z',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  plus: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12h10m-5-5v10',
  download: 'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
  bold: 'M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z',
  italic: 'M10 4h9M5 20h9M15 4 9 20',
  underline: 'M6 4v7a6 6 0 0 0 12 0V4M4 21h16',
  justifyLeft: 'M3 5h18M3 10h12M3 15h18M3 20h12',
  justifyRight: 'M3 5h18M9 10h12M3 15h18M9 20h12',
  justifyFull: 'M3 5h18M3 10h18M3 15h18M3 20h18',
  insertOrderedList: 'M9 5h12M9 12h12M9 19h12M2 4l2-1v5M2 15q3-3 3 0l-3 4h4',
  insertUnorderedList: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  outdent: 'M3 4h18M11 9h10M11 15h10M3 20h18M7 9l-4 3 4 3',
  indent: 'M3 4h18M11 9h10M11 15h10M3 20h18M3 9l4 3-4 3',
  createLink: 'M10 14l4-4M8 10l-3 3a4.25 4.25 0 0 0 6 6l3-3M10 8l3-3a4.25 4.25 0 0 1 6 6l-3 3',
  removeFormat: 'M5 4h15M13 4 7 20M4 20h6M15 15l6 6m0-6-6 6',
  undo: 'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
  redo: 'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 1-1 2m0 3h.1',
}
const icon = (k: string) =>
  k
    ? '<svg class="' +
      k +
      '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (k === 'more' ? 5 : 1.65) +
      '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[k] +
      '"/></svg>'
    : ''
const btn = (act: string, label = '', ic = '', cls = '', tip = '', attrs = '') =>
  '<button type="button" data-act="' +
  act +
  '" class="' +
  cls +
  '" ' +
  (tip ? 'title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' : '') +
  ' ' +
  attrs +
  '>' +
  icon(ic) +
  label +
  '</button>'
const small = (act: string, ic: string, tip: string) => btn(act, '', ic, 'small', tip)
icons.clock = 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6h5'

icons.star = 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
icons.copy = 'M8 8h13v13H8zM4 16H3V3h13v1'
icons.search = 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6'
icons.next = 'M9 5l7 7-7 7'
icons.hide = 'M2 2l20 20M9 5q8-2 13 7l-3 4M5 8l-3 4q6 10 15 6M9 10q-1 5 5 5'
export { icons, esc, icon, btn, small }

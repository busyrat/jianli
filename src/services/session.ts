export const home = 'https://www.jianli.workers.dev'
export const publicApp = typeof location !== 'undefined' && [home,'https://jianli.busyrat.cv','https://resume-studio.jianli.workers.dev'].includes(location.origin)
export let account: { id?: string; name?: string } = {}
export const sessionHeaders = (): Record<string, string> =>
  account.id ? { 'x-workspace': account.id } : {}
export async function initSession() {
  if (!publicApp) return
  const res = await fetch('/api/session')
  if (!res.ok) throw Error()
  account = await res.json()
}

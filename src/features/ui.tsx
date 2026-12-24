import type { ReactNode } from 'react'
import { icons } from '@/core/icons'
export function Icon({ name }: { name: string }) {
  return (
    <svg
      className={name}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'more' ? 5 : 1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  )
}
type Props = {
  act?: string
  desk?: string
  id?: string
  tip?: string
  ic?: string
  cls?: string
  children?: ReactNode
  cmd?: string
  disabled?: boolean
  onClick?: () => void
}
export function Button({ act, desk, id, tip, ic, cls = '', children, cmd, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      data-act={act}
      data-desk={desk}
      data-ref={desk ? id || '' : undefined}
      className={cls}
      title={tip}
      aria-label={tip}
      data-cmd={cmd}
      disabled={disabled}
      onClick={onClick}
    >
      {ic && <Icon name={ic} />}
      {children}
    </button>
  )
}

export interface Info {
  name?: string
  job?: string
  photo?: string
  phone?: string
  email?: string
  city?: string
  website?: string
  extra?: string
}
export interface Entry {
  title: string
  body: string
  city?: string
  role?: string
  dept?: string
  start?: string
  end?: string
  hidden?: boolean
  extraGap?: boolean
}
export interface Section {
  title: string
  type: string
  items: Entry[]
  hidden?: boolean
}
export interface Style {
  size: number
  font: string
  space: number
  line: number
  margin: number
  top: number
  color: string
  template: string
  icons: boolean
}
export interface Resume {
  title: string
  info: Info
  sections: Section[]
  style: Style
}
export interface Design {
  name: string
  color: string
  groups: string[]
  keywords: string
  traits: string
  outline: string[]
}
export interface DocMeta {
  id: string
  updated: number
  deleted?: number
  pinned?: boolean
}
export interface Catalog {
  docs: DocMeta[]
  favorites: string[]
  prints: { id: string; title: string; time: number }[]
}
export interface Version {
  id: string
  time: number
  name: string
  data: string
  automatic: boolean
}

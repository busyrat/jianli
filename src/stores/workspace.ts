import { create } from 'zustand'
import type { Catalog, Resume } from '@/core/model'
import { emptyIndex } from '@/services/storage'
import { fresh } from '@/templates/registry'
export const tabs: Record<string, string> = {
  list: '我的简历',
  gallery: '简历模板',
  favorites: '收藏模板',
  trash: '回收站',
}
type Workspace = {
  picker: string
  ready: boolean
  current: string
  draft: Resume
  active: string
  preview: boolean
  pdfLayout: boolean
  failed: boolean
  tab: string
  catalog: Catalog
  selectedId: string
  revision: number
  query: string
  order: string
  category: string
  keyword: string
}
export const useWorkspace = create<Workspace>(() => ({
  picker: '',
  ready: false,
  current: '',
  draft: fresh(),
  active: '',
  preview: false,
  pdfLayout: false,
  failed: false,
  tab: 'list',
  catalog: emptyIndex(),
  selectedId: '',
  revision: 0,
  query: '',
  order: 'updated',
  category: '全部',
  keyword: '',
}))
export const update = useWorkspace.setState

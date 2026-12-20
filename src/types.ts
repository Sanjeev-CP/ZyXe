export type ToolId =
  | 'overview'
  | 'json'
  | 'jwt'
  | 'regex'
  | 'codec'
  | 'hash'
  | 'token'
  | 'cron'
  | 'timestamp'
  | 'color'

export type ToolCategory = 'Data & Code' | 'Security & Encoding' | 'Time & Design'

export interface ToolMeta {
  id: Exclude<ToolId, 'overview'>
  name: string
  shortName: string
  description: string
  category: ToolCategory
  keywords: string[]
}

export interface SavedSnippet {
  id: string
  toolId: Exclude<ToolId, 'overview'>
  name: string
  content: string
  createdAt: string
}

export type NotifyFn = (message: string) => void

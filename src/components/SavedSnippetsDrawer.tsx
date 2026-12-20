import { useState } from 'react'
import { Bookmark, Trash2, X, Plus } from 'lucide-react'
import { TOOL_MAP } from '../data/tools'
import type { SavedSnippet, ToolId } from '../types'

interface SavedSnippetsDrawerProps {
  open: boolean
  onClose: () => void
  snippets: SavedSnippet[]
  activeToolId: ToolId
  onLoad: (snippet: SavedSnippet) => void
  onDelete: (id: string) => void
  onCreateCustom: (toolId: Exclude<ToolId, 'overview'>, name: string, content: string) => void
}

export function SavedSnippetsDrawer({
  open,
  onClose,
  snippets,
  activeToolId,
  onLoad,
  onDelete,
  onCreateCustom,
}: SavedSnippetsDrawerProps) {
  const defaultTool = activeToolId === 'overview' ? 'json' : activeToolId
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [selectedTool, setSelectedTool] = useState<Exclude<ToolId, 'overview'>>(defaultTool)

  if (!open) return null

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !content.trim()) return
    onCreateCustom(selectedTool, name.trim(), content)
    setName('')
    setContent('')
  }

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Saved snippets">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <Bookmark size={15} color="var(--accent)" />
            <span>Saved Snippets ({snippets.length})</span>
          </div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close drawer">
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={handleSave}
          style={{ padding: 14, borderBottom: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          <div className="panel-title">Quick Save (Stored in Browser)</div>
          <input
            className="text-input"
            placeholder="Label (e.g. Sample API Payload)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select
            className="select-input"
            value={selectedTool}
            onChange={(e) => setSelectedTool(e.target.value as Exclude<ToolId, 'overview'>)}
          >
            {Object.values(TOOL_MAP).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <textarea
            className="code-textarea compact"
            style={{ border: '1px solid var(--border-subtle)', borderRadius: 6, minHeight: 78 }}
            placeholder="Paste text, JSON, JWT, regex, or cron expression..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={!name.trim() || !content.trim()}>
            <Plus size={14} />
            Save Snippet
          </button>
        </form>

        <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {snippets.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 12.5, textAlign: 'center', marginTop: 24 }}>
              No saved snippets yet. Everything you save stays locally in your browser via <code>localStorage</code>.
            </div>
          ) : (
            snippets.map((snippet) => (
              <div key={snippet.id} className="snippet-card">
                <div className="snippet-card-head">
                  <span className="snippet-name">{snippet.name}</span>
                  <span className="badge badge-neutral">{TOOL_MAP[snippet.toolId]?.shortName ?? snippet.toolId}</span>
                </div>
                <div className="snippet-preview">{snippet.content}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {new Date(snippet.createdAt).toLocaleDateString()}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        onLoad(snippet)
                        onClose()
                      }}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger btn-icon"
                      onClick={() => onDelete(snippet.id)}
                      aria-label={`Delete ${snippet.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

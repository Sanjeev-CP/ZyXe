import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, Home, CornerDownLeft } from 'lucide-react'
import { TOOLS } from '../data/tools'
import type { ToolId } from '../types'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onSelect: (id: ToolId) => void
  renderIcon: (id: ToolId, size?: number) => React.ReactNode
}

export function CommandPalette({ open, onClose, onSelect, renderIcon }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = [
      { id: 'overview' as ToolId, name: 'Overview', description: 'Home hub, favorites, and recently used tools' },
      ...TOOLS.map((t) => ({ id: t.id as ToolId, name: t.name, description: t.description, keywords: t.keywords })),
    ]
    if (!q) return base
    return base.filter((item) => {
      if (item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) return true
      if ('keywords' in item && item.keywords?.some((k) => k.includes(q))) return true
      return false
    })
  }, [query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0))
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault()
      onSelect(items[activeIndex].id)
      onClose()
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Quick jump">
      <div className="modal-box" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="palette-input-wrap">
          <Search size={16} color="var(--text-muted)" />
          <input
            ref={inputRef}
            className="palette-input"
            placeholder="Jump to a tool or keyword (e.g. jwt, sha256, cron)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="kbd">Esc</span>
        </div>
        <div className="palette-list">
          {items.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No tools match "{query}".
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`palette-item ${idx === activeIndex ? 'selected' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onSelect(item.id)
                  onClose()
                }}
              >
                <span style={{ color: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
                  {item.id === 'overview' ? <Home size={16} /> : renderIcon(item.id, 16)}
                </span>
                <span className="palette-item-meta">
                  <div className="palette-item-title">{item.name}</div>
                  <div className="palette-item-desc">{item.description}</div>
                </span>
                {idx === activeIndex && <CornerDownLeft size={13} color="var(--text-muted)" />}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

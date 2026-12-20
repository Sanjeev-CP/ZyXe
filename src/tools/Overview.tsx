import { Star, Clock, ArrowRight, Bookmark } from 'lucide-react'
import { TOOLS, TOOL_CATEGORIES, TOOL_MAP } from '../data/tools'
import type { ToolId } from '../types'

interface OverviewProps {
  favorites: Exclude<ToolId, 'overview'>[]
  recents: Exclude<ToolId, 'overview'>[]
  snippetCount: number
  onSelect: (id: Exclude<ToolId, 'overview'>) => void
  onToggleFavorite: (id: Exclude<ToolId, 'overview'>) => void
  onOpenSearch: () => void
  onOpenSnippets: () => void
  renderIcon: (id: ToolId, size?: number) => React.ReactNode
}

export function Overview({
  favorites,
  recents,
  snippetCount,
  onSelect,
  onToggleFavorite,
  onOpenSearch,
  onOpenSnippets,
  renderIcon,
}: OverviewProps) {
  const favoriteTools = favorites.map((id) => TOOL_MAP[id]).filter(Boolean)
  const recentTools = recents.map((id) => TOOL_MAP[id]).filter(Boolean)

  return (
    <div>
      <section className="overview-hero">
        <div>
          <h2>ZyXe Developer Toolkit Hub</h2>
          <p>
            Nine fast, browser-only utilities built for everyday engineering work. Nothing leaves your
            device — all parsing, hashing, token generation, and saved snippets run locally.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            <button type="button" className="btn btn-primary" onClick={onOpenSearch}>
              Quick Jump <span className="kbd" style={{ color: '#07221e', background: 'rgba(0,0,0,0.12)', borderColor: 'transparent' }}>Ctrl K</span>
            </button>
            <button type="button" className="btn" onClick={() => onSelect('json')}>
              Open JSON Studio <ArrowRight size={13} />
            </button>
            <button type="button" className="btn" onClick={onOpenSnippets}>
              <Bookmark size={13} /> Saved Snippets ({snippetCount})
            </button>
          </div>
        </div>
        <div className="overview-stats">
          <div className="stat-item">
            <span className="stat-value">{TOOLS.length}</span>
            <span className="stat-label">Utilities</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{favorites.length}</span>
            <span className="stat-label">Pinned</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">0</span>
            <span className="stat-label">Trackers</span>
          </div>
        </div>
      </section>

      {favoriteTools.length > 0 && (
        <section>
          <div className="section-heading">
            <Star size={13} color="var(--warning)" />
            Pinned Favorites
          </div>
          <div className="tool-grid">
            {favoriteTools.map((tool) => (
              <div
                key={tool.id}
                className="tool-card"
                role="button"
                tabIndex={0}
                onClick={() => onSelect(tool.id)}
                onKeyDown={(e) => e.key === 'Enter' && onSelect(tool.id)}
              >
                <div className="tool-card-top">
                  <div className="tool-card-icon">{renderIcon(tool.id, 17)}</div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm active-star"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(tool.id)
                    }}
                    aria-label={`Unpin ${tool.name}`}
                  >
                    <Star size={14} fill="currentColor" />
                  </button>
                </div>
                <div>
                  <h3>{tool.name}</h3>
                  <p>{tool.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {recentTools.length > 0 && (
        <section>
          <div className="section-heading">
            <Clock size={13} />
            Recently Used
          </div>
          <div className="chip-row">
            {recentTools.map((tool) => (
              <button key={tool.id} type="button" className="chip" onClick={() => onSelect(tool.id)}>
                {renderIcon(tool.id, 13)}
                <span>{tool.shortName}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {TOOL_CATEGORIES.map((category) => (
        <section key={category}>
          <div className="section-heading">{category}</div>
          <div className="tool-grid">
            {TOOLS.filter((t) => t.category === category).map((tool) => {
              const isFav = favorites.includes(tool.id)
              return (
                <div
                  key={tool.id}
                  className="tool-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelect(tool.id)}
                  onKeyDown={(e) => e.key === 'Enter' && onSelect(tool.id)}
                >
                  <div className="tool-card-top">
                    <div className="tool-card-icon">{renderIcon(tool.id, 17)}</div>
                    <button
                      type="button"
                      className={`btn btn-ghost btn-icon btn-sm ${isFav ? 'active-star' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleFavorite(tool.id)
                      }}
                      aria-label={isFav ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                    >
                      <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div>
                    <h3>{tool.name}</h3>
                    <p>{tool.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import {
  Braces,
  KeyRound,
  Regex,
  Binary,
  ShieldCheck,
  Fingerprint,
  CalendarClock,
  Clock,
  Palette,
  Home,
  Search,
  Star,
  Sun,
  Moon,
  Menu,
  X,
  Lock,
  Bookmark,
  Check,
} from 'lucide-react'
import { TOOLS, TOOL_CATEGORIES, TOOL_MAP } from './data/tools'
import { useLocalStorage } from './hooks/useLocalStorage'
import { CommandPalette } from './components/CommandPalette'
import { SavedSnippetsDrawer } from './components/SavedSnippetsDrawer'
import { Overview } from './tools/Overview'
import { JsonStudio } from './tools/JsonStudio'
import { JwtDecoder } from './tools/JwtDecoder'
import { RegexTester } from './tools/RegexTester'
import { CodecTool } from './tools/CodecTool'
import { HashGenerator } from './tools/HashGenerator'
import { TokenGenerator } from './tools/TokenGenerator'
import { CronBuilder } from './tools/CronBuilder'
import { TimestampTool } from './tools/TimestampTool'
import { ColorContrast } from './tools/ColorContrast'
import type { SavedSnippet, ToolId } from './types'

function renderToolIcon(id: ToolId, size = 15) {
  switch (id) {
    case 'json':
      return <Braces size={size} />
    case 'jwt':
      return <KeyRound size={size} />
    case 'regex':
      return <Regex size={size} />
    case 'codec':
      return <Binary size={size} />
    case 'hash':
      return <ShieldCheck size={size} />
    case 'token':
      return <Fingerprint size={size} />
    case 'cron':
      return <CalendarClock size={size} />
    case 'timestamp':
      return <Clock size={size} />
    case 'color':
      return <Palette size={size} />
    default:
      return <Home size={size} />
  }
}

export default function App() {
  const [theme, setTheme] = useLocalStorage<'dark' | 'light'>('zyxe:theme', 'dark')
  const [activeTool, setActiveTool] = useState<ToolId>(() => {
    const hash = window.location.hash.replace('#', '') as ToolId
    return hash in TOOL_MAP ? hash : 'overview'
  })
  const [favorites, setFavorites] = useLocalStorage<Exclude<ToolId, 'overview'>[]>('zyxe:favorites', [
    'json',
    'jwt',
    'regex',
  ])
  const [recents, setRecents] = useLocalStorage<Exclude<ToolId, 'overview'>[]>('zyxe:recents', [])
  const [snippets, setSnippets] = useLocalStorage<SavedSnippet[]>('zyxe:snippets', [])
  const [pendingInput, setPendingInput] = useState<{ toolId: ToolId; content: string; nonce: number } | null>(null)

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f1114' : '#f5f6f8')
  }, [theme])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as ToolId
      setActiveTool(hash in TOOL_MAP ? hash : 'overview')
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const notify = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 2100)
    return () => window.clearTimeout(id)
  }, [toast])

  const selectTool = useCallback(
    (id: ToolId) => {
      setActiveTool(id)
      setMobileMenuOpen(false)
      window.location.hash = id === 'overview' ? '' : id
      if (id !== 'overview') {
        setRecents((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 6))
      }
    },
    [setRecents],
  )

  const toggleFavorite = useCallback(
    (id: Exclude<ToolId, 'overview'>) => {
      setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
    },
    [setFavorites],
  )

  const handleLoadSnippet = (snippet: SavedSnippet) => {
    setPendingInput({ toolId: snippet.toolId, content: snippet.content, nonce: Date.now() })
    selectTool(snippet.toolId)
    notify(`Loaded "${snippet.name}"`)
  }

  const handleCreateSnippet = (toolId: Exclude<ToolId, 'overview'>, name: string, content: string) => {
    const item: SavedSnippet = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      toolId,
      name,
      content,
      createdAt: new Date().toISOString(),
    }
    setSnippets((prev) => [item, ...prev])
    notify(`Saved "${name}"`)
  }

  const handleDeleteSnippet = (id: string) => {
    setSnippets((prev) => prev.filter((s) => s.id !== id))
    notify('Snippet deleted')
  }

  const currentMeta = activeTool === 'overview' ? null : TOOL_MAP[activeTool]
  const currentInitialInput = pendingInput && pendingInput.toolId === activeTool ? pendingInput.content : undefined
  const isCurrentFav = currentMeta ? favorites.includes(currentMeta.id) : false

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <button type="button" className="brand-btn" onClick={() => selectTool('overview')}>
            <span className="brand-mark">Z</span>
            <span style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div className="brand-name">ZyXe</div>
              <div className="brand-tag">Dev Toolkit Hub</div>
            </span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm mobile-menu-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-search-wrap">
          <button type="button" className="search-trigger" onClick={() => setPaletteOpen(true)}>
            <Search size={14} />
            <span className="search-trigger-text">Quick jump...</span>
            <span className="kbd">⌘K</span>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Developer tools">
          <button
            type="button"
            className={`nav-item ${activeTool === 'overview' ? 'active' : ''}`}
            onClick={() => selectTool('overview')}
          >
            <Home size={15} />
            <span className="nav-item-label">Overview</span>
          </button>

          {TOOL_CATEGORIES.map((category) => (
            <div key={category} className="nav-group">
              <div className="nav-group-label">{category}</div>
              {TOOLS.filter((t) => t.category === category).map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  className={`nav-item ${activeTool === tool.id ? 'active' : ''}`}
                  onClick={() => selectTool(tool.id)}
                >
                  {renderToolIcon(tool.id, 15)}
                  <span className="nav-item-label">{tool.shortName}</span>
                  {favorites.includes(tool.id) && (
                    <Star size={11} className="nav-star" fill="currentColor" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="privacy-note">
            <Lock size={12} />
            <span>100% client-side · Zero telemetry</span>
          </div>
          <div className="footer-links">
            <a
              className="footer-link"
              href="https://github.com/Sanjeev-CP/ZyXe"
              target="_blank"
              rel="noreferrer"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
            </a>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>MIT License</span>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-ghost btn-icon mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="page-heading">
              <h1>{currentMeta ? currentMeta.name : 'Overview'}</h1>
              <p>
                {currentMeta
                  ? currentMeta.description
                  : 'All-in-one browser utilities for developers — private, fast, and offline-ready.'}
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            {currentMeta && (
              <button
                type="button"
                className={`btn btn-icon ${isCurrentFav ? 'active-star' : ''}`}
                onClick={() => toggleFavorite(currentMeta.id)}
                title={isCurrentFav ? 'Unpin from favorites' : 'Pin to favorites'}
                aria-label={isCurrentFav ? 'Unpin from favorites' : 'Pin to favorites'}
              >
                <Star size={15} fill={isCurrentFav ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Saved snippets"
            >
              <Bookmark size={14} />
              <span>Snippets</span>
              {snippets.length > 0 && <span className="badge badge-neutral">{snippets.length}</span>}
            </button>
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <main className="workspace">
          <div className="workspace-inner">
            {activeTool === 'overview' && (
              <Overview
                favorites={favorites}
                recents={recents}
                snippetCount={snippets.length}
                onSelect={selectTool}
                onToggleFavorite={toggleFavorite}
                onOpenSearch={() => setPaletteOpen(true)}
                onOpenSnippets={() => setDrawerOpen(true)}
                renderIcon={renderToolIcon}
              />
            )}
            {activeTool === 'json' && <JsonStudio onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'jwt' && <JwtDecoder onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'regex' && <RegexTester onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'codec' && <CodecTool onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'hash' && <HashGenerator onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'token' && <TokenGenerator onNotify={notify} />}
            {activeTool === 'cron' && <CronBuilder onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'timestamp' && <TimestampTool onNotify={notify} initialInput={currentInitialInput} />}
            {activeTool === 'color' && <ColorContrast onNotify={notify} />}
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelect={selectTool}
        renderIcon={renderToolIcon}
      />

      <SavedSnippetsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        snippets={snippets}
        activeToolId={activeTool}
        onLoad={handleLoadSnippet}
        onDelete={handleDeleteSnippet}
        onCreateCustom={handleCreateSnippet}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={14} color="var(--success)" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}

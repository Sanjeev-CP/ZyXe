import { useMemo, useState, useEffect } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface JsonStudioProps {
  onNotify: NotifyFn
  initialInput?: string
}

const SAMPLE_JSON = `{
  "project": "ZyXe",
  "version": "1.0.0",
  "features": ["json-studio", "jwt-decoder", "regex-tester"],
  "meta": {
    "clientSide": true,
    "privacy": "zero-telemetry",
    "license": "MIT"
  }
}`

const SAMPLE_DIFF_RIGHT = `{
  "project": "ZyXe",
  "version": "1.1.0",
  "features": ["json-studio", "jwt-decoder", "regex-tester", "cron-builder"],
  "meta": {
    "clientSide": true,
    "privacy": "zero-telemetry",
    "theme": "dark"
  }
}`

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep)
  if (value !== null && typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortKeysDeep((value as Record<string, unknown>)[key])
        return acc
      }, {})
  }
  return value
}

function getJsonStats(value: unknown): { keys: number; depth: number } {
  let keys = 0
  const walk = (node: unknown, depth: number): number => {
    if (Array.isArray(node)) {
      return node.reduce((max, item) => Math.max(max, walk(item, depth + 1)), depth)
    }
    if (node !== null && typeof node === 'object') {
      const entries = Object.entries(node as Record<string, unknown>)
      keys += entries.length
      return entries.reduce((max, [, v]) => Math.max(max, walk(v, depth + 1)), depth)
    }
    return depth
  }
  return { keys, depth: walk(value, 0) }
}

interface DiffLine {
  type: 'same' | 'added' | 'removed'
  text: string
}

function computeLineDiff(leftLines: string[], rightLines: string[]): DiffLine[] {
  const m = leftLines.length
  const n = rightLines.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (leftLines[i] === rightLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const result: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (leftLines[i] === rightLines[j]) {
      result.push({ type: 'same', text: leftLines[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'removed', text: leftLines[i] })
      i++
    } else {
      result.push({ type: 'added', text: rightLines[j] })
      j++
    }
  }
  while (i < m) result.push({ type: 'removed', text: leftLines[i++] })
  while (j < n) result.push({ type: 'added', text: rightLines[j++] })
  return result
}

export function JsonStudio({ onNotify, initialInput }: JsonStudioProps) {
  const [mode, setMode] = useState<'format' | 'diff'>('format')
  const [input, setInput] = useState(initialInput ?? SAMPLE_JSON)
  const [rightInput, setRightInput] = useState(SAMPLE_DIFF_RIGHT)
  const [indent, setIndent] = useState<'2' | '4' | 'tab' | 'minify'>('2')
  const [sortKeys, setSortKeys] = useState(false)

  useEffect(() => {
    if (initialInput !== undefined) setInput(initialInput)
  }, [initialInput])

  const formatResult = useMemo(() => {
    if (!input.trim()) {
      return { output: '', error: null as string | null, stats: null as null | { keys: number; depth: number; bytes: number } }
    }
    try {
      const parsed = JSON.parse(input)
      const data = sortKeys ? sortKeysDeep(parsed) : parsed
      const space = indent === 'minify' ? 0 : indent === 'tab' ? '\t' : Number(indent)
      const output = JSON.stringify(data, null, space)
      const stats = {
        ...getJsonStats(parsed),
        bytes: new Blob([output]).size,
      }
      return { output, error: null, stats }
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Invalid JSON',
        stats: null,
      }
    }
  }, [input, indent, sortKeys])

  const diffResult = useMemo(() => {
    if (mode !== 'diff') return { lines: [] as DiffLine[], error: null as string | null, added: 0, removed: 0 }
    try {
      const left = JSON.stringify(sortKeys ? sortKeysDeep(JSON.parse(input)) : JSON.parse(input), null, 2).split('\n')
      const right = JSON.stringify(
        sortKeys ? sortKeysDeep(JSON.parse(rightInput)) : JSON.parse(rightInput),
        null,
        2,
      ).split('\n')
      const lines = computeLineDiff(left, right)
      return {
        lines,
        error: null,
        added: lines.filter((l) => l.type === 'added').length,
        removed: lines.filter((l) => l.type === 'removed').length,
      }
    } catch (err) {
      return {
        lines: [],
        error: err instanceof Error ? `Parse error: ${err.message}` : 'Invalid JSON in one of the panes',
        added: 0,
        removed: 0,
      }
    }
  }, [mode, input, rightInput, sortKeys])

  return (
    <div className="tool-container">
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="segmented" role="tablist" aria-label="JSON mode">
            <button type="button" className={mode === 'format' ? 'active' : ''} onClick={() => setMode('format')}>
              Format & Validate
            </button>
            <button type="button" className={mode === 'diff' ? 'active' : ''} onClick={() => setMode('diff')}>
              Diff Compare
            </button>
          </div>
          {mode === 'format' && (
            <select
              className="select-input"
              style={{ width: 132, height: 32 }}
              value={indent}
              onChange={(e) => setIndent(e.target.value as typeof indent)}
              aria-label="Indentation"
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="tab">Tabs</option>
              <option value="minify">Minify</option>
            </select>
          )}
          <button
            type="button"
            className={`chip ${sortKeys ? 'active' : ''}`}
            onClick={() => setSortKeys((v) => !v)}
          >
            Sort Keys
          </button>
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-sm" onClick={() => { setInput(SAMPLE_JSON); setRightInput(SAMPLE_DIFF_RIGHT) }}>
            Load Sample
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setInput(''); if (mode === 'diff') setRightInput('') }}>
            Clear
          </button>
        </div>
      </div>

      {mode === 'format' ? (
        <>
          {formatResult.error && <div className="error-banner">{formatResult.error}</div>}
          <div className="split-grid">
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Input JSON</span>
                <span className="badge badge-neutral">{input.length} chars</span>
              </div>
              <textarea
                className="code-textarea"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder="Paste raw JSON here..."
              />
            </div>

            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">
                  Output
                  {formatResult.output && <span className="badge badge-success">Valid</span>}
                </span>
                <CopyButton value={formatResult.output} onNotify={onNotify} />
              </div>
              <pre className="code-output">{formatResult.output || 'Formatted JSON will appear here.'}</pre>
              {formatResult.stats && (
                <div className="status-bar">
                  <span>Keys: {formatResult.stats.keys}</span>
                  <span>Depth: {formatResult.stats.depth}</span>
                  <span>Size: {formatResult.stats.bytes} B</span>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          {diffResult.error && <div className="error-banner">{diffResult.error}</div>}
          <div className="split-grid">
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Original (Left)</span>
              </div>
              <textarea
                className="code-textarea compact"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
              />
            </div>
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Modified (Right)</span>
              </div>
              <textarea
                className="code-textarea compact"
                value={rightInput}
                onChange={(e) => setRightInput(e.target.value)}
                spellCheck={false}
              />
            </div>
          </div>
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Diff Result</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <span className="badge badge-success">+{diffResult.added}</span>
                <span className="badge badge-danger">-{diffResult.removed}</span>
              </div>
            </div>
            <div className="diff-view">
              {diffResult.lines.length === 0 ? (
                <div style={{ padding: 16, color: 'var(--text-muted)' }}>Fix JSON errors above to view diff.</div>
              ) : (
                diffResult.lines.map((line, i) => (
                  <div
                    key={i}
                    className={`diff-line ${line.type === 'added' ? 'added' : line.type === 'removed' ? 'removed' : ''}`}
                  >
                    <span className="diff-gutter">
                      {line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ' '}
                    </span>
                    <span>{line.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

import { useMemo, useState, useEffect } from 'react'
import type { NotifyFn } from '../types'

interface RegexTesterProps {
  onNotify: NotifyFn
  initialInput?: string
}

const PRESETS = [
  { label: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' },
  { label: 'URL', pattern: 'https?:\\/\\/[\\w.-]+(?::\\d+)?(?:\\/[^\\s]*)?' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
  { label: 'Semver', pattern: '\\bv?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([\\w.-]+))?\\b' },
  { label: 'Hex Color', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b' },
]

const SAMPLE_TEXT = `Contact us at dev@zyxe.is-a.dev or hello@example.org.
Deployed v1.4.2-beta to https://zyxe.is-a.dev/tools from 192.168.1.42.
Accent palette: #2dd4bf, #0d9488, #111315.`

const ALL_FLAGS = ['g', 'i', 'm', 's', 'u'] as const

export function RegexTester({ initialInput }: RegexTesterProps) {
  const [pattern, setPattern] = useState(initialInput ?? PRESETS[0].pattern)
  const [flags, setFlags] = useState<string[]>(['g', 'i'])
  const [text, setText] = useState(SAMPLE_TEXT)

  useEffect(() => {
    if (initialInput !== undefined) setPattern(initialInput)
  }, [initialInput])

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]))
  }

  const result = useMemo(() => {
    if (!pattern) return { error: null, matches: [] as RegExpExecArray[], segments: [{ text, match: false }] }
    try {
      const flagStr = flags.join('')
      const regex = new RegExp(pattern, flagStr)
      const matches: RegExpExecArray[] = []
      const segments: { text: string; match: boolean }[] = []

      if (flags.includes('g')) {
        let lastIndex = 0
        let m: RegExpExecArray | null
        let safety = 0
        while ((m = regex.exec(text)) !== null && safety < 500) {
          safety++
          if (m.index > lastIndex) {
            segments.push({ text: text.slice(lastIndex, m.index), match: false })
          }
          segments.push({ text: m[0], match: true })
          matches.push(m)
          lastIndex = m.index + m[0].length
          if (m[0].length === 0) regex.lastIndex++
        }
        if (lastIndex < text.length) {
          segments.push({ text: text.slice(lastIndex), match: false })
        }
      } else {
        const m = regex.exec(text)
        if (m) {
          if (m.index > 0) segments.push({ text: text.slice(0, m.index), match: false })
          segments.push({ text: m[0], match: true })
          if (m.index + m[0].length < text.length) {
            segments.push({ text: text.slice(m.index + m[0].length), match: false })
          }
          matches.push(m)
        } else {
          segments.push({ text, match: false })
        }
      }

      return { error: null, matches, segments }
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid regular expression',
        matches: [] as RegExpExecArray[],
        segments: [{ text, match: false }],
      }
    }
  }, [pattern, flags, text])

  return (
    <div className="tool-container">
      <div className="panel">
        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label className="field-label" htmlFor="regex-pattern">Regular Expression</label>
              <input
                id="regex-pattern"
                className="text-input mono"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern..."
                spellCheck={false}
              />
            </div>
            <div>
              <span className="field-label">Flags</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {ALL_FLAGS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`chip mono ${flags.includes(f) ? 'active' : ''}`}
                    style={{ height: 34, width: 34, justifyContent: 'center', padding: 0 }}
                    onClick={() => toggleFlag(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="chip-row" style={{ alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginRight: 4 }}>Presets:</span>
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className="chip" onClick={() => setPattern(p.pattern)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result.error && <div className="error-banner">{result.error}</div>}

      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Test String</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setText('')}>Clear</button>
          </div>
          <textarea
            className="code-textarea compact"
            style={{ minHeight: 190 }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Live Highlights</span>
            <span className={`badge ${result.matches.length > 0 ? 'badge-success' : 'badge-neutral'}`}>
              {result.matches.length} {result.matches.length === 1 ? 'match' : 'matches'}
            </span>
          </div>
          <div className="regex-preview" style={{ minHeight: 190 }}>
            {result.segments.map((seg, i) =>
              seg.match ? (
                <mark key={i} className="regex-match">
                  {seg.text || '∅'}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              ),
            )}
          </div>
        </div>
      </div>

      {result.matches.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Match Details & Capture Groups</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Index</th>
                <th>Match</th>
                <th>Groups</th>
              </tr>
            </thead>
            <tbody>
              {result.matches.slice(0, 50).map((m, i) => (
                <tr key={i}>
                  <td className="mono">{i + 1}</td>
                  <td className="mono" style={{ color: 'var(--text-muted)' }}>{m.index}</td>
                  <td className="mono" style={{ color: 'var(--accent)' }}>{m[0]}</td>
                  <td className="mono">
                    {m.length > 1 ? m.slice(1).map((g, gi) => `$${gi + 1}: ${g ?? 'undefined'}`).join(', ') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

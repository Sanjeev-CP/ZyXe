import { useMemo, useState, useEffect } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface CodecToolProps {
  onNotify: NotifyFn
  initialInput?: string
}

function encodeBase64(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  const b64 = btoa(binary)
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64
}

function decodeBase64(input: string): string {
  const normalized = input.trim().replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function CodecTool({ onNotify, initialInput }: CodecToolProps) {
  const [kind, setKind] = useState<'base64' | 'url'>('base64')
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode')
  const [urlSafe, setUrlSafe] = useState(false)
  const [input, setInput] = useState(
    initialInput ?? 'https://zyxe.is-a.dev/search?q=developer+toolkit&lang=en&page=1',
  )

  useEffect(() => {
    if (initialInput !== undefined) setInput(initialInput)
  }, [initialInput])

  const result = useMemo(() => {
    if (!input) return { output: '', error: null as string | null }
    try {
      if (kind === 'base64') {
        return {
          output: direction === 'encode' ? encodeBase64(input, urlSafe) : decodeBase64(input),
          error: null,
        }
      }
      return {
        output: direction === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input),
        error: null,
      }
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Unable to convert input',
      }
    }
  }, [kind, direction, urlSafe, input])

  const queryParams = useMemo(() => {
    try {
      const target = input.trim()
      if (!target) return []
      const url = target.includes('://') ? new URL(target) : new URL(target, 'https://example.com')
      return Array.from(url.searchParams.entries())
    } catch {
      return []
    }
  }, [input])

  return (
    <div className="tool-container">
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="segmented">
            <button type="button" className={kind === 'base64' ? 'active' : ''} onClick={() => setKind('base64')}>
              Base64 (UTF-8)
            </button>
            <button type="button" className={kind === 'url' ? 'active' : ''} onClick={() => setKind('url')}>
              URL Codec
            </button>
          </div>
          <div className="segmented">
            <button type="button" className={direction === 'encode' ? 'active' : ''} onClick={() => setDirection('encode')}>
              Encode
            </button>
            <button type="button" className={direction === 'decode' ? 'active' : ''} onClick={() => setDirection('decode')}>
              Decode
            </button>
          </div>
          {kind === 'base64' && direction === 'encode' && (
            <button
              type="button"
              className={`chip ${urlSafe ? 'active' : ''}`}
              onClick={() => setUrlSafe((v) => !v)}
            >
              URL-Safe
            </button>
          )}
        </div>
        <div className="toolbar-group">
          <button
            type="button"
            className="btn btn-sm"
            disabled={!result.output}
            onClick={() => {
              setInput(result.output)
              setDirection((d) => (d === 'encode' ? 'decode' : 'encode'))
            }}
          >
            Swap Input ↔ Output
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setInput('')}>
            Clear
          </button>
        </div>
      </div>

      {result.error && <div className="error-banner">{result.error}</div>}

      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Input</span>
            <span className="badge badge-neutral">{input.length} chars</span>
          </div>
          <textarea
            className="code-textarea compact"
            style={{ minHeight: 220 }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Output</span>
            <CopyButton value={result.output} onNotify={onNotify} />
          </div>
          <pre className="code-output compact" style={{ minHeight: 220 }}>
            {result.output || 'Converted output will appear here.'}
          </pre>
        </div>
      </div>

      {kind === 'url' && queryParams.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Parsed Query Parameters</span>
            <span className="badge badge-neutral">{queryParams.length} params</span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Key</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {queryParams.map(([k, v], i) => (
                <tr key={i}>
                  <td className="mono" style={{ color: 'var(--accent)' }}>{k}</td>
                  <td className="mono">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

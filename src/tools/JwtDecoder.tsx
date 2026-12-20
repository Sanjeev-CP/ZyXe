import { useMemo, useState, useEffect } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface JwtDecoderProps {
  onNotify: NotifyFn
  initialInput?: string
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlNhbmplZXYgQ1AiLCJpc3MiOiJ6eXhlLmlzLWEuZGV2IiwiYXVkIjoienl4ZS10b29sa2l0IiwiaWF0IjoxNzY2MjAwMDAwLCJleHAiOjE5MjM4ODAwMDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'

const CLAIM_LABELS: Record<string, string> = {
  iss: 'Issuer',
  sub: 'Subject',
  aud: 'Audience',
  exp: 'Expiration Time',
  nbf: 'Not Before',
  iat: 'Issued At',
  jti: 'JWT ID',
}

function base64UrlDecode(segment: string): string {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=')
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function JwtDecoder({ onNotify, initialInput }: JwtDecoderProps) {
  const [token, setToken] = useState(initialInput ?? SAMPLE_JWT)

  useEffect(() => {
    if (initialInput !== undefined) setToken(initialInput)
  }, [initialInput])

  const parsed = useMemo(() => {
    const trimmed = token.trim().replace(/^Bearer\s+/i, '')
    if (!trimmed) return null
    const parts = trimmed.split('.')
    if (parts.length !== 3) {
      return { error: `Expected 3 dot-separated segments, found ${parts.length}.` }
    }
    try {
      const header = JSON.parse(base64UrlDecode(parts[0])) as Record<string, unknown>
      const payload = JSON.parse(base64UrlDecode(parts[1])) as Record<string, unknown>
      const nowSec = Math.floor(Date.now() / 1000)
      const exp = typeof payload.exp === 'number' ? payload.exp : null
      const expired = exp !== null ? exp < nowSec : null
      return { header, payload, signature: parts[2], exp, expired, error: null }
    } catch (err) {
      return { error: err instanceof Error ? `Failed to decode token: ${err.message}` : 'Invalid Base64URL or JSON' }
    }
  }, [token])

  return (
    <div className="tool-container">
      <div className="toolbar">
        <div className="toolbar-group">
          {parsed && !parsed.error && parsed.expired !== null && (
            <span className={`badge ${parsed.expired ? 'badge-danger' : 'badge-success'}`}>
              {parsed.expired ? 'Expired' : 'Active (Not Expired)'}
            </span>
          )}
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Decoded locally — signature is not verified without your secret key.
          </span>
        </div>
        <div className="toolbar-group">
          <button type="button" className="btn btn-sm" onClick={() => setToken(SAMPLE_JWT)}>
            Load Sample
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setToken('')}>
            Clear
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Encoded JWT Token</span>
          <CopyButton value={token} onNotify={onNotify} />
        </div>
        <textarea
          className="code-textarea compact"
          style={{ minHeight: 110 }}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          spellCheck={false}
          placeholder="Paste a JWT (with or without 'Bearer ' prefix)..."
        />
      </div>

      {parsed?.error && <div className="error-banner">{parsed.error}</div>}

      {parsed && !parsed.error && parsed.payload && (
        <>
          <div className="split-grid">
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Header</span>
                <CopyButton value={JSON.stringify(parsed.header, null, 2)} onNotify={onNotify} />
              </div>
              <pre className="code-output compact">{JSON.stringify(parsed.header, null, 2)}</pre>
            </div>
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Payload</span>
                <CopyButton value={JSON.stringify(parsed.payload, null, 2)} onNotify={onNotify} />
              </div>
              <pre className="code-output compact">{JSON.stringify(parsed.payload, null, 2)}</pre>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Claims Reference</span>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Claim</th>
                  <th>Meaning</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(parsed.payload).map(([key, value]) => {
                  const isTime = (key === 'exp' || key === 'iat' || key === 'nbf') && typeof value === 'number'
                  return (
                    <tr key={key}>
                      <td className="mono" style={{ color: 'var(--accent)' }}>{key}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{CLAIM_LABELS[key] ?? 'Custom Claim'}</td>
                      <td className="mono">
                        {String(value)}
                        {isTime && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                            {new Date(value * 1000).toISOString()}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

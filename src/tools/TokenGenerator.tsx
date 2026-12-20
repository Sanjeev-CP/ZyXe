import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface TokenGeneratorProps {
  onNotify: NotifyFn
}

type TokenKind = 'uuid' | 'hex' | 'base64url' | 'password'

function randomBytes(length: number): Uint8Array {
  const arr = new Uint8Array(length)
  crypto.getRandomValues(arr)
  return arr
}

function generateOne(kind: TokenKind, length: number, uppercase: boolean): string {
  if (kind === 'uuid') {
    const id = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (randomBytes(1)[0] % 16) | 0
          const v = c === 'x' ? r : (r & 0x3) | 0x8
          return v.toString(16)
        })
    return uppercase ? id.toUpperCase() : id
  }
  if (kind === 'hex') {
    const hex = Array.from(randomBytes(Math.ceil(length / 2)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, length)
    return uppercase ? hex.toUpperCase() : hex
  }
  if (kind === 'base64url') {
    const bytes = randomBytes(Math.ceil((length * 3) / 4) + 2)
    let bin = ''
    bytes.forEach((b) => {
      bin += String.fromCharCode(b)
    })
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, length)
  }
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*_-+'
  const bytes = randomBytes(length)
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

export function TokenGenerator({ onNotify }: TokenGeneratorProps) {
  const [kind, setKind] = useState<TokenKind>('uuid')
  const [count, setCount] = useState(5)
  const [length, setLength] = useState(32)
  const [uppercase, setUppercase] = useState(false)
  const [values, setValues] = useState<string[]>([])

  const regenerate = useCallback(() => {
    setValues(Array.from({ length: count }, () => generateOne(kind, length, uppercase)))
  }, [kind, count, length, uppercase])

  useEffect(() => {
    regenerate()
  }, [regenerate])

  const joined = values.join('\n')

  return (
    <div className="tool-container">
      <div className="panel">
        <div className="panel-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' }}>
          <div>
            <span className="field-label">Format</span>
            <div className="segmented">
              <button type="button" className={kind === 'uuid' ? 'active' : ''} onClick={() => setKind('uuid')}>
                UUID v4
              </button>
              <button type="button" className={kind === 'hex' ? 'active' : ''} onClick={() => setKind('hex')}>
                Hex Secret
              </button>
              <button type="button" className={kind === 'base64url' ? 'active' : ''} onClick={() => setKind('base64url')}>
                Base64URL
              </button>
              <button type="button" className={kind === 'password' ? 'active' : ''} onClick={() => setKind('password')}>
                Password
              </button>
            </div>
          </div>

          <div style={{ width: 96 }}>
            <label className="field-label" htmlFor="token-count">Count</label>
            <input
              id="token-count"
              type="number"
              min={1}
              max={50}
              className="text-input mono"
              value={count}
              onChange={(e) => setCount(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
            />
          </div>

          {kind !== 'uuid' && (
            <div style={{ width: 100 }}>
              <label className="field-label" htmlFor="token-len">Length</label>
              <input
                id="token-len"
                type="number"
                min={8}
                max={128}
                className="text-input mono"
                value={length}
                onChange={(e) => setLength(Math.min(128, Math.max(8, Number(e.target.value) || 16)))}
              />
            </div>
          )}

          {(kind === 'uuid' || kind === 'hex') && (
            <button
              type="button"
              className={`chip ${uppercase ? 'active' : ''}`}
              style={{ height: 34 }}
              onClick={() => setUppercase((v) => !v)}
            >
              Uppercase
            </button>
          )}

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary" onClick={regenerate}>
              <RefreshCw size={13} /> Regenerate
            </button>
            <CopyButton value={joined} label="Copy All" small={false} onNotify={onNotify} />
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Generated Values (crypto.getRandomValues)</span>
          <span className="badge badge-neutral">{values.length} items</span>
        </div>
        <div className="hash-list">
          {values.map((val, idx) => (
            <div key={`${idx}-${val}`} className="hash-row" style={{ gridTemplateColumns: '36px 1fr auto' }}>
              <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="hash-val">{val}</span>
              <CopyButton value={val} onNotify={onNotify} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

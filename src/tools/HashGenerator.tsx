import { useEffect, useState } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface HashGeneratorProps {
  onNotify: NotifyFn
  initialInput?: string
}

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const

function bufferToHex(buf: ArrayBuffer, upper: boolean): string {
  const hex = Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return upper ? hex.toUpperCase() : hex
}

function bufferToBase64(buf: ArrayBuffer): string {
  let binary = ''
  new Uint8Array(buf).forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary)
}

export function HashGenerator({ onNotify, initialInput }: HashGeneratorProps) {
  const [input, setInput] = useState(initialInput ?? 'zyxe.is-a.dev')
  const [secret, setSecret] = useState('')
  const [encoding, setEncoding] = useState<'hex' | 'base64'>('hex')
  const [uppercase, setUppercase] = useState(false)
  const [hashes, setHashes] = useState<Record<string, string>>({})

  useEffect(() => {
    if (initialInput !== undefined) setInput(initialInput)
  }, [initialInput])

  useEffect(() => {
    let cancelled = false
    const compute = async () => {
      if (!window.crypto?.subtle) {
        setHashes({ 'SHA-256': 'Web Crypto API requires HTTPS or localhost.' })
        return
      }
      const enc = new TextEncoder()
      const data = enc.encode(input)
      const next: Record<string, string> = {}

      for (const algo of ALGOS) {
        let digest: ArrayBuffer
        if (secret) {
          const key = await crypto.subtle.importKey(
            'raw',
            enc.encode(secret),
            { name: 'HMAC', hash: algo },
            false,
            ['sign'],
          )
          digest = await crypto.subtle.sign('HMAC', key, data)
        } else {
          digest = await crypto.subtle.digest(algo, data)
        }
        next[algo] = encoding === 'hex' ? bufferToHex(digest, uppercase) : bufferToBase64(digest)
      }

      if (!cancelled) setHashes(next)
    }

    compute().catch(() => {
      if (!cancelled) setHashes({})
    })
    return () => {
      cancelled = true
    }
  }, [input, secret, encoding, uppercase])

  return (
    <div className="tool-container">
      <div className="toolbar">
        <div className="toolbar-group">
          <div className="segmented">
            <button type="button" className={encoding === 'hex' ? 'active' : ''} onClick={() => setEncoding('hex')}>
              Hex
            </button>
            <button type="button" className={encoding === 'base64' ? 'active' : ''} onClick={() => setEncoding('base64')}>
              Base64
            </button>
          </div>
          {encoding === 'hex' && (
            <button
              type="button"
              className={`chip ${uppercase ? 'active' : ''}`}
              onClick={() => setUppercase((v) => !v)}
            >
              Uppercase
            </button>
          )}
          <span className={`badge ${secret ? 'badge-warning' : 'badge-neutral'}`}>
            {secret ? 'HMAC Mode' : 'Digest Mode'}
          </span>
        </div>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setInput(''); setSecret('') }}>
          Clear
        </button>
      </div>

      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Input Text</span>
          </div>
          <textarea
            className="code-textarea compact"
            style={{ minHeight: 130 }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste content to hash..."
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Optional HMAC Secret Key</span>
          </div>
          <div className="panel-body">
            <label className="field-label" htmlFor="hmac-secret">
              Leave blank for standard SHA hashes, or enter a secret to compute HMAC signatures.
            </label>
            <input
              id="hmac-secret"
              className="text-input mono"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="your-webhook-secret"
              spellCheck={false}
            />
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">{secret ? 'HMAC Signatures' : 'Computed Digests'} (Web Crypto API)</span>
        </div>
        <div className="hash-list">
          {ALGOS.map((algo) => (
            <div key={algo} className="hash-row">
              <span className="hash-algo">{secret ? `HMAC-${algo}` : algo}</span>
              <span className="hash-val">{hashes[algo] ?? 'Computing...'}</span>
              <CopyButton value={hashes[algo] ?? ''} onNotify={onNotify} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

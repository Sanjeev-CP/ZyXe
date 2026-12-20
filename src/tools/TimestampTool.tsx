import { useEffect, useMemo, useState } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface TimestampToolProps {
  onNotify: NotifyFn
  initialInput?: string
}

function formatRelative(targetMs: number, nowMs: number): string {
  const diffSec = Math.round((targetMs - nowMs) / 1000)
  const abs = Math.abs(diffSec)
  const suffix = diffSec >= 0 ? 'from now' : 'ago'
  if (abs < 5) return 'just now'
  if (abs < 60) return `${abs}s ${suffix}`
  if (abs < 3600) return `${Math.round(abs / 60)}m ${suffix}`
  if (abs < 86400) return `${Math.round(abs / 3600)}h ${suffix}`
  if (abs < 2592000) return `${Math.round(abs / 86400)}d ${suffix}`
  return `${Math.round(abs / 31536000 * 10) / 10}y ${suffix}`
}

export function TimestampTool({ onNotify, initialInput }: TimestampToolProps) {
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [rawInput, setRawInput] = useState(initialInput ?? String(Math.floor(Date.now() / 1000)))

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (initialInput !== undefined) setRawInput(initialInput)
  }, [initialInput])

  const parsed = useMemo(() => {
    const trimmed = rawInput.trim()
    if (!trimmed) return null
    let date: Date
    let unit = 'ISO / Date string'

    if (/^-?\d+$/.test(trimmed)) {
      const num = Number(trimmed)
      if (Math.abs(num) >= 1e12) {
        date = new Date(num)
        unit = 'Unix milliseconds'
      } else {
        date = new Date(num * 1000)
        unit = 'Unix seconds'
      }
    } else {
      date = new Date(trimmed)
    }

    if (Number.isNaN(date.getTime())) {
      return { error: 'Could not parse timestamp or date string.' }
    }

    return {
      error: null,
      unit,
      date,
      seconds: Math.floor(date.getTime() / 1000),
      ms: date.getTime(),
      iso: date.toISOString(),
      utc: date.toUTCString(),
      local: date.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' }),
      relative: formatRelative(date.getTime(), nowMs),
    }
  }, [rawInput, nowMs])

  const nowSec = Math.floor(nowMs / 1000)

  return (
    <div className="tool-container">
      <div className="clock-banner">
        <div className="clock-card">
          <div>
            <div className="clock-label">Live Unix (Seconds)</div>
            <div className="clock-val">{nowSec}</div>
          </div>
          <CopyButton value={String(nowSec)} onNotify={onNotify} />
        </div>
        <div className="clock-card">
          <div>
            <div className="clock-label">Live Unix (Milliseconds)</div>
            <div className="clock-val">{nowMs}</div>
          </div>
          <CopyButton value={String(nowMs)} onNotify={onNotify} />
        </div>
        <div className="clock-card">
          <div>
            <div className="clock-label">Live UTC (ISO 8601)</div>
            <div className="clock-val" style={{ fontSize: 13.5 }}>{new Date(nowMs).toISOString()}</div>
          </div>
          <CopyButton value={new Date(nowMs).toISOString()} onNotify={onNotify} />
        </div>
      </div>

      <div className="panel">
        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <label className="field-label" htmlFor="ts-input">
                Enter Unix Timestamp (s or ms) or ISO 8601 / Date String
              </label>
              <input
                id="ts-input"
                className="text-input mono"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="e.g. 1766200000 or 2026-12-20T12:00:00Z"
                spellCheck={false}
              />
            </div>
            <button type="button" className="btn" onClick={() => setRawInput(String(Math.floor(Date.now() / 1000)))}>
              Use Now
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const d = new Date()
                d.setHours(0, 0, 0, 0)
                setRawInput(String(Math.floor(d.getTime() / 1000)))
              }}
            >
              Start of Today
            </button>
          </div>
        </div>
      </div>

      {parsed?.error && <div className="error-banner">{parsed.error}</div>}

      {parsed && !parsed.error && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Converted Output</span>
            <span className="badge badge-neutral">{parsed.unit}</span>
          </div>
          <table className="data-table">
            <tbody>
              {[
                { label: 'Relative', value: parsed.relative },
                { label: 'Unix Seconds', value: String(parsed.seconds) },
                { label: 'Unix Milliseconds', value: String(parsed.ms) },
                { label: 'ISO 8601 (UTC)', value: parsed.iso },
                { label: 'RFC 2822 (UTC)', value: parsed.utc },
                { label: 'Local Time', value: parsed.local },
              ].map((row) => (
                <tr key={row.label}>
                  <th style={{ width: 170 }}>{row.label}</th>
                  <td className="mono">{row.value}</td>
                  <td style={{ width: 90, textAlign: 'right' }}>
                    <CopyButton value={String(row.value ?? '')} onNotify={onNotify} />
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

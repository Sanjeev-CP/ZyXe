import { useMemo, useState, useEffect } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface CronBuilderProps {
  onNotify: NotifyFn
  initialInput?: string
}

const PRESETS = [
  { label: 'Every minute', expr: '* * * * *' },
  { label: 'Every 15 min', expr: '*/15 * * * *' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Daily 09:00', expr: '0 9 * * *' },
  { label: 'Weekdays 09:30', expr: '30 9 * * 1-5' },
  { label: 'Monthly 1st', expr: '0 0 1 * *' },
]

const FIELD_META = [
  { key: 'minute', label: 'Minute', range: '0–59', min: 0, max: 59 },
  { key: 'hour', label: 'Hour', range: '0–23', min: 0, max: 23 },
  { key: 'dom', label: 'Day (Month)', range: '1–31', min: 1, max: 31 },
  { key: 'month', label: 'Month', range: '1–12', min: 1, max: 12 },
  { key: 'dow', label: 'Day (Week)', range: '0–6 (Sun–Sat)', min: 0, max: 6 },
]

const DOW_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function parseField(raw: string, min: number, max: number): Set<number> | null {
  const field = raw.trim()
  if (!field) return null
  const result = new Set<number>()

  for (const part of field.split(',')) {
    const [rangePart, stepPart] = part.split('/')
    const step = stepPart !== undefined ? Number(stepPart) : 1
    if (!Number.isInteger(step) || step <= 0) return null

    let start = min
    let end = max

    if (rangePart === '*') {
      start = min
      end = max
    } else if (rangePart.includes('-')) {
      const [a, b] = rangePart.split('-').map(Number)
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) return null
      start = a
      end = b
    } else {
      const val = Number(rangePart)
      if (!Number.isInteger(val) || val < min || val > max) return null
      start = val
      end = stepPart !== undefined ? max : val
    }

    for (let v = start; v <= end; v += step) {
      result.add(v)
    }
  }

  return result.size > 0 ? result : null
}

function describeField(raw: string, type: string): string {
  if (raw === '*') return `every ${type}`
  if (raw.startsWith('*/')) return `every ${raw.slice(2)} ${type}s`
  if (type === 'day of week' && /^\d$/.test(raw)) return DOW_NAMES[Number(raw)] ?? raw
  if (type === 'month' && /^\d+$/.test(raw)) return MONTH_NAMES[Number(raw)] ?? raw
  return raw
}

function describeCron(parts: string[]): string {
  const [min, hour, dom, month, dow] = parts
  if (parts.every((p) => p === '*')) return 'Runs every minute'
  if (min.startsWith('*/') && hour === '*' && dom === '*' && month === '*' && dow === '*') {
    return `Runs every ${min.slice(2)} minutes`
  }
  if (min === '0' && hour === '*' && dom === '*' && month === '*' && dow === '*') {
    return 'Runs every hour at minute 0'
  }
  const timePart =
    /^\d+$/.test(min) && /^\d+$/.test(hour)
      ? `at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`
      : `at minute ${describeField(min, 'minute')} of ${describeField(hour, 'hour')}`
  const domPart = dom === '*' ? '' : ` on day ${describeField(dom, 'day')}`
  const monthPart = month === '*' ? '' : ` in ${describeField(month, 'month')}`
  const dowPart =
    dow === '*'
      ? ''
      : dow === '1-5'
        ? ' (Monday through Friday)'
        : ` on ${describeField(dow, 'day of week')}`
  return `Runs ${timePart}${domPart}${monthPart}${dowPart}`
}

export function CronBuilder({ onNotify, initialInput }: CronBuilderProps) {
  const [expr, setExpr] = useState(initialInput ?? '30 9 * * 1-5')

  useEffect(() => {
    if (initialInput !== undefined) setExpr(initialInput)
  }, [initialInput])

  const parts = useMemo(() => {
    const split = expr.trim().split(/\s+/)
    return split
  }, [expr])

  const parsed = useMemo(() => {
    if (parts.length !== 5) {
      return { error: `Expected 5 cron fields (minute hour dom month dow), got ${parts.length}.`, runs: [] as Date[], description: '' }
    }
    const sets = FIELD_META.map((meta, idx) => parseField(parts[idx], meta.min, meta.max))
    const invalidIdx = sets.findIndex((s) => s === null)
    if (invalidIdx !== -1) {
      return {
        error: `Invalid value "${parts[invalidIdx]}" for ${FIELD_META[invalidIdx].label} (${FIELD_META[invalidIdx].range}).`,
        runs: [] as Date[],
        description: '',
      }
    }

    const [minSet, hourSet, domSet, monthSet, dowSet] = sets as Set<number>[]
    const runs: Date[] = []
    const cursor = new Date()
    cursor.setSeconds(0, 0)
    cursor.setMinutes(cursor.getMinutes() + 1)

    const limit = 525600 // scan up to 1 year
    for (let i = 0; i < limit && runs.length < 5; i++) {
      if (
        monthSet.has(cursor.getMonth() + 1) &&
        domSet.has(cursor.getDate()) &&
        dowSet.has(cursor.getDay()) &&
        hourSet.has(cursor.getHours()) &&
        minSet.has(cursor.getMinutes())
      ) {
        runs.push(new Date(cursor))
      }
      cursor.setMinutes(cursor.getMinutes() + 1)
    }

    return { error: null, runs, description: describeCron(parts) }
  }, [parts])

  const updateField = (idx: number, val: string) => {
    const padded = parts.length === 5 ? [...parts] : ['*', '*', '*', '*', '*']
    padded[idx] = val || '*'
    setExpr(padded.join(' '))
  }

  return (
    <div className="tool-container">
      <div className="panel">
        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label className="field-label" htmlFor="cron-expr">Cron Expression (5-field)</label>
              <input
                id="cron-expr"
                className="text-input mono"
                style={{ fontSize: 16, height: 40, letterSpacing: '0.06em' }}
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                spellCheck={false}
              />
            </div>
            <CopyButton value={expr} label="Copy Expression" small={false} onNotify={onNotify} />
          </div>

          <div className="cron-fields">
            {FIELD_META.map((meta, idx) => (
              <div key={meta.key}>
                <label className="field-label" htmlFor={`cron-${meta.key}`}>{meta.label}</label>
                <input
                  id={`cron-${meta.key}`}
                  className="text-input mono"
                  value={parts[idx] ?? '*'}
                  onChange={(e) => updateField(idx, e.target.value)}
                  spellCheck={false}
                />
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 3 }}>{meta.range}</div>
              </div>
            ))}
          </div>

          <div className="chip-row" style={{ alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginRight: 4 }}>Presets:</span>
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className={`chip ${expr.trim() === p.expr ? 'active' : ''}`} onClick={() => setExpr(p.expr)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {parsed.error ? (
        <div className="error-banner">{parsed.error}</div>
      ) : (
        <>
          <div className="cron-summary-card">
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Schedule Description
              </div>
              <div className="cron-human">{parsed.description}</div>
            </div>
            <span className="badge badge-success">Valid Cron</span>
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Next 5 Scheduled Runs (Local Time)</span>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Local Time</th>
                  <th>ISO 8601 (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {parsed.runs.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ color: 'var(--text-muted)' }}>
                      No matching runs found within the next 365 days.
                    </td>
                  </tr>
                ) : (
                  parsed.runs.map((d, idx) => (
                    <tr key={idx}>
                      <td className="mono">{idx + 1}</td>
                      <td className="mono">{d.toLocaleString()}</td>
                      <td className="mono" style={{ color: 'var(--text-secondary)' }}>{d.toISOString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

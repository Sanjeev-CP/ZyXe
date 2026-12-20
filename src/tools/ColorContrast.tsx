import { useMemo, useState } from 'react'
import { CopyButton } from '../components/CopyButton'
import type { NotifyFn } from '../types'

interface ColorContrastProps {
  onNotify: NotifyFn
}

interface RGB {
  r: number
  g: number
  b: number
}

function hexToRgb(hex: string): RGB | null {
  const clean = hex.trim().replace(/^#/, '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function rgbToHsl({ r, g, b }: RGB): { h: number; s: number; l: number } {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h /= 6
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function luminance({ r, g, b }: RGB): number {
  const chan = (v: number) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b)
}

function contrastRatio(a: RGB, b: RGB): number {
  const l1 = luminance(a)
  const l2 = luminance(b)
  const bright = Math.max(l1, l2)
  const dark = Math.min(l1, l2)
  return (bright + 0.05) / (dark + 0.05)
}

function mixRgb(a: RGB, b: RGB, weight: number): RGB {
  return {
    r: a.r + (b.r - a.r) * weight,
    g: a.g + (b.g - a.g) * weight,
    b: a.b + (b.b - a.b) * weight,
  }
}

export function ColorContrast({ onNotify }: ColorContrastProps) {
  const [fg, setFg] = useState('#2dd4bf')
  const [bg, setBg] = useState('#111315')

  const fgRgb = useMemo(() => hexToRgb(fg) ?? { r: 45, g: 212, b: 191 }, [fg])
  const bgRgb = useMemo(() => hexToRgb(bg) ?? { r: 17, g: 19, b: 21 }, [bg])

  const fgHsl = useMemo(() => rgbToHsl(fgRgb), [fgRgb])
  const ratio = useMemo(() => contrastRatio(fgRgb, bgRgb), [fgRgb, bgRgb])

  const shades = useMemo(() => {
    const white = { r: 255, g: 255, b: 255 }
    const black = { r: 0, g: 0, b: 0 }
    return [
      { label: '100', hex: rgbToHex(mixRgb(fgRgb, white, 0.8)) },
      { label: '200', hex: rgbToHex(mixRgb(fgRgb, white, 0.6)) },
      { label: '300', hex: rgbToHex(mixRgb(fgRgb, white, 0.4)) },
      { label: '400', hex: rgbToHex(mixRgb(fgRgb, white, 0.2)) },
      { label: '500', hex: rgbToHex(fgRgb) },
      { label: '600', hex: rgbToHex(mixRgb(fgRgb, black, 0.2)) },
      { label: '700', hex: rgbToHex(mixRgb(fgRgb, black, 0.4)) },
      { label: '800', hex: rgbToHex(mixRgb(fgRgb, black, 0.6)) },
      { label: '900', hex: rgbToHex(mixRgb(fgRgb, black, 0.8)) },
    ]
  }, [fgRgb])

  const hexStr = rgbToHex(fgRgb)
  const rgbStr = `rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`
  const hslStr = `hsl(${fgHsl.h}, ${fgHsl.s}%, ${fgHsl.l}%)`

  const passBadge = (ok: boolean, label: string) => (
    <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>
      {ok ? 'PASS' : 'FAIL'} · {label}
    </span>
  )

  return (
    <div className="tool-container">
      <div className="split-grid">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Colors</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setFg(bg)
                setBg(fg)
              }}
            >
              Swap FG ↔ BG
            </button>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="color"
                value={hexStr}
                onChange={(e) => setFg(e.target.value)}
                aria-label="Foreground color picker"
                style={{ width: 44, height: 34, padding: 2, border: '1px solid var(--border-default)', borderRadius: 6, background: 'var(--bg-input)', cursor: 'pointer' }}
              />
              <div style={{ flex: 1 }}>
                <label className="field-label" htmlFor="fg-hex">Foreground (Text)</label>
                <input id="fg-hex" className="text-input mono" value={fg} onChange={(e) => setFg(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="color"
                value={rgbToHex(bgRgb)}
                onChange={(e) => setBg(e.target.value)}
                aria-label="Background color picker"
                style={{ width: 44, height: 34, padding: 2, border: '1px solid var(--border-default)', borderRadius: 6, background: 'var(--bg-input)', cursor: 'pointer' }}
              />
              <div style={{ flex: 1 }}>
                <label className="field-label" htmlFor="bg-hex">Background</label>
                <input id="bg-hex" className="text-input mono" value={bg} onChange={(e) => setBg(e.target.value)} />
              </div>
            </div>

            <div className="hash-list" style={{ borderTop: '1px solid var(--border-subtle)', marginTop: 4 }}>
              {[
                { label: 'HEX', value: hexStr },
                { label: 'RGB', value: rgbStr },
                { label: 'HSL', value: hslStr },
              ].map((item) => (
                <div key={item.label} className="hash-row" style={{ gridTemplateColumns: '60px 1fr auto', padding: '10px 0' }}>
                  <span className="hash-algo">{item.label}</span>
                  <span className="hash-val">{item.value}</span>
                  <CopyButton value={item.value} onNotify={onNotify} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">WCAG Contrast Ratio</span>
            <span className="mono" style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
              {ratio.toFixed(2)}:1
            </span>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="contrast-preview" style={{ backgroundColor: rgbToHex(bgRgb), color: hexStr }}>
              <h3>Heading Preview — 20px Bold</h3>
              <p>
                Body text readability preview at 14px regular weight. Good contrast ensures everyone
                can read your interface effortlessly.
              </p>
            </div>
            <div className="chip-row">
              {passBadge(ratio >= 4.5, 'AA Normal (4.5:1)')}
              {passBadge(ratio >= 3, 'AA Large (3:1)')}
              {passBadge(ratio >= 7, 'AAA Normal (7:1)')}
              {passBadge(ratio >= 4.5, 'AAA Large (4.5:1)')}
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Generated Tint & Shade Ramp (Click to Copy)</span>
        </div>
        <div className="panel-body">
          <div className="color-swatches">
            {shades.map((s) => (
              <button
                key={s.label}
                type="button"
                className="swatch"
                onClick={() => {
                  navigator.clipboard?.writeText(s.hex).catch(() => {})
                  onNotify(`Copied ${s.hex}`)
                }}
              >
                <div className="swatch-fill" style={{ backgroundColor: s.hex }} />
                <div className="swatch-label">{s.label}<br />{s.hex}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

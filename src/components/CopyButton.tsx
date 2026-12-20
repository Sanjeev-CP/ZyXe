import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import type { NotifyFn } from '../types'

interface CopyButtonProps {
  value: string
  label?: string
  small?: boolean
  onNotify?: NotifyFn
  disabled?: boolean
}

export function CopyButton({ value, label = 'Copy', small = true, onNotify, disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      onNotify?.('Copied to clipboard')
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      onNotify?.('Unable to copy — select and copy manually')
    }
  }

  return (
    <button
      type="button"
      className={`btn ${small ? 'btn-sm' : ''}`}
      onClick={handleCopy}
      disabled={disabled || !value}
      aria-label={label}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  )
}

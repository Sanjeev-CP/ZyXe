import type { ToolCategory, ToolMeta } from '../types'

export const TOOL_CATEGORIES: ToolCategory[] = [
  'Data & Code',
  'Security & Encoding',
  'Time & Design',
]

export const TOOLS: ToolMeta[] = [
  {
    id: 'json',
    name: 'JSON Studio',
    shortName: 'JSON Studio',
    description: 'Format, minify, validate, sort keys, inspect stats, and diff two JSON payloads.',
    category: 'Data & Code',
    keywords: ['json', 'format', 'prettify', 'minify', 'diff', 'validate', 'sort'],
  },
  {
    id: 'regex',
    name: 'Regex Tester',
    shortName: 'Regex Tester',
    description: 'Live regular expression matching with inline highlights, flags, and capture groups.',
    category: 'Data & Code',
    keywords: ['regex', 'regexp', 'match', 'pattern', 'groups', 'test'],
  },
  {
    id: 'jwt',
    name: 'JWT Decoder',
    shortName: 'JWT Decoder',
    description: 'Decode JSON Web Token headers and payloads with expiry status and claim labels.',
    category: 'Security & Encoding',
    keywords: ['jwt', 'token', 'auth', 'bearer', 'decode', 'claims', 'exp'],
  },
  {
    id: 'codec',
    name: 'Base64 & URL Codec',
    shortName: 'Base64 / URL',
    description: 'Encode or decode UTF-8 Base64 (standard or URL-safe) and parse query strings.',
    category: 'Security & Encoding',
    keywords: ['base64', 'url', 'encode', 'decode', 'query', 'uri', 'percent'],
  },
  {
    id: 'hash',
    name: 'Hash & HMAC Generator',
    shortName: 'Hash / HMAC',
    description: 'Compute SHA-1, SHA-256, SHA-384, SHA-512 digests and HMAC signatures via Web Crypto.',
    category: 'Security & Encoding',
    keywords: ['hash', 'sha256', 'sha512', 'sha1', 'hmac', 'digest', 'crypto'],
  },
  {
    id: 'token',
    name: 'UUID & Token Generator',
    shortName: 'UUID & Tokens',
    description: 'Generate bulk UUID v4s, secure hex/Base64 secrets, and customizable API tokens.',
    category: 'Security & Encoding',
    keywords: ['uuid', 'guid', 'token', 'secret', 'random', 'password', 'key'],
  },
  {
    id: 'cron',
    name: 'Cron Expression Builder',
    shortName: 'Cron Builder',
    description: 'Parse 5-field cron schedules into plain English and preview the next 5 run times.',
    category: 'Time & Design',
    keywords: ['cron', 'schedule', 'crontab', 'interval', 'timer', 'job'],
  },
  {
    id: 'timestamp',
    name: 'Timestamp Converter',
    shortName: 'Timestamps',
    description: 'Convert between Unix seconds/ms, ISO 8601, UTC, local time, and relative offsets.',
    category: 'Time & Design',
    keywords: ['unix', 'epoch', 'timestamp', 'date', 'time', 'iso', 'utc'],
  },
  {
    id: 'color',
    name: 'Color & Contrast Checker',
    shortName: 'Color & Contrast',
    description: 'Convert HEX, RGB, and HSL colors, generate shades, and test WCAG AA/AAA contrast.',
    category: 'Time & Design',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast', 'wcag', 'a11y', 'palette'],
  },
]

export const TOOL_MAP = Object.fromEntries(TOOLS.map((t) => [t.id, t])) as Record<
  ToolMeta['id'],
  ToolMeta
>

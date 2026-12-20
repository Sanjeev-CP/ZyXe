# ZyXe — Developer Toolkit Hub

Fast, privacy-first, client-side developer utilities that run entirely in the browser with zero telemetry.

## Included Tools

- **JSON Studio** — Format, minify, validate, sort keys, inspect payload stats, and diff two JSON documents.
- **Regex Tester** — Live pattern matching with flag toggles, highlighted output, capture groups table, and common presets.
- **JWT Decoder** — Inspect Base64URL-decoded headers & payloads with live expiration status and claim labels.
- **Base64 & URL Codec** — UTF-8 safe Base64 (standard & URL-safe) and URL encode/decode with query parameter parsing.
- **Hash & HMAC Generator** — Compute SHA-1, SHA-256, SHA-384, SHA-512 digests and HMAC signatures via the Web Crypto API.
- **UUID & Token Generator** — Bulk UUID v4, secure hex secrets, Base64URL tokens, and passwords using `crypto.getRandomValues`.
- **Cron Expression Builder** — Parse 5-field cron schedules into plain English and preview the next 5 scheduled run times.
- **Timestamp Converter** — Live Unix clock and two-way converter between Unix (s/ms), ISO 8601, UTC, local time, and relative offsets.
- **Color & Contrast Checker** — Convert HEX/RGB/HSL, generate tint/shade ramps, and verify WCAG AA/AAA contrast ratios.

All pinned favorites, recent tools, themes, and saved snippets persist locally in `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Live Preview & `zyxe.is-a.dev` Setup

- **Default GitHub Pages URL:** `https://sanjeev-cp.github.io/ZyXe/`
- **Target custom domain:** `https://zyxe.is-a.dev`
- **Ready-to-submit registration file:** [`is-a-dev/zyxe.json`](is-a-dev/zyxe.json)

Once your PR to [`is-a-dev/register`](https://github.com/is-a-dev/register) is merged:
1. Go to **Settings → Pages** in this repository.
2. Under **Custom domain**, enter `zyxe.is-a.dev` and click **Save**.
3. Wait for DNS check and enable **Enforce HTTPS**.

## License

MIT

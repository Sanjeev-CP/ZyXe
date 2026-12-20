import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base ensures assets resolve identically on GitHub Pages (/ZyXe/),
// custom domains (zyxe.is-a.dev), Vercel, and Cloudflare Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
})

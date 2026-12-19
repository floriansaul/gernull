import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// workbox-window is hoisted to root node_modules but rolldown (Vite 8) fails to
// resolve its bare specifier from the virtual:pwa-register module because the
// package has no `exports` map. Alias it to the self-contained built module so
// it gets bundled (externalizing would break runtime resolution in the browser).
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const workboxWindow = path.resolve(__dirname, 'node_modules/workbox-window/build/workbox-window.prod.mjs')

// On GitHub Pages (project sites), the app is served from /<repo>/, so the base
// must match. GitHub Actions sets GITHUB_REPOSITORY to "owner/repo". For local
// dev (no such env var) this falls back to "/". Override with GITHUB_PAGES_BASE
// when serving from a custom domain or a user/org site (username.github.io).
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.GITHUB_PAGES_BASE ?? (repo ? `/${repo}/` : '/')

// https://vite.dev/config/
export default defineConfig({
  base,
  server: {
    allowedHosts: ['.trycloudflare.com'],
  },
  preview: {
    allowedHosts: ['.trycloudflare.com'],
  },
  resolve: {
    alias: {
      'workbox-window': workboxWindow,
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      devOptions: {
        enabled: true,
      },
      includeAssets: ['favicon.svg', 'pwa-192.svg', 'pwa-512.svg'],
      manifest: {
        name: 'Jernull',
        short_name: 'Jernull',
        description: 'A local-first notes app',
        theme_color: '#16171d',
        background_color: '#f6f4ef',
        display: 'standalone',
        start_url: base,
        icons: [
          {
            src: 'pwa-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
          },
          {
            src: 'pwa-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
    }),
  ],
})

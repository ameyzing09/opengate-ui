/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const appVersion = (
  JSON.parse(
    readFileSync(path.join(import.meta.dirname, 'package.json'), 'utf8'),
  ) as {
    version: string
  }
).version
const buildId =
  process.env.VITE_BUILD_ID?.trim() ||
  process.env.GITHUB_SHA?.slice(0, 7) ||
  'dev'

const devApiProxy =
  process.env.VITE_DEV_API_PROXY ??
  process.env.E2E_API_URL ??
  'http://localhost:3000'

export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion),
    'import.meta.env.VITE_BUILD_ID': JSON.stringify(buildId),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'OpenGate',
        short_name: 'OpenGate',
        description: 'OpenGate resident and gate management',
        theme_color: '#f5f7f2',
        background_color: '#f5f7f2',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icons.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  resolve: {
    alias: {
      '@src': path.resolve(import.meta.dirname, 'src'),
    },
  },
  server: {
    proxy: {
      '/api': { target: devApiProxy, changeOrigin: true },
      '/health': { target: devApiProxy, changeOrigin: true },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    include: ['src/**/*.spec.ts', 'src/**/*.spec.tsx'],
    exclude: ['**/node_modules/**', '**/dist/**'],
  },
})

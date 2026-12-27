import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // PWA: сайт можно «установить» на телефон и открывать без интернета.
    VitePWA({
      registerType: 'autoUpdate', // новая версия подхватывается сама
      workbox: {
        // Коран не кладём в стартовую загрузку (это мегабайты). Открытая сура остаётся
        // в кэше и дальше работает без сети; в фоне проверяется, нет ли исправлений.
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/data/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'texts' },
          },
        ],
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Каза: намаз и Коран',
        short_name: 'Каза',
        description: 'Коран, время намаза, хадисы, 99 имён и счётчик каза',
        lang: 'ru',
        theme_color: '#0f7a5c',
        background_color: '#0f7a5c',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})

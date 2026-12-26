import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'
import { levelPacks } from './tools/packs/plugin.ts'

export default defineConfig(({ mode }) => ({
  // Phones on the LAN need HTTPS: service workers and installation only exist in a secure context.
  plugins: [
    mode === 'lan' && basicSsl(),
    react(),
    levelPacks(),
    VitePWA({
      // A new version waits for the player to accept it, on the home page: reloading would interrupt a level.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        id: 'last-ones-rolling',
        name: 'Last Ones Rolling',
        short_name: 'Last Ones',
        description: 'Mène les derniers survivants le long d’une route envahie de zombies',
        lang: 'fr',
        categories: ['games'],
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'any',
        background_color: '#23262d',
        theme_color: '#23262d',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        screenshots: [{ src: 'screenshot.png', sizes: '750x1334', type: 'image/png', form_factor: 'narrow' }],
      },
      workbox: { globPatterns: ['**/*.{html,js,css,svg,woff2}', 'icon-*.png'], maximumFileSizeToCacheInBytes: 3_000_000 },
    }),
  ],
  build: { sourcemap: 'hidden' },
  test: { exclude: ['e2e/**', 'node_modules/**'] },
}))

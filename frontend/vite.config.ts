import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

function extractOrigin(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null
  try {
    return new URL(rawUrl.trim()).origin
  } catch {
    return null
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  let base = env.VITE_BASE_PATH || '/'
  if (!base.startsWith('/')) base = '/' + base
  if (!base.endsWith('/')) base = base + '/'

  const apiOrigin = extractOrigin(env.VITE_API_URL)
  const weatherOrigin = extractOrigin(env.VITE_WEATHER_API_URL)

  const imgSources = [
    "'self'",
    'data:',
    'blob:',
    'https://images.unsplash.com',
    'https://www.transparenttextures.com',
    ...(apiOrigin ? [apiOrigin] : []),
  ]

  const connectSources = Array.from(
    new Set([
      "'self'",
      'https://api.open-meteo.com',
      ...(weatherOrigin ? [weatherOrigin] : []),
      ...(apiOrigin ? [apiOrigin] : []),
    ])
  )

  const previewCsp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSources.join(' ')}`,
    "font-src 'self' data:",
    `connect-src ${connectSources.join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')

  return {
    base,
    plugins: [
      figmaAssetResolver(),
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    assetsInclude: ['**/*.svg', '**/*.csv'],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          secure: false,
        },
        '/storage': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
    // Header keamanan hanya diterapkan di versi build (vite preview) agar HMR saat npm run dev tetap lancar
    preview: {
      headers: {
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Content-Security-Policy': previewCsp,
      },
    },
  }
})

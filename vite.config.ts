import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

const prefix = 'REACT_APP_'

// the oldest browsers the build still supports
const targets = ['chrome76', 'edge79', 'firefox71', 'safari13']

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const analytics = (env: Record<string, string>) => {
  const tags: string[] = []
  const measurementId = env.REACT_APP_GOOGLE_MEASUREMENT_ID
  const plausibleDomain = env.REACT_APP_PLAUSIBLE_DOMAIN

  if (measurementId) {
    const id = JSON.stringify(measurementId).replace(/</g, '\\u003c')
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${escapeHtml(
        measurementId
      )}"></script>`,
      `<script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', ${id});
    </script>`
    )
  }
  if (plausibleDomain) {
    tags.push(
      `<script defer data-domain="${escapeHtml(
        plausibleDomain
      )}" src="https://plausible.io/js/plausible.js"></script>`
    )
  }
  return tags.map((tag) => `  ${tag}\n  `).join('')
}

export const injectHead = (
  html: string,
  env: Record<string, string>
): string => {
  const title = escapeHtml(env.REACT_APP_GAME_NAME || 'Reactle')
  const description = escapeHtml(
    env.REACT_APP_GAME_DESCRIPTION || 'A daily word puzzle'
  )

  // replacer functions, so that "$" in a value is not read as a pattern
  return html
    .replace('__GAME_TITLE__', () => title)
    .replace('__GAME_DESCRIPTION__', () => description)
    .replace('</head>', () => `${analytics(env)}</head>`)
}

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url))

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, path('.'), prefix)
  // analytics only in production builds
  if (command !== 'build' || mode !== 'production') {
    delete env.REACT_APP_GOOGLE_MEASUREMENT_ID
    delete env.REACT_APP_PLAUSIBLE_DOMAIN
  }

  return {
    base: '/react-wordle/',
    envPrefix: prefix,
    build: { outDir: 'build', target: targets, cssTarget: targets },
    resolve: {
      alias: { '@/public': path('./public'), '@': path('./src') },
    },
    plugins: [
      react(),
      {
        name: 'inject-head',
        transformIndexHtml: (html: string) => injectHead(html, env),
      },
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
    },
  }
})

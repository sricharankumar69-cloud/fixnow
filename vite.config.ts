import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { stagingEnvironment } from './staging.mjs'

// Check before bundling. A check inside React would still ship the rejected key.
function publicKey(value: string) {
  if (/^sb_publishable_[\w-]+$/.test(value)) return true
  const parts = value.split('.')
  if (parts.length !== 3) return false
  try {
    // Legacy anon key classification only. The provider authenticates sessions.
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role === 'anon'
  } catch { return false }
}

export default defineConfig(async ({ mode, command }) => {
  const staging = mode === 'staging'
  const env = staging ? await stagingEnvironment(process.cwd()) : loadEnv(mode, process.cwd(), 'VITE_')
  const demo = command === 'serve' && env.VITE_DEMO_MODE === 'true'
  const url = demo ? '' : env.VITE_SUPABASE_URL?.trim() || ''
  const key = demo ? '' : env.VITE_SUPABASE_ANON_KEY?.trim() || ''
  if (!demo && (env.VITE_DEMO_MODE === 'true' || !/^https:\/\/[a-z0-9.-]+\/?$/i.test(url) || !publicKey(key))) {
    throw new Error('FixNow requires demo mode for local demos or an HTTPS origin and public Supabase key.')
  }
  return {
    envDir: staging ? false : undefined,
    envPrefix: [],
    define: {
      'import.meta.env.VITE_DEMO_MODE': JSON.stringify(String(demo)),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(url),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(key),
    },
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            ],
          },
        },
      },
    },
    resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static Vite build. `/api/*` are Vercel Serverless Functions (see /api).
// In local `vite dev` the API isn't served; run `vercel dev` for the full stack,
// or the app falls back to bundled demo data when /api is unreachable.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174 },
})

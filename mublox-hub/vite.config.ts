import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Saat "npm run dev", teruskan API ke "wrangler pages dev" yang berjalan di 8788.
  server: { proxy: { '/api': 'http://127.0.0.1:8788' } },
})

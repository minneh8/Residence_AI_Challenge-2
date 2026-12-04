import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // A API (FastAPI) roda na porta 8000: ver api/README.md.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})

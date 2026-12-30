import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // The pages call /api on their own address. During development, Vite passes those calls on to the backend.
    proxy: { '/api': 'http://localhost:8080' },
  },
})

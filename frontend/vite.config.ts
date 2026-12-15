import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: {
    port: 5173,
    // During development, API calls go to the Spring Boot server.
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
  },
  build: { sourcemap: false, chunkSizeWarningLimit: 900 },
})

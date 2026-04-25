import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/attendance': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/tasks': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/leaves': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/users': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/employees': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/salary': { target: 'http://127.0.0.1:8080', changeOrigin: true },
    }
  }
})

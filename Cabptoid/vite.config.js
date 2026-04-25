
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://127.0.0.1:8080',
      '/attendance': 'http://127.0.0.1:8080',
      '/tasks': 'http://127.0.0.1:8080',
      '/leaves': 'http://127.0.0.1:8080',
      '/users': 'http://127.0.0.1:8080',
      '/employees': 'http://127.0.0.1:8080',
      '/uploads': 'http://127.0.0.1:8080',
    }
  }
})


import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://192.168.0.171:8080',
      '/attendance': 'http://192.168.0.171:8080',
      '/tasks': 'http://192.168.0.171:8080',
      '/leaves': 'http://192.168.0.171:8080',
      '/users': 'http://192.168.0.171:8080',
      '/employees': 'http://192.168.0.171:8080',
      '/uploads': 'http://192.168.0.171:8080',
    }
  }
})

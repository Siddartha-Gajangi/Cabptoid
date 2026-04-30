import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all envs regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), '');
  
  // Use VITE_API_URL from .env or fallback to localhost
  const target = env.VITE_API_URL || 'http://127.0.0.1:8080';
  
  console.log(`🚀 Proxying API calls to: ${target}`);

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/auth': { target, changeOrigin: true },
        '/attendance': { target, changeOrigin: true },
        '/tasks': { target, changeOrigin: true },
        '/leaves': { target, changeOrigin: true },
        '/users': { target, changeOrigin: true },
        '/employees': { target, changeOrigin: true },
        '/uploads': { target, changeOrigin: true },
        '/salary': { target, changeOrigin: true },
        '/messages': { target, changeOrigin: true },
      }
    }
  }
})


import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/servicios-api': {
          target: env.DEV_UPSTREAM_SERVICIOS || 'http://localhost:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/servicios-api(?=\/|$)/, '/api'),
        },
        '/api': {
          target: env.DEV_UPSTREAM_COMPLEMENTARIOS || 'http://localhost:8081',
          changeOrigin: true,
        },
      },
    },
  }
})

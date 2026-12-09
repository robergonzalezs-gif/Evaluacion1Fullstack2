import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = process.env.API_PROXY_TARGET || env.API_PROXY_TARGET || 'http://127.0.0.1:8080';
  const proxy = {
    '/api': { target, changeOrigin: false },
    '/swagger-ui': { target, changeOrigin: false },
    '/v3/api-docs': { target, changeOrigin: false },
  };
  return {
    plugins: [react()], base: './',
    server: { host: '127.0.0.1', port: 3000, strictPort: true, proxy },
    preview: { host: '127.0.0.1', port: 3000, strictPort: true, proxy },
  };
});

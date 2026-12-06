import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_PROXY_TARGET || 'https://yugcoin-backend.onrender.com';

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      proxy: {
        '/api': { target, changeOrigin: true, secure: true },
        '/socket.io': { target, changeOrigin: true, secure: true, ws: true }
      }
    }
  };
});

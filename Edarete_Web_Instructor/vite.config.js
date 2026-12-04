import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The app's files keep the phone project's .js names, and they contain JSX, so .js files
// under src/ are read as JSX. /api and /uploads go to the server named by API_TARGET
// (.env.local), so the page and the API share one origin in development.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = {
    target: env.API_TARGET || 'http://localhost:4000',
    changeOrigin: true, // a remote server picks the site by its Host header
  };
  // The Edarete server refuses browser origins it does not list. It accepts a request with
  // no Origin, which is what a proxied same-origin request is.
  if (env.VITE_BACKEND === 'edarete') {
    proxy.configure = (server) => {
      server.on('proxyReq', (request) => request.removeHeader('origin'));
    };
  }
  return {
    plugins: [react({ include: /\.(js|jsx)$/ })],
    esbuild: { loader: 'jsx', include: /src\/.*\.jsx?$/, exclude: [] },
    optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
    server: {
      port: 5180,
      proxy: { '/api': proxy, '/uploads': proxy },
    },
  };
});

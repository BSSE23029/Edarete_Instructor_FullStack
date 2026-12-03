import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The app's files keep the phone project's .js names, and they contain JSX, so .js files
// under src/ are read as JSX. /api and /uploads go to the Node server (Edarete_Node_Instructor),
// so the page and the API share one origin in development.
const API = process.env.API_TARGET || 'http://localhost:4000';

export default defineConfig({
  plugins: [react({ include: /\.(js|jsx)$/ })],
  esbuild: { loader: 'jsx', include: /src\/.*\.jsx?$/, exclude: [] },
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  server: {
    port: 5180,
    proxy: {
      '/api': API,
      '/uploads': API,
    },
  },
});

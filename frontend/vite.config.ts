import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config. The dev server runs on 5173; production build outputs to dist/
// (what Vercel serves). The API base URL is injected via VITE_API_URL at build.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});

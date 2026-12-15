import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Fail instead of silently switching port (the backend CORS setting expects 5173)
    strictPort: true,
  },
  build: {
    // MUI makes the bundle a bit larger than Vite's default 500 kB warning limit
    chunkSizeWarningLimit: 1000,
  },
});

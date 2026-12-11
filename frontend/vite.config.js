import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// /api zahtjevi se u razvoju prosljeduju na backend (port 4000)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:4000' },
  },
});

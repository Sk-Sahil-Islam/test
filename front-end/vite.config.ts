import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1', // Explicitly bind to IPv4 localhost
    port: 3001, // Changed to avoid conflicts
    open: true,
    strictPort: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})

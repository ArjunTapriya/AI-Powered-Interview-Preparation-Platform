import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Bundle only explicitly imported assets, never local screenshots or uploads.
  publicDir: false,
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  }
})

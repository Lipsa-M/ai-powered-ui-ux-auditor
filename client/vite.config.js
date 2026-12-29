import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    // Also reachable from other devices on the same Wi-Fi (npm run dev prints the address)
    host: true,
    // changeOrigin must stay false so screenshot links use the address the visitor opened
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: false },
      "/screenshots": { target: "http://localhost:5000", changeOrigin: false },
    },
  },
})

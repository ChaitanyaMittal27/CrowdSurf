import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    watch: {
      // Docker on Windows doesn't reliably forward filesystem change events
      // through the bind mount, so HMR silently misses edits without this.
      usePolling: true,
    },
  },
})

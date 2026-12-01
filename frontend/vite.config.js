import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Lab 8: the React app calls the Express API with relative URLs (/api/...).
// - `npm run dev`: Vite serves the app on :5173 and proxies /api to the API on :3000
//   (start it first with `npm run dev` at the repository root).
// - `npm run build`: the app is written to ../public. On Vercel, public/** is served
//   from the CDN next to the Express function, so /api stays on the same origin.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  },
  build: {
    outDir: '../public',
    emptyOutDir: true
  }
})

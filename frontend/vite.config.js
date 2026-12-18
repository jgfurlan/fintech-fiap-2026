import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // O CORS da API só aceita esta origem; em outra porta a tela cairia no modo offline.
  server: { port: 5173, strictPort: true },
})

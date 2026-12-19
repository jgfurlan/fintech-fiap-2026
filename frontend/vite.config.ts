import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // changeOrigin desligado mantém o Host do front: para a API o pedido é de mesma origem,
      // e o cookie de sessão, que é de mesma origem, vale nas chamadas.
      '/api': { target: process.env.API_TARGET ?? 'http://localhost:8080', changeOrigin: false },
    },
  },
})

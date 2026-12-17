import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Em desenvolvimento o Vite repassa as chamadas da API para o Spring Boot (porta 8080),
// assim o navegador fala só com uma origem e não há problema de CORS.
const backend = process.env.NEXUS_API || 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': backend,
      '/login': backend,
    },
  },
})

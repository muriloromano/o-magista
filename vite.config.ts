import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath, URL } from "node:url"

export default defineConfig({
  // Em desenvolvimento, a API da YouDraw passa por aqui: ela só aceita chamadas diretas dos domínios cadastrados no painel.
  server: { proxy: { "/youdraw": { target: "https://api.youdraw.com.br", changeOrigin: true, rewrite: (p) => p.replace(/^\/youdraw/, "") } } },
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})

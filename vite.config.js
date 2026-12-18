import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ============================================================================
// vite.config.js — CONFIGURAÇÃO DO VITE
// ----------------------------------------------------------------------------
// O Vite é a ferramenta que "empacota" (bundle) o nosso código React.
// Em desenvolvimento ele inicia um servidor local com recarregamento rápido;
// em produção ele gera a pasta `dist` com HTML, CSS e JS otimizados.
// ============================================================================

export default defineConfig({
  // O plugin oficial do React ensina o Vite a entender arquivos .jsx,
  // o Fast Refresh (atualiza a tela sem perder o estado) e o JSX.
  // CONCEITO: JSX é a "linguagem" que mistura HTML com JavaScript dentro do React.
  plugins: [react()],

  // Configuração do servidor de desenvolvimento (`npm run dev`).
  server: {
    port: 5173, // porta fixa = mais fácil de lembrar ao estudar
    open: true, // abre o navegador automaticamente ao iniciar
    // O localhost (Vite) não roda as funções /api da Vercel. Este proxy faz
    // /api/availability do localhost ler o MESMO banco de produção, então o
    // bloqueio por profissional aparece igual no teste local e no site real.
    // (Só vale em desenvolvimento; o build de produção ignora esta opção.)
    proxy: {
      '/api': {
        target: 'https://bok-kohl.vercel.app',
        changeOrigin: true,
      },
    },
  },
})

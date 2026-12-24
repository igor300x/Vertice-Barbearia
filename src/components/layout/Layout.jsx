// ============================================================================
// components/layout/Layout.jsx — MOLDURA DE TODAS AS PÁGINAS
// ----------------------------------------------------------------------------
// O React Router chama de "layout route" uma rota que envolve outras.
// Aqui ficam os elementos que aparecem em TODAS as páginas:
// cabeçalho, rodapé, chatbot e controles de rolagem.
// (Barra de progresso do topo removida a pedido do cliente.)
//
// <Outlet /> é o "espaço reservado" onde a página atual é renderizada.
// CONCEITO: composição de layouts (evita repetir Header/Footer em cada página).
// ============================================================================
import { Outlet } from 'react-router-dom'
import { Chatbot } from '../chatbot/Chatbot'
import { CookieConsent } from './CookieConsent'
import { Footer } from './Footer'
import { Header } from './Header'
import { ScrollToTop } from './ScrollToTop'

export function Layout() {
  return (
    <>
      {/* Permite pular o menu usando apenas o teclado. */}
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>

      <Header />

      {/* id="conteudo" é o alvo do link de acessibilidade acima. */}
      <main id="conteudo" className="site-main">
        <Outlet />
      </main>

      <Footer />
      <CookieConsent />
      <Chatbot />
      <ScrollToTop />
    </>
  )
}

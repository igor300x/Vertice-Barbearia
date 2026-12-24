// ============================================================================
// App.jsx — MAPA DE ROTAS DO SITE
// ----------------------------------------------------------------------------
// CONCEITO: React Router.
// Cada <Route> liga um endereço (URL) a um componente de página.
// A rota pai (element={<Layout />}) é um "layout": ela permanece montada
// enquanto as rotas filhas trocam dentro do <Outlet />.
//
// Repare que não existe <Route path="/" element={<HomePage />} /> solto:
// a Home é a rota "index", ou seja, a página padrão do layout.
// ============================================================================
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { BookingPage } from './pages/BookingPage'
import { CatalogPage } from './pages/CatalogPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { CookiesPage } from './pages/CookiesPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PrivacyPage } from './pages/PrivacyPage'

export default function App() {
  return (
    <Routes>
      {/* O Layout contém Header, Footer, Chatbot e o <Outlet />. */}
      <Route element={<Layout />}>
        {/* index = rota "/" */}
        <Route index element={<HomePage />} />

        {/* Páginas internas. Os caminhos não começam com "/" porque são
            relativos ao layout (o React Router resolve isso sozinho). */}
        <Route path="cortes" element={<CatalogPage />} />
        <Route path="agendamento" element={<BookingPage />} />
        <Route path="confirmacao" element={<ConfirmationPage />} />
        <Route path="politica-de-privacidade" element={<PrivacyPage />} />
        <Route path="politica-de-cookies" element={<CookiesPage />} />

        {/* "*" = qualquer endereço não encontrado (página 404). */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

// ============================================================================
// main.jsx — PONTO DE ENTRADA DA APLICAÇÃO REACT
// ----------------------------------------------------------------------------
// Este é o primeiro arquivo JavaScript executado. Ele faz três coisas:
// 1. importa os estilos globais (CSS);
// 2. encontra a <div id="root"> criada no index.html;
// 3. "monta" (renderiza) o React dentro dela.
//
// CONCEITOS:
// - createRoot: API do React 18+ que cria a raiz da aplicação;
// - StrictMode: modo de desenvolvimento que aponta erros e práticas ruins
//   (ele executa alguns efeitos duas vezes de propósito, só em desenvolvimento);
// - BrowserRouter: habilita a navegação por URL (React Router);
// - BookingProvider: disponibiliza o estado do agendamento para toda a árvore.
// ============================================================================
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { BookingProvider } from './context/BookingContext'

// ----------------------------------------------------------------------------
// CSS GLOBAL
// A ordem importa: primeiro as variáveis (tokens), depois a base, as animações,
// e por fim os estilos específicos de cada parte do site. Assim os estilos
// mais específicos podem sobrescrever os mais gerais.
// ----------------------------------------------------------------------------
import './styles/tokens.css'
import './styles/base.css'
import './styles/animations.css'
import './styles/layout.css'
import './styles/chatbot.css'
import './styles/home.css'
import './styles/catalog.css'
import './styles/booking.css'
import './styles/pages.css'
// Por último, o arquivo dos temas claro/escuro: ele precisa vir depois para
// poder ajustar componentes específicos dentro das seções brancas.
import './styles/theme.css'
// E por fim o tema futurístico: cores vivas, efeitos 3D e glassmorphism.
// Sobrescreve os tokens anteriores para transformar o visual do site.
import './styles/futuristic.css'

// getElementById encontra a <div id="root"> do index.html. É ali que o React
// vai "desenhar" a aplicação inteira — por isso o id precisa ser igual.
const rootElement = document.getElementById('root')

createRoot(rootElement).render(
  // O bloco abaixo parece HTML, mas é JSX: JavaScript que descreve a interface.
  <StrictMode>
    {/* BrowserRouter lê a URL do navegador e decide qual página mostrar. */}
    <BrowserRouter>
      {/* O Provider precisa envolver o App para que todas as páginas usem o
          mesmo "caderno" de agendamento (Context API). */}
      <BookingProvider>
        <App />
      </BookingProvider>
    </BrowserRouter>
  </StrictMode>,
)

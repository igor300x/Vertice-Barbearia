// ============================================================================
// components/layout/Header.jsx — CABEÇALHO FIXO E NAVEGAÇÃO
// ----------------------------------------------------------------------------
// CONCEITOS IMPORTANTES:
// - NavLink: como <Link>, mas sabe se a rota está ativa (ideal para menus);
// - useState: controla o menu mobile e o estilo "rolado" do cabeçalho;
// - useEffect: escuta o scroll e o teclado (Esc) e faz limpeza dos listeners;
// - useLocation: fecha o menu automaticamente ao trocar de página.
// ============================================================================
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { SITE, whatsappLink } from '../../data/site'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

// Itens do menu em um array: um único lugar para editar a navegação.
// `end: true` evita que "/" fique ativo em todas as rotas.
const NAV_ITEMS = [
  { label: 'Início', to: '/', end: true },
  { label: 'Cortes', to: '/cortes' },
  { label: 'Agendar', to: '/agendamento' },
  { label: 'Contato', to: '/#contato', hash: true },
]

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const location = useLocation()
  const headerRef = useRef(null)
  const isHome = location.pathname === '/'

  // Fecha o menu mobile sempre que a rota muda. Sem isso, ele ficaria aberto
  // sobre a nova página (um bug comum e fácil de esquecer).
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname, location.hash])

  // Na Home, o cabeçalho fica transparente enquanto o hero cobre toda a navbar.
  // Quando a borda inferior da imagem chega à base do cabeçalho (ele saindo da
  // imagem), volta ao vidro escuro. Nas demais páginas escurece após 16px.
  useEffect(() => {
    const updateHeader = () => {
      if (isHome) {
        const hero = document.querySelector('.hero')
        const headerHeight = headerRef.current?.offsetHeight ?? 80
        const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0
        // `heroBottom > headerHeight` = imagem ainda cobrindo a navbar inteira.
        setIsScrolled(heroBottom <= headerHeight)
        return
      }
      setIsScrolled(window.scrollY > 16)
    }

    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    window.addEventListener('resize', updateHeader)
    return () => {
      window.removeEventListener('scroll', updateHeader)
      window.removeEventListener('resize', updateHeader)
    }
  }, [isHome])

  // Permite fechar o menu com a tecla Esc (acessibilidade).
  useEffect(() => {
    if (!isMenuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  // O NavLink considera apenas o caminho (/), então "/#contato" e "/" ficariam
  // ativos ao mesmo tempo. Esta função ajusta o destaque usando também o hash.
  const isContactAnchor = location.pathname === '/' && location.hash === '#contato'
  const isHeaderTransparent = isHome && !isScrolled && !isMenuOpen

  function isItemActive(item, isActive) {
    if (item.hash) return isContactAnchor
    if (item.end && isContactAnchor) return false
    return isActive
  }

  // Mesma lógica para o aria-current (o que o leitor de tela anuncia).
  // `undefined` deixa o NavLink decidir sozinho; `false` remove o atributo.
  function itemAriaCurrent(item) {
    if (item.hash) return isContactAnchor ? 'page' : false
    if (item.end && isContactAnchor) return false
    return undefined
  }

  return (
    <header
      ref={headerRef}
      className={`site-header ${isHome ? 'site-header--home' : ''} ${
        isHeaderTransparent ? 'site-header--transparent' : ''
      } ${isScrolled ? 'site-header--scrolled' : ''}`}
    >
      <div className="container site-header__inner">
        {/* Marca: link para a Home. */}
        <Link to="/" className="brand" aria-label={`${SITE.name} — página inicial`}>
          <img
            src="/brand/logo-mark.svg"
            alt=""
            width="46"
            height="46"
            className="brand__mark"
            aria-hidden="true"
          />
          <span className="brand__text">
            <strong>{SITE.shortName.toUpperCase()}</strong>
            <small>Barbearia</small>
          </span>
        </Link>

        {/* Navegação desktop. `hidden` via CSS em telas pequenas. */}
        <nav
          className={`site-nav ${location.pathname === '/' ? 'site-nav--home' : ''}`}
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              aria-current={itemAriaCurrent(item)}
              className={({ isActive }) =>
                `site-nav__link ${isItemActive(item, isActive) ? 'is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          {/* Botão do menu mobile (só aparece em telas pequenas). */}
          <button
            type="button"
            className="menu-toggle"
            aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={isMenuOpen}
            aria-controls="menu-mobile"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <Icon name={isMenuOpen ? 'close' : 'menu'} size={24} />
          </button>
        </div>
      </div>

      {/* Drawer mobile. A classe `is-open` liga a animação no CSS. */}
      <div id="menu-mobile" className={`mobile-menu ${isMenuOpen ? 'is-open' : ''}`}>
        <nav aria-label="Navegação mobile" className="mobile-menu__nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              aria-current={itemAriaCurrent(item)}
              className={({ isActive }) =>
                `mobile-menu__link ${isItemActive(item, isActive) ? 'is-active' : ''}`
              }
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
              <Icon name="chevronRight" size={18} />
            </NavLink>
          ))}

          <Button to="/agendamento" icon="calendar" block className="mobile-menu__cta">
            Agendar horário
          </Button>

          <Button
            href={whatsappLink('Olá! Gostaria de saber mais sobre a Vértice.')}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            icon="whatsapp"
            block
            className="mobile-menu__whatsapp"
          >
            WhatsApp
          </Button>
        </nav>
      </div>
    </header>
  )
}

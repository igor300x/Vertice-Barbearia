// ============================================================================
// components/layout/Footer.jsx — RODAPÉ / CONTATO
// ----------------------------------------------------------------------------
// O rodapé tem id="contato", que é o destino do link "Contato" do menu.
// Design: 3 colunas - Marca/Contato | Endereço | Horários
// ============================================================================
import { Link } from 'react-router-dom'
import { SITE, whatsappLink } from '../../data/site'
import { Icon } from '../ui/Icon'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer id="contato" className="site-footer">
      <div className="container site-footer__grid">
        {/* Coluna 1: Marca e canais de contato */}
        <div className="site-footer__brand">
          <Link to="/" className="brand brand--footer">
            <img src="/brand/logo-mark.svg" alt="" width="42" height="42" className="brand__mark" />
            <span className="brand__text">
              <strong>{SITE.shortName.toUpperCase()}</strong>
              <small>Barbearia</small>
            </span>
          </Link>

          <div className="site-footer__social">
            <a
              href={whatsappLink('Olá! Gostaria de falar com a recepção da Vértice.')}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link social-link--whatsapp"
            >
              <Icon name="whatsapp" size={16} />
              <span>{SITE.phoneDisplay}</span>
            </a>

            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link"
            >
              <Icon name="instagram" size={16} />
              <span>{SITE.instagramHandle}</span>
            </a>
          </div>
        </div>

        {/* Coluna 2: Endereço */}
        <div className="site-footer__column site-footer__address-col">
          <h2 className="site-footer__title">Endereço</h2>

          <address className="site-footer__address">
            <div className="site-footer__address-line">
              <Icon name="mapPin" size={16} />
              <span>{SITE.address.street}</span>
            </div>
            <div className="site-footer__address-line">
              <span className="site-footer__address-district">{SITE.address.district}</span>
            </div>
            <div className="site-footer__address-line">
              <span>{SITE.address.city}</span>
            </div>
            <div className="site-footer__address-line site-footer__address-ref">
              <Icon name="mapPin" size={14} />
              <span>{SITE.address.reference}</span>
            </div>
          </address>
        </div>

        {/* Coluna 3: Horários */}
        <div className="site-footer__column site-footer__hours-col">
          <h2 className="site-footer__title">Horário de funcionamento</h2>

          <ul className="site-footer__hours">
            {SITE.hours.map((rule) => (
              <li key={rule.label}>
                <span>{rule.label}</span>
                <strong>{rule.time}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>© {currentYear} {SITE.name}. Todos os direitos reservados.</p>

        <div className="site-footer__bottom-links">
          <nav className="site-footer__legal" aria-label="Políticas do site">
            <Link to="/politica-de-privacidade">Política de Privacidade</Link>
            <Link to="/politica-de-cookies">Política de Cookies</Link>
          </nav>

          <a href="#topo" className="site-footer__top-link">
            Voltar ao topo <Icon name="arrowUpRight" size={14} />
          </a>
        </div>
      </div>
    </footer>
  )
}
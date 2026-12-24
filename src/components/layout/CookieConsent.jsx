// ============================================================================
// components/layout/CookieConsent.jsx — AVISO DE COOKIES
// ----------------------------------------------------------------------------
// O site não usa cookies de publicidade nem rastreamento; ainda assim,
// mostramos um aviso na primeira visita explicando o armazenamento essencial
// e linkando as políticas. Ao clicar em "Entendi", gravamos a escolha no
// localStorage para não repetir o aviso nas próximas páginas/visitas.
// ============================================================================
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

// Mesma chave documentada na Política de Cookies (data/legal.js).
const CONSENT_KEY = 'vertice:cookie-consent-v1'

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(CONSENT_KEY)) setIsVisible(true)
    } catch {
      // Armazenamento bloqueado (modo privado restrito): mostra o aviso mesmo
      // assim, sem conseguir lembrar a escolha.
      setIsVisible(true)
    }
  }, [])

  function handleAccept() {
    try {
      window.localStorage.setItem(CONSENT_KEY, 'aceito')
    } catch {
      // Se o navegador bloquear, apenas fechamos o aviso nesta visita.
    }
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <aside className="cookie-consent" role="region" aria-label="Aviso de cookies">
      <div className="cookie-consent__text">
        <strong className="cookie-consent__title">
          <Icon name="shield" size={16} />
          Privacidade e cookies
        </strong>
        <p>
          Usamos apenas armazenamento essencial para o agendamento funcionar, sem cookies de
          publicidade ou rastreamento. Saiba mais na{' '}
          <Link to="/politica-de-cookies">Política de Cookies</Link> e na{' '}
          <Link to="/politica-de-privacidade">Política de Privacidade</Link>.
        </p>
      </div>

      <Button size="sm" onClick={handleAccept}>
        Entendi
      </Button>
    </aside>
  )
}

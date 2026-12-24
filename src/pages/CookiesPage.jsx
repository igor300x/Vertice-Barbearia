// ============================================================================
// pages/CookiesPage.jsx — POLÍTICA DE COOKIES (/politica-de-cookies)
// ----------------------------------------------------------------------------
// A página apenas entrega o conteúdo da política ao componente LegalPage.
// ============================================================================
import { LegalPage } from './LegalPage'
import { COOKIES_POLICY } from '../data/legal'

export function CookiesPage() {
  return <LegalPage policy={COOKIES_POLICY} />
}

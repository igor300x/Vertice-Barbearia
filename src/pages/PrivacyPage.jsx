// ============================================================================
// pages/PrivacyPage.jsx — POLÍTICA DE PRIVACIDADE (/politica-de-privacidade)
// ----------------------------------------------------------------------------
// A página apenas entrega o conteúdo da política ao componente LegalPage.
// ============================================================================
import { LegalPage } from './LegalPage'
import { PRIVACY_POLICY } from '../data/legal'

export function PrivacyPage() {
  return <LegalPage policy={PRIVACY_POLICY} />
}

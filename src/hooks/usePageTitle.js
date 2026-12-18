// ============================================================================
// hooks/usePageTitle.js — TÍTULO DA ABA DO NAVEGADOR
// ----------------------------------------------------------------------------
// CONCEITO: um "hook" é uma função que começa com "use" e permite usar recursos
// do React (como useEffect) dentro dela. Criamos hooks quando uma lógica se
// repete em vários componentes.
// ============================================================================
import { useEffect } from 'react'
import { SITE } from '../data/site'

export function usePageTitle(title) {
  useEffect(() => {
    // Efeito colateral: alterar algo fora do React (o título do documento).
    document.title = title ? `${title} — ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`
  }, [title]) // executa de novo apenas quando o título muda
}

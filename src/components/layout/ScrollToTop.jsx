// ============================================================================
// components/layout/ScrollToTop.jsx — CONTROLA A POSIÇÃO DA PÁGINA
// ----------------------------------------------------------------------------
// Ao navegar entre páginas, o navegador poderia manter a rolagem anterior.
// Este componente "invisível" (retorna null) observa a URL e:
// - se houver #âncora, rola até a seção;
// - caso contrário, volta ao topo.
// CONCEITO: useLocation + useEffect com dependência de rota.
// ============================================================================
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      // Espera o navegador pintar a nova página antes de procurar o elemento.
      const target = document.getElementById(hash.replace('#', ''))

      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }

    // "instant" evita uma animação longa ao trocar de página.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null // componente sem interface visual
}

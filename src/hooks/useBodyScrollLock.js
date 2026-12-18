// ============================================================================
// hooks/useBodyScrollLock.js — TRAVA A ROLAGEM DO FUNDO
// ----------------------------------------------------------------------------
// Quando o menu mobile ou um modal está aberto, o conteúdo atrás não deve
// rolar. Este hook altera o <body> e, IMPORTANTE, desfaz a alteração quando o
// componente é fechado/desmontado (função de limpeza do useEffect).
// ============================================================================
import { useEffect } from 'react'

export function useBodyScrollLock(locked) {
  useEffect(() => {
    // Se não está travado, não faz nada e não precisa limpar.
    if (!locked) return undefined

    const { body, documentElement } = document

    // Guardamos os valores originais para restaurar depois.
    const previousOverflow = body.style.overflow
    const previousPaddingRight = body.style.paddingRight

    // Calcula a largura da barra de rolagem para evitar que o layout "pule"
    // quando ela desaparece.
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth

    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`
    }

    // Função de limpeza: o React a executa ao desmontar ou antes de rodar
    // o efeito novamente. Sem isso, a página ficaria travada para sempre.
    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPaddingRight
    }
  }, [locked])
}

// ============================================================================
// hooks/useRotatingText.js — PALAVRAS QUE SE ALTERNAM
// ----------------------------------------------------------------------------
// Retorna a palavra atual e a troca a cada `interval` milissegundos.
// O setInterval é criado dentro do useEffect e limpo no retorno. Isso evita
// "vazamentos de memória" e timers rodando em componentes já removidos.
// ============================================================================
import { useEffect, useState } from 'react'

export function useRotatingText(words, interval = 2600) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timerId = setInterval(() => {
      // A função recebe o valor anterior e devolve o próximo.
      // O operador % faz a contagem voltar ao início.
      setIndex((current) => (current + 1) % words.length)
    }, interval)

    return () => clearInterval(timerId)
  }, [words, interval])

  return words[index]
}

// ============================================================================
// components/ui/SplitLetters.jsx — LETRAS DO TÍTULO APARECENDO UMA A UMA
// ----------------------------------------------------------------------------
// Divide o texto do título em letras (<span> por letra) e, quando o título
// entra na tela, cada letra sobe com um pequeno atraso em cascata
// (a classe --i é o "número da letra" lido pelo CSS em animations.css).
//
// CONCEITOS:
// - useRef + useState + useEffect com IntersectionObserver (igual ao Reveal);
// - acessibilidade: o texto completo vai num bloco .sr-only (só leitor de
//   tela) e as letras visuais ficam aria-hidden, para não ler "P-r-e-c...".
// ============================================================================
import { useEffect, useRef, useState } from 'react'

export function SplitLetters({ text, className = '' }) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setIsVisible(true)
        observer.disconnect()
      },
      { threshold: 0.2 },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Agrupamos por palavra: cada palavra fica inteira numa linha só
  // (nowrap), senão o título quebraria no meio de "milimétrica" etc.
  // Entre as palavras entra um <span> de espaço próprio — texto comum
  // dentro de inline-block seria colapsado e juntaria as palavras.
  const words = text.split(' ')
  let offset = 0
  const parts = []

  words.forEach((word, wordIndex) => {
    const letters = [...word].map((letter, letterIndex) => (
      <span
        key={letterIndex}
        className="split-letters__letter"
        style={{ '--i': offset + letterIndex }}
      >
        {letter}
      </span>
    ))
    offset += word.length + 1

    parts.push(
      <span key={`w${wordIndex}`} className="split-letters__word">
        {letters}
      </span>,
    )
    if (wordIndex < words.length - 1) {
      parts.push(
        <span key={`s${wordIndex}`} className="split-letters__space" aria-hidden="true">
          {'\u00A0'}
        </span>,
      )
    }
  })

  return (
    <span
      ref={ref}
      className={`split-letters ${isVisible ? 'split-letters--visible' : ''} ${className}`.trim()}
    >
      {/* Texto completo para leitores de tela. */}
      <span className="sr-only">{text}</span>

      {/* Letras visuais, uma por <span>, agrupadas por palavra. */}
      <span aria-hidden="true">{parts}</span>
    </span>
  )
}

// ============================================================================
// components/ui/Reveal.jsx — APARECE SUAVEMENTE AO ROLAR A PÁGINA
// ----------------------------------------------------------------------------
// CONCEITOS:
// - useRef: aponta para o elemento real do DOM;
// - useState: guarda "já apareceu?";
// - useEffect: cria um IntersectionObserver e o remove ao desmontar;
// - props: `delay` permite efeito em cascata, `as` muda a tag HTML.
// ============================================================================
import { useEffect, useRef, useState } from 'react'

export function Reveal({
  as: Tag = 'div', // permite renderizar <section>, <li>, etc.
  delay = 0,
  className = '',
  style,
  children,
  ...rest
}) {
  const elementRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return undefined

    // Quem prefere menos movimento vê tudo imediatamente.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setIsVisible(true) // estado -> React re-renderiza com a classe visível
        observer.disconnect() // anima apenas uma vez
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={elementRef}
      className={`reveal ${isVisible ? 'reveal--visible' : ''} ${className}`.trim()}
      // Variável CSS lida pela animação para criar o atraso.
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

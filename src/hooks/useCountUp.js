// ============================================================================
// hooks/useCountUp.js — NÚMEROS QUE "CONTAM" AO APARECER NA TELA
// ----------------------------------------------------------------------------
// Usa três recursos:
// - useRef: guarda uma referência ao elemento HTML sem causar re-render;
// - IntersectionObserver: avisa quando o elemento entra na área visível;
// - requestAnimationFrame: anima de forma suave, sincronizada com a tela.
// ============================================================================
import { useEffect, useRef, useState } from 'react'

export function useCountUp(target, duration = 1600) {
  const [value, setValue] = useState(0)
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return undefined

    // Acessibilidade: sem animação para quem prefere menos movimento.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      setValue(target)
      return undefined
    }

    let animationFrame = 0

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Só começa quando pelo menos 40% do elemento está visível.
        if (!entry.isIntersecting) return

        // Desconecta para a animação rodar apenas uma vez.
        observer.disconnect()

        const startTime = performance.now()

        const tick = (now) => {
          const progress = Math.min((now - startTime) / duration, 1)

          // Easing "easeOutCubic": começa rápido e desacelera no final.
          const eased = 1 - (1 - progress) ** 3
          setValue(target * eased)

          if (progress < 1) {
            animationFrame = requestAnimationFrame(tick)
          }
        }

        animationFrame = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )

    observer.observe(element)

    // Limpeza: cancela observação e animação se o componente sair da tela.
    return () => {
      observer.disconnect()
      cancelAnimationFrame(animationFrame)
    }
  }, [target, duration])

  return { value, elementRef }
}

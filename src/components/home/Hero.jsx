// ============================================================================
// components/home/Hero.jsx — A PRIMEIRA IMPRESSÃO
// ----------------------------------------------------------------------------
// Esta é a seção mais "futurista" do site. Tudo é feito com CSS (auroras,
// grade em perspectiva, linha de scanner) e pequenas animações.
//
// CONCEITOS DE REACT AQUI:
// - useClock: relógio que atualiza sozinho para mostrar se estamos abertos;
// - useRotatingText: troca uma palavra do título a cada poucos segundos;
// - useRotatingText recebe um array CONSTANTE fora do componente para não
//   reiniciar o timer a cada renderização;
// - <Reveal>: anima a entrada dos blocos (IntersectionObserver);
// - <video> com autoplay: o filme do salão toca sozinho uma vez como fundo
//   da Home (sem som), do salão vazio ao mobiliado, e para no último quadro.
// - Alternância a cada visita: a cada carregamento (F5 ou sair e voltar),
//   o fundo do hero troca entre o vídeo e a foto do salão (localStorage).
// - No celular (até 760px) a foto NUNCA aparece: o fundo é sempre o vídeo
//   e a foto nem é carregada/download no aparelho.
// ============================================================================
import { useEffect, useState } from 'react'
import { useClock } from '../../hooks/useClock'
import { useRotatingText } from '../../hooks/useRotatingText'
import { getOpenStatus } from '../../utils/openingHours'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { SplitLetters } from '../ui/SplitLetters'

// Array fora do componente: a referência nunca muda entre renderizações.
// Se ele fosse criado dentro, o useEffect do hook reiniciaria o intervalo.
const HERO_WORDS = ['assinatura', 'presença', 'identidade']

// ----------------------------------------------------------------------------
// Alternância do fundo a CADA carregamento da página:
//   carregamento 1 -> vídeo | 2 -> foto | 3 -> vídeo | 4 -> foto ...
// O número de visitas fica no localStorage (sobrevive ao fechar o site).
// A flag do módulo evita contar duas vezes no StrictMode (dev), que monta
// o componente duas vezes no mesmo carregamento.
// ----------------------------------------------------------------------------
const HERO_VARIANT_KEY = 'vertice:hero-variant-count'
let heroVariantCounted = false

function readHeroVariant() {
  try {
    const count = Number.parseInt(window.localStorage.getItem(HERO_VARIANT_KEY), 10)
    return Number.isFinite(count) && count % 2 === 1 ? 'image' : 'video'
  } catch {
    return 'video'
  }
}

// Celular (até 760px): a foto do salão é proibida — sempre vídeo, e a
// imagem salon-wide.jpg nem entra no DOM, então nada dela é baixado.
const MOBILE_HERO_QUERY = '(max-width: 760px)'

function readIsMobileHero() {
  return window.matchMedia(MOBILE_HERO_QUERY).matches
}

export function Hero() {
  const now = useClock(20000) // atualiza a cada 20 segundos
  const word = useRotatingText(HERO_WORDS, 2800)
  const openStatus = getOpenStatus(now)

  // Qual fundo mostrar NESTA visita (decidido na leitura do contador).
  const [heroVariant] = useState(readHeroVariant)

  // Celular ou não, atualizado se a largura mudar (girar/redimensionar).
  const [isMobileHero, setIsMobileHero] = useState(readIsMobileHero)

  useEffect(() => {
    const media = window.matchMedia(MOBILE_HERO_QUERY)
    const handleChange = (event) => setIsMobileHero(event.matches)

    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  // Conta esta visita para a PRÓXIMA troca — uma vez por carregamento.
  useEffect(() => {
    if (heroVariantCounted) return
    heroVariantCounted = true
    try {
      const count = Number.parseInt(window.localStorage.getItem(HERO_VARIANT_KEY), 10) || 0
      window.localStorage.setItem(HERO_VARIANT_KEY, String(count + 1))
    } catch {
      // localStorage indisponível (aba anônima etc.): fica sempre no vídeo.
    }
  }, [])

  return (
    <section className="hero" id="topo">
      {/* ------------------------------------------------------------------
          Camada decorativa do fundo. aria-hidden impede que leitores de tela
          tentem descrever elementos puramente visuais.
      ------------------------------------------------------------------ */}
      <div className="hero__bg" aria-hidden="true">
        {/* Fundo alternado a cada visita, exceto no celular:
            - computador/tablet: vídeo <-> foto do salão, a cada visita;
            - celular (até 760px): SEMPRE o vídeo — a foto não é renderizada
              nem baixada, mesmo ao atualizar a tela (F5). */}
        {heroVariant === 'image' && !isMobileHero ? (
          <img className="hero__photo hero__video" src="/images/salon-wide.jpg" alt="" />
        ) : (
          <video
            className="hero__photo hero__video"
            src="/video/salon-home.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
          />
        )}
        {/* Véu em degradê: mantém o azul-marinho da identidade atrás das
            palavras (como no design do Stitch) e revela a foto à direita. */}
        <span className="hero__scrim" />

        <span className="hero__aurora hero__aurora--gold" />
        <span className="hero__aurora hero__aurora--blue" />
        <span className="hero__grid" />
        <span className="hero__spotlight" />
        <span className="hero__noise" />
      </div>

      <div className="container hero__inner">
        {/* ---------------------------- TEXTO ---------------------------- */}
        <div className="hero__content">
          <Reveal className="hero__badges" delay={80}>
            <span className="badge badge--gold">
              <span className={openStatus.isOpen ? 'live-dot' : 'hero__dot'} />
              {openStatus.label}
            </span>
            <span className="badge">
              <Icon name="mapPin" size={13} />
              Belvedere · BH
            </span>
          </Reveal>

          <Reveal as="h1" className="hero__title" delay={160}>
            {/* Letras aparecem uma a uma, em cascata (SplitLetters). */}
            <SplitLetters text="Precisão milimétrica para a sua" />{' '}
            {/* key força o React a recriar o elemento, reiniciando a animação
                de entrada a cada palavra nova. */}
            <span className="hero__word text-gradient" key={word}>
              {word}
            </span>
            <span className="hero__title-dot">.</span>
          </Reveal>

          <Reveal className="hero__actions" delay={320}>
            <Button to="/agendamento" icon="calendar" size="lg">
              Agendar meu horário
            </Button>
            <Button to="/cortes" variant="secondary" size="lg" iconRight="arrowRight">
              Explorar cortes
            </Button>
          </Reveal>

          <Reveal className="hero__meta" delay={400}>
            <div className="hero__meta-item">
              <Icon name="star" size={15} />
              <span>
                <strong>4,9</strong> · 380 avaliações
              </span>
            </div>
            <span className="hero__meta-divider" aria-hidden="true" />
            <div className="hero__meta-item">
              <Icon name="award" size={15} />
              <span>
                <strong>12 anos</strong> de tradição
              </span>
            </div>
          </Reveal>

        </div>

      </div>

      {/* Indicador de rolagem: convida a pessoa a continuar. */}
      <a href="#servicos-destaque" className="hero__scroll" aria-label="Rolar para os serviços">
        <span className="hero__scroll-line" aria-hidden="true" />
        Deslize para explorar
      </a>

    </section>
  )
}

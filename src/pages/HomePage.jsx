// ============================================================================
// pages/HomePage.jsx — MONTAGEM DA PÁGINA INICIAL
// ----------------------------------------------------------------------------
// Repare como a página é fácil de ler: cada seção é um componente com nome
// claro. Se algo quebrar, sabemos exatamente onde procurar.
//
// CONCEITO: composição. A Home não tem lógica própria; ela apenas organiza
// peças menores. Isso é Clean Code aplicado a componentes.
// (Seção de depoimentos removida para página mais enxuta.)
// ============================================================================
import { AboutSection } from '../components/home/AboutSection'
import { FinalCta } from '../components/home/FinalCta'
import { Hero } from '../components/home/Hero'
import { HowItWorks } from '../components/home/HowItWorks'
import { Marquee } from '../components/home/Marquee'
import { ServicesPreview } from '../components/home/ServicesPreview'
import { StatsBand } from '../components/home/StatsBand'
import { usePageTitle } from '../hooks/usePageTitle'

export function HomePage() {
  // Hook personalizado: muda o título da aba do navegador.
  // Sem título, ele usa o nome + slogan padrão do site.
  usePageTitle()

  return (
    <div className="home-page">
      <Hero />
      <Marquee />
      <StatsBand />
      <ServicesPreview />
      <HowItWorks />
      <AboutSection />
      <FinalCta />
    </div>
  )
}

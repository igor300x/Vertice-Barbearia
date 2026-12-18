// ============================================================================
// pages/CatalogPage.jsx — CATÁLOGO COM FILTROS
// ----------------------------------------------------------------------------
// O usuário escolhe uma categoria e a lista é recalculada.
// CONCEITOS:
// - useState: guarda a categoria ativa e o serviço aberto no modal;
// - useMemo: evita refiltrar a lista quando nada relevante mudou;
// - .filter(): cria um novo array apenas com os itens que passam no teste.
// ============================================================================
import { useMemo, useState } from 'react'
import { ServiceCard } from '../components/catalog/ServiceCard'
import { ServiceModal } from '../components/catalog/ServiceModal'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { Reveal } from '../components/ui/Reveal'
import { SERVICE_CATEGORIES, SERVICES } from '../data/services'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatCurrency } from '../utils/format'
import { whatsappLink } from '../data/site'

export function CatalogPage() {
  // Título da aba do navegador.
  usePageTitle('Catálogo de cortes')

  const [activeCategory, setActiveCategory] = useState('todos')
  const [selectedService, setSelectedService] = useState(null)

  // useMemo só recalcula quando `activeCategory` muda. Em qualquer outra
  // renderização (ex.: abrir o modal), o React reutiliza o resultado.
  const filteredServices = useMemo(() => {
    if (activeCategory === 'todos') return SERVICES
    return SERVICES.filter((service) => service.category === activeCategory)
  }, [activeCategory])

  // Menor preço do catálogo, calculado uma única vez.
  const lowestPrice = useMemo(
    () => Math.min(...SERVICES.map((service) => service.price)),
    [],
  )

  return (
    <div className="page-enter theme-light">
      {/* ------------------------------ HERO ------------------------------ */}
      <section className="page-hero catalog-hero">
        <span className="page-hero__glow" aria-hidden="true" />

        <div className="container page-hero__inner">
          <Reveal className="catalog-hero__content">
            <span className="eyebrow">Catálogo Vértice</span>
            <h1>
              O corte certo,
              <span className="text-gradient"> sem adivinhação.</span>
            </h1>
            <p className="lead">
              Oito serviços, do clássico na tesoura ao platinado completo. Todos com consultoria
              de visagismo, lavagem e acabamento na navalha.
            </p>

            <div className="catalog-hero__stats">
              <span className="badge">
                <Icon name="scissors" size={14} /> 8 serviços
              </span>
              <span className="badge">
                <Icon name="clock" size={14} /> 20 a 120 min
              </span>
              <span className="badge badge--gold">
                <Icon name="award" size={14} /> a partir de {formatCurrency(lowestPrice)}
              </span>
            </div>
          </Reveal>

          <Reveal className="catalog-hero__aside" delay={120}>
            <div className="catalog-hero__card panel">
              <span className="catalog-hero__card-icon">
                <Icon name="sparkles" size={22} />
              </span>
              <h2>Não sabe qual escolher?</h2>
              <p>
                Agende uma conversa de visagismo de 10 minutos. Avaliamos formato do rosto,
                rotina e estilo de vida antes de encostar a tesoura.
              </p>
              <Button
                href={whatsappLink('Olá! Queria ajuda para escolher o corte ideal.')}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                icon="whatsapp"
                size="sm"
              >
                Falar com um barbeiro
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------- FILTROS ---------------------------- */}
      <section className="section section--flush-top catalog">
        <div className="container">
          <div className="catalog__toolbar">
            <div className="catalog__filters" role="group" aria-label="Filtrar por categoria">
              {SERVICE_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className="chip"
                  // aria-pressed informa o estado do botão para tecnologias assistivas.
                  aria-pressed={activeCategory === category.id}
                  onClick={() => setActiveCategory(category.id)}
                >
                  {category.label}
                </button>
              ))}
            </div>

            {/* aria-live anuncia a mudança na contagem para leitores de tela. */}
            <p className="catalog__count" aria-live="polite">
              {filteredServices.length}{' '}
              {filteredServices.length === 1 ? 'serviço' : 'serviços'}
            </p>
          </div>

          <div className="catalog__grid">
            {filteredServices.map((service, index) => (
              <Reveal key={service.id} delay={index * 70}>
                <ServiceCard service={service} onDetails={setSelectedService} />
              </Reveal>
            ))}
          </div>

          <Reveal className="catalog__note panel">
            <div>
              <span className="eyebrow">Combos inteligentes</span>
              <h2>Vale mais a pena combinar?</h2>
              <p>
                O Combo Corte + Barba sai por {formatCurrency(190)} e inclui o ritual completo de
                toalha quente. Dura 75 minutos e é o serviço mais pedido da casa.
              </p>
            </div>
            <div className="catalog__note-actions">
              <Button to="/agendamento?servico=combo" icon="calendar">
                Agendar combo
              </Button>
              <Button to="/agendamento" variant="secondary" iconRight="arrowRight">
                Ver agenda
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Modal: só aparece quando selectedService tem valor. */}
      <ServiceModal service={selectedService} onClose={() => setSelectedService(null)} />
    </div>
  )
}

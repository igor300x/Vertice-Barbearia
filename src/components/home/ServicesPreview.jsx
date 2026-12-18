// ============================================================================
// components/home/ServicesPreview.jsx — VITRINE DO MENU
// ----------------------------------------------------------------------------
// Mostramos apenas 4 serviços na Home. O catálogo completo fica em /cortes,
// o que mantém a página inicial leve e direciona a pessoa para a conversão.
//
// CONCEITO: renderização de lista com `.map()` e `key` estável (o `id`).
// ============================================================================
import { Link } from 'react-router-dom'
import { SERVICES } from '../../data/services'
import { formatCurrency, formatDuration } from '../../utils/format'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

// IDs dos serviços em destaque. Alterar esta lista muda a vitrine inteira.
const FEATURED_IDS = ['classico', 'fade', 'combo', 'barba']

export function ServicesPreview() {
  const featured = FEATURED_IDS.map((id) => SERVICES.find((service) => service.id === id)).filter(
    Boolean,
  )

  return (
    <section className="section section--low theme-light" id="servicos-destaque">
      <div className="container">
        <div className="section__head">
          <Reveal>
            <SectionHeading
              eyebrow="O menu"
              title="Serviços que assinam o seu estilo"
              description="Cada corte começa com uma conversa de visagismo e termina com acabamento na navalha. Sem pressa, sem atalhos."
            />
          </Reveal>

          <Reveal delay={120}>
            <Link to="/cortes" className="link-arrow">
              Ver catálogo completo
              <Icon name="arrowRight" size={17} />
            </Link>
          </Reveal>
        </div>

        <div className="signature-grid">
          {featured.map((service, index) => (
            <Reveal key={service.id} delay={index * 90}>
              <Link to="/cortes" className="signature-card theme-dark">
                <img
                  src={service.image}
                  alt={`Serviço ${service.name}`}
                  loading="lazy"
                  className="signature-card__image"
                />

                {/* Sobreposição escura para o texto ficar legível sobre a foto. */}
                <span className="signature-card__shade" aria-hidden="true" />

                <span className="signature-card__index" aria-hidden="true">
                  0{index + 1}
                </span>

                {service.popular && <span className="signature-card__tag">Mais pedido</span>}

                <div className="signature-card__body">
                  <span className="signature-card__category">{service.category}</span>
                  <h3 className="signature-card__title">{service.name}</h3>

                  <div className="signature-card__meta">
                    <span>
                      <Icon name="clock" size={14} /> {formatDuration(service.duration)}
                    </span>
                    <strong>{formatCurrency(service.price)}</strong>
                  </div>

                  <span className="signature-card__cta">
                    Conhecer
                    <Icon name="arrowUpRight" size={16} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal className="signature-note" delay={160}>
          <Icon name="sparkles" size={16} />
          <p>
            Todos os serviços incluem consultoria de visagismo, lavagem e finalização.
            <Link to="/agendamento"> Escolha um horário</Link> e pague apenas no local.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

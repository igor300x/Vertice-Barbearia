// ============================================================================
// components/home/AboutSection.jsx — A CASA, OS VALORES E A ATMOSFERA
// ----------------------------------------------------------------------------
// Usa duas imagens locais e uma colagem em CSS. Os diferenciais vêm de
// SITE.values, então o mesmo conteúdo pode ser reaproveitado na página Sobre.
// ============================================================================
import { Link } from 'react-router-dom'
import { SITE } from '../../data/site'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

export function AboutSection() {
  return (
    <section className="section about-preview theme-light" id="a-casa">
      <div className="container about-preview__grid">
        {/* --------------------- Colagem de imagens --------------------- */}
        <Reveal className="about-preview__media">
          <div className="about-preview__photo about-preview__photo--main">
            <img
              src="/images/salon-reception.jpg"
              alt="Recepção da Vértice com balcão de mármore preto, sofás de couro e iluminação circular"
              loading="lazy"
            />
          </div>

          <div className="about-preview__photo about-preview__photo--small">
            <img
              src="/images/salon-lounge.jpg"
              alt="Lounge da Vértice com sofás de couro, mesa de centro e cadeiras de barbeiro ao fundo"
              loading="lazy"
            />
          </div>

          <div className="about-preview__floating">
            <Icon name="coffee" size={18} />
            <div>
              <strong>Café especial incluso</strong>
              <small>Grãos torrados toda semana</small>
            </div>
          </div>
        </Reveal>

        {/* ------------------------- Texto ------------------------------ */}
        <div className="about-preview__content">
          <Reveal>
            <SectionHeading
              eyebrow="A casa"
              title="Tradição de barbearia, operação de relógio suíço."
              description="Um espaço pensado para homens que valorizam tempo: ambiente discreto, agenda pontual e profissionais que tratam cada corte como uma assinatura."
            />
          </Reveal>

          <div className="about-preview__values">
            {SITE.values.map((value, index) => (
              <Reveal key={value.title} className="value-item" delay={index * 80}>
                <span className="value-item__icon">
                  <Icon name={value.icon} size={19} />
                </span>
                <div>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="about-preview__actions" delay={160}>
            <Button to="/agendamento" variant="secondary" icon="calendar" iconRight="arrowRight">
              Agendar uma visita
            </Button>
            <Link to="/cortes" className="link-arrow">
              Ver serviços
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

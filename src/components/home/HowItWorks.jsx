// ============================================================================
// components/home/HowItWorks.jsx — "COMO FUNCIONA" EM 3 PASSOS
// ----------------------------------------------------------------------------
// Os dados vêm de src/data/steps.js. O componente apenas decide a aparência.
// CONCEITO: separação entre dados (o quê) e apresentação (como aparece).
// ============================================================================
import { HOW_IT_WORKS } from '../../data/steps'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

export function HowItWorks() {
  return (
    <section className="section how" id="como-funciona">
      <div className="container">
        <Reveal>
          <SectionHeading
            center
            eyebrow="Do desejo à cadeira"
            title="Três passos. Menos de um minuto."
            description="Sem cadastro, sem aplicativo e sem espera. O agendamento acontece direto no seu navegador."
          />
        </Reveal>

        <div className="how__grid">
          {HOW_IT_WORKS.map((step, index) => (
            <Reveal key={step.id} delay={index * 110} className="how__card-wrap">
              <article className="how__card">
                <span className="how__number" aria-hidden="true">
                  {step.number}
                </span>

                <span className="how__icon">
                  <Icon name={step.icon} size={24} />
                </span>

                <h3>{step.title}</h3>
                <p>{step.text}</p>

                {/* A linha conectora aparece entre os cartões (via CSS). */}
                {index < HOW_IT_WORKS.length - 1 && (
                  <span className="how__connector" aria-hidden="true" />
                )}
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="how__actions" delay={200}>
          <Button to="/agendamento" icon="calendar">
            Começar agora
          </Button>
          <span className="how__hint">
            <Icon name="shield" size={15} />
            Reserva gratuita · confirmação no WhatsApp
          </span>
        </Reveal>
      </div>
    </section>
  )
}

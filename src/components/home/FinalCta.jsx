// ============================================================================
// components/home/FinalCta.jsx — ÚLTIMA CHAMADA PARA A AÇÃO
// ----------------------------------------------------------------------------
// Reaproveitado na Home e na página Sobre. Um bom CTA final resume a promessa
// e oferece dois caminhos: agendar agora ou tirar dúvidas no WhatsApp.
// ============================================================================
import { SITE, whatsappLink } from '../../data/site'
import { useClock } from '../../hooks/useClock'
import { WEEKDAY_SHORT, fromISODate, todayISO, toISODate } from '../../utils/date'
import { getNextFreeSlot } from '../../utils/schedule'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { SplitLetters } from '../ui/SplitLetters'

export function FinalCta() {
  // Relógio de 1 em 1 minuto: o cartão recalcula o próximo horário livre
  // (mesma simulação do Agendamento) e mostra o horário da atualização.
  const now = useClock(60000)
  const nextSlot = getNextFreeSlot(now)
  const slotLabel = formatNextSlotLabel(nextSlot, now)
  const updatedLabel = `Atualizado às ${String(now.getHours()).padStart(2, '0')}h${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <section className="section final-cta theme-light">
      <div className="container">
        <Reveal className="final-cta__panel panel panel--lit theme-dark">
          {/* Enfeites de fundo (grade e brilho). */}
          <span className="final-cta__glow" aria-hidden="true" />
          <span className="final-cta__grid" aria-hidden="true" />

          <div className="final-cta__content">
            <span className="badge badge--gold">
              <span className="live-dot" /> Agenda aberta para hoje
            </span>

            <h2>
              <SplitLetters text="Sua assinatura começa com" />{' '}
              <span className="text-gradient">
                <SplitLetters text="um horário." />
              </span>
            </h2>

            <p className="lead">
              Escolha o serviço, o dia e o profissional. Em menos de um minuto seu horário
              está reservado — e o café já fica separado.
            </p>

            <div className="final-cta__actions">
              <Button to="/agendamento" icon="calendar" size="lg">
                Agendar agora
              </Button>
              <Button
                href={whatsappLink('Olá! Gostaria de tirar uma dúvida antes de agendar.')}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
                icon="whatsapp"
                size="lg"
              >
                Falar no WhatsApp
              </Button>
            </div>

            <div className="final-cta__foot">
              <span>
                <Icon name="mapPin" size={15} /> {SITE.address.street}
              </span>
              <span>
                <Icon name="clock" size={15} /> Seg–Sex 09h–21h · Sáb 09h–19h
              </span>
              <span>
                <Icon name="phone" size={15} /> {SITE.phoneDisplay}
              </span>
            </div>
          </div>

          {/* Cartão lateral com "próximo horário" — reforça a urgência. */}
          <div className="final-cta__aside">
            <div className="final-cta__slot">
              <span className="final-cta__slot-label">Próximo horário livre</span>
              <strong>{slotLabel}</strong>
              <span className="final-cta__slot-note">
                <span className="live-dot" /> {updatedLabel}
              </span>
            </div>

            <ul className="final-cta__list">
              <li>
                <Icon name="check" size={14} /> Sem taxa de reserva
              </li>
              <li>
                <Icon name="check" size={14} /> Cancelamento gratuito até 2h antes
              </li>
              <li>
                <Icon name="check" size={14} /> Confirmação por WhatsApp
              </li>
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// "Hoje · 16h30", "Amanhã · 09h00" ou "qui 18/12 · 09h00" — conforme o dia
// em que cai o próximo horário livre calculado pela simulação.
function formatNextSlotLabel(nextSlot, now) {
  if (!nextSlot) return 'Agenda cheia no momento'

  const timeLabel = nextSlot.time.replace(':', 'h')
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)

  if (nextSlot.isoDate === todayISO()) return `Hoje · ${timeLabel}`
  if (nextSlot.isoDate === toISODate(tomorrow)) return `Amanhã · ${timeLabel}`

  const date = fromISODate(nextSlot.isoDate)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${WEEKDAY_SHORT[date.getDay()]} ${day}/${month} · ${timeLabel}`
}

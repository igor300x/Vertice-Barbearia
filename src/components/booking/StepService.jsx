// ============================================================================
// components/booking/StepService.jsx — ETAPA 1: ESCOLHER SERVIÇOS
// ----------------------------------------------------------------------------
// Permite escolher MAIS DE UM serviço (ex.: corte + barba).
// Cada cartão é um <button> com aria-pressed, o que comunica o estado
// selecionado para leitores de tela — melhor que uma <div> clicável.
//
// CONCEITO: o estado NÃO fica aqui. Ele vive no BookingContext; este componente
// apenas lê (useBooking) e dispara ações (toggleService).
// ============================================================================
import { useBooking } from '../../context/BookingContext'
import { SERVICES } from '../../data/services'
import { formatCurrency, formatDuration } from '../../utils/format'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'

export function StepService() {
  const { serviceIds, toggleService } = useBooking()

  return (
    <div className="step">
      <header className="step__head">
        <h2>Qual serviço você quer hoje?</h2>
        <p>Você pode combinar mais de um. O valor e a duração são somados automaticamente.</p>
      </header>

      <div className="step-service__grid">
        {SERVICES.map((service, index) => {
          const isSelected = serviceIds.includes(service.id)

          return (
            <Reveal key={service.id} delay={index * 45}>
              <button
                type="button"
                className={`service-option ${isSelected ? 'is-selected' : ''}`.trim()}
                aria-pressed={isSelected}
                onClick={() => toggleService(service.id)}
              >
                <span className="service-option__check" aria-hidden="true">
                  {isSelected && <Icon name="check" size={14} />}
                </span>

                <span className="service-option__info">
                  <span className="service-option__top">
                    <strong>{service.name}</strong>
                    {service.popular && <span className="service-option__tag">Popular</span>}
                  </span>

                  <span className="service-option__short">{service.short}</span>

                  <span className="service-option__meta">
                    <span>
                      <Icon name="clock" size={13} /> {formatDuration(service.duration)}
                    </span>
                    <strong>{formatCurrency(service.price)}</strong>
                  </span>
                </span>
              </button>
            </Reveal>
          )
        })}
      </div>

      <p className="step__note">
        <Icon name="shield" size={15} />
        Pagamento apenas no local, após o atendimento. Sem taxa de reserva.
      </p>
    </div>
  )
}

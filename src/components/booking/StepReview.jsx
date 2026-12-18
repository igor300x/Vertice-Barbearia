// ============================================================================
// components/booking/StepReview.jsx — ETAPA 5: CONFERIR TUDO
// ----------------------------------------------------------------------------
// Um bom resumo evita erros no atendimento. Mostramos serviços, data, horário,
// contato e observações, com botões "Editar" que voltam para a etapa certa.
//
// CONCEITO: dados derivados. O total não fica duplicado no estado — ele é
// calculado pelo Context a partir dos serviços escolhidos.
// ============================================================================
import { useBooking } from '../../context/BookingContext'
import { formatDateWithWeekday } from '../../utils/date'
import { formatCurrency, formatDuration, joinWithAnd } from '../../utils/format'
import { Icon } from '../ui/Icon'

export function StepReview() {
  const {
    selectedServices,
    totalPrice,
    totalDuration,
    date,
    time,
    customer,
    goToStep,
    serviceIds,
  } = useBooking()

  // Proteção: se alguém chegar aqui sem dados (ex.: estado antigo no navegador),
  // mostramos um aviso em vez de quebrar a tela.
  const isIncomplete = serviceIds.length === 0 || !date || !time || !customer.name

  if (isIncomplete) {
    return (
      <div className="step">
        <div className="step-empty panel">
          <span className="step-empty__icon">
            <Icon name="sparkles" size={24} />
          </span>
          <h2>Quase lá — faltam informações</h2>
          <p>Volte ao início para escolher o serviço, a data e o horário.</p>
          <button type="button" className="btn btn--primary" onClick={() => goToStep(1)}>
            <Icon name="scissors" size={18} />
            <span>Recomeçar agendamento</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="step step-review">
      <header className="step__head">
        <h2>Confira e confirme</h2>
        <p>
          Ao confirmar, abriremos o WhatsApp com este resumo preenchido. Nossa recepção responde
          em poucos minutos.
        </p>
      </header>

      {/* --------------------------- Serviços --------------------------- */}
      <section className="review-block panel">
        <header className="review-block__head">
          <span className="review-block__icon">
            <Icon name="scissors" size={18} />
          </span>
          <div>
            <h3>Serviços</h3>
            <p>{joinWithAnd(selectedServices.map((service) => service.name))}</p>
          </div>
          <button type="button" className="review-block__edit" onClick={() => goToStep(1)}>
            Editar
          </button>
        </header>

        <ul className="review-block__services">
          {selectedServices.map((service) => (
            <li key={service.id}>
              <span>{service.name}</span>
              <span className="review-block__service-meta">
                {formatDuration(service.duration)} · {formatCurrency(service.price)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------ Data e horário ------------------------ */}
      <section className="review-block panel">
        <header className="review-block__head">
          <span className="review-block__icon">
            <Icon name="calendar" size={18} />
          </span>
          <div>
            <h3>Data e horário</h3>
            <p>
              {formatDateWithWeekday(date)} · <strong>{time}</strong>
            </p>
          </div>
          <button type="button" className="review-block__edit" onClick={() => goToStep(2)}>
            Editar
          </button>
        </header>

        <p className="review-block__hint">
          <Icon name="clock" size={14} /> Duração prevista: {formatDuration(totalDuration)}
        </p>
      </section>

      {/* ---------------------------- Contato --------------------------- */}
      <section className="review-block panel">
        <header className="review-block__head">
          <span className="review-block__icon">
            <Icon name="user" size={18} />
          </span>
          <div>
            <h3>Seus dados</h3>
            <p>
              {customer.name} · {customer.phone}
            </p>
          </div>
          <button type="button" className="review-block__edit" onClick={() => goToStep(4)}>
            Editar
          </button>
        </header>

        <dl className="review-block__facts">
          <div>
            <dt>Profissional</dt>
            <dd>{customer.barber}</dd>
          </div>
          <div>
            <dt>Observação</dt>
            <dd>{customer.notes.trim() || 'Nenhuma'}</dd>
          </div>
        </dl>
      </section>

      {/* ----------------------------- Total ---------------------------- */}
      <div className="review-total">
        <div>
          <span>Total estimado</span>
          <small>Pagamento no local · sem taxa de reserva</small>
        </div>
        <strong>{formatCurrency(totalPrice)}</strong>
      </div>

      <p className="step__note">
        <Icon name="shield" size={15} />
        O horário só é reservado após a confirmação da recepção no WhatsApp.
      </p>
    </div>
  )
}

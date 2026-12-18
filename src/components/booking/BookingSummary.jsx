// ============================================================================
// components/booking/BookingSummary.jsx — RESUMO FIXO NA LATERAL
// ----------------------------------------------------------------------------
// Este painel aparece em TODAS as etapas. Ele lê o mesmo BookingContext, então
// se atualiza sozinho sempre que a pessoa escolhe um serviço, data ou horário.
// Nenhuma prop é necessária: o Context evita passar dados manualmente.
// ============================================================================
import { Link } from 'react-router-dom'
import { useBooking } from '../../context/BookingContext'
import { whatsappLink } from '../../data/site'
import { formatDateWithWeekday } from '../../utils/date'
import { formatCurrency, formatDuration } from '../../utils/format'
import { Icon } from '../ui/Icon'

export function BookingSummary() {
  const { selectedServices, totalPrice, totalDuration, date, time, customer, serviceIds } =
    useBooking()

  return (
    <aside className="booking-summary panel panel--lit" aria-label="Resumo do agendamento">
      <header className="booking-summary__head">
        <span className="eyebrow">Seu resumo</span>
        <span className="badge badge--gold">
          <Icon name="shield" size={13} />
          Reserva gratuita
        </span>
      </header>

      {/* Serviços escolhidos */}
      <div className="booking-summary__section">
        <h2 className="booking-summary__label">Serviços</h2>

        {serviceIds.length === 0 ? (
          <p className="booking-summary__empty">Nenhum serviço escolhido ainda.</p>
        ) : (
          <ul className="booking-summary__services">
            {selectedServices.map((service) => (
              <li key={service.id}>
                <span>
                  {service.name}
                  <small>{formatDuration(service.duration)}</small>
                </span>
                <strong>{formatCurrency(service.price)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Data e horário */}
      <div className="booking-summary__section">
        <h2 className="booking-summary__label">Quando</h2>

        <div className="booking-summary__row">
          <Icon name="calendar" size={16} />
          <span>{date ? formatDateWithWeekday(date) : 'Data a definir'}</span>
        </div>

        <div className="booking-summary__row">
          <Icon name="clock" size={16} />
          <span>{time ? `às ${time}` : 'Horário a definir'}</span>
        </div>

        <div className="booking-summary__row">
          <Icon name="user" size={16} />
          <span>{customer.barber}</span>
        </div>
      </div>

      {/* Total */}
      <div className="booking-summary__total">
        <span>
          Total
          <small>{totalDuration > 0 ? formatDuration(totalDuration) : 'duração a definir'}</small>
        </span>
        <strong>{formatCurrency(totalPrice)}</strong>
      </div>

      <p className="booking-summary__note">
        <Icon name="checkCircle" size={14} />
        Você paga apenas no local. Nada é cobrado agora.
      </p>

      <Link
        to="/cortes"
        className="booking-summary__catalog"
      >
        <Icon name="arrowRight" size={15} />
        Ver catálogo completo
      </Link>

      <a
        href={whatsappLink('Olá! Estou agendando pelo site e tenho uma dúvida.')}
        target="_blank"
        rel="noopener noreferrer"
        className="booking-summary__help"
      >
        <Icon name="whatsapp" size={17} />
        Prefiro falar com a recepção
      </a>
    </aside>
  )
}

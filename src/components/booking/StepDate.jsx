// ============================================================================
// components/booking/StepDate.jsx — ETAPA 2: ESCOLHER A DATA
// ----------------------------------------------------------------------------
// O calendário é um componente controlado: ele recebe a data atual e avisa
// quando o usuário escolhe outra. Aqui também oferecemos um atalho para o
// próximo dia com vaga, útil quando o dia desejado está lotado.
// ============================================================================
import { useBooking } from '../../context/BookingContext'
import { formatLongDate, todayISO } from '../../utils/date'
import { getNextAvailableDate, hasAnyAvailableSlot } from '../../utils/schedule'
import { Icon } from '../ui/Icon'
import { Calendar } from './Calendar'

export function StepDate() {
  const { date, selectDate } = useBooking()
  const nextAvailable = getNextAvailableDate(todayISO())

  // Se a data escolhida não tem horários livres, sugerimos a próxima vaga.
  const selectedDayIsFull = date ? !hasAnyAvailableSlot(date) : false

  return (
    <div className="step step-date">
      <header className="step__head">
        <h2>Para qual dia?</h2>
        <p>Atendemos de segunda a sábado. Domingos e feriados são fechados.</p>
      </header>

      <div className="step-date__grid">
        <Calendar selectedDate={date} onSelect={selectDate} />

        <aside className="step-date__aside">
          {date ? (
            <div className="date-picked panel">
              <span className="date-picked__icon">
                <Icon name="calendar" size={22} />
              </span>
              <span className="eyebrow">Data escolhida</span>
              <strong>{formatLongDate(date)}</strong>

              {selectedDayIsFull ? (
                <p className="date-picked__warning">
                  <Icon name="clock" size={15} /> Este dia está lotado. Escolha outra data.
                </p>
              ) : (
                <p className="date-picked__ok">
                  <Icon name="checkCircle" size={15} /> Horários disponíveis neste dia.
                </p>
              )}
            </div>
          ) : (
            <div className="date-empty panel">
              <span className="date-empty__icon">
                <Icon name="calendar" size={22} />
              </span>
              <h3>Selecione uma data</h3>
              <p>Toque em um dia com o pontinho verde para ver os horários livres.</p>
            </div>
          )}

          {nextAvailable && (
            <button
              type="button"
              className="date-next"
              onClick={() => selectDate(nextAvailable)}
            >
              <span>
                <Icon name="sparkles" size={16} />
                Próxima vaga disponível
              </span>
              <strong>{formatLongDate(nextAvailable)}</strong>
              <Icon name="arrowRight" size={16} />
            </button>
          )}
        </aside>
      </div>
    </div>
  )
}

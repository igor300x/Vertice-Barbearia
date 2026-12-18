// ============================================================================
// components/booking/Calendar.jsx — CALENDÁRIO REAL E DINÂMICO
// ----------------------------------------------------------------------------
// Diferente do design original (que tinha dezembro de 2026 fixo), este
// calendário é gerado a partir da data de hoje. Assim o site continua correto
// em qualquer mês, sem manutenção.
//
// CONCEITOS:
// - useState para o mês exibido;
// - funções puras de src/utils/date.js para montar a grade;
// - callbacks por props: o calendário não guarda a data escolhida; ele avisa
//   o componente pai através de `onSelect`.
// ============================================================================
import { useState } from 'react'
import {
  addMonths,
  formatMonthYear,
  fromISODate,
  getMonthMatrix,
  isSameDay,
  monthDifference,
  toISODate,
  WEEKDAY_SHORT,
} from '../../utils/date'
import { hasAnyAvailableSlot, isDateSelectable } from '../../utils/schedule'
import { Icon } from '../ui/Icon'

// Quantos meses à frente é possível navegar (mês atual + 2).
const MAX_MONTHS_AHEAD = 2

export function Calendar({ selectedDate, onSelect }) {
  const today = new Date()

  // O mês inicial é o da data selecionada (se existir) ou o mês atual.
  const [viewDate, setViewDate] = useState(() =>
    selectedDate
      ? new Date(fromISODate(selectedDate).getFullYear(), fromISODate(selectedDate).getMonth(), 1)
      : new Date(today.getFullYear(), today.getMonth(), 1),
  )

  const year = viewDate.getFullYear()
  const monthIndex = viewDate.getMonth()
  const cells = getMonthMatrix(year, monthIndex)

  // A data selecionada é convertida uma única vez para comparar com as células.
  const selectedDateObject = selectedDate ? fromISODate(selectedDate) : null

  // Controles de navegação: não voltamos antes do mês atual nem passamos do limite.
  const canGoPrevious = monthDifference(today, viewDate) > 0
  const canGoNext = monthDifference(today, viewDate) < MAX_MONTHS_AHEAD

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button
          type="button"
          className="calendar__nav"
          onClick={() => setViewDate((current) => addMonths(current, -1))}
          disabled={!canGoPrevious}
          aria-label="Mês anterior"
        >
          <Icon name="chevronLeft" size={20} />
        </button>

        <div className="calendar__month">
          {/* first-letter em CSS deixa "Dezembro" com maiúscula. */}
          <strong>{formatMonthYear(year, monthIndex)}</strong>
          <span>Domingos fechados</span>
        </div>

        <button
          type="button"
          className="calendar__nav"
          onClick={() => setViewDate((current) => addMonths(current, 1))}
          disabled={!canGoNext}
          aria-label="Próximo mês"
        >
          <Icon name="chevronRight" size={20} />
        </button>
      </div>

      {/* Cabeçalho com os dias da semana. */}
      <div className="calendar__weekdays" aria-hidden="true">
        {WEEKDAY_SHORT.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>

      {/* Grade com 7 colunas. Células `null` viram espaços vazios. */}
      <div className="calendar__grid" role="grid" aria-label="Dias disponíveis">
        {cells.map((date, index) => {
          // Sem data = célula vazia para alinhar o primeiro dia da semana.
          if (!date) {
            return <span key={`empty-${index}`} className="calendar__empty" aria-hidden="true" />
          }

          const iso = toISODate(date)
          const selectable = isDateSelectable(date)
          const isSelected = selectedDateObject ? isSameDay(date, selectedDateObject) : false
          const isToday = isSameDay(date, today)
          const hasSlots = selectable && hasAnyAvailableSlot(iso)

          return (
            <button
              key={iso}
              type="button"
              className={`calendar__day ${isSelected ? 'is-selected' : ''} ${
                isToday ? 'is-today' : ''
              }`.trim()}
              disabled={!selectable}
              onClick={() => onSelect(iso)}
              aria-label={`${date.getDate()} de ${formatMonthYear(year, monthIndex)}${
                selectable ? '' : ' — indisponível'
              }`}
              aria-pressed={isSelected}
            >
              <span className="calendar__day-number">{date.getDate()}</span>

              {/* Pontinho verde indica que o dia tem horários livres. */}
              {hasSlots && <span className="calendar__day-dot" aria-hidden="true" />}
            </button>
          )
        })}
      </div>

      {/* Legenda do calendário. */}
      <div className="calendar__legend">
        <span>
          <span className="calendar__legend-dot" /> Horários livres
        </span>
        <span>
          <span className="calendar__legend-today" /> Hoje
        </span>
        <span>
          <span className="calendar__legend-closed" /> Fechado
        </span>
      </div>
    </div>
  )
}

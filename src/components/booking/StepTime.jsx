// ============================================================================
// components/booking/StepTime.jsx — ETAPA 3: ESCOLHER O HORÁRIO
// ----------------------------------------------------------------------------
// Os horários são agrupados em manhã, tarde e noite. `getAvailability(date)`
// devolve cada horário com a propriedade `available` já calculada.
//
// CONCEITO: renderização aninhada de listas. Para cada período, mapeamos os
// horários. Cada botão desabilitado representa um horário ocupado.
// ============================================================================
import { useEffect, useMemo, useState } from 'react'
import { useBooking } from '../../context/BookingContext'
import { BARBERS } from '../../data/barbers'
import { formatLongDate, todayISO } from '../../utils/date'
import { BOOKINGS_CHANGED_EVENT, checkSlotAvailability } from '../../utils/bookings'
import { getAvailability } from '../../utils/schedule'
import { Icon } from '../ui/Icon'

export function StepTime() {
  const { date, time, selectTime, goToStep, customer, updateCustomer } = useBooking()

  // Recarrega a lista quando um agendamento é confirmado/cancelado (aqui ou
  // em outra aba): o horário bloqueia na hora, sem precisar atualizar a página.
  const [bookingsVersion, setBookingsVersion] = useState(0)

  // Horários confirmados no BANCO online (robô do WhatsApp), quando a API
  // estiver configurada. Sem banco (localhost sem variáveis), fica vazio e
  // vale apenas o registro local do navegador.
  const [remoteBookings, setRemoteBookings] = useState([])

  useEffect(() => {
    if (!date) return

    const controller = new AbortController()
    fetch(`/api/availability?date=${date}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('indisponível')
        return response.json()
      })
      .then((data) => setRemoteBookings(Array.isArray(data?.bookings) ? data.bookings : []))
      .catch(() => setRemoteBookings([]))

    return () => controller.abort()
  }, [date])

  useEffect(() => {
    const refresh = () => setBookingsVersion((version) => version + 1)
    window.addEventListener(BOOKINGS_CHANGED_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(BOOKINGS_CHANGED_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  // Disponibilidade POR PROFISSIONAL: o horário só bloqueia por completo
  // quando os TRÊS profissionais estão ocupados (ou já passou hoje). Se só
  // um está ocupado (ex.: Felipe às 16:30), o horário continua clicável —
  // livres nele são os outros profissionais, e ao escolher o horário o
  // profissional muda automaticamente para o primeiro livre.
  const periods = useMemo(() => {
    const now = new Date()
    const isToday = date === todayISO()

    return getAvailability(date).map((period) => ({
      ...period,
      slots: period.slots.map((slot) => {
        const [hours, minutes] = slot.time.split(':').map(Number)
        const slotMoment = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes)
        const isPast = isToday && slotMoment <= now

        const remoteSameSlot = remoteBookings.filter((booking) => booking.time === slot.time)
        const freeBarbers = BARBERS.filter((barber) => {
          const localFree = checkSlotAvailability(date, slot.time, barber.name).available
          const remoteFree =
            !remoteSameSlot.some((booking) => booking.barber === barber.name) &&
            remoteSameSlot.length < 3
          return localFree && remoteFree
        }).map((barber) => barber.name)

        return {
          ...slot,
          freeBarbers,
          available: slot.available && !isPast && freeBarbers.length > 0,
        }
      }),
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, bookingsVersion, remoteBookings])

  function handleSelectSlot(slot) {
    selectTime(slot.time)
    // Profissional atual ocupado neste horário? Troca para o primeiro livre.
    if (slot.freeBarbers?.length && !slot.freeBarbers.includes(customer.barber)) {
      updateCustomer('barber', slot.freeBarbers[0])
    }
  }

  // Sem data escolhida, mostramos um convite para voltar à etapa anterior.
  if (!date) {
    return (
      <div className="step">
        <div className="step-empty panel">
          <span className="step-empty__icon">
            <Icon name="calendar" size={24} />
          </span>
          <h2>Escolha a data primeiro</h2>
          <p>Precisamos saber o dia para mostrar os horários disponíveis.</p>
          <button type="button" className="btn btn--primary" onClick={() => goToStep(2)}>
            <Icon name="calendar" size={18} />
            <span>Escolher data</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="step step-time">
      <header className="step__head">
        <h2>Qual horário fica melhor?</h2>
        <p>
          Horários para <strong>{formatLongDate(date)}</strong>. Cada atendimento começa no
          horário marcado — e só aparece ocupado depois de confirmado no WhatsApp.
        </p>
      </header>

      <div className="time-periods">
        {periods.map((period) => (
          <section key={period.id} className="time-period">
            <div className="time-period__head">
              <h3>{period.label}</h3>
              <span>
                {period.slots.filter((slot) => slot.available).length} livres
              </span>
            </div>

            <div className="time-period__slots">
              {period.slots.map((slot) => {
                const isSelected = time === slot.time

                return (
                  <button
                    key={slot.time}
                    type="button"
                    className={`time-slot ${isSelected ? 'is-selected' : ''}`.trim()}
                    disabled={!slot.available}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectSlot(slot)}
                    title={
                      slot.available
                        ? `Selecionar ${slot.time} — livres: ${slot.freeBarbers.join(', ')}`
                        : 'Todos os profissionais ocupados neste horário'
                    }
                  >
                    {slot.time}
                    {slot.available && slot.freeBarbers.length < BARBERS.length && (
                      <small className="time-slot__pros">
                        {slot.freeBarbers.length}{' '}
                        {slot.freeBarbers.length === 1 ? 'livre' : 'livres'}
                      </small>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="time-legend">
        <span>
          <span className="time-legend__dot time-legend__dot--free" /> Livre
        </span>
        <span>
          <span className="time-legend__dot time-legend__dot--busy" /> Ocupado
        </span>
        <span>
          <span className="time-legend__dot time-legend__dot--selected" /> Selecionado
        </span>

        <button type="button" className="link-arrow time-legend__change" onClick={() => goToStep(2)}>
          Trocar data
          <Icon name="arrowRight" size={15} />
        </button>
      </div>
    </div>
  )
}

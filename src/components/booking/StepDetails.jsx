// ============================================================================
// components/booking/StepDetails.jsx — ETAPA 4: DADOS DO CLIENTE
// ----------------------------------------------------------------------------
// Formulário CONTROLADO: cada input recebe `value` do estado e atualiza o
// estado no `onChange`. Assim o React é a única fonte da verdade.
//
// Validação:
// - a máscara de telefone é aplicada enquanto a pessoa digita;
// - mensagens de erro só aparecem depois que o campo é "tocado" (onBlur),
//   evitando vermelho logo na primeira letra digitada.
// ============================================================================
import { useState, useEffect, useMemo } from 'react'
import { useBooking } from '../../context/BookingContext'
import { BARBER_OPTIONS } from '../../data/barbers'
import { formatDateWithWeekday } from '../../utils/date'
import { isSlotAvailableFor } from '../../utils/bookings'
import { isNameValid, isPhoneValid, maskPhone } from '../../utils/validation'
import { Icon } from '../ui/Icon'

export function StepDetails() {
  const { customer, updateCustomer, date, time } = useBooking()

  // Estado LOCAL do componente: guarda apenas quais campos já foram visitados.
  // Não precisa ficar no Context porque nenhum outro componente o utiliza.
  const [touched, setTouched] = useState({ name: false, phone: false })

  // Busca agendamentos confirmados do banco remoto (Neon) para bloquear profissionais ocupados.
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

  const nameError = touched.name && !isNameValid(customer.name)
  const phoneError = touched.phone && !isPhoneValid(customer.phone)

  // Profissionais já ocupados no horário escolhido (ficam desabilitados aqui;
  // os demais continuam livres para atender neste mesmo horário).
  // Combina bloqueio local (localStorage) + remoto (Neon/banco de produção).
  const busyBarbers = useMemo(() => {
    const localBusy = BARBER_OPTIONS.map((option) => option.value).filter(
      (barberName) => date && time && !isSlotAvailableFor(date, time, barberName),
    )
    const remoteBusy = remoteBookings
      .filter((b) => b.time === time)
      .map((b) => b.barber)
    return [...new Set([...localBusy, ...remoteBusy])]
  }, [date, time, remoteBookings])

  // Se o profissional já escolhido estiver ocupado neste horário, troca
  // automaticamente para o primeiro que ainda está livre.
  useEffect(() => {
    if (!busyBarbers.includes(customer.barber)) return
    const freeOption = BARBER_OPTIONS.find((option) => !busyBarbers.includes(option.value))
    if (freeOption) updateCustomer('barber', freeOption.value)
  }, [busyBarbers, customer.barber, updateCustomer])

  // Marca o campo como tocado quando ele perde o foco.
  const markTouched = (field) => setTouched((current) => ({ ...current, [field]: true }))

  return (
    <div className="step step-details">
      <header className="step__head">
        <h2>Como podemos te chamar?</h2>
        <p>
          {formatDateWithWeekday(date)} às {time} · ao confirmar no WhatsApp, guardamos o
          agendamento neste navegador para bloquear o horário.
        </p>
      </header>

      <div className="step-details__form">
        {/* ----------------------------- Nome ----------------------------- */}
        <div className="field">
          <label className="field__label" htmlFor="customer-name">
            Nome completo *
          </label>

          <div className="field__control">
            <Icon name="user" size={17} className="field__icon" />
            <input
              id="customer-name"
              type="text"
              className="field__input field__input--icon"
              placeholder="Ex.: João Ribeiro"
              autoComplete="name"
              value={customer.name}
              onChange={(event) => updateCustomer('name', event.target.value)}
              onBlur={() => markTouched('name')}
              aria-invalid={nameError}
              aria-describedby={nameError ? 'customer-name-error' : undefined}
            />
          </div>

          {nameError ? (
            <span className="field__error" id="customer-name-error">
              Digite pelo menos 3 caracteres.
            </span>
          ) : (
            <span className="field__hint">Como o barbeiro vai te chamar na recepção.</span>
          )}
        </div>

        {/* --------------------------- WhatsApp --------------------------- */}
        <div className="field">
          <label className="field__label" htmlFor="customer-phone">
            WhatsApp *
          </label>

          <div className="field__control">
            <Icon name="whatsapp" size={17} className="field__icon" />
            <input
              id="customer-phone"
              type="tel"
              inputMode="numeric"
              className="field__input field__input--icon"
              placeholder="(31) 98442-1080"
              autoComplete="tel"
              value={customer.phone}
              // Aplicamos a máscara a cada tecla digitada.
              onChange={(event) => updateCustomer('phone', maskPhone(event.target.value))}
              onBlur={() => markTouched('phone')}
              aria-invalid={phoneError}
              aria-describedby={phoneError ? 'customer-phone-error' : undefined}
            />
          </div>

          {phoneError ? (
            <span className="field__error" id="customer-phone-error">
              Informe DDD + número (10 ou 11 dígitos).
            </span>
          ) : (
            <span className="field__hint">Usamos apenas para confirmar o horário.</span>
          )}
        </div>

        {/* ---------------------------- Barbeiro -------------------------- */}
        <div className="field">
          <label className="field__label" htmlFor="customer-barber">
            Profissional
          </label>

          <select
            id="customer-barber"
            className="field__input"
            value={customer.barber}
            onChange={(event) => updateCustomer('barber', event.target.value)}
          >
            {BARBER_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={busyBarbers.includes(option.value)}
              >
                {option.label}
                {busyBarbers.includes(option.value) ? ' (ocupado neste horário)' : ''}
              </option>
            ))}
          </select>

          <span className="field__hint">
            {busyBarbers.length > 0
              ? `${busyBarbers.join(', ')} já tem agendamento às ${time} — escolha outro profissional.`
              : 'Escolha quem vai atender você.'}
          </span>
        </div>

        {/* --------------------------- Observação ------------------------- */}
        <div className="field step-details__notes">
          <label className="field__label" htmlFor="customer-notes">
            Observação
          </label>

          <textarea
            id="customer-notes"
            className="field__input"
            placeholder="Ex.: tenho um evento no sábado, gostaria de um acabamento mais discreto."
            maxLength={240}
            value={customer.notes}
            onChange={(event) => updateCustomer('notes', event.target.value)}
          />

          <span className="field__hint">{customer.notes.length}/240 caracteres</span>
        </div>
      </div>

      <p className="step__note">
        <Icon name="shield" size={15} />
        Seus dados ficam só neste navegador: montam a mensagem do WhatsApp e o registro do
        agendamento confirmado.
      </p>
    </div>
  )
}

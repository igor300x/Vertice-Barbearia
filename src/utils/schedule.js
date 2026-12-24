// ============================================================================
// utils/schedule.js — SIMULAÇÃO DE HORÁRIOS DISPONÍVEIS
// ----------------------------------------------------------------------------
// Um site real buscaria os horários em uma API/banco de dados. Como este é um
// projeto de estudos, a grade é fixa e TODOS os horários nascem livres
// (sem bloqueios de simulação); quem bloqueia é o registro de agendamentos
// confirmados em utils/bookings.js.
//
// CONCEITO RELACIONADO: funções puras. `getAvailability(date)` não acessa nem
// altera nada externo; só calcula um resultado a partir da entrada.
// ============================================================================

import { fromISODate, isClosedDay, isPastDate, toISODate } from './date'

// Grade de horários do salão (mesma do design original).
export const TIME_PERIODS = [
  { id: 'manha', label: 'Manhã', slots: ['09:00', '09:45', '10:30', '11:15'] },
  { id: 'tarde', label: 'Tarde', slots: ['13:30', '14:15', '15:00', '16:30'] },
  { id: 'noite', label: 'Noite', slots: ['18:00', '18:45', '19:30', '20:15'] },
]

const ALL_SLOTS = TIME_PERIODS.flatMap((period) => period.slots)

// O horário existe na agenda? Respeita o funcionamento (igual ao robô do
// WhatsApp em api/_lib/db.js): domingo fechado e, no sábado, só horários
// antes das 19h. A ocupação real vem dos agendamentos confirmados
// (utils/bookings.js + banco online) e do relógio (horários de hoje passados,
// filtrados na tela do horário).
export function isSlotAvailable(isoDate, time) {
  if (!isoDate || !time) return false

  const date = fromISODate(isoDate)
  if (isClosedDay(date)) return false // domingo: sem agendamento

  const closeHour = date.getDay() === 6 ? 19 : 21 // sábado fecha às 19h
  const [hour] = time.split(':').map(Number)
  return hour < closeHour
}

// Devolve os períodos já com o campo `available` em cada horário.
export function getAvailability(isoDate) {
  if (!isoDate) return []
  return TIME_PERIODS.map((period) => ({
    ...period,
    slots: period.slots.map((time) => ({
      time,
      available: isSlotAvailable(isoDate, time),
    })),
  }))
}

// Existe pelo menos um horário livre neste dia?
export function hasAnyAvailableSlot(isoDate) {
  return ALL_SLOTS.some((time) => isSlotAvailable(isoDate, time))
}

// Procura o próximo dia com vaga (usado quando um dia está lotado).
export function getNextAvailableDate(startISO, maxDays = 45) {
  const start = fromISODate(startISO)

  for (let offset = 1; offset <= maxDays; offset += 1) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset)
    const iso = toISODate(candidate)

    if (isClosedDay(candidate)) continue // domingo: fechado
    if (isPastDate(candidate)) continue // segurança extra
    if (hasAnyAvailableSlot(iso)) return iso
  }

  return null
}

// Próximo HORÁRIO livre a partir de agora (cartão da Home): percorre hoje
// e os próximos dias, ignorando domingos e horários já passados de hoje.
// Devolve { isoDate, time } ("aaaa-mm-dd", "HH:MM") ou null se nada em 45 dias.
export function getNextFreeSlot(now = new Date(), maxDays = 45) {
  for (let offset = 0; offset <= maxDays; offset += 1) {
    const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)

    if (isClosedDay(candidate)) continue // domingo: fechado

    const iso = toISODate(candidate)
    const slots = getAvailability(iso).flatMap((period) => period.slots)

    for (const slot of slots) {
      if (!slot.available) continue

      if (offset === 0) {
        const [hours, minutes] = slot.time.split(':').map(Number)
        const slotMoment = new Date(
          candidate.getFullYear(), candidate.getMonth(), candidate.getDate(), hours, minutes,
        )
        if (slotMoment <= now) continue // hoje: só horários que ainda virão
      }

      return { isoDate: iso, time: slot.time }
    }
  }

  return null
}

// ----------------------------------------------------------------------------
// REGRAS DE DISPONIBILIDADE DO CALENDÁRIO
// ----------------------------------------------------------------------------
// Um dia é selecionável se: não passou, não é domingo e está dentro da janela.
export function isDateSelectable(date, { maxMonths = 2 } = {}) {
  if (isPastDate(date)) return false
  if (isClosedDay(date)) return false

  const today = new Date()
  const limit = new Date(today.getFullYear(), today.getMonth() + maxMonths + 1, 0)
  return date <= limit
}

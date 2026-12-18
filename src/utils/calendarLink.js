// ============================================================================
// utils/calendarLink.js — "ADICIONAR À AGENDA"
// ----------------------------------------------------------------------------
// Depois de confirmar, oferecemos um link que cria o evento no Google Agenda.
// O Google espera datas no formato "AAAAMMDDTHHMMSS" e aceita o parâmetro
// `ctz` (timezone) para interpretar o horário no fuso de Brasília.
// ============================================================================
import { SITE } from '../data/site'
import { formatDuration } from './format'

// "2026-12-12" + "14:30" -> "20261212T143000"
function toCalendarDateTime(isoDate, time) {
  const [year, month, day] = isoDate.split('-')
  const [hour, minute] = time.split(':')
  return `${year}${month}${day}T${hour}${minute}00`
}

// Soma minutos a um horário "HH:MM" e devolve outro "HH:MM".
function addMinutesToTime(time, minutesToAdd) {
  const [hour, minute] = time.split(':').map(Number)
  const total = hour * 60 + minute + minutesToAdd
  const endHour = Math.floor(total / 60) % 24
  const endMinute = total % 60
  return `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`
}

export function buildGoogleCalendarLink({ services, date, time, customer }) {
  const totalMinutes = services.reduce((sum, service) => sum + service.duration, 0)
  const endTime = addMinutesToTime(time, totalMinutes)

  const title = `Vértice — ${services.map((service) => service.name).join(' + ')}`
  const details = `Profissional: ${customer.barber}. Duração prevista: ${formatDuration(totalMinutes)}.`

  // URLSearchParams cuida de codificar espaços, acentos e símbolos.
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toCalendarDateTime(date, time)}/${toCalendarDateTime(date, endTime)}`,
    ctz: 'America/Sao_Paulo',
    details,
    location: `${SITE.address.street}, ${SITE.address.district}, ${SITE.address.city}`,
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

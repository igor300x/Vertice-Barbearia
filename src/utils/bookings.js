// ============================================================================
// utils/bookings.js — REGISTRO DE AGENDAMENTOS CONFIRMADOS (BANCO LOCAL)
// ----------------------------------------------------------------------------
// Única fonte dos horários BLOQUEADOS do site. Um horário só é gravado aqui
// depois que o cliente confirma no WhatsApp e toca em "Já confirmei" na tela
// de confirmação — nunca na simulação antiga.
//
// REGRAS (equipe de 3 profissionais):
// - profissional específico: o mesmo nome não pode ter 2 agendamentos no
//   mesmo dia/horário (trava o caso "Felipe Duarte às 16:30 duas vezes");
// - agendamentos antigos "Sem preferência" (opção removida da tela) ocupam
//   1 das 3 cadeiras; no máximo 3 agendamentos confirmados por horário.
//
// PERSISTÊNCIA: localStorage do navegador (vale neste aparelho/navegador).
// Para valer entre celulares diferentes é preciso um banco no servidor —
// a interface (loadBookings/saveBooking/isSlotAvailableFor) já está pronta
// para trocar a implementação por chamadas de API sem mudar as telas.
// ============================================================================

const BOOKINGS_KEY = 'vertice:bookings:v1'
export const BOOKINGS_CHANGED_EVENT = 'vertice:bookings-changed'

// Quantidade de profissionais = teto de agendamentos simultâneos por horário.
export const MAX_BOOKINGS_PER_SLOT = 3

function notifyBookingsChanged() {
  window.dispatchEvent(new Event(BOOKINGS_CHANGED_EVENT))
}

function createBookingId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Lê todos os agendamentos confirmados. Dados corrompidos viram lista vazia.
export function loadBookings() {
  try {
    const saved = localStorage.getItem(BOOKINGS_KEY)
    if (!saved) return []

    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (booking) =>
        booking &&
        typeof booking.date === 'string' &&
        typeof booking.time === 'string' &&
        booking.status === 'confirmed',
    )
  } catch {
    return []
  }
}

function persistBookings(bookings) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
  notifyBookingsChanged()
}

export function getBookingsForSlot(date, time) {
  return loadBookings().filter((booking) => booking.date === date && booking.time === time)
}

// O horário pode ser reservado para este profissional?
// Retorna também o motivo quando não pode (para a mensagem certa na tela).
export function checkSlotAvailability(date, time, barber) {
  if (!date || !time) return { available: false, reason: 'missing' }

  const slotBookings = getBookingsForSlot(date, time)

  // Trava principal: o mesmo profissional, no mesmo dia/horário, duas vezes.
  const isSpecificBarber = barber && barber !== 'Sem preferência'
  if (isSpecificBarber && slotBookings.some((booking) => booking.barber === barber)) {
    return { available: false, reason: 'barber-busy' }
  }

  // Teto de cadeiras: 3 profissionais = no máximo 3 confirmados por horário.
  if (slotBookings.length >= MAX_BOOKINGS_PER_SLOT) {
    return { available: false, reason: 'slot-full' }
  }

  return { available: true, reason: null }
}

export function isSlotAvailableFor(date, time, barber) {
  return checkSlotAvailability(date, time, barber).available
}

// Grava o agendamento como CONFIRMADO (bloqueando o horário) se estiver livre.
// Devolve a mesma checagem: { available, reason, booking? }.
export function saveConfirmedBooking(bookingData) {
  const check = checkSlotAvailability(bookingData.date, bookingData.time, bookingData.barber)
  if (!check.available) return check

  const booking = {
    id: createBookingId(),
    date: bookingData.date,
    time: bookingData.time,
    barber: bookingData.barber,
    customerName: bookingData.customerName ?? '',
    customerPhone: bookingData.customerPhone ?? '',
    serviceNames: bookingData.serviceNames ?? [],
    total: bookingData.total ?? 0,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  }

  persistBookings([...loadBookings(), booking])
  return { available: true, reason: null, booking }
}

// Remove um agendamento confirmado (libera o horário na hora).
export function removeBooking(id) {
  persistBookings(loadBookings().filter((booking) => booking.id !== id))
}

export function findBookingById(id) {
  return loadBookings().find((booking) => booking.id === id) ?? null
}

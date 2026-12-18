// ============================================================================
// utils/date.js — DATAS SEM DOR DE CABEÇA
// ----------------------------------------------------------------------------
// Trabalhamos com dois formatos:
// 1. Date (objeto nativo do JavaScript) — para cálculos;
// 2. ISO "aaaa-mm-dd" (ex.: "2026-12-12") — para guardar no estado e comparar.
//
// Por que não usar toISOString()? Porque ele converte para UTC e, no Brasil
// (UTC-3), uma data às 21h pode "voltar" um dia. Construímos a string manualmente
// com o fuso local para evitar esse bug clássico.
// ============================================================================

const pad = (value) => String(value).padStart(2, '0')

export const WEEKDAY_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

// Date -> "2026-12-12"
export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// "2026-12-12" -> Date à meia-noite local
export function fromISODate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// Data de hoje já no formato ISO.
export function todayISO() {
  return toISODate(new Date())
}

// "2026-12-12" -> "12/12/2026"
export function formatShortDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

// "2026-12-12" -> "sábado, 12 de dezembro"
export function formatLongDate(isoDate) {
  if (!isoDate) return ''
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fromISODate(isoDate))
}

// "2026-12-12" -> "sábado, 12/12/2026"
export function formatDateWithWeekday(isoDate) {
  if (!isoDate) return ''
  return `${formatLongDate(isoDate).split(',')[0]}, ${formatShortDate(isoDate)}`
}

// (2026, 11) -> "dezembro de 2026"
export function formatMonthYear(year, monthIndex) {
  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, monthIndex, 1))
}

// Compara duas datas ignorando o horário.
export function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

// A data está antes de hoje? (hoje continua disponível)
export function isPastDate(date) {
  const today = new Date()
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return date < startOfToday
}

// A barbearia fecha aos domingos (weekday 0).
export function isClosedDay(date) {
  return date.getDay() === 0
}

// Soma meses sem "vazar" para o mês seguinte em meses com menos dias.
export function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

// Quantos meses existem entre duas datas (ignora o dia).
export function monthDifference(from, to) {
  return (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth())
}

// ----------------------------------------------------------------------------
// CALENDÁRIO
// ----------------------------------------------------------------------------
// Devolve uma matriz de datas (ou null para espaços vazios) pronta para ser
// desenhada em uma grade de 7 colunas. Ex.: dezembro/2026 começa em uma terça,
// então as duas primeiras posições ficam vazias (domingo e segunda).
export function getMonthMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1)
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const leadingEmptyCells = firstDay.getDay()

  const cells = []

  for (let i = 0; i < leadingEmptyCells; i += 1) {
    cells.push(null)
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, monthIndex, day))
  }

  // Completamos a última semana para manter a grade alinhada.
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }

  return cells
}

// A data está fora da janela permitida de agendamento (3 meses à frente)?
export function isBeyondBookingWindow(date, maxMonths = 2) {
  const today = new Date()
  const limit = new Date(today.getFullYear(), today.getMonth() + maxMonths + 1, 0)
  return date > limit
}

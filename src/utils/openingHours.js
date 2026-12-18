// ============================================================================
// utils/openingHours.js — A BARBEARIA ESTÁ ABERTA AGORA?
// ============================================================================
import { SITE } from '../data/site'

// Retorna um objeto pronto para a interface:
// { isOpen: true, label: "Aberto até 21h" }
export function getOpenStatus(now = new Date()) {
  const todayRule = SITE.hours.find((rule) => rule.weekdays.includes(now.getDay()))

  // Sem regra ou sem horário de abertura = fechado o dia todo.
  if (!todayRule || todayRule.open === null) {
    return { isOpen: false, label: 'Fechado hoje' }
  }

  // Converte a hora atual em decimal: 14h30 -> 14.5
  const currentHour = now.getHours() + now.getMinutes() / 60

  if (currentHour < todayRule.open) {
    return { isOpen: false, label: `Abre hoje às ${todayRule.open}h` }
  }

  if (currentHour >= todayRule.close) {
    return { isOpen: false, label: 'Fechado agora' }
  }

  return { isOpen: true, label: `Aberto até ${todayRule.close}h` }
}

// "14:05" no fuso local do visitante. Usado no relógio do hero.
export function formatClock(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

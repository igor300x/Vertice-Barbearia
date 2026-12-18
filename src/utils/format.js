// ============================================================================
// utils/format.js — FORMATAÇÃO DE TEXTO E NÚMEROS
// ----------------------------------------------------------------------------
// Funções puras: recebem um valor e devolvem outro, sem efeitos colaterais.
// Isso as torna fáceis de testar, reaproveitar e entender (Clean Code).
// ============================================================================

// Intl é uma API nativa do navegador que formata valores conforme o idioma.
// Criamos o formatador UMA vez (fora do componente) para não recriá-lo a cada
// renderização — pequena otimização, mas com boa intenção didática.
const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

// 190 -> "R$ 190"
export function formatCurrency(value) {
  return brlFormatter.format(value)
}

// 75 -> "1h15" | 45 -> "45 min" | 120 -> "2h"
export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  return remaining === 0 ? `${hours}h` : `${hours}h${String(remaining).padStart(2, '0')}`
}

// "Felipe Duarte" -> "FD" (usado em avatares quando não há foto).
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/) // divide por um ou mais espaços
    .slice(0, 2) // pega no máximo duas palavras
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

// Junta nomes com vírgulas e "e": ["Corte", "Barba"] -> "Corte e Barba"
export function joinWithAnd(items = []) {
  if (items.length <= 1) return items[0] ?? ''

  const allButLast = items.slice(0, -1).join(', ')
  return `${allButLast} e ${items[items.length - 1]}`
}

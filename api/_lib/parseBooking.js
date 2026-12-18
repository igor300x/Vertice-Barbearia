// ============================================================================
// api/_lib/parseBooking.js — leitura da mensagem de agendamento do WhatsApp
// ----------------------------------------------------------------------------
// O site monta o texto (utils/whatsapp.js) e o cliente envia no WhatsApp.
// Aqui transformamos esse texto nas linhas "Serviço: ...", "Data: ...", etc.
// em dados estruturados para gravar a reserva pendente no banco.
// Função pura (sem rede e sem banco) — fácil de testar isolada.
// ============================================================================

function cleanLabel(line) {
  return line.replace(/^[^\p{L}\p{N}]+/u, '').trim()
}

function parseBrazilianDate(value) {
  const match = value?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null
  const [, day, month, year] = match
  return `${year}-${month}-${day}`
}

function parseTime(value) {
  const match = value?.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  return match ? value : null
}

function parseAmount(value) {
  if (!value) return 0
  const normalized = value.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
  const amount = Number.parseFloat(normalized)
  return Number.isFinite(amount) ? amount : 0
}

// Devolve null quando o texto não é o resumo de um agendamento.
export function parseBookingMessage(text) {
  if (!text || typeof text !== 'string') return null

  const fields = {}

  for (const rawLine of text.split(/\r?\n/)) {
    const line = cleanLabel(rawLine)
    const separatorIndex = line.indexOf(':')
    if (separatorIndex === -1) continue

    // Sem acentos no rótulo: "Horário" -> "horario", "Serviço" -> "servico"
    const label = line
      .slice(0, separatorIndex)
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
    const value = line.slice(separatorIndex + 1).trim()
    if (value) fields[label] = value
  }

  const isoDate = parseBrazilianDate(fields.data)
  const time = parseTime(fields.horario)
  if (!isoDate || !time) return null

  return {
    date: isoDate,
    time,
    barber: fields.profissional || 'Sem preferência',
    customerName: fields.nome || '',
    services: fields.servico ? fields.servico.split('+').map((name) => name.trim()) : [],
    total: parseAmount(fields.valor),
    notes: fields.observacao || '',
  }
}

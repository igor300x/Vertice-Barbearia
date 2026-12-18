// ============================================================================
// api/availability.js — horários confirmados no BANCO (para o site bloquear)
// ----------------------------------------------------------------------------
// GET /api/availability?date=2026-12-15
// -> { configured: true, bookings: [{ time: "16:30", barber: "Felipe Duarte" }] }
// Sem DATABASE_URL configurada: 503 { configured: false, bookings: [] } e o
// site usa apenas o registro local do navegador (utils/bookings.js).
// ============================================================================
import { listConfirmedForDate } from './_lib/db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' })
  }

  const date = String(req.query?.date ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Parâmetro date inválido (use aaaa-mm-dd)' })
  }

  try {
    const bookings = await listConfirmedForDate(date)
    if (bookings === null) {
      return res.status(503).json({ configured: false, bookings: [] })
    }
    return res.status(200).json({ configured: true, bookings })
  } catch (error) {
    console.error('Erro ao listar disponibilidade:', error)
    return res.status(500).json({ error: 'erro interno' })
  }
}

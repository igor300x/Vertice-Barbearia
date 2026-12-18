// ============================================================================
// api/_lib/db.js — BANCO DE DADOS DOS AGENDAMENTOS (Neon/PostgreSQL)
// ----------------------------------------------------------------------------
// Sem DATABASE_URL configurada, tudo devolve "não configurado" e o site cai
// para o registro local do navegador (utils/bookings.js).
//
// Impede dois clientes no mesmo profissional/horário com DUAS travas:
// 1) checagem antes de confirmar; 2) índice único no banco para agendamentos
// confirmados (profissional + data + horário) — nem corrida salva duplicado.
// ============================================================================
import { randomUUID } from 'node:crypto'
import { neon } from '@neondatabase/serverless'

export function getSql() {
  if (!process.env.DATABASE_URL) return null
  return neon(process.env.DATABASE_URL)
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL)
}

async function ensureSchema(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      code text UNIQUE NOT NULL,
      date date NOT NULL,
      time text NOT NULL,
      barber text NOT NULL,
      customer_name text NOT NULL DEFAULT '',
      customer_phone text NOT NULL DEFAULT '',
      services jsonb NOT NULL DEFAULT '[]'::jsonb,
      total numeric NOT NULL DEFAULT 0,
      status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      whatsapp_id text,
      created_at timestamptz NOT NULL DEFAULT now(),
      confirmed_at timestamptz
    )
  `
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS bookings_confirmed_barber_slot_idx
    ON bookings (date, time, barber)
    WHERE status = 'confirmed'
  `
}

function shortCode() {
  return randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
}

export async function listConfirmedForDate(isoDate) {
  const sql = getSql()
  if (!sql) return null

  await ensureSchema(sql)
  const rows = await sql`
    SELECT time, barber FROM bookings
    WHERE date = ${isoDate} AND status = 'confirmed'
    ORDER BY time
  `
  return rows.map((row) => ({ time: row.time, barber: row.barber }))
}

// O profissional já tem agendamento CONFIRMADO neste dia/horário?
// (Usado pelo robô ANTES de oferecer os botões: ocupado -> avisa na hora.)
export async function checkConfirmedAvailability(date, time, barber) {
  const sql = getSql()
  if (!sql) return { available: true, reason: null }

  await ensureSchema(sql)
  const sameSlot = await sql`
    SELECT barber FROM bookings
    WHERE date = ${date} AND time = ${time} AND status = 'confirmed'
  `

  const isSpecificBarber = barber && barber !== 'Sem preferência'
  if (isSpecificBarber && sameSlot.some((row) => row.barber === barber)) {
    return { available: false, reason: 'barber-busy' }
  }
  if (sameSlot.length >= 3) {
    return { available: false, reason: 'slot-full' }
  }

  return { available: true, reason: null }
}

export async function createPendingBooking(data) {
  const sql = getSql()
  if (!sql) return null

  await ensureSchema(sql)
  const code = shortCode()
  const rows = await sql`
    INSERT INTO bookings
      (code, date, time, barber, customer_name, customer_phone, services, total, whatsapp_id)
    VALUES
      (${code}, ${data.date}, ${data.time}, ${data.barber}, ${data.customerName ?? ''},
       ${data.customerPhone ?? ''}, ${JSON.stringify(data.services ?? [])}::jsonb,
       ${data.total ?? 0}, ${data.whatsappId ?? ''})
    RETURNING id, code, date, time, barber, status
  `
  return rows[0] ?? null
}

export async function confirmBookingByCode(code) {
  const sql = getSql()
  if (!sql) return { ok: false, reason: 'not-configured' }

  await ensureSchema(sql)

  const [booking] = await sql`SELECT * FROM bookings WHERE code = ${code}`
  if (!booking) return { ok: false, reason: 'not-found' }
  if (booking.status === 'confirmed') return { ok: true, already: true, booking }

  const sameSlot = await sql`
    SELECT barber FROM bookings
    WHERE date = ${booking.date} AND time = ${booking.time} AND status = 'confirmed'
  `

  const isSpecificBarber = booking.barber && booking.barber !== 'Sem preferência'
  if (isSpecificBarber && sameSlot.some((row) => row.barber === booking.barber)) {
    return { ok: false, reason: 'barber-busy', booking }
  }
  if (sameSlot.length >= 3) {
    return { ok: false, reason: 'slot-full', booking }
  }

  try {
    const [updated] = await sql`
      UPDATE bookings
      SET status = 'confirmed', confirmed_at = now()
      WHERE code = ${code}
      RETURNING *
    `
    return { ok: true, booking: updated }
  } catch (error) {
    // Corrida entre dois cliques: o índice único barrou o segundo.
    if (error?.code === '23505') return { ok: false, reason: 'barber-busy', booking }
    throw error
  }
}

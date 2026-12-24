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

export async function ensureSchema(sql) {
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
  // Tabela para guardar estado de conversas do WhatsApp (fluxo passo a passo)
  await sql`
    CREATE TABLE IF NOT EXISTS whatsapp_conversations (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      phone_number text NOT NULL,
      step text NOT NULL DEFAULT 'start',
      data jsonb NOT NULL DEFAULT '{}'::jsonb,
      expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 minutes'),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `
  await sql`
    CREATE INDEX IF NOT EXISTS whatsapp_conversations_phone_idx
    ON whatsapp_conversations (phone_number)
  `
  await sql`
    CREATE INDEX IF NOT EXISTS whatsapp_conversations_expires_idx
    ON whatsapp_conversations (expires_at)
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
    RETURNING *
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

export async function cancelBookingByCode(code) {
  const sql = getSql()
  if (!sql) return { ok: false, reason: 'not-configured' }

  await ensureSchema(sql)

  const [booking] = await sql`SELECT * FROM bookings WHERE code = ${code}`
  if (!booking) return { ok: false, reason: 'not-found' }
  if (booking.status === 'cancelled') return { ok: true, already: true, booking }

  try {
    const [updated] = await sql`
      UPDATE bookings
      SET status = 'cancelled'
      WHERE code = ${code}
      RETURNING *
    `
    return { ok: true, booking: updated }
  } catch (error) {
    throw error
  }
}

// ============================================================================
// CONVERSAS DO WHATSAPP (fluxo passo a passo)
// ============================================================================

const CONVERSATION_STEPS = {
  START: 'start',
  ASK_SERVICE: 'ask_service',
  ASK_DATE: 'ask_date',
  ASK_TIME: 'ask_time',
  ASK_BARBER: 'ask_barber',
  ASK_NAME: 'ask_name',
  ASK_PHONE: 'ask_phone',
  CONFIRM: 'confirm',
  COMPLETED: 'completed',
}

const SERVICES = [
  { id: 'classico', name: 'Corte Clássico', price: 50, duration: 30 },
  { id: 'fade', name: 'Degradê (Fade)', price: 60, duration: 40 },
  { id: 'social', name: 'Corte Social', price: 55, duration: 35 },
  { id: 'navalhado', name: 'Barba Navalhada', price: 40, duration: 25 },
  { id: 'combo', name: 'Combo (Corte + Barba)', price: 80, duration: 55 },
  { id: 'barba', name: 'Barba Tradicional', price: 35, duration: 25 },
  { id: 'pezinho', name: 'Pezinho', price: 20, duration: 10 },
  { id: 'platinado', name: 'Platinado', price: 120, duration: 90 },
]

const BARBERS = [
  { name: 'Felipe Duarte', title: 'Master Barber · Visagismo & Tesoura' },
  { name: 'Gustavo Ribeiro', title: 'Especialista em Degradê & Navalhado' },
  { name: 'Matheus Ferreira', title: 'Barba Tradicional & Toalha Quente' },
]

function formatDateBR(isoDate) {
  if (!isoDate) return ''
  // O Neon devolve colunas DATE como objeto Date (meia-noite UTC-3 = 03:00Z);
  // normaliza para "aaaa-mm-dd" antes de quebrar a string.
  const s = isoDate instanceof Date ? isoDate.toISOString().slice(0, 10) : String(isoDate).slice(0, 10)
  const [year, month, day] = s.split('-')
  return `${day}/${month}/${year}`
}

// Grade de horários IDÊNTICA à do site (src/utils/schedule.js — TIME_PERIODS).
// Manter as duas listas iguais: é o que faz site e WhatsApp oferecerem os
// mesmos horários, sempre lidos do mesmo banco (agendamentos confirmados).
const SITE_SLOTS = ['09:00', '09:45', '10:30', '11:15', '13:30', '14:15', '15:00', '16:30', '18:00', '18:45', '19:30', '20:15']

// Agora (data e hora) em America/Sao_Paulo — o servidor (Vercel) roda em UTC,
// então "hoje" e "já passou" precisam ser calculados no fuso da barbearia.
function nowInSaoPaulo() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const get = (type) => parts.find((p) => p.type === type)?.value ?? ''
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` }
}

function getAvailableTimesForDate(sql, date) {
  // Horários de funcionamento (iguais ao site):
  // Segunda a sexta: 9h às 21h · Sábado: 9h às 19h · Domingo: fechado
  const dayOfWeek = new Date(date + 'T00:00:00').getDay()
  if (dayOfWeek === 0) return [] // Domingo: sem agendamento

  const { date: todaySP, time: nowSP } = nowInSaoPaulo()
  if (date < todaySP) return [] // data passada: nenhum horário

  const closeTime = dayOfWeek === 6 ? '19:00' : '21:00' // 6 = sábado
  const isToday = date === todaySP

  const allTimes = SITE_SLOTS.filter(
    (t) => t < closeTime && (!isToday || t > nowSP), // hoje: só horários que ainda virão
  )

  // Filtrar horários LOTADOS (confirmados): o horário só some quando os três
  // profissionais já estão ocupados nele — mesma regra do site (StepTime).
  // Com 1 ou 2 ocupados, o horário continua na lista e a trava por
  // profissional acontece na etapa do profissional (checkConfirmedAvailability
  // + índice único no banco para confirmados).
  return sql`
    SELECT time, barber FROM bookings
    WHERE date = ${date} AND status = 'confirmed'
  `.then((bookings) => {
    const barbersByTime = new Map()
    for (const b of bookings) {
      if (!barbersByTime.has(b.time)) barbersByTime.set(b.time, new Set())
      barbersByTime.get(b.time).add(b.barber)
    }
    return allTimes.filter((t) => {
      const barbers = barbersByTime.get(t)
      return !barbers || barbers.size < BARBERS.length
    })
  })
}

export async function getConversation(phoneNumber) {
  const sql = getSql()
  if (!sql) return null
  await ensureSchema(sql)

  const [conv] = await sql`
    SELECT * FROM whatsapp_conversations
    WHERE phone_number = ${phoneNumber}
    AND expires_at > now()
    ORDER BY updated_at DESC
    LIMIT 1
  `
  return conv || null
}

export async function createConversation(phoneNumber, step = CONVERSATION_STEPS.START, data = {}) {
  const sql = getSql()
  if (!sql) return null
  await ensureSchema(sql)

  const [conv] = await sql`
    INSERT INTO whatsapp_conversations (phone_number, step, data)
    VALUES (${phoneNumber}, ${step}, ${JSON.stringify(data)}::jsonb)
    RETURNING *
  `
  return conv
}

export async function updateConversation(phoneNumber, step, data) {
  const sql = getSql()
  if (!sql) return null
  await ensureSchema(sql)

  const [conv] = await sql`
    UPDATE whatsapp_conversations
    SET step = ${step}, data = ${JSON.stringify(data)}::jsonb, updated_at = now(), expires_at = now() + interval '30 minutes'
    WHERE phone_number = ${phoneNumber} AND expires_at > now()
    RETURNING *
  `
  return conv
}

export async function deleteConversation(phoneNumber) {
  const sql = getSql()
  if (!sql) return
  await ensureSchema(sql)
  await sql`DELETE FROM whatsapp_conversations WHERE phone_number = ${phoneNumber}`
}

export async function getAvailableSlots(date) {
  const sql = getSql()
  if (!sql) return []
  await ensureSchema(sql)
  return getAvailableTimesForDate(sql, date)
}

export { SERVICES, BARBERS, CONVERSATION_STEPS, formatDateBR, shortCode }

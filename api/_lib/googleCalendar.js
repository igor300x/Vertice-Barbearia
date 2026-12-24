// ============================================================================
// api/_lib/googleCalendar.js — INTEGRAÇÃO GOOGLE CALENDAR
// ----------------------------------------------------------------------------
// Cria eventos no Google Calendar e agenda lembretes automáticos.
// Requer credenciais de Service Account com acesso ao Calendar.
// ============================================================================
import { google } from 'googleapis'

const SCOPES = ['https://www.googleapis.com/auth/calendar.events']

let calendarClient = null

function getCalendarClient() {
  if (calendarClient) return calendarClient

  const credentialsJson = process.env.GOOGLE_CALENDAR_CREDENTIALS
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary'

  // Se não tiver credenciais, desativa o Google Calendar mas não quebra o webhook
  if (!credentialsJson) {
    console.warn('⚠️ GOOGLE_CALENDAR_CREDENTIALS não configurado — Google Calendar desativado')
    return null
  }

  try {
    const credentials = JSON.parse(credentialsJson)
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: SCOPES,
    })
    calendarClient = google.calendar({ version: 'v3', auth })
    return { client: calendarClient, calendarId }
  } catch (error) {
    console.error('❌ Erro ao parsear GOOGLE_CALENDAR_CREDENTIALS:', error.message)
    console.warn('⚠️ Google Calendar desativado devido a erro de configuração')
    return null
  }
}

// Cria evento no Google Calendar
export async function createCalendarEvent(booking) {
  const cal = getCalendarClient()
  if (!cal) return { success: false, reason: 'not-configured' }

  const { client, calendarId } = cal

  const [year, month, day] = String(booking.date).split('-')
  const [hour, minute] = String(booking.time).split(':')

  const startDateTime = new Date(Date.UTC(year, month - 1, day, hour, minute))
  const endDateTime = new Date(startDateTime.getTime() + (booking.duration || 60) * 60 * 1000)

  // Ajusta para fuso do Brasil (UTC-3)
  const offset = -3 * 60 // minutos
  const startLocal = new Date(startDateTime.getTime() + offset * 60 * 1000)
  const endLocal = new Date(endDateTime.getTime() + offset * 60 * 1000)

  const event = {
    summary: `💈 ${booking.serviceName || 'Corte'} — ${booking.customerName}`,
    description: [
      `Barbearia: Vértice Barbearia`,
      `Profissional: ${booking.barber}`,
      `Serviço: ${booking.serviceName || 'Não informado'}`,
      `Cliente: ${booking.customerName}`,
      `Telefone: ${booking.customerPhone || 'Não informado'}`,
      `Código: ${booking.code}`,
      '',
      '✂️ Agendamento confirmado via WhatsApp Bot',
    ].join('\n'),
    start: {
      dateTime: startLocal.toISOString(),
      timeZone: 'America/Sao_Paulo',
    },
    end: {
      dateTime: endLocal.toISOString(),
      timeZone: 'America/Sao_Paulo',
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'popup', minutes: 24 * 60 }, // 1 dia antes
        { method: 'popup', minutes: 2 * 60 },  // 2 horas antes
        { method: 'popup', minutes: 30 },      // 30 min antes
      ],
    },
    extendedProperties: {
      private: {
        bookingCode: booking.code,
        whatsappId: booking.whatsappId || '',
      },
    },
  }

  try {
    const response = await client.events.insert({
      calendarId,
      resource: event,
      sendUpdates: 'none',
    })
    return { success: true, eventId: response.data.id, eventLink: response.data.htmlLink }
  } catch (error) {
    console.error('❌ Erro ao criar evento no Google Calendar:', error.message)
    return { success: false, reason: error.message }
  }
}

// Cancela evento no Google Calendar
export async function deleteCalendarEvent(eventId) {
  const cal = getCalendarClient()
  if (!cal) return { success: false, reason: 'not-configured' }

  const { client, calendarId } = cal

  try {
    await client.events.delete({ calendarId, eventId })
    return { success: true }
  } catch (error) {
    console.error('❌ Erro ao deletar evento do Google Calendar:', error.message)
    return { success: false, reason: error.message }
  }
}

// Busca evento pelo código do agendamento
export async function findEventByBookingCode(code) {
  const cal = getCalendarClient()
  if (!cal) return { success: false, reason: 'not-configured' }

  const { client, calendarId } = cal

  try {
    const now = new Date()
    const response = await client.events.list({
      calendarId,
      timeMin: now.toISOString(),
      privateExtendedProperty: `bookingCode=${code}`,
      maxResults: 1,
    })
    const event = response.data.items?.[0]
    return event ? { success: true, event } : { success: false, reason: 'not-found' }
  } catch (error) {
    console.error('❌ Erro ao buscar evento no Google Calendar:', error.message)
    return { success: false, reason: error.message }
  }
}

// Formata data/hora para exibição
export function formatEventDateTime(event) {
  if (!event?.start?.dateTime) return ''
  const date = new Date(event.start.dateTime)
  return date.toLocaleString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })
}
// ============================================================================
// api/whatsapp.js — WEBHOOK DO ROBÔ DE CONFIRMAÇÃO (WhatsApp Cloud API)
// ----------------------------------------------------------------------------
// Fluxo:
// 1) Cliente envia o resumo do agendamento (texto do site) para o número.
// 2) O robô grava a reserva como PENDENTE e responde com boas-vindas +
//    botões [Confirmar horário] [Mudar horário].
// 3) Ao tocar em Confirmar, o horário é gravado como CONFIRMADO no banco
//    (com trava contra duplicidade) e o site passa a bloqueá-lo para todos.
// Callback de verificação (GET) e recebimento (POST) no mesmo endpoint:
//   https://SEU-DOMÍNIO/api/whatsapp
// bodyParser desligado: lemos o corpo cru manualmente (necessário para
// conferir a assinatura da Meta e evitar lentidão do parser padrão).
// ============================================================================
import {
  checkConfirmedAvailability,
  confirmBookingByCode,
  createPendingBooking,
  isDatabaseConfigured,
} from './_lib/db.js'
import { sendBookingButtons, sendText, verifyMetaSignature } from './_lib/meta.js'
import { parseBookingMessage } from './_lib/parseBooking.js'

export const config = { api: { bodyParser: false } }

const SITE_URL = process.env.SITE_URL || 'https://bok-kohl.vercel.app'

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function formatSummary(booking) {
  const [year, month, day] = String(booking.date).split('-')
  return [
    'Olá! Seja bem-vindo à Vértice Barbearia.',
    '',
    'Recebemos seu pedido de agendamento:',
    `Serviço: ${(booking.services ?? []).join(' + ') || 'Não informado'}`,
    `Data: ${day}/${month}/${year}`,
    `Horário: ${booking.time}`,
    `Profissional: ${booking.barber}`,
    '',
    'Toque em Confirmar horário para bloquear esse horário na agenda.',
  ].join('\n')
}

async function handleIncomingText(message) {
  const from = message.from
  const body = message.text?.body ?? ''
  const parsed = parseBookingMessage(body)

  if (parsed && isDatabaseConfigured()) {
    // Trava ANTES dos botões: profissional já ocupado (ou horário lotado)
    // recebe aviso imediato, sem oferecer confirmação que vai falhar depois.
    const check = await checkConfirmedAvailability(parsed.date, parsed.time, parsed.barber)
    if (!check.available) {
      const [year, month, day] = parsed.date.split('-')
      await sendText(
        from,
        check.reason === 'barber-busy'
          ? [
              `Ops! ${parsed.barber} já tem um agendamento confirmado às ${parsed.time} em ${day}/${month}/${year}.`,
              '',
              'Um profissional não pode atender dois clientes no mesmo horário.',
              '',
              `Escolha outro horário ou profissional: ${SITE_URL}/agendamento`,
            ].join('\n')
          : [
              `Ops! O horário das ${parsed.time} em ${day}/${month}/${year} lotou (todos os profissionais ocupados).`,
              '',
              `Escolha outro horário: ${SITE_URL}/agendamento`,
            ].join('\n'),
      )
      return
    }

    const pending = await createPendingBooking({
      ...parsed,
      customerPhone: from,
      whatsappId: from,
    })

    if (pending) {
      await sendBookingButtons(from, {
        code: pending.code,
        summary: formatSummary(pending),
      })
      return
    }
  }

  await sendText(
    from,
    [
      'Olá! Seja bem-vindo à Vértice Barbearia.',
      '',
      'Para agendar, escolha o serviço, a data e o horário no nosso site — o resumo chega aqui pronto e você confirma com um toque no botão.',
      '',
      `Agendar agora: ${SITE_URL}/agendamento`,
    ].join('\n'),
  )
}

async function handleButtonReply(message) {
  const from = message.from
  const reply = message.interactive?.button_reply
  if (!reply?.id) return

  const [action, code] = reply.id.split(':')
  if (!code) return

  if (action === 'remarcar') {
    await sendText(
      from,
      [
        'Sem problemas! Vamos escolher outro horário.',
        '',
        `Escolha o novo dia e horário aqui: ${SITE_URL}/agendamento`,
        '',
        'Se preferir, responda esta mensagem que a recepção ajuda você.',
      ].join('\n'),
    )
    return
  }

  if (action !== 'confirmar') return

  const result = await confirmBookingByCode(code)

  if (result.ok) {
    await sendText(
      from,
      [
        'Horário confirmado!',
        '',
        'Seu horário está bloqueado na agenda e reservado para você.',
        `Código do agendamento: ${code}`,
        '',
        'Qualquer imprevisto, responda aqui para remarcar. Obrigado!',
      ].join('\n'),
    )
    return
  }

  if (result.reason === 'barber-busy') {
    await sendText(
      from,
      [
        'Ops! Esse horário acabou de ser ocupado por outro cliente com o mesmo profissional.',
        '',
        `Escolha outro horário aqui: ${SITE_URL}/agendamento`,
      ].join('\n'),
    )
    return
  }

  if (result.reason === 'slot-full') {
    await sendText(
      from,
      [
        'Ops! Esse horário lotou (todos os profissionais já têm atendimento nesse horário).',
        '',
        `Escolha outro horário aqui: ${SITE_URL}/agendamento`,
      ].join('\n'),
    )
    return
  }

  await sendText(
    from,
    `Não encontrei esse agendamento. Faço um novo aqui: ${SITE_URL}/agendamento`,
  )
}

export default async function handler(req, res) {
  // Verificação do webhook ao cadastrar a URL no painel da Meta.
  if (req.method === 'GET') {
    const mode = req.query?.hub?.mode ?? req.query?.['hub.mode']
    const token = req.query?.hub?.verify_token ?? req.query?.['hub.verify_token']
    const challenge = req.query?.hub?.challenge ?? req.query?.['hub.challenge']

    if (mode === 'subscribe' && token && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      return res.status(200).send(String(challenge ?? ''))
    }
    return res.status(403).json({ error: 'verify_token inválido' })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' })
  }

  try {
    const rawBody = await readRawBody(req)
    const signature = req.headers['x-hub-signature-256']

    if (!verifyMetaSignature(rawBody, signature, process.env.META_APP_SECRET ?? '')) {
      return res.status(401).json({ error: 'assinatura inválida' })
    }

    const payload = JSON.parse(rawBody || '{}')
    const entries = payload.entry ?? []

    for (const entry of entries) {
      for (const change of entry.changes ?? []) {
        const messages = change.value?.messages ?? []
        for (const message of messages) {
          if (message.type === 'text') await handleIncomingText(message)
          if (message.type === 'interactive') await handleButtonReply(message)
        }
      }
    }

    return res.status(200).json({ received: true })
  } catch (error) {
    console.error('Erro no webhook do WhatsApp:', error)
    // 200 mesmo assim: evita a Meta reenviar a mesma mensagem em loop.
    return res.status(200).json({ received: true, error: 'erro interno tratado' })
  }
}

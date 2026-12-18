// ============================================================================
// api/_lib/meta.js — ENVIO DE MENSAGENS PELA WHATSAPP CLOUD API (Meta)
// ----------------------------------------------------------------------------
// Requer as variáveis WHATSAPP_TOKEN e WHATSAPP_PHONE_NUMBER_ID (ver
// WHATSAPP-SETUP.md). Sem elas, o envio é pulado (retorna { skipped: true })
// para o webhook nunca quebrar em ambiente sem configuração.
// ============================================================================
import { createHmac, timingSafeEqual } from 'node:crypto'

const API_VERSION = 'v21.0'

function metaConfig() {
  return {
    token: process.env.WHATSAPP_TOKEN ?? '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID ?? '',
  }
}

async function sendPayload(payload) {
  const { token, phoneNumberId } = metaConfig()
  if (!token || !phoneNumberId) return { skipped: true }

  const response = await fetch(
    `https://graph.facebook.com/${API_VERSION}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messaging_product: 'whatsapp', ...payload }),
    },
  )

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Meta WhatsApp API respondeu ${response.status}: ${errorText}`)
  }

  return response.json()
}

export function sendText(to, body) {
  return sendPayload({ to, type: 'text', text: { body } })
}

// Mensagem interativa com os botões Confirmar / Mudar horário.
// Só pode ser usada dentro da janela de 24h após o cliente escrever
// (é o caso: o robô responde à mensagem de agendamento que ele enviou).
export function sendBookingButtons(to, { code, summary }) {
  return sendPayload({
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: summary },
      action: {
        buttons: [
          {
            type: 'reply',
            reply: { id: `confirmar:${code}`, title: 'Confirmar horário' },
          },
          {
            type: 'reply',
            reply: { id: `remarcar:${code}`, title: 'Mudar horário' },
          },
        ],
      },
    },
  })
}

// Confere a assinatura do webhook (X-Hub-Signature-256) com o app secret.
export function verifyMetaSignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret || !signatureHeader?.startsWith('sha256=')) return true

  const expected = createHmac('sha256', appSecret).update(rawBody).digest('hex')
  const received = signatureHeader.slice('sha256='.length)

  if (expected.length !== received.length) return false
  return timingSafeEqual(Buffer.from(expected), Buffer.from(received))
}

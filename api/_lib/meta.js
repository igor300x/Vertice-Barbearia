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

// Indicador "digitando..." no WhatsApp (best-effort: se a Meta recusar,
// quem chama apenas ignora o erro e segue o fluxo).
export function sendTypingIndicator(to, messageId) {
  if (!messageId) return Promise.resolve({ skipped: true })
  return sendPayload({
    recipient_type: 'individual',
    to,
    status: 'read',
    message_id: messageId,
    typing_indicator: { type: 'text' },
  })
}

// Baixa um arquivo de mídia do WhatsApp (áudio/imagem) pela Graph API:
// primeiro troca o media id pela URL temporária, depois baixa os bytes.
// Sem token configurado devolve null (quem chama trata como indisponível).
export async function downloadWhatsAppMedia(mediaId) {
  const { token } = metaConfig()
  if (!token || !mediaId) return null

  const infoResponse = await fetch(`https://graph.facebook.com/${API_VERSION}/${mediaId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!infoResponse.ok) {
    throw new Error(`Meta não retornou a mídia ${mediaId} (${infoResponse.status}).`)
  }

  const info = await infoResponse.json()
  if (!info.url) return null

  const fileResponse = await fetch(info.url, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!fileResponse.ok) {
    throw new Error(`Falha ao baixar a mídia ${mediaId} (${fileResponse.status}).`)
  }

  const buffer = Buffer.from(await fileResponse.arrayBuffer())
  return { buffer, mimeType: info.mime_type || 'audio/ogg' }
}

// Mensagem com imagem no topo e o texto como legenda (header + body).
export function sendImage(to, link, caption) {
  return sendPayload({ to, type: 'image', image: { link, caption } })
}

// Mensagem interativa com os botões Confirmar / Mudar horário.
// Só pode ser usada dentro da janela de 24h após o cliente escrever
// (é o caso: o robô responde à mensagem de agendamento que ele enviou).
export function sendBookingButtons(to, { code, summary, buttons, header, footer }) {
  return sendPayload({
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      ...(header ? { header } : {}),
      body: { text: summary },
      ...(footer ? { footer: { text: footer } } : {}),
      action: {
        buttons: buttons || [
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

// Mensagem interativa em formato de LISTA (1 botão abre a lista de opções).
// Usada no resumo final, que tem 4 opções — o WhatsApp só permite 3 botões
// de resposta por mensagem, então a lista é o jeito de oferecer as 4.
export function sendListMessage(to, { bodyText, buttonLabel, sectionTitle, rows }) {
  return sendPayload({
    to,
    type: 'interactive',
    interactive: {
      type: 'list',
      body: { text: bodyText },
      action: {
        button: buttonLabel,
        sections: [{ title: sectionTitle, rows }],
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

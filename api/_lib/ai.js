// ============================================================================
// api/_lib/ai.js — ASSISTENTE INTELIGENTE (Google Gemini / AI Studio)
// ----------------------------------------------------------------------------
// Reserva inteligente do robô do WhatsApp: responde dúvidas fora das opções
// do menu/FAQ (com a mesma base do assistente do site), mas NUNCA agenda,
// cancela ou remarcar por conta própria — isso continua no fluxo passo a
// passo do webhook, com o banco como fonte da verdade.
//
// Requer a variável GEMINI_API_KEY na Vercel (Settings → Environment
// Variables, Production — mesmo lugar do token do WhatsApp). Sem a chave,
// tudo devolve null e o robô se comporta exatamente como antes.
// ============================================================================
import { SERVICES, BARBERS } from './db.js'

const SITE_URL = process.env.SITE_URL || 'https://bok-kohl.vercel.app'
const DEFAULT_MODEL = 'gemini-2.5-flash'
const TIMEOUT_MS = 15000

export function isAiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim())
}

// Base de conhecimento: dúvidas do assistente do site + dados reais do robô
// (serviços, preços e durações são os mesmos do fluxo de agendamento aqui).
function buildKnowledgeBase() {
  const services = SERVICES.map((s) => `${s.name} — R$ ${s.price},00 — ${s.duration} min`).join('\n')
  const barbers = BARBERS.map((b) => `${b.name} — ${b.title}`).join('\n')

  return [
    'VÉRTICE BARBEARIA — Barbearia masculina de alto padrão no Belvedere, Belo Horizonte.',
    'Slogan: Estilo é a sua assinatura.',
    '',
    'TELEFONE / WHATSAPP DA RECEPÇÃO: +55 31 98442-1080 (link: https://wa.me/5531984421080). Se pedirem o número ou como falar com a recepção, informe este número.',
    'Instagram: @vertice.barbearia (https://instagram.com/vertice.barbearia). Se pedirem o Instagram ou a rede social, informe o usuário e o link.',
    '',
    'ENDEREÇO: Rua Ludovico Muratori, 265 — Belvedere, Belo Horizonte/MG (a 5 min do BH Shopping).',
    `Maps: https://maps.google.com/?q=Rua+Ludovico+Muratori,+265,+Belvedere,+Belo+Horizonte,+MG`,
    '',
    'HORÁRIO DE FUNCIONAMENTO: segunda a sexta das 09h às 21h; sábado das 09h às 19h; domingo fechado.',
    '',
    'SERVIÇOS (nome — preço — duração):',
    services,
    'Todos incluem consultoria de visagismo, lavagem e acabamento na navalha.',
    '',
    'BARBEIROS:',
    barbers,
    '',
    'PAGAMENTO: PIX, cartão de débito/crédito e dinheiro. Pagamento no local, após o serviço. Sem taxa de reserva.',
    'CANCELAMENTO/REMARCAÇÃO: sem custo até 2 horas antes do horário, avisando a recepção.',
    '',
    'COMO AGENDAR: pelo site em ' + SITE_URL + '/agendamento (escolher serviço, data, horário e confirmar pelo WhatsApp) ou aqui no WhatsApp digitando "agendar". Catálogo completo em ' + SITE_URL + '/cortes.',
    'DIFERENCIAIS: equipe sênior (master barbers), lounge reservado com café especial, pontualidade real (o horário começa no horário, sem fila) e materiais esterilizados.',
    'NÚMEROS DA CASA: 12+ anos de tradição, 8.400+ cortes realizados, avaliação média 4,9 e 98% de pontualidade.',
  ].join('\n')
}

const SYSTEM_INSTRUCTION = [
  'Você é o assistente virtual da Vértice Barbearia, atendendo pelo WhatsApp.',
  'Responda em português (Brasil), de forma curta, cordial e com espaçamento entre frases (parágrafos ou bullets com •).',
  'Use SOMENTE as informações da base abaixo. Nunca invente horários livres, preços, serviços, endereços ou políticas.',
  'Você NÃO confirma, cancela nem remarcar agendamentos e NÃO verifica disponibilidade: para agendar, oriente a digitar "agendar" aqui ou acessar o site; para remarcar/cancelar, oriente o menu/opção "Meus agendamentos" ou a recepção.',
  'Se pedirem o telefone/WhatsApp da recepção, informe +55 31 98442-1080.',
  'Se perguntarem sobre Instagram, horário de funcionamento, endereço, telefone, preços, serviços, barbeiros ou pagamento, responda diretamente com os dados da base abaixo.',
  'Se a dúvida não estiver na base ou for algo pessoal/complexo, diga que a recepção pode ajudar e informe o número acima.',
  'Nunca peça senha, código bancário ou dados sensíveis.',
  '',
  'BASE DE CONHECIMENTO:',
  buildKnowledgeBase(),
].join('\n')

// Pergunta livre do cliente → resposta da IA (ou null se não configurada/falhar).
export async function askVerticeAssistant(question) {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  const text = String(question ?? '').trim()
  if (!apiKey || !text) return null

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: 'user', parts: [{ text: text.slice(0, 1000) }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 600 },
        }),
      },
    )

    if (!response.ok) {
      console.error(`Gemini respondeu ${response.status} (modelo ${model}).`)
      return null
    }

    const data = await response.json()
    const parts = data?.candidates?.[0]?.content?.parts ?? []
    const answer = parts.map((p) => p?.text ?? '').join('').trim()
    return answer ? answer.slice(0, 4000) : null
  } catch (error) {
    console.error('Assistente IA indisponível:', error?.message ?? error)
    return null
  } finally {
    clearTimeout(timer)
  }
}

// Áudio do cliente (nota de voz/arquivo) → transcrição em texto (ou null).
// A transcrição entra no webhook como se tivesse sido digitada: vale como
// resposta nas etapas do agendamento, no FAQ e na IA de texto.
const MAX_AUDIO_BYTES = 12 * 1024 * 1024

export async function transcribeAudio(media) {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey || !media?.buffer?.length || media.buffer.length > MAX_AUDIO_BYTES) return null

  // WhatsApp manda "audio/ogg; codecs=opus" — a API aceita só o tipo base.
  const mimeType = String(media.mimeType || 'audio/ogg').split(';')[0].trim().toLowerCase()
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { mimeType, data: media.buffer.toString('base64') } },
                {
                  text: 'Transcreva fielmente o que foi falado no áudio, em português, retornando APENAS a transcrição, sem comentários. Escreva números como algarismos (ex.: "dois" vira "2").',
                },
              ],
            },
          ],
          generationConfig: { temperature: 0 },
        }),
      },
    )

    if (!response.ok) {
      console.error(`Gemini (transcrição) respondeu ${response.status} (modelo ${model}).`)
      return null
    }

    const data = await response.json()
    const parts = data?.candidates?.[0]?.content?.parts ?? []
    const transcript = parts.map((p) => p?.text ?? '').join('').trim()
    return transcript ? transcript.slice(0, 2000) : null
  } catch (error) {
    console.error('Transcrição de áudio indisponível:', error?.message ?? error)
    return null
  } finally {
    clearTimeout(timer)
  }
}

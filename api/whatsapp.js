// ============================================================================
// api/whatsapp.js — WEBHOOK DO ROBÔ DE CONFIRMAÇÃO (WhatsApp Cloud API)
// ----------------------------------------------------------------------------
// Fluxos suportados:
// 1. RESUMO DO SITE: cliente envia o texto formatado do site → robô cria reserva
//    pendente e responde com botões [Confirmar horário] [Mudar horário].
// 2. CONVERSA PASSO A PASSO: cliente manda "oi" ou pergunta → robô detecta que não
//    é um resumo de agendamento e inicia fluxo conversacional:
//    - Saudação + "Gostaria de marcar um horário?"
//    - Pergunta serviço → data → horário → profissional → nome → confirma
//    - No fim, cria a reserva pendente e manda os mesmos botões de confirmação.
// 3. FAQ POR PALAVRAS-CHAVE: se a mensagem bate com FAQ (horário, pagamento, etc.),
//    responde direto sem sair do fluxo.
// ============================================================================
import {
  checkConfirmedAvailability,
  confirmBookingByCode,
  cancelBookingByCode,
  createPendingBooking,
  isDatabaseConfigured,
  getConversation,
  createConversation,
  updateConversation,
  deleteConversation,
  getAvailableSlots,
  SERVICES,
  BARBERS,
  CONVERSATION_STEPS,
  formatDateBR,
  shortCode,
  getSql,
  ensureSchema,
} from './_lib/db.js'
import { createCalendarEvent, findEventByBookingCode, deleteCalendarEvent } from './_lib/googleCalendar.js'
import { askVerticeAssistant, transcribeAudio } from './_lib/ai.js'
import { sendBookingButtons, sendImage, sendText, sendTypingIndicator, downloadWhatsAppMedia, verifyMetaSignature } from './_lib/meta.js'
import { parseBookingMessage } from './_lib/parseBooking.js'

// Dados da barbearia (para uso no formato de mensagem e referências)
export const SITE = {
  name: 'Vértice Barbearia',
  address: {
    street: 'Rua Ludovico Muratori, 265',
    district: 'Belvedere',
    city: 'Belo Horizonte, MG',
    reference: 'A 5 min do BH Shopping',
    mapsUrl: 'https://maps.google.com/?q=Rua+Ludovico+Muratori,+265,+Belvedere,+Belo+Horizonte,+MG',
  },
}

export const config = { api: { bodyParser: false } }

const SITE_URL = process.env.SITE_URL || 'https://bok-kohl.vercel.app'

// FAQs simplificadas (mesmo conteúdo do chatbot do site)
const FAQS = [
  {
    keywords: ['horário', 'horario', 'abre', 'fecha', 'funciona', 'domingo', 'hora'],
    answer:
      '🕐 Funcionamos de segunda a sexta das 09h às 21h e aos sábados das 09h às 19h. Domingos somos fechados.',
  },
  {
    keywords: ['pagamento', 'pagar', 'cartão', 'cartao', 'pix', 'dinheiro', 'aceita'],
    answer:
      '💳 Aceitamos PIX, cartão de débito/crédito e dinheiro. O pagamento é feito no local, após o serviço.',
  },
  {
    keywords: ['endereço', 'endereco', 'onde fica', 'localização', 'localizacao', 'chegar', 'belvedere'],
    answer:
      '📍 Estamos na Rua Ludovico Muratori, 265 — Belvedere, Belo Horizonte/MG. A 5 min do BH Shopping.',
  },
  {
    keywords: ['telefone', 'número', 'numero', 'contato', 'atendente', 'recepção', 'recepcao'],
    answer:
      '📞 Nosso WhatsApp/recepção: +55 31 98442-1080 (https://wa.me/5531984421080). 🕐 Segunda a sexta: 09h–21h · Sábado: 09h–19h · Domingo: fechado.',
  },
  {
    keywords: ['instagram', 'insta', 'rede social', 'redes sociais'],
    answer:
      '📸 Nosso Instagram: @vertice.barbearia (https://instagram.com/vertice.barbearia). Lá você vê fotos dos cortes, do salão e as novidades da casa.',
  },
  {
    keywords: ['cancelar', 'remarcar', 'mudar', 'desmarcar', 'atraso', 'cancelamento'],
    answer:
      '🔄 Para remarcar ou cancelar sem custo, avise nossa recepção pelo WhatsApp com até 2 horas de antecedência.',
  },
  {
    keywords: ['barbeiro', 'barbeiros', 'profissional', 'profissionais', 'equipe', 'felipe', 'gustavo', 'matheus'],
    answer:
      '💈 Nossa equipe:\n• Felipe Duarte — Master Barber · Visagismo & Tesoura\n• Gustavo Ribeiro — Especialista em Degradê & Navalhado\n• Matheus Ferreira — Barba Tradicional & Toalha Quente',
  },
  {
    keywords: ['serviço', 'servicos', 'corte', 'barba', 'platinado', 'fade', 'social', 'navalha', 'pezinho', 'combo', 'oferecem', 'serviços'],
    answer:
      '✂️ Oferecemos:\n• Corte Clássico (R$ 50, 30min)\n• Degradê / Fade (R$ 60, 40min)\n• Corte Social (R$ 55, 35min)\n• Barba Navalhada (R$ 40, 25min)\n• Combo Corte + Barba (R$ 80, 55min)\n• Barba Tradicional (R$ 35, 25min)\n• Pezinho / Acabamento (R$ 20, 10min)\n• Platinado / Coloração (R$ 120, 90min)\n\nTodos incluem consultoria de visagismo, lavagem e acabamento na navalha.',
  },
  {
    keywords: ['preço', 'preco', 'valor', 'custa', 'quanto', 'preços', 'valores'],
    answer:
      '💰 Valores a partir de R$ 20 (Pezinho) até R$ 120 (Platinado). O Combo Corte + Barba sai por R$ 80. Ver catálogo completo: https://bok-kohl.vercel.app/cortes',
  },
  {
    keywords: ['tempo', 'duração', 'duracao', 'demora', 'minutos', 'horas', 'quanto tempo'],
    answer:
      '⏱️ Duração média: Corte Clássico 30min, Degradê 40min, Corte Social 35min, Navalhado 25min, Combo 55min, Barba 25min, Pezinho 10min, Platinado 90min.',
  },
]

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

// O Neon devolve colunas DATE como objeto Date; normaliza para "aaaa-mm-dd".
function isoFromDbDate(value) {
  if (!value) return ''
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10)
}

function formatSummary(booking) {
  const isoDate = isoFromDbDate(booking.date)
  const [year, month, day] = isoDate.split('-')
  const dateObj = new Date(isoDate + 'T00:00:00')
  const weekday = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' })
  const monthName = dateObj.toLocaleDateString('pt-BR', { month: 'long' })

  // O registro do banco usa customer_name; o resumo do site usa customerName.
  const nomeCliente = (booking.customerName ?? booking.customer_name ?? '').trim() || 'Cliente'
  const servicos = (booking.services ?? []).join(' + ') || 'Não informado'
  const totalValor = Number(booking.total ?? 0)
  const valor = totalValor > 0 ? `R$ ${totalValor.toFixed(2).replace('.', ',')}` : 'Não informado'
  const observacao = (booking.notes ?? '').trim()
  const mostrarObs = observacao !== '' && observacao.toLowerCase() !== 'nenhuma'

  const linhas = [
    '✂️ *VÉRTICE BARBEARIA*',
    '━━━━━━━━━━━━━',
    '',
    `👋 Olá, ${nomeCliente}!`,
    '',
    '📋 *Confira seu agendamento:*',
    '',
    `✂️ *Serviço:* ${servicos}`,
    '',
    `📅 *Data:* ${weekday}, ${day} de ${monthName} de ${year}`,
    '',
    `⏰ *Horário:* ${booking.time}`,
    '',
    `💈 *Profissional:* ${booking.barber}`,
    '',
    `💳 *Valor:* ${valor}`,
  ]

  if (mostrarObs) {
    linhas.push('', `📝 *Observação:* ${observacao}`)
  }

  linhas.push('', '✅ Toque em "Confirmar presença" para bloquear seu horário.')

  return linhas.join('\n')
}

function matchFAQ(text) {
  const lower = text.toLowerCase()
  for (const faq of FAQS) {
    if (faq.keywords.some((kw) => lower.includes(kw))) {
      return faq.answer
    }
  }
  return null
}

function isGreeting(text) {
  // Normaliza: minúsculo, sem acentos, sem pontuação ("Olá, boa tarde!" → "ola boa tarde").
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (normalized.length < 3) return true

  const saudacoes = [
    'oi',
    'ola',
    'bom dia',
    'boa tarde',
    'boa noite',
    'e ai',
    'tudo bem',
    'tudo bom',
    'tem alguem ai',
    'alguem ai',
    'hello',
    'hi',
    'hey',
    'menu',
    'ajuda',
    'help',
    'comecar',
    'iniciar',
    'quero agendar',
    'quero marcar',
    'marcar horario',
    'agendar',
  ]

  // Casa a saudação como palavra(s) inteira(s) em qualquer posição da frase:
  // "ola boa tarde", "tem alguem ai", "e ai tudo bem" são reconhecidos.
  return saudacoes.some((s) => new RegExp(`(^|\\s)${s}(\\s|$)`).test(normalized))
}

async function handleIncomingAudio(message) {
  const from = message.from
  const mediaId = message.audio?.id
  if (!from || !mediaId) return

  // "digitando..." enquanto baixa/transcreve (best-effort, nunca trava).
  try {
    await sendTypingIndicator(from, message.id)
  } catch {
    // Indicador é opcional.
  }

  let transcript = null
  try {
    const media = await downloadWhatsAppMedia(mediaId)
    transcript = await transcribeAudio(media)
  } catch (error) {
    console.error('Falha ao processar áudio do cliente:', error?.message ?? error)
  }

  if (!transcript) {
    await sendText(from, '🎙️ Não consegui entender o áudio. Pode tentar de novo mais perto do microfone ou digitar a mensagem?')
    return
  }

  // A partir daqui, o áudio vale como texto digitado (agendamento, FAQ, IA).
  await handleIncomingText({ ...message, text: { body: transcript } })
}

async function handleIncomingText(message) {
  const from = message.from
  const body = message.text?.body ?? ''
  const trimmed = body.trim()

  // 0) A palavra "menu" interrompe qualquer fluxo e abre o menu principal.
  //    (O menu NUMÉRICO 1-4 só é tratado mais abaixo, quando NÃO há conversa
  //    em andamento — senão "1" do serviço/profissional seria confundido.)
  const lowerTrimmed = trimmed.toLowerCase()
  if (['menu', 'opções', 'opcoes', 'ajuda', 'help'].includes(lowerTrimmed)) {
    await deleteConversation(from)
    await sendMainMenu(from)
    return
  }

  // 1) Tenta parsear como resumo de agendamento do site
  const parsed = parseBookingMessage(body)

  if (parsed && isDatabaseConfigured()) {
    // É um resumo válido → fluxo original (botões de confirmação)
    const check = await checkConfirmedAvailability(parsed.date, parsed.time, parsed.barber)
    if (!check.available) {
      const [year, month, day] = parsed.date.split('-')
      await sendText(
        from,
        check.reason === 'barber-busy'
          ? [
              `⚠️ ${parsed.barber} já tem um agendamento confirmado às ${parsed.time} em ${day}/${month}/${year}.`,
              '',
              'Um profissional não pode atender dois clientes no mesmo horário.',
              '',
              `Escolha outro horário ou profissional: ${SITE_URL}/agendamento`,
            ].join('\n')
          : [
              `⚠️ O horário das ${parsed.time} em ${day}/${month}/${year} lotou (todos os profissionais ocupados).`,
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
        header: {
          type: 'image',
          image: { link: SITE_URL + '/images/salon-wide.jpg' },
        },
        summary: formatSummary({ ...pending, notes: parsed.notes }),
        footer: 'Vértice Barbearia',
        buttons: [
          {
            type: 'reply',
            reply: { id: `confirmar:${pending.code}`, title: 'Confirmar presença' },
          },
          {
            type: 'reply',
            reply: { id: `remarcar:${pending.code}`, title: 'Mudar horário' },
          },
          {
            type: 'reply',
            reply: { id: `cancelar:${pending.code}`, title: 'Cancelar' },
          },
        ],
      })
      return
    }
  }

  // 2) Conversa em andamento tem prioridade sobre menu numérico e FAQ:
  //    digitar "1" para serviço/data/horário/profissional NÃO pode cair no menu.
  const conv = await getConversation(from)
  if (conv) {
    await handleConversationStep(from, conv, body)
    return
  }

  // 3) Sem conversa ativa: opções do menu (1, 2, 3, 4)
  if (await handleMenuOption(from, trimmed)) {
    return
  }

  // 4) Não é um resumo → verifica FAQ
  const faqAnswer = matchFAQ(body)
  if (faqAnswer) {
    await sendText(from, faqAnswer + '\n\n' + 'Precisa de mais algo? Digite "menu" para ver as opções.')
    return
  }

  // 5) Saudação pura mantém o fluxo; pergunta fora do FAQ passa pela IA
  //    (Gemini, se GEMINI_API_KEY estiver configurada) antes de desistir.
  const isQuestion = body.includes('?')
  if (isGreeting(body) && !isQuestion) {
    await startConversation(from)
    return
  }

  const aiStartedAt = Date.now()
  try {
    await sendTypingIndicator(from, message.id)
  } catch {
    // Indicador é opcional: qualquer erro aqui não pode travar a resposta.
  }
  const aiAnswer = await askVerticeAssistant(body)
  if (aiAnswer) {
    // Tempo de resposta humano: a resposta da IA só chega ao cliente depois
    // de 3,5–8s no total (contando o tempo de geração), nunca instantânea.
    const humanWaitMs = 3500 + Math.random() * 4500
    const elapsedMs = Date.now() - aiStartedAt
    if (elapsedMs < humanWaitMs) {
      await new Promise((resolve) => setTimeout(resolve, humanWaitMs - elapsedMs))
    }
    await sendText(
      from,
      aiAnswer + '\n\n' + 'Se quiser agendar, digite "agendar" ou acesse: ' + SITE_URL + '/agendamento',
    )
    return
  }

  if (isGreeting(body)) {
    await startConversation(from)
    return
  }

  // 6) Mensagem não reconhecida: apresenta botões interativos
  // (agendar / ver horários / acessar o site), sem exigir digitação.
  await sendUnrecognizedHelp(from)
}

// Saudação conforme o horário de Brasília (o servidor roda em UTC):
// 06h–11h59 Bom dia · 12h–17h59 Boa tarde · demais horários Boa noite.
function saudacaoPorHorario() {
  const hour = Number(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hourCycle: 'h23' }).format(
      new Date(),
    ),
  )
  if (hour >= 6 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

async function startConversation(phoneNumber) {
  await createConversation(phoneNumber, CONVERSATION_STEPS.ASK_SERVICE, {})

  const servicesList = SERVICES.map((s, i) => `${i + 1}. ${s.name} — R$ ${s.price},00`).join('\n')

  const mensagem = [
    '✂️ *VÉRTICE BARBEARIA*',
    '━━━━━━━━━━━━━',
    '',
    `Olá! ${saudacaoPorHorario()}! 👋`,
    '',
    'Gostaria de marcar um horário?',
    '',
    '📋 *Passo 1 de 6 — Escolha o serviço:*',
    servicesList,
    '',
    'Responda apenas com o número do serviço (ex.: 1).',
  ].join('\n')

  // Apresentação com a foto da home do site no topo (header + body);
  // se a imagem falhar, envia só o texto.
  try {
    await sendImage(phoneNumber, SITE_URL + '/images/salon-wide.jpg', mensagem)
  } catch {
    await sendText(phoneNumber, mensagem)
  }
}

async function handleConversationStep(phoneNumber, conv, text) {
  const step = conv.step
  const data = conv.data || {}

  // Novos estados de conversa para menu
  if (step === 'choosing_remarcar' || step === 'choosing_cancel' || step === 'confirm_cancel' || step === 'viewing_appointments') {
    await handleChoosingConversation(phoneNumber, conv, text)
    return
  }

  switch (step) {
    case CONVERSATION_STEPS.ASK_SERVICE:
      await handleAskService(phoneNumber, data, text)
      break
    case CONVERSATION_STEPS.ASK_DATE:
      await handleAskDate(phoneNumber, data, text)
      break
    case CONVERSATION_STEPS.ASK_TIME:
      await handleAskTime(phoneNumber, data, text)
      break
    case CONVERSATION_STEPS.ASK_BARBER:
      await handleAskBarber(phoneNumber, data, text)
      break
    case CONVERSATION_STEPS.ASK_NAME:
      await handleAskName(phoneNumber, data, text)
      break
    case CONVERSATION_STEPS.ASK_PHONE:
      await handleAskPhone(phoneNumber, data, text)
      break
    case CONVERSATION_STEPS.CONFIRM:
      await handleConfirmStep(phoneNumber, data, text)
      break
    default:
      await startConversation(phoneNumber)
  }
}

async function handleAskService(phoneNumber, data, text) {
  const trimmed = text.trim().toLowerCase()

  // Tenta por número
  const num = parseInt(trimmed, 10)
  let service = null
  if (!isNaN(num) && num >= 1 && num <= SERVICES.length) {
    service = SERVICES[num - 1]
  } else {
    // Tenta por nome (parcial)
    service = SERVICES.find((s) => s.name.toLowerCase().includes(trimmed) || trimmed.includes(s.id))
  }

  if (!service) {
    await sendText(
      phoneNumber,
      '❌ Não encontrei esse serviço. Responda apenas com o número (1 a ' + SERVICES.length + ').',
    )
    return
  }

  data.serviceId = service.id
  data.serviceName = service.name
  data.servicePrice = service.price
  data.serviceDuration = service.duration

  await updateConversation(phoneNumber, CONVERSATION_STEPS.ASK_DATE, data)

  // Próximas datas disponíveis (próximos 14 dias, excluindo domingos)
  const dates = []
  const today = new Date()
  for (let i = 0; dates.length < 10; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (d.getDay() !== 0) {
      // não domingo
      dates.push(d)
    }
  }

  const datesList = dates
    .map((d, i) => `${i + 1}. ${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}`)
    .join('\n')

  await sendText(
    phoneNumber,
    [
      `✅ Serviço: ${service.name} (R$ ${service.price},00)`,
      '',
      '📅 Passo 2 de 6 — Escolha a data:',
      datesList,
      '',
      'Responda apenas com o número (1 a ' + dates.length + ').',
    ].join('\n'),
  )
}

async function handleAskDate(phoneNumber, data, text) {
  const trimmed = text.trim()

  // Apenas número (posição na lista de datas) — sem digitar a data completa
  let chosenDate = null

  const today = new Date()
  const dates = []
  for (let i = 0; dates.length < 10; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (d.getDay() !== 0) dates.push(d)
  }

  if (/^\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10)
    if (num >= 1 && num <= dates.length) {
      chosenDate = dates[num - 1].toISOString().split('T')[0]
    }
  }

  if (!chosenDate) {
    await sendText(
      phoneNumber,
      '❌ Data inválida. Responda apenas com o número da lista.',
    )
    return
  }

  // Verifica se a data não é passada
  const todayISO = today.toISOString().split('T')[0]
  if (chosenDate < todayISO) {
    await sendText(phoneNumber, '❌ Essa data já passou. Escolha uma data futura.')
    return
  }

  data.date = chosenDate

  // Busca horários livres para essa data
  const availableTimes = await getAvailableSlots(chosenDate)
  if (availableTimes.length === 0) {
    await sendText(
      phoneNumber,
      `⚠️ Não há horários livres em ${formatDateBR(chosenDate)}. Escolha outra data.`,
    )
    return
  }

  await updateConversation(phoneNumber, CONVERSATION_STEPS.ASK_TIME, data)

  const timesList = availableTimes
    .map((t, i) => `${i + 1}. ${t}`)
    .join('\n')

  await sendText(
    phoneNumber,
    [
      `✅ Data: ${formatDateBR(chosenDate)}`,
      '',
      '⏰ Passo 3 de 6 — Escolha o horário:',
      timesList,
      '',
      'Responda apenas com o número (1 a ' + availableTimes.length + ').',
    ].join('\n'),
  )
}

// Passo 4 como BOTÕES: são só 3 profissionais e o WhatsApp permite 3 botões.
async function sendBarberButtons(phoneNumber, chosenTime) {
  await sendBookingButtons(phoneNumber, {
    code: '',
    summary: [
      `✅ Horário: ${chosenTime}`,
      '',
      '💈 Passo 4 de 6 — Escolha o profissional tocando em um botão abaixo:',
    ].join('\n'),
    footer: 'Vértice Barbearia',
    buttons: BARBERS.map((b, i) => ({
      type: 'reply',
      reply: { id: `barbeiro:${i}`, title: b.name },
    })),
  })
}

async function handleAskTime(phoneNumber, data, text) {
  const trimmed = text.trim()

  const availableTimes = await getAvailableSlots(data.date)
  if (availableTimes.length === 0) {
    await sendText(phoneNumber, '⚠️ Essa data não tem mais horários. Vamos recomeçar.')
    await startConversation(phoneNumber)
    return
  }

  // Apenas número (posição na lista de horários)
  let chosenTime = null
  if (/^\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10)
    if (num >= 1 && num <= availableTimes.length) {
      chosenTime = availableTimes[num - 1]
    }
  }

  if (!chosenTime) {
    await sendText(
      phoneNumber,
      '❌ Horário inválido ou indisponível. Responda apenas com o número da lista.',
    )
    return
  }

  data.time = chosenTime

  await updateConversation(phoneNumber, CONVERSATION_STEPS.ASK_BARBER, data)

  await sendBarberButtons(phoneNumber, chosenTime)
}

async function handleAskBarber(phoneNumber, data, text) {
  const trimmed = text.trim().toLowerCase()

  const num = parseInt(trimmed, 10)
  let barber = null
  if (!isNaN(num) && num >= 1 && num <= BARBERS.length) {
    barber = BARBERS[num - 1].name
  } else {
    barber = BARBERS.find((b) => b.name.toLowerCase().includes(trimmed))?.name
  }

  if (!barber) {
    await sendText(
      phoneNumber,
      '❌ Profissional não encontrado. Toque em um dos botões dos profissionais.',
    )
    return
  }

  // Verifica se esse barbeiro está livre nesse horário
  const check = await checkConfirmedAvailability(data.date, data.time, barber)
  if (!check.available) {
    await sendText(
      phoneNumber,
      `⚠️ ${barber} já tem agendamento às ${data.time} em ${formatDateBR(data.date)}. Escolha outro profissional:`,
    )
    await sendBarberButtons(phoneNumber, data.time)
    return
  }

  data.barber = barber

  // Remarcação: mantém nome e contato do agendamento anterior e não volta
  // para os passos 5 (nome) e 6 (WhatsApp); vai direto ao resumo final.
  if (data.remarcar === true && data.customerName && data.customerPhone) {
    await updateConversation(phoneNumber, CONVERSATION_STEPS.CONFIRM, data)
    await sendFinalOptions(phoneNumber, data)
    return
  }

  await updateConversation(phoneNumber, CONVERSATION_STEPS.ASK_NAME, data)

  await sendText(
    phoneNumber,
    [
      `✅ Profissional: ${barber}`,
      '',
      '👤 Passo 5 de 6 — Qual seu nome?',
      '',
      'Digite seu nome completo (ex.: João Silva).',
    ].join('\n'),
  )
}

async function handleAskName(phoneNumber, data, text) {
  const name = text.trim()
  if (name.length < 3) {
    await sendText(phoneNumber, '❌ Nome muito curto. Digite seu nome completo.')
    return
  }

  data.customerName = name

  await updateConversation(phoneNumber, CONVERSATION_STEPS.ASK_PHONE, data)

  await sendText(
    phoneNumber,
    [
      `✅ Nome: ${name}`,
      '',
      '📱 Passo 6 de 6 — Confirme seu WhatsApp:',
      '',
      'Seu número é ' + formatPhoneBR(phoneNumber) + '?',
      '',
      'Responda "sim" para confirmar ou digite outro número com DDD (ex.: 31999998888).',
    ].join('\n'),
  )
}

function formatPhoneBR(phone) {
  // phone vem como 5531984421080
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 13 && cleaned.startsWith('55')) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`
  }
  return phone
}

// Estado inicial da remarcação: mantém nome, contato, serviço e valor do
// agendamento antigo. O cliente só escolhe nova data, horário e profissional.
function buildRemarcarSeed(oldBooking, fallbackPhone = '') {
  const services = Array.isArray(oldBooking.services) ? oldBooking.services.filter(Boolean) : []
  const serviceName = services.join(' + ') || 'Serviço'
  const matched =
    SERVICES.find((s) => s.name === serviceName) || SERVICES.find((s) => services.includes(s.name))
  const total = Number(oldBooking.total) || matched?.price || 0

  return {
    remarcar: true,
    oldCode: oldBooking.code,
    oldDate: oldBooking.date,
    oldTime: oldBooking.time,
    oldBarber: oldBooking.barber,
    serviceId: matched?.id ?? '',
    serviceName,
    servicePrice: total,
    serviceDuration: matched?.duration ?? 60,
    services: services.length ? services : [serviceName],
    customerName: (oldBooking.customer_name ?? '').trim() || 'Cliente',
    customerPhone: oldBooking.customer_phone || oldBooking.whatsapp_id || fallbackPhone,
  }
}

async function handleAskPhone(phoneNumber, data, text) {
  const trimmed = text.trim().toLowerCase()
  let customerPhone = phoneNumber

  if (trimmed !== 'sim' && trimmed !== 's' && trimmed !== 'ok') {
    // Tenta parsear como número
    const digits = trimmed.replace(/\D/g, '')
    if (digits.length >= 10 && digits.length <= 11) {
      // Assume DDD + número, adiciona 55 se não tiver
      customerPhone = digits.startsWith('55') ? digits : '55' + digits
    } else {
      await sendText(phoneNumber, '❌ Número inválido. Digite apenas os números com DDD (ex.: 31999998888) ou responda "sim".')
      return
    }
  }

  data.customerPhone = customerPhone

  await updateConversation(phoneNumber, CONVERSATION_STEPS.CONFIRM, data)

  // Resumo final com opções em lista (Confirmar / Mudar horário / Recomeçar / Cancelar)
  await sendFinalOptions(phoneNumber, data)
}

// ============================================================================
// RESUMO FINAL COM OPÇÕES (Confirmar presença / Recomeçar do zero / Cancelar)
// São 3 BOTÕES de resposta visíveis na mensagem (o máximo que o WhatsApp permite).
// Ao confirmar, o agendamento já nasce CONFIRMADO e o cliente recebe apenas
// a mensagem simples de confirmação (sem segunda mensagem de botões).
// ============================================================================

function finalConfirmationText() {
  return [
    '✅ Horário confirmado!',
    '',
    '📍 ' + SITE.name + ' — ' + SITE.address.street + ', ' + SITE.address.district,
    '',
    '⚠️ Cancelamento só até 2 horas antes do horário',
    '',
    '💬 Qualquer dúvida, fale com a gente.',
  ].join('\n')
}

// Confirmação final com design: foto da home no topo, texto espaçado e
// 2 botões (falar com a recepção / remarcar horário).
async function sendConfirmedDesign(phoneNumber, code) {
  await sendBookingButtons(phoneNumber, {
    code,
    header: {
      type: 'image',
      image: { link: SITE_URL + '/images/salon-wide.jpg' },
    },
    summary: finalConfirmationText(),
    footer: 'Vértice Barbearia',
    buttons: [
      { type: 'reply', reply: { id: `remarcar:${code}`, title: 'Remarcar horário' } },
      { type: 'reply', reply: { id: 'menu_recepcao', title: 'Falar com recepção' } },
    ],
  })
}

async function sendFinalOptions(phoneNumber, data) {
  const total = data.servicePrice || 0
  const summary = [
    '✅ Tudo certo! Confira seu agendamento:',
    '',
    `✂️ Serviço: ${data.serviceName} (R$ ${total},00)`,
    '',
    `📅 Data: ${formatDateBR(data.date)}`,
    '',
    `⏰ Horário: ${data.time}`,
    '',
    `💈 Profissional: ${data.barber}`,
    '',
    `👤 Nome: ${data.customerName}`,
    '',
    `📱 WhatsApp: ${formatPhoneBR(data.customerPhone || phoneNumber)}`,
    '',
    'Escolha uma opção nos botões abaixo:',
  ].join('\n')

  // 3 BOTÕES visíveis na mensagem: confirmar / recomeçar / cancelar
  await sendBookingButtons(phoneNumber, {
    code: '',
    summary,
    footer: 'Vértice Barbearia',
    buttons: [
      { type: 'reply', reply: { id: 'final_confirmar', title: 'Confirmar presença' } },
      { type: 'reply', reply: { id: 'final_recomecar', title: 'Recomeçar do zero' } },
      { type: 'reply', reply: { id: 'final_cancelar', title: 'Cancelar' } },
    ],
  })
}

async function confirmFinalBooking(phoneNumber, data) {
  if (!isDatabaseConfigured()) {
    await sendText(phoneNumber, '⚠️ Banco não configurado. Tente novamente mais tarde.')
    return
  }

  // Reconfere disponibilidade (outro cliente pode ter ocupado o horário)
  const check = await checkConfirmedAvailability(data.date, data.time, data.barber)
  if (!check.available) {
    await sendText(
      phoneNumber,
      [
        `⚠️ ${data.barber} já tem um agendamento às ${data.time} em ${formatDateBR(data.date)}.`,
        '',
        'Toque em "Recomeçar do zero" para escolher outro momento.',
      ].join('\n'),
    )
    await sendFinalOptions(phoneNumber, data)
    return
  }

  const isRemarcar = data.remarcar === true

  if (isRemarcar) {
    // 1. Cancela o agendamento antigo e remove o evento dele da agenda
    const cancelResult = await cancelBookingByCode(data.oldCode)
    if (!cancelResult.ok) {
      await sendText(phoneNumber, '❌ Erro ao cancelar o agendamento anterior. Tente novamente.')
      return
    }
    const oldEventResult = await findEventByBookingCode(data.oldCode)
    if (oldEventResult.success && oldEventResult.event?.id) {
      await deleteCalendarEvent(oldEventResult.event.id)
    }
  }

  // 2. Cria o agendamento já CONFIRMADO (sem reserva pendente nem 2ª mensagem)
  const sql = getSql()
  await ensureSchema(sql)
  const newCode = shortCode()
  const newServices = Array.isArray(data.services) && data.services.length ? data.services : [data.serviceName]
  const newCustomerName = data.customerName ?? ''
  const newCustomerPhone = data.customerPhone || phoneNumber
  const rows = await sql`
    INSERT INTO bookings
      (code, date, time, barber, customer_name, customer_phone, services, total, status, whatsapp_id)
    VALUES
      (${newCode}, ${data.date}, ${data.time}, ${data.barber}, ${newCustomerName},
       ${newCustomerPhone}, ${JSON.stringify(newServices)}::jsonb,
       ${data.servicePrice ?? 0}, 'confirmed', ${phoneNumber})
    RETURNING *
  `
  const newBooking = rows[0]

  // Lembrete no Google Calendar (pulado com segurança se não estiver configurado)
  await createCalendarEvent({
    ...newBooking,
    serviceName: data.serviceName,
    customerName: newCustomerName,
    customerPhone: newCustomerPhone,
    whatsappId: phoneNumber,
    duration: data.serviceDuration || 60,
  })

  await deleteConversation(phoneNumber)
  await sendConfirmedDesign(phoneNumber, newCode)
}

async function restartFromDateSelection(phoneNumber, data) {
  // Mantém o serviço (e o agendamento antigo, se for remarcação); limpa data/horário/profissional
  const cleaned = {
    serviceId: data.serviceId,
    serviceName: data.serviceName,
    servicePrice: data.servicePrice,
    serviceDuration: data.serviceDuration,
    services: data.services,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    remarcar: data.remarcar,
    oldCode: data.oldCode,
    oldDate: data.oldDate,
    oldTime: data.oldTime,
    oldBarber: data.oldBarber,
  }

  await updateConversation(phoneNumber, CONVERSATION_STEPS.ASK_DATE, cleaned)

  const dates = []
  const today = new Date()
  for (let i = 0; dates.length < 10; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (d.getDay() !== 0) dates.push(d)
  }

  const datesList = dates
    .map((d, i) => `${i + 1}. ${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}`)
    .join('\n')

  await sendText(
    phoneNumber,
    [
      '🔄 Vamos escolher um novo horário.',
      '',
      `✂️ Serviço mantido: ${data.serviceName}`,
      '',
      '📅 Escolha a nova data:',
      datesList,
      '',
      'Responda apenas com o número (1 a ' + dates.length + ').',
    ].join('\n'),
  )
}

async function handleConfirmStep(phoneNumber, data, text) {
  const trimmed = text.trim().toLowerCase()
  const isRemarcar = data.remarcar === true

  if (trimmed === 'confirmar' || trimmed === 'sim' || trimmed === 's' || trimmed === 'ok') {
    await confirmFinalBooking(phoneNumber, data)
  } else if (trimmed === 'cancelar' || trimmed === 'não' || trimmed === 'nao' || trimmed === 'n') {
    await deleteConversation(phoneNumber)
    await sendText(
      phoneNumber,
      isRemarcar
        ? '❌ Remarcação cancelada. Seu horário anterior continua valendo. Se quiser marcar depois, é só chamar!'
        : '❌ Agendamento cancelado. Se quiser marcar depois, é só chamar!',
    )
  } else {
    await sendText(phoneNumber, 'Toque em uma das opções abaixo:')
    await sendFinalOptions(phoneNumber, data)
  }
}

async function handleButtonReply(message) {
  const from = message.from
  const reply = message.interactive?.button_reply ?? message.interactive?.list_reply
  if (!reply?.id) return

  // Botões fixos das etapas (recomeçar/cancelar) e do menu principal
  if (reply.id === 'fluxo_recomecar' || reply.id === 'menu_agendar') {
    await deleteConversation(from)
    await startConversation(from)
    return
  }
  if (reply.id === 'fluxo_cancelar') {
    const conv = await getConversation(from)
    await deleteConversation(from)
    await sendText(
      from,
      conv?.data?.remarcar === true
        ? '❌ Remarcação cancelada. Seu horário anterior continua valendo. Se quiser marcar depois, é só chamar!'
        : '❌ Agendamento cancelado. Se quiser marcar depois, é só chamar!',
    )
    return
  }
  if (reply.id === 'fluxo_menu') {
    await deleteConversation(from)
    await sendMainMenu(from)
    return
  }
  if (reply.id === 'menu_meus') {
    await handleViewAppointments(from)
    return
  }
  if (reply.id === 'menu_recepcao') {
    await sendReception(from)
    return
  }

  // Botões do aviso "não entendi sua mensagem"
  if (reply.id === 'ajuda_agendar') {
    await deleteConversation(from)
    await startConversation(from)
    return
  }
  if (reply.id === 'ajuda_horario') {
    await sendHoursWithBookingButton(from)
    return
  }
  if (reply.id === 'ajuda_site') {
    await sendSiteButton(from)
    return
  }

  // Botões do resumo final (sem código de agendamento)
  if (reply.id.startsWith('final_')) {
    const conv = await getConversation(from)
    if (!conv) {
      await sendText(from, '⚠️ Sua sessão expirou. Digite "agendar" para começar de novo.')
      return
    }
    const data = conv.data || {}
    if (reply.id === 'final_confirmar') {
      await confirmFinalBooking(from, data)
    } else if (reply.id === 'final_recomecar') {
      await deleteConversation(from)
      await startConversation(from)
    } else if (reply.id === 'final_cancelar') {
      await deleteConversation(from)
      await sendText(
        from,
        data.remarcar === true
          ? '❌ Remarcação cancelada. Seu horário anterior continua valendo. Se quiser marcar depois, é só chamar!'
          : '❌ Agendamento cancelado. Se quiser marcar depois, é só chamar!',
      )
    }
    return
  }

  const [action, code] = reply.id.split(':')
  if (!code) return

  // Botões de profissional do passo 4 (barbeiro:0, barbeiro:1, barbeiro:2)
  if (action === 'barbeiro') {
    const conv = await getConversation(from)
    if (!conv) {
      await sendText(from, '⚠️ Sua sessão expirou. Digite "agendar" para começar de novo.')
      return
    }
    const idx = parseInt(code, 10)
    if (isNaN(idx) || idx < 0 || idx >= BARBERS.length) return
    // Reaproveita a validação da etapa (disponibilidade + próximo passo)
    await handleAskBarber(from, conv.data || {}, String(idx + 1))
    return
  }

  if (action === 'remarcar') {
    // Inicia fluxo de remarcação: guarda o código antigo e começa do passo de data
    const sql = getSql()
    if (!sql) {
      await sendText(from, '⚠️ Banco não configurado. Tente novamente mais tarde.')
      return
    }
    await ensureSchema(sql)

    const [oldBooking] = await sql`SELECT * FROM bookings WHERE code = ${code}`
    if (!oldBooking) {
      await sendText(from, `❌ Não encontrei o agendamento ${code}. Faça um novo aqui: ${SITE_URL}/agendamento`)
      return
    }

    // Cria conversa de remarcação mantendo nome, contato, serviço e valor antigos
    await createConversation(from, CONVERSATION_STEPS.ASK_DATE, buildRemarcarSeed(oldBooking, from))

    // Próximas datas disponíveis (próximos 14 dias, excluindo domingos)
    const dates = []
    const today = new Date()
    for (let i = 0; dates.length < 10; i++) {
      const d = new Date(today)
      d.setDate(today.getDate() + i)
      if (d.getDay() !== 0) dates.push(d)
    }

    const datesList = dates
      .map((d, i) => `${i + 1}. ${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}`)
      .join('\n')

    await sendText(
      from,
      [
        '🔄 Vamos remarcar seu horário.',
        '',
        `Agendamento atual: ${formatDateBR(oldBooking.date)} às ${oldBooking.time} com ${oldBooking.barber}`,
        '',
        '📅 Passo 1 — Escolha a nova data:',
        datesList,
        '',
        'Responda apenas com o número (1 a ' + dates.length + ').',
      ].join('\n'),
    )
    return
  }

  if (action === 'cancelar') {
    await confirmCancel(from, code)
    return
  }

  if (action !== 'confirmar') return

  const result = await confirmBookingByCode(code)

  if (result.ok) {
    const booking = result.booking

    // Cria evento no Google Calendar
    await createCalendarEvent({
      ...booking,
      serviceName: booking.services?.[0] || 'Serviço',
      customerName: booking.customer_name,
      customerPhone: booking.customer_phone,
      whatsappId: booking.whatsapp_id,
      duration: 60, // duração padrão, poderia vir do serviço
    })

    await sendConfirmedDesign(from, code)
    return
  }

  if (result.reason === 'barber-busy') {
    const booking = result.booking
    const [year, month, day] = isoFromDbDate(booking.date).split('-')
    await sendText(
      from,
      [
        '⚠️ Esse horário acabou de ser ocupado por outro cliente com o mesmo profissional.',
        '',
        `📅 Data: ${day}/${month}/${year}`,
        '',
        `⏰ Horário: ${booking.time}`,
        '',
        `💈 Profissional: ${booking.barber}`,
        '',
        `Escolha outro horário ou profissional: ${SITE_URL}/agendamento`,
      ].join('\n'),
    )
    return
  }

  if (result.reason === 'slot-full') {
    const booking = result.booking
    const [year, month, day] = isoFromDbDate(booking.date).split('-')
    await sendText(
      from,
      [
        '⚠️ Esse horário lotou (todos os profissionais já têm atendimento).',
        '',
        `📅 Data: ${day}/${month}/${year}`,
        '',
        `⏰ Horário: ${booking.time}`,
        '',
        `Escolha outro horário: ${SITE_URL}/agendamento`,
      ].join('\n'),
    )
    return
  }

  await sendText(from, `❌ Não encontrei esse agendamento. Faça um novo aqui: ${SITE_URL}/agendamento`)
}

// ============================================================================
// HANDLER DE OPÇÕES DO MENU (1, 2, 3, 4, menu)
// ============================================================================

async function handleMenuOption(phoneNumber, text) {
  const lower = text.toLowerCase().trim()

  if (lower === 'menu' || lower === 'opções' || lower === 'opcoes' || lower === 'ajuda' || lower === 'help') {
    await sendMainMenu(phoneNumber)
    return true
  }

  if (lower === '1' || lower === '1️⃣' || lower.startsWith('ver agend') || lower.startsWith('meus agend')) {
    await handleViewAppointments(phoneNumber)
    return true
  }

  if (lower === '2' || lower === '2️⃣' || lower.startsWith('remarcar')) {
    await handleRemarcarFromMenu(phoneNumber)
    return true
  }

  if (lower === '3' || lower === '3️⃣' || lower.startsWith('cancelar')) {
    await handleCancelFromMenu(phoneNumber)
    return true
  }

  if (lower === '4' || lower === '4️⃣' || lower.includes('recep') || lower.includes('atendente') || lower.includes('humano')) {
    await sendReception(phoneNumber)
    return true
  }

  return false
}

async function sendReception(phoneNumber) {
  await sendBookingButtons(phoneNumber, {
    code: '',
    summary: [
      '📞 *Falar com a recepção*',
      '',
      'Nossa equipe vai te atender pelo WhatsApp:',
      '',
      '🕐 Segunda a sexta: 09h–21h',
      '🕐 Sábado: 09h–19h',
      '🕐 Domingo: fechado',
    ].join('\n'),
    footer: 'Vértice Barbearia',
    buttons: [
      { type: 'url', url: 'https://wa.me/5531984421080', title: 'WhatsApp recepção' },
    ],
  })
}

// Aviso de mensagem não reconhecida: 2 BOTÕES interativos (sem link externo).
// 1) Agendar no WhatsApp -> inicia o passo a passo do agendamento
// 2) Ver horários -> responde com os horários do site + botão de agendar
// A opção "Acessar o site" foi removida pois o botão URL não confiavelmente
// direciona o cliente para fora do WhatsApp.
async function sendUnrecognizedHelp(phoneNumber) {
  const summary = [
    'Olá, seja bem-vindo à Vértice Barbearia.',
    '',
    'Não entendi sua mensagem. Como posso ajudar?',
  ].join('\n')
  const header = {
    type: 'image',
    image: { link: SITE_URL + '/images/vertice-logo.png' },
  }

  await sendBookingButtons(phoneNumber, {
    code: '',
    header,
    summary,
    footer: 'Vértice Barbearia',
    buttons: [
      { type: 'reply', reply: { id: 'ajuda_agendar', title: 'Agendar no WhatsApp' } },
      { type: 'reply', reply: { id: 'ajuda_horario', title: 'Ver horários' } },
    ],
  })
}

// Resposta ao botão "Ver horários": horários do site + botão de agendar.
async function sendHoursWithBookingButton(phoneNumber) {
  await sendBookingButtons(phoneNumber, {
    code: '',
    summary: [
      '🕐 *Horário de funcionamento*',
      '',
      'Segunda a sexta: 09h–21h',
      'Sábado: 09h–19h',
      'Domingo: fechado',
      '',
      'Que tal garantir seu horário agora?',
    ].join('\n'),
    footer: 'Vértice Barbearia',
    buttons: [
      { type: 'reply', reply: { id: 'ajuda_agendar', title: 'Agendar no WhatsApp' } },
    ],
  })
}

// Resposta ao botão "Acessar o site" (quando usado como botão de resposta):
// envia o botão de link, sem exibir a URL no texto.
async function sendSiteButton(phoneNumber) {
  await sendBookingButtons(phoneNumber, {
    code: '',
    summary: '🌐 Toque abaixo para acessar o site da Vértice Barbearia:',
    footer: 'Vértice Barbearia',
    buttons: [{ type: 'url', url: SITE_URL, title: 'Acessar o site' }],
  })
}

// Menu principal: 3 botões claros. Remarcar/cancelar ficam DENTRO de cada
// agendamento (em "Meus agendamentos"), não como opções soltas no menu.
async function sendMainMenu(phoneNumber) {
  await sendBookingButtons(phoneNumber, {
    code: '',
    summary: [
      '✂️ *VÉRTICE BARBEARIA*',
      '━━━━━━━━━━━━━',
      '',
      'Olá! Como posso ajudar?',
      '',
      'Escolha uma opção abaixo:',
    ].join('\n'),
    footer: 'Vértice Barbearia',
    buttons: [
      { type: 'reply', reply: { id: 'menu_agendar', title: 'Remarcar horário' } },
      { type: 'reply', reply: { id: 'menu_meus', title: 'Meus agendamentos' } },
      { type: 'reply', reply: { id: 'menu_recepcao', title: 'Falar com recepção' } },
    ],
  })
}

async function handleViewAppointments(phoneNumber) {
  const sql = getSql()
  if (!sql) {
    await sendText(phoneNumber, '⚠️ Banco não configurado. Tente novamente mais tarde.')
    return
  }
  await ensureSchema(sql)

  const bookings = await sql`
    SELECT code, date, time, barber, status, created_at
    FROM bookings
    WHERE whatsapp_id = ${phoneNumber}
    ORDER BY date DESC, time DESC
    LIMIT 10
  `

  if (bookings.length === 0) {
    await sendBookingButtons(phoneNumber, {
      code: '',
      summary: [
        '📅 *Seus agendamentos*',
        '',
        'Você não tem agendamentos no momento.',
        '',
        'Que tal marcar um horário agora?',
      ].join('\n'),
      footer: 'Vértice Barbearia',
      buttons: [
        { type: 'reply', reply: { id: 'menu_agendar', title: 'Remarcar horário' } },
        { type: 'reply', reply: { id: 'fluxo_menu', title: 'Menu principal' } },
      ],
    })
    return
  }

  const list = bookings
    .map((b, i) => {
      const statusIcon = b.status === 'confirmed' ? '✅' : b.status === 'pending' ? '⏳' : '❌'
      const statusText = b.status === 'confirmed' ? 'Confirmado' : b.status === 'pending' ? 'Pendente' : 'Cancelado'
      return `${i + 1}. ${statusIcon} *${formatDateBR(b.date)} às ${b.time}* — ${b.barber} (${statusText}) — Código: ${b.code}`
    })
    .join('\n')

  await sendText(
    phoneNumber,
    [
      '📅 *Seus agendamentos*',
      '',
      list,
      '',
      '━━━━━━━━━━━━━━━━━━━━',
      'Responda apenas com o número do agendamento para ver as opções.',
    ].join('\n'),
  )

  // Guarda a lista: o próximo número abre os botões daquele agendamento
  await createConversation(phoneNumber, 'viewing_appointments', { bookings: bookings.map((b) => b.code) })
}

async function handleRemarcarFromMenu(phoneNumber) {
  const sql = getSql()
  if (!sql) {
    await sendText(phoneNumber, '⚠️ Banco não configurado.')
    return
  }
  await ensureSchema(sql)

  const bookings = await sql`
    SELECT code, date, time, barber, status
    FROM bookings
    WHERE whatsapp_id = ${phoneNumber} AND status IN ('confirmed', 'pending')
    ORDER BY date, time
    LIMIT 5
  `

  if (bookings.length === 0) {
    await sendText(
      phoneNumber,
      [
        '🔄 *Remarcar horário*',
        '',
        'Você não tem agendamentos ativos para remarcar.',
        '',
        'Quer marcar um novo? Digite "agendar" ou "menu".',
      ].join('\n'),
    )
    return
  }

  if (bookings.length === 1) {
    await startRemarcarFlow(phoneNumber, bookings[0].code)
    return
  }

  const list = bookings
    .map((b, i) => `${i + 1}. ${formatDateBR(b.date)} às ${b.time} — ${b.barber} (${b.status === 'confirmed' ? '✅' : '⏳'}) — Código: ${b.code}`)
    .join('\n')

  await sendText(
    phoneNumber,
    [
      '🔄 *Remarcar qual horário?*',
      '',
      list,
      '',
      'Responda com o número (1 a ' + bookings.length + ') ou o código do agendamento.',
      '',
      'Ou "menu" para voltar.',
    ].join('\n'),
  )

  await createConversation(phoneNumber, 'choosing_remarcar', { bookings: bookings.map(b => b.code) })
}

async function startRemarcarFlow(phoneNumber, code) {
  const sql = getSql()
  if (!sql) return
  await ensureSchema(sql)

  const [oldBooking] = await sql`SELECT * FROM bookings WHERE code = ${code}`
  if (!oldBooking) {
    await sendText(phoneNumber, `❌ Agendamento ${code} não encontrado.`)
    return
  }

  await createConversation(phoneNumber, CONVERSATION_STEPS.ASK_DATE, buildRemarcarSeed(oldBooking, phoneNumber))

  const dates = []
  const today = new Date()
  for (let i = 0; dates.length < 10; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (d.getDay() !== 0) dates.push(d)
  }

  const datesList = dates
    .map((d, i) => `${i + 1}. ${d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}`)
    .join('\n')

  await sendText(
    phoneNumber,
    [
      '🔄 *Vamos remarcar seu horário.*',
      '',
      `Agendamento atual: ${formatDateBR(oldBooking.date)} às ${oldBooking.time} com ${oldBooking.barber}`,
      '',
      '📅 *Passo 1 — Escolha a nova data:*',
      datesList,
      '',
      'Responda apenas com o número (1 a ' + dates.length + ').',
    ].join('\n'),
  )
}

async function handleCancelFromMenu(phoneNumber) {
  const sql = getSql()
  if (!sql) {
    await sendText(phoneNumber, '⚠️ Banco não configurado.')
    return
  }
  await ensureSchema(sql)

  const bookings = await sql`
    SELECT code, date, time, barber, status
    FROM bookings
    WHERE whatsapp_id = ${phoneNumber} AND status IN ('confirmed', 'pending')
    ORDER BY date, time
    LIMIT 5
  `

  if (bookings.length === 0) {
    await sendText(phoneNumber, '🗑️ *Cancelar horário* — você não tem agendamentos ativos.')
    return
  }

  if (bookings.length === 1) {
    await confirmCancel(phoneNumber, bookings[0].code)
    return
  }

  const list = bookings
    .map((b, i) => `${i + 1}. ${formatDateBR(b.date)} às ${b.time} — ${b.barber} (${b.status === 'confirmed' ? '✅' : '⏳'}) — Código: ${b.code}`)
    .join('\n')

  await sendText(
    phoneNumber,
    [
      '🗑️ *Cancelar qual horário?*',
      '',
      list,
      '',
      'Responda com o número (1 a ' + bookings.length + ') ou o código.',
      '',
      'Ou "menu" para voltar.',
    ].join('\n'),
  )

  await createConversation(phoneNumber, 'choosing_cancel', { bookings: bookings.map(b => b.code) })
}

async function confirmCancel(phoneNumber, code) {
  const sql = getSql()
  if (!sql) return
  await ensureSchema(sql)

  const [booking] = await sql`SELECT * FROM bookings WHERE code = ${code}`
  if (!booking) {
    await sendText(phoneNumber, `❌ Agendamento ${code} não encontrado.`)
    return
  }

  await createConversation(phoneNumber, 'confirm_cancel', { code })

  await sendText(
    phoneNumber,
    [
      '🗑️ *Confirmar cancelamento*',
      '',
      `📅 Agendamento: ${formatDateBR(booking.date)} às ${booking.time} com ${booking.barber}`,
      '',
      `🆔 Código: ${code}`,
      '',
      '⚠️ Esta ação não pode ser desfeita.',
      '',
      'Responda "sim" para cancelar ou "não" para desistir.',
    ].join('\n'),
  )
}

async function handleChoosingConversation(phoneNumber, conv, text) {
  const step = conv.step
  const data = conv.data || {}
  const lower = text.trim().toLowerCase()

  if (lower === 'menu' || lower === 'voltar') {
    await deleteConversation(phoneNumber)
    await sendMainMenu(phoneNumber)
    return
  }

  const bookingsCodes = data.bookings || []
  const num = parseInt(lower, 10)

  let chosenCode = null
  if (!isNaN(num) && num >= 1 && num <= bookingsCodes.length) {
    chosenCode = bookingsCodes[num - 1]
  } else if (bookingsCodes.includes(lower.toUpperCase())) {
    chosenCode = lower.toUpperCase()
  }

  if (!chosenCode) {
    await sendText(phoneNumber, '❌ Opção inválida. Responda apenas com o número da lista.')
    return
  }

  await deleteConversation(phoneNumber)

  if (step === 'viewing_appointments') {
    // Detalhe do agendamento com botões: remarcar / cancelar / menu
    const sql = getSql()
    if (!sql) {
      await sendText(phoneNumber, '⚠️ Banco não configurado.')
      return
    }
    await ensureSchema(sql)
    const [booking] = await sql`SELECT * FROM bookings WHERE code = ${chosenCode}`
    if (!booking) {
      await sendText(phoneNumber, '❌ Agendamento não encontrado.')
      return
    }
    const statusText =
      booking.status === 'confirmed' ? 'Confirmado' : booking.status === 'pending' ? 'Pendente' : 'Cancelado'
    await sendBookingButtons(phoneNumber, {
      code: chosenCode,
      summary: [
        '📅 *Seu agendamento*',
        '',
        `📅 Data: ${formatDateBR(booking.date)} às ${booking.time}`,
        '',
        `💈 Profissional: ${booking.barber}`,
        '',
        `📊 Status: ${statusText}`,
        '',
        `🆔 Código: ${chosenCode}`,
        '',
        'O que você quer fazer?',
      ].join('\n'),
      footer: 'Vértice Barbearia',
      buttons: [
        { type: 'reply', reply: { id: `remarcar:${chosenCode}`, title: 'Remarcar horário' } },
        { type: 'reply', reply: { id: `cancelar:${chosenCode}`, title: 'Cancelar horário' } },
        { type: 'reply', reply: { id: 'fluxo_menu', title: 'Menu principal' } },
      ],
    })
    return
  }

  if (step === 'choosing_remarcar') {
    await startRemarcarFlow(phoneNumber, chosenCode)
  } else if (step === 'choosing_cancel') {
    await confirmCancel(phoneNumber, chosenCode)
  } else if (step === 'confirm_cancel') {
    if (lower === 'sim' || lower === 's') {
      await doCancel(phoneNumber, chosenCode)
    } else {
      await sendText(phoneNumber, '❌ Cancelamento desfeito. Digite "menu" para voltar.')
    }
  }
}

async function doCancel(phoneNumber, code) {
  const sql = getSql()
  if (!sql) return
  await ensureSchema(sql)

  const result = await cancelBookingByCode(code)
  if (!result.ok) {
    await sendText(phoneNumber, '❌ Erro ao cancelar. Tente novamente.')
    return
  }

  const eventResult = await findEventByBookingCode(code)
  if (eventResult.success && eventResult.event?.id) {
    await deleteCalendarEvent(eventResult.event.id)
  }

  await sendText(
    phoneNumber,
    [
      '✅ *Horário cancelado com sucesso.*',
      '',
      `Código: ${code}`,
      '',
      'O horário foi liberado para outros clientes.',
      '',
      'Quer marcar outro? Digite "agendar" ou "menu".',
    ].join('\n'),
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
          if (message.type === 'audio') await handleIncomingAudio(message)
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